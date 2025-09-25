import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params
    const { name, description, coordinates, isActive } = await request.json()

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Area name is required' },
        { status: 400 }
      )
    }

    // Check if name is already taken by another area
    const existingArea = await db.area.findFirst({
      where: {
        name: name.trim(),
        NOT: { id }
      }
    })

    if (existingArea) {
      return NextResponse.json(
        { error: 'Area name already taken' },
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

    // Update area
    const area = await db.area.update({
      where: { id },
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

    return NextResponse.json(area)
  } catch (error: any) {
    console.error('Error updating area:', error)
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { error: 'Area not found' },
        { status: 404 }
      )
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params

    // Check if area has businesses
    const businessCount = await db.business.count({
      where: { areaId: id }
    })

    if (businessCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete area with existing businesses' },
        { status: 400 }
      )
    }

    // Delete area
    await db.area.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Area deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting area:', error)
    if (error?.code === 'P2025') {
      return NextResponse.json(
        { error: 'Area not found' },
        { status: 404 }
      )
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
