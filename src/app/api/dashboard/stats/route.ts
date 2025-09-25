import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const area = searchParams.get("area")
    const timeframe = searchParams.get("timeframe") || "week"

    // Calculate date range based on timeframe
    const now = new Date()
    let startDate: Date
    let previousStartDate: Date

    if (timeframe === "week") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      previousStartDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      previousStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    }

    // Build where clause for area filtering
    const where: any = {}
    if (area && area !== "all") {
      where.area = {
        name: area
      }
    }

    // Get businesses count by area and category
    const businessesByAreaCategory = await db.business.findMany({
      where,
      include: {
        area: true,
        category: true
      }
    })

    // Get new businesses in current period
    const newBusinessesCurrent = await db.business.count({
      where: {
        ...where,
        firstSeen: {
          gte: startDate
        }
      }
    })

    // Get new businesses in previous period
    const newBusinessesPrevious = await db.business.count({
      where: {
        ...where,
        firstSeen: {
          gte: previousStartDate,
          lt: startDate
        }
      }
    })

    // Get total businesses
    const totalBusinesses = await db.business.count({ where })

    // Get average rating
    const ratingStats = await db.business.aggregate({
      where: {
        ...where,
        rating: { not: null }
      },
      _avg: {
        rating: true
      }
    })

    // Group businesses by area and category
    const groupedData = businessesByAreaCategory.reduce((acc, business) => {
      const areaName = business.area.name
      const categoryName = business.category.name
      
      if (!acc[areaName]) {
        acc[areaName] = {}
      }
      
      if (!acc[areaName][categoryName]) {
        acc[areaName][categoryName] = {
          total: 0,
          newThisWeek: 0,
          newThisMonth: 0,
          ratings: []
        }
      }
      
      acc[areaName][categoryName].total++
      
      if (business.firstSeen >= startDate) {
        acc[areaName][categoryName].newThisWeek++
      }
      
      if (business.firstSeen >= new Date(now.getFullYear(), now.getMonth(), 1)) {
        acc[areaName][categoryName].newThisMonth++
      }
      
      if (business.rating) {
        acc[areaName][categoryName].ratings.push(business.rating)
      }
      
      return acc
    }, {} as any)

    // Calculate averages and format the data
    const summaries = []
    for (const [areaName, categories] of Object.entries(groupedData)) {
      for (const [categoryName, data] of Object.entries(categories as any)) {
        const avgRating = data.ratings.length > 0 
          ? data.ratings.reduce((sum: number, rating: number) => sum + rating, 0) / data.ratings.length 
          : 0
        
        summaries.push({
          area: areaName,
          category: categoryName,
          totalBusinesses: data.total,
          newThisWeek: data.newThisWeek,
          newThisMonth: data.newThisMonth,
          avgRating: Math.round(avgRating * 10) / 10
        })
      }
    }

    // Get top businesses by reviews
    const topBusinesses = await db.business.findMany({
      where: {
        ...where,
        firstSeen: {
          gte: new Date(now.getFullYear(), now.getMonth(), 1)
        }
      },
      include: {
        area: true,
        category: true
      },
      orderBy: {
        totalReviews: "desc"
      },
      take: 10
    })

    // Calculate growth rate
    const growthRate = newBusinessesPrevious > 0 
      ? ((newBusinessesCurrent - newBusinessesPrevious) / newBusinessesPrevious) * 100 
      : 0

    return NextResponse.json({
      summaries,
      topBusinesses: topBusinesses.map(business => ({
        id: business.id,
        name: business.name,
        category: business.category.name,
        area: business.area.name,
        reviewCount: business.totalReviews,
        rating: business.rating || 0,
        isNew: business.firstSeen >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      })),
      stats: {
        totalBusinesses,
        newThisPeriod: newBusinessesCurrent,
        growthRate: Math.round(growthRate * 100) / 100,
        avgRating: ratingStats._avg.rating || 0
      }
    })
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}