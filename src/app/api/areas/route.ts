import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get('includeInactive') === 'true'
    
    const session = await getServerSession(authOptions)
    const isAdmin = session?.user?.role === 'ADMIN'

    // Build where clause based on user role
    const whereClause = (includeInactive && isAdmin) 
      ? {} 
      : { isActive: true }

    const areas = await db.area.findMany({
      where: whereClause,
      include: isAdmin ? {
        _count: {
          select: {
            businesses: true
          }
        }
      } : undefined,
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json(areas)
  } catch (error) {
    console.error('Error fetching areas:', error)
    return NextResponse.json(
      { error: 'Failed to fetch areas' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, description, coordinates, isActive } = await request.json()

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Area name is required' },
        { status: 400 }
      )
    }

    // Check if area already exists
    const existingArea = await db.area.findUnique({
      where: { name: name.trim() }
    })

    if (existingArea) {
      return NextResponse.json(
        { error: 'Area already exists' },
        { status: 409 }
      )
    }

    // Validate coordinates if provided
    if (coordinates && coordinates.trim()) {
      try {
        JSON.parse(coordinates)
      } catch {
        return NextResponse.json(
          { error: 'Invalid coordinates format. Must be valid GeoJSON.' },
          { status: 400 }
        )
      }
    }

    // Create area
    const area = await db.area.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        coordinates: coordinates?.trim() || null,
        isActive: isActive !== undefined ? isActive : true
      },
      include: {
        _count: {
          select: {
            businesses: true
          }
        }
      }
    })

    return NextResponse.json(area, { status: 201 })
  } catch (error) {
    console.error('Error creating area:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}