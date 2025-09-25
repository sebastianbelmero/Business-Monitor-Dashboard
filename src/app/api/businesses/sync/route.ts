import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

interface GooglePlace {
  place_id: string
  name: string
  vicinity: string
  geometry: {
    location: {
      lat: number
      lng: number
    }
  }
  rating?: number
  user_ratings_total?: number
  price_level?: number
  photos?: Array<{
    photo_reference: string
    height: number
    width: number
  }>
}

interface GooglePlacesResponse {
  results: GooglePlace[]
  status: string
  next_page_token?: string
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { areaId, categoryId, radius = 5000 } = body

    // Get area details
    const area = await db.area.findUnique({
      where: { id: areaId }
    })

    if (!area) {
      return NextResponse.json({ error: "Area not found" }, { status: 404 })
    }

    // Get category details
    const category = await db.category.findUnique({
      where: { id: categoryId }
    })

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }

    // Parse area coordinates
    const coordinates = JSON.parse(area.coordinates || "{}")
    const { lat, lng } = coordinates

    if (!lat || !lng) {
      return NextResponse.json({ error: "Area coordinates not found" }, { status: 400 })
    }

    // Note: In a real implementation, you would use the Google Places API here
    // For demo purposes, we'll simulate the API response
    const mockPlaces: GooglePlace[] = [
      {
        place_id: "ChIJrTLr-GyuEmsRBfyf1GD_BkQw",
        name: "Warung Nasi Padang Sederhana",
        vicinity: "Jl. Magelang No. 45, Sleman",
        geometry: {
          location: { lat: -7.7478, lng: 110.3765 }
        },
        rating: 4.5,
        user_ratings_total: 28,
        price_level: 2,
        photos: [
          {
            photo_reference: "mock_photo_ref_1",
            height: 400,
            width: 600
          }
        ]
      },
      {
        place_id: "ChIJrTLr-GyuEmsRBfyf1GD_BkQx",
        name: "Hotel Malioboro Suite",
        vicinity: "Jl. Malioboro No. 123, Sleman",
        geometry: {
          location: { lat: -7.7500, lng: 110.3770 }
        },
        rating: 4.7,
        user_ratings_total: 25,
        price_level: 3,
        photos: [
          {
            photo_reference: "mock_photo_ref_2",
            height: 400,
            width: 600
          }
        ]
      }
    ]

    let newBusinessesCount = 0
    let updatedBusinessesCount = 0

    for (const place of mockPlaces) {
      // Check if business exists
      const existingBusiness = await db.business.findUnique({
        where: { placeId: place.place_id }
      })

      if (existingBusiness) {
        // Update existing business
        await db.business.update({
          where: { placeId: place.place_id },
          data: {
            name: place.name,
            address: place.vicinity,
            latitude: place.geometry.location.lat,
            longitude: place.geometry.location.lng,
            rating: place.rating,
            totalReviews: place.user_ratings_total || 0,
            priceLevel: place.price_level,
            lastUpdated: new Date()
          }
        })
        updatedBusinessesCount++
      } else {
        // Create new business
        await db.business.create({
          data: {
            placeId: place.place_id,
            name: place.name,
            address: place.vicinity,
            latitude: place.geometry.location.lat,
            longitude: place.geometry.location.lng,
            rating: place.rating,
            totalReviews: place.user_ratings_total || 0,
            priceLevel: place.price_level,
            areaId,
            categoryId,
            firstSeen: new Date(),
            lastUpdated: new Date()
          }
        })
        newBusinessesCount++
      }
    }

    return NextResponse.json({
      message: "Sync completed successfully",
      newBusinesses: newBusinessesCount,
      updatedBusinesses: updatedBusinessesCount,
      totalProcessed: mockPlaces.length
    })
  } catch (error) {
    console.error("Error syncing businesses:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}