import { NextRequest, NextResponse } from 'next/server'
import { googlePlacesService } from '@/lib/google-places'
import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

interface ImportRequest {
  places: Array<{
    place_id: string
    name: string
    formatted_address: string
    formatted_phone_number?: string
    website?: string
    rating?: number
    user_ratings_total?: number
    price_level?: number
    geometry: {
      location: {
        lat: number
        lng: number
      }
    }
    types: string[]
  }>
  areaId: string
  categoryId: string
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { places, areaId, categoryId }: ImportRequest = await request.json()

    if (!places || !Array.isArray(places) || !areaId || !categoryId) {
      return NextResponse.json({ error: 'Invalid request data' }, { status: 400 })
    }

    // Get area and category
    const area = await db.area.findUnique({
      where: { id: areaId }
    })

    const category = await db.category.findUnique({
      where: { id: categoryId }
    })

    if (!area || !category) {
      return NextResponse.json({ error: 'Area or Category not found' }, { status: 404 })
    }

    const importedBusinesses = []
    const errors = []

    // Import each place
    for (const place of places) {
      try {
        const business = await googlePlacesService.importBusiness(place, areaId, categoryId)
        importedBusinesses.push(business)
      } catch (error) {
        console.error(`Error importing business ${place.name}:`, error)
        errors.push({
          place: place.name,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    // Create notifications for new businesses
    if (importedBusinesses.length > 0) {
      await db.notification.create({
        data: {
          title: 'New Businesses Imported',
          message: `Successfully imported ${importedBusinesses.length} new businesses in ${area.name}`,
          type: 'NEW_BUSINESS',
          userId: session.user.id,
          metadata: JSON.stringify({
            count: importedBusinesses.length,
            area: area.name,
            category: category.name
          })
        }
      })
    }

    return NextResponse.json({
      success: true,
      imported: importedBusinesses.length,
      errors: errors.length,
      businesses: importedBusinesses,
      errors: errors
    })
  } catch (error) {
    console.error('Error importing businesses:', error)
    return NextResponse.json(
      { error: 'Failed to import businesses' },
      { status: 500 }
    )
  }
}