"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GooglePlacesIntegration } from "@/components/google-places-integration"
import { Building2, TrendingUp, MapPin, Star, Calendar, Users } from "lucide-react"

interface BusinessSummary {
  area: string
  category: string
  totalBusinesses: number
  newThisWeek: number
  newThisMonth: number
  avgRating: number
}

interface TopBusiness {
  id: string
  name: string
  category: string
  area: string
  reviewCount: number
  rating: number
  isNew: boolean
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedArea, setSelectedArea] = useState<string>("all")
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>("week")
  const [businessSummaries, setBusinessSummaries] = useState<BusinessSummary[]>([])
  const [topBusinesses, setTopBusinesses] = useState<TopBusiness[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchDashboardData()
    }
  }, [session, selectedArea, selectedTimeframe])

  const fetchDashboardData = async () => {
    setIsLoading(true)
    try {
      // Mock data for now - will be replaced with actual API calls
      const mockSummaries: BusinessSummary[] = [
        { area: "Sleman", category: "Restaurant", totalBusinesses: 45, newThisWeek: 5, newThisMonth: 12, avgRating: 4.2 },
        { area: "Sleman", category: "Hotel", totalBusinesses: 23, newThisWeek: 2, newThisMonth: 4, avgRating: 4.5 },
        { area: "Sleman", category: "Gym", totalBusinesses: 18, newThisWeek: 3, newThisMonth: 6, avgRating: 4.0 },
        { area: "Gunung Kidul", category: "Restaurant", totalBusinesses: 32, newThisWeek: 4, newThisMonth: 8, avgRating: 4.1 },
        { area: "Gunung Kidul", category: "Hotel", totalBusinesses: 15, newThisWeek: 1, newThisMonth: 3, avgRating: 4.3 },
        { area: "Gunung Kidul", category: "Gym", totalBusinesses: 8, newThisWeek: 1, newThisMonth: 2, avgRating: 3.9 },
        { area: "Godean", category: "Restaurant", totalBusinesses: 28, newThisWeek: 3, newThisMonth: 7, avgRating: 4.0 },
        { area: "Godean", category: "Hotel", totalBusinesses: 12, newThisWeek: 1, newThisMonth: 2, avgRating: 4.4 },
        { area: "Godean", category: "Gym", totalBusinesses: 14, newThisWeek: 2, newThisMonth: 4, avgRating: 4.1 }
      ]

      const mockTopBusinesses: TopBusiness[] = [
        { id: "1", name: "Warung Nasi Padang Sederhana", category: "Restaurant", area: "Sleman", reviewCount: 28, rating: 4.5, isNew: true },
        { id: "2", name: "Hotel Malioboro Suite", category: "Hotel", area: "Sleman", reviewCount: 25, rating: 4.7, isNew: true },
        { id: "3", name: "FitZone Gym Center", category: "Gym", area: "Godean", reviewCount: 22, rating: 4.2, isNew: true },
        { id: "4", name: "Bakmi Jawa Mbah Gito", category: "Restaurant", area: "Gunung Kidul", reviewCount: 20, rating: 4.3, isNew: true },
        { id: "5", name: "Villa Beach Resort", category: "Hotel", area: "Gunung Kidul", reviewCount: 18, rating: 4.6, isNew: false }
      ]

      setBusinessSummaries(mockSummaries)
      setTopBusinesses(mockTopBusinesses)
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredSummaries = selectedArea === "all"
    ? businessSummaries
    : businessSummaries.filter(s => s.area === selectedArea)

  const totalNewThisWeek = filteredSummaries.reduce((sum, s) => sum + s.newThisWeek, 0)
  const totalNewThisMonth = filteredSummaries.reduce((sum, s) => sum + s.newThisMonth, 0)
  const totalBusinesses = filteredSummaries.reduce((sum, s) => sum + s.totalBusinesses, 0)

  if (status === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Business Monitor Dashboard</h1>
          <p className="text-muted-foreground">Monitor new businesses in your area</p>
        </div>
        <div className="flex gap-4">
          <Select value={selectedArea} onValueChange={setSelectedArea}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select area" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Areas</SelectItem>
              <SelectItem value="Sleman">Sleman</SelectItem>
              <SelectItem value="Gunung Kidul">Gunung Kidul</SelectItem>
              <SelectItem value="Godean">Godean</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Businesses</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBusinesses}</div>
            <p className="text-xs text-muted-foreground">Active businesses in selected area</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New This Week</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">+{totalNewThisWeek}</div>
            <p className="text-xs text-muted-foreground">New businesses detected</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">+{totalNewThisMonth}</div>
            <p className="text-xs text-muted-foreground">Monthly new businesses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredSummaries.length > 0
                ? (filteredSummaries.reduce((sum, s) => sum + s.avgRating, 0) / filteredSummaries.length).toFixed(1)
                : "0.0"
              }
            </div>
            <p className="text-xs text-muted-foreground">Average rating</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="top-businesses">Top Businesses</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="google-places">Google Places</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {filteredSummaries.map((summary, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{summary.area}</CardTitle>
                      <CardDescription>{summary.category}</CardDescription>
                    </div>
                    <Badge variant="secondary">{summary.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total:</span>
                      <span className="font-medium">{summary.totalBusinesses}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">This Week:</span>
                      <span className="font-medium text-green-600">+{summary.newThisWeek}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">This Month:</span>
                      <span className="font-medium text-blue-600">+{summary.newThisMonth}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Avg Rating:</span>
                      <span className="font-medium">{summary.avgRating.toFixed(1)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="top-businesses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top New Businesses This Month</CardTitle>
              <CardDescription>Businesses with the most reviews in the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topBusinesses.map((business, index) => (
                  <div key={business.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-medium">{business.name}</h3>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Badge variant="outline">{business.category}</Badge>
                          <span>•</span>
                          <span className="flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            {business.area}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{business.rating}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">{business.reviewCount} reviews</div>
                      </div>
                      {business.isNew && <Badge className="bg-green-500">New</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Business Growth Trend</CardTitle>
                <CardDescription>New businesses detected over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart placeholder - Will be implemented with actual data
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Distribution</CardTitle>
                <CardDescription>Breakdown by business category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart placeholder - Will be implemented with actual data
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="google-places" className="space-y-4">
          <GooglePlacesIntegration />
        </TabsContent>
      </Tabs>
    </div>
  )
}