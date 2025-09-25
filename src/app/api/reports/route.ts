import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'month'
    const category = searchParams.get('category') || 'all'
    const area = searchParams.get('area') || 'all'

    // Calculate date range based on period
    const now = new Date()
    let startDate = new Date()
    
    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(now.getMonth() - 1)
        break
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3)
        break
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        startDate = new Date('2020-01-01') // All time
    }

    // Build filters
    const whereClause: any = {
      firstSeen: period === 'all' ? undefined : {
        gte: startDate
      }
    }

    if (category !== 'all') {
      whereClause.category = {
        name: {
          equals: category,
          mode: 'insensitive'
        }
      }
    }

    if (area !== 'all') {
      whereClause.area = {
        name: {
          equals: area,
          mode: 'insensitive'
        }
      }
    }

    // Get total businesses
    const totalBusinesses = await db.business.count({
      where: whereClause
    })

    // Get businesses by time periods
    const weekStart = new Date()
    weekStart.setDate(now.getDate() - 7)
    
    const monthStart = new Date()
    monthStart.setMonth(now.getMonth() - 1)
    
    const yearStart = new Date()
    yearStart.setFullYear(now.getFullYear() - 1)

    const newThisWeek = await db.business.count({
      where: {
        ...whereClause,
        firstSeen: {
          gte: weekStart
        }
      }
    })

    const newThisMonth = await db.business.count({
      where: {
        ...whereClause,
        firstSeen: {
          gte: monthStart
        }
      }
    })

    const newThisYear = await db.business.count({
      where: {
        ...whereClause,
        firstSeen: {
          gte: yearStart
        }
      }
    })

    // Get average rating
    const avgRatingResult = await db.business.aggregate({
      where: whereClause,
      _avg: {
        rating: true
      }
    })

    // Get category distribution
    const categoryDistribution = await db.business.groupBy({
      by: ['categoryId'],
      where: whereClause,
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      }
    })

    const categoriesWithNames = await Promise.all(
      categoryDistribution.map(async (cat) => {
        const category = await db.category.findUnique({
          where: { id: cat.categoryId }
        })
        return {
          name: category?.name || 'Unknown',
          count: cat._count.id,
          percentage: totalBusinesses > 0 ? (cat._count.id / totalBusinesses * 100) : 0
        }
      })
    )

    // Get area distribution
    const areaDistribution = await db.business.groupBy({
      by: ['areaId'],
      where: whereClause,
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      }
    })

    const areasWithNames = await Promise.all(
      areaDistribution.map(async (area) => {
        const areaData = await db.area.findUnique({
          where: { id: area.areaId }
        })
        return {
          name: areaData?.name || 'Unknown',
          count: area._count.id,
          percentage: totalBusinesses > 0 ? (area._count.id / totalBusinesses * 100) : 0
        }
      })
    )

    // Get weekly growth trends (last 8 weeks)
    const weeklyGrowth: Array<{
      week: string
      businesses: number
      growth: number
    }> = []
    
    for (let i = 7; i >= 0; i--) {
      const weekEnd = new Date()
      weekEnd.setDate(now.getDate() - (i * 7))
      
      const weekStart = new Date(weekEnd)
      weekStart.setDate(weekStart.getDate() - 7)
      
      const businesses = await db.business.count({
        where: {
          ...whereClause,
          firstSeen: {
            gte: weekStart,
            lt: weekEnd
          }
        }
      })

      const previousWeekStart = new Date(weekStart)
      previousWeekStart.setDate(previousWeekStart.getDate() - 7)
      
      const previousWeekBusinesses = await db.business.count({
        where: {
          ...whereClause,
          firstSeen: {
            gte: previousWeekStart,
            lt: weekStart
          }
        }
      })

      const growth = previousWeekBusinesses > 0 
        ? ((businesses - previousWeekBusinesses) / previousWeekBusinesses * 100)
        : 0

      weeklyGrowth.push({
        week: `Week of ${weekStart.toLocaleDateString()}`,
        businesses,
        growth: Math.round(growth * 10) / 10
      })
    }

    const reportData = {
      totalBusinesses,
      newThisWeek,
      newThisMonth,
      newThisYear,
      averageRating: avgRatingResult._avg.rating || 0,
      topCategories: categoriesWithNames.slice(0, 10),
      areaDistribution: areasWithNames.slice(0, 10),
      weeklyGrowth
    }

    return NextResponse.json(reportData)
  } catch (error) {
    console.error('Error generating report:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
