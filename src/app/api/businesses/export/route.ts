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
    const category = searchParams.get("category")
    const status = searchParams.get("status")
    const format = searchParams.get("format") || "csv"

    // Build where clause for filtering
    const where: any = {}
    
    if (area && area !== "all") {
      where.area = {
        name: area
      }
    }
    
    if (category && category !== "all") {
      where.category = {
        name: category
      }
    }
    
    if (status && status !== "all") {
      where.status = status
    }

    // Fetch businesses with related data
    const businesses = await db.business.findMany({
      where,
      include: {
        area: true,
        category: true,
        snapshots: {
          orderBy: { snapshotDate: "desc" },
          take: 1
        }
      },
      orderBy: { firstSeen: "desc" }
    })

    if (format === "csv") {
      // Generate CSV content
      const headers = [
        "ID",
        "Place ID",
        "Name",
        "Category",
        "Area",
        "Address",
        "Phone",
        "Website",
        "Latitude",
        "Longitude",
        "Rating",
        "Total Reviews",
        "Price Level",
        "Status",
        "First Seen",
        "Last Updated",
        "Latest Snapshot Rating",
        "Latest Snapshot Reviews",
        "Review Spike",
        "Recently Opened",
        "New Photos",
        "Low Review Count"
      ]

      const csvContent = [
        headers.join(","),
        ...businesses.map(business => {
          const latestSnapshot = business.snapshots[0]
          return [
            business.id,
            `"${business.placeId}"`,
            `"${business.name}"`,
            `"${business.category.name}"`,
            `"${business.area.name}"`,
            `"${business.address || ""}"`,
            `"${business.phone || ""}"`,
            `"${business.website || ""}"`,
            business.latitude || "",
            business.longitude || "",
            business.rating || "",
            business.totalReviews,
            business.priceLevel || "",
            business.status,
            business.firstSeen.toISOString().split('T')[0],
            business.lastUpdated.toISOString().split('T')[0],
            latestSnapshot?.rating || "",
            latestSnapshot?.totalReviews || "",
            latestSnapshot?.reviewSpike ? "YES" : "NO",
            latestSnapshot?.isRecentlyOpened ? "YES" : "NO",
            latestSnapshot?.hasNewPhotos ? "YES" : "NO",
            latestSnapshot?.lowReviewCount ? "YES" : "NO"
          ].join(",")
        })
      ].join("\n")

      // Return CSV file
      return new NextResponse(csvContent, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="businesses_export_${new Date().toISOString().split('T')[0]}.csv"`
        }
      })
    } else {
      // Return JSON format
      return NextResponse.json({
        businesses,
        exportDate: new Date().toISOString(),
        totalRecords: businesses.length
      })
    }
  } catch (error) {
    console.error("Error exporting businesses:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}