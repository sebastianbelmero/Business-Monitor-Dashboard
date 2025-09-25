import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const timeframe = searchParams.get('timeframe') || 'week'
    const area = searchParams.get('area') || 'all'

    // Calculate date ranges based on timeframe
    const now = new Date()
    let startDate: Date
    let monthStart: Date

    switch (timeframe) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
      case 'quarter':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        break
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        break
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    }

    monthStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Build where clause
    const where: any = {}
    if (area !== 'all') {
      where.area = {
        name: area
      }
    }

    // Get total businesses
    const totalBusinesses = await db.business.count({ where })

    // Get new businesses this week
    const newThisWeek = await db.business.count({
      where: {
        ...where,
        firstSeen: {
          gte: startDate
        }
      }
    })

    // Get new businesses this month
    const newThisMonth = await db.business.count({
      where: {
        ...where,
        firstSeen: {
          gte: monthStart
        }
      }
    })

    // Get average rating and total reviews
    const stats = await db.business.aggregate({
      where,
      _avg: {
        rating: true
      },
      _sum: {
        totalReviews: true
      }
    })

    // Get area statistics
    const areaStats = await db.business.groupBy({
      by: ['areaId'],
      where: {
        ...where,
        firstSeen: {
          gte: monthStart
        }
      },
      _count: {
        id: true
      },
      _avg: {
        rating: true
      }
    })

    // Get area details
    const areaDetails = await db.area.findMany({
      where: area !== 'all' ? { name: area } : {},
      include: {
        businesses: {
          where: {
            firstSeen: {
              gte: monthStart
            }
          }
        }
      }
    })

    const areaStatsData = areaDetails.map(areaDetail => ({
      area: areaDetail.name,
      totalBusinesses: areaDetail.businesses.length,
      newThisWeek: areaDetail.businesses.filter(b => new Date(b.firstSeen) >= startDate).length,
      newThisMonth: areaDetail.businesses.length,
      avgRating: areaDetail.businesses.reduce((sum, b) => sum + (b.rating || 0), 0) / areaDetail.businesses.length || 0
    }))

    // Get category statistics
    const categoryStats = await db.business.groupBy({
      by: ['categoryId'],
      where: {
        ...where,
        firstSeen: {
          gte: monthStart
        }
      },
      _count: {
        id: true
      },
      _avg: {
        rating: true
      }
    })

    // Get category details
    const categoryDetails = await db.category.findMany({
      include: {
        businesses: {
          where: {
            ...where,
            firstSeen: {
              gte: monthStart
            }
          }
        }
      }
    })

    const categoryStatsData = categoryDetails.map(categoryDetail => ({
      category: categoryDetail.name,
      totalBusinesses: categoryDetail.businesses.length,
      newThisWeek: categoryDetail.businesses.filter(b => new Date(b.firstSeen) >= startDate).length,
      newThisMonth: categoryDetail.businesses.length,
      avgRating: categoryDetail.businesses.reduce((sum, b) => sum + (b.rating || 0), 0) / categoryDetail.businesses.length || 0
    }))

    // Get top businesses
    const topBusinesses = await db.business.findMany({
      where,
      include: {
        area: true,
        category: true,
        reviews: {
          where: {
            time: {
              gte: startDate
            }
          }
        }
      },
      orderBy: [
        { rating: 'desc' },
        { totalReviews: 'desc' }
      ],
      take: 10
    })

    const topBusinessesData = topBusinesses.map(business => ({
      id: business.id,
      name: business.name,
      area: business.area.name,
      category: business.category.name,
      rating: business.rating || 0,
      totalReviews: business.totalReviews,
      reviewGrowth: business.reviews.length > 0 
        ? Math.round((business.reviews.length / business.totalReviews) * 100)
        : 0
    }))

    return NextResponse.json({
      totalBusinesses,
      newThisWeek,
      newThisMonth,
      avgRating: stats._avg.rating || 0,
      totalReviews: stats._sum.totalReviews || 0,
      areaStats: areaStatsData,
      categoryStats: categoryStatsData,
      topBusinesses: topBusinessesData
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}