"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts"
import { TrendingUp, MapPin, Calendar, BarChart3, PieChart as PieChartIcon, Activity } from "lucide-react"

interface ChartData {
  name: string
  value: number
  fill?: string
}

interface TimeSeriesData {
  date: string
  Sleman: number
  "Gunung Kidul": number
  Godean: number
}

interface CategoryData {
  name: string
  Restaurant: number
  Hotel: number
  Gym: number
}

export default function StatisticsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedArea, setSelectedArea] = useState<string>("all")
  const [selectedPeriod, setSelectedPeriod] = useState<string>("month")
  const [isLoading, setIsLoading] = useState(true)

  // Mock data for charts
  const [categoryData, setCategoryData] = useState<ChartData[]>([])
  const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesData[]>([])
  const [areaComparisonData, setAreaComparisonData] = useState<CategoryData[]>([])
  const [topBusinessesData, setTopBusinessesData] = useState<ChartData[]>([])

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchStatisticsData()
    }
  }, [session, selectedArea, selectedPeriod])

  const fetchStatisticsData = async () => {
    setIsLoading(true)
    try {
      // Mock data for charts
      const mockCategoryData: ChartData[] = [
        { name: "Restaurant", value: 105, fill: "#ef4444" },
        { name: "Hotel", value: 50, fill: "#3b82f6" },
        { name: "Gym", value: 40, fill: "#10b981" }
      ]

      const mockTimeSeriesData: TimeSeriesData[] = [
        { date: "Sep 1", Sleman: 3, "Gunung Kidul": 2, Godean: 1 },
        { date: "Sep 8", Sleman: 5, "Gunung Kidul": 3, Godean: 2 },
        { date: "Sep 15", Sleman: 8, "Gunung Kidul": 4, Godean: 3 },
        { date: "Sep 22", Sleman: 12, "Gunung Kidul": 6, Godean: 5 },
        { date: "Sep 29", Sleman: 15, "Gunung Kidul": 8, Godean: 7 }
      ]

      const mockAreaComparisonData: CategoryData[] = [
        { name: "Sleman", Restaurant: 45, Hotel: 23, Gym: 18 },
        { name: "Gunung Kidul", Restaurant: 32, Hotel: 15, Gym: 8 },
        { name: "Godean", Restaurant: 28, Hotel: 12, Gym: 14 }
      ]

      const mockTopBusinessesData: ChartData[] = [
        { name: "Warung Nasi Padang", value: 28, fill: "#f59e0b" },
        { name: "Hotel Malioboro", value: 25, fill: "#3b82f6" },
        { name: "FitZone Gym", value: 22, fill: "#10b981" },
        { name: "Bakmi Jawa", value: 20, fill: "#ef4444" },
        { name: "Villa Beach", value: 18, fill: "#8b5cf6" }
      ]

      setCategoryData(mockCategoryData)
      setTimeSeriesData(mockTimeSeriesData)
      setAreaComparisonData(mockAreaComparisonData)
      setTopBusinessesData(mockTopBusinessesData)
    } catch (error) {
      console.error("Error fetching statistics data:", error)
    } finally {
      setIsLoading(false)
    }
  }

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
          <h1 className="text-3xl font-bold">Statistics & Analytics</h1>
          <p className="text-muted-foreground">Detailed insights and trends</p>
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
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Last Week</SelectItem>
              <SelectItem value="month">Last Month</SelectItem>
              <SelectItem value="quarter">Last Quarter</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
          <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5" />
                  Business Distribution by Category
                </CardTitle>
                <CardDescription>Breakdown of businesses by category</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Top Businesses by Reviews
                </CardTitle>
                <CardDescription>Businesses with the most reviews this month</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topBusinessesData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={100} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Key Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">195</div>
                  <div className="text-sm text-muted-foreground">Total Businesses</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">+30</div>
                  <div className="text-sm text-muted-foreground">New This Month</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">4.2</div>
                  <div className="text-sm text-muted-foreground">Avg Rating</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">1,247</div>
                  <div className="text-sm text-muted-foreground">Total Reviews</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Business Growth Trend
              </CardTitle>
              <CardDescription>New businesses detected over time by area</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="Sleman" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="Gunung Kidul" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="Godean" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Weekly Growth Pattern
              </CardTitle>
              <CardDescription>Weekly business openings trend</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="Sleman" stroke="#ef4444" strokeWidth={2} />
                  <Line type="monotone" dataKey="Gunung Kidul" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="Godean" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Area Comparison by Category</CardTitle>
              <CardDescription>Business distribution across areas and categories</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={areaComparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Restaurant" fill="#ef4444" />
                  <Bar dataKey="Hotel" fill="#3b82f6" />
                  <Bar dataKey="Gym" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Sleman Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Total Businesses:</span>
                    <Badge>86</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>New This Month:</span>
                    <Badge className="bg-green-500">+15</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Rating:</span>
                    <Badge variant="outline">4.2</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gunung Kidul Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Total Businesses:</span>
                    <Badge>55</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>New This Month:</span>
                    <Badge className="bg-green-500">+8</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Rating:</span>
                    <Badge variant="outline">4.1</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Godean Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Total Businesses:</span>
                    <Badge>54</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>New This Month:</span>
                    <Badge className="bg-green-500">+7</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Rating:</span>
                    <Badge variant="outline">4.0</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="heatmap" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Business Location Heatmap
              </CardTitle>
              <CardDescription>Geographic distribution of new businesses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-gray-100 rounded-lg p-8 text-center">
                  <div className="text-muted-foreground mb-4">
                    Interactive Google Maps Heatmap
                  </div>
                  <div className="text-sm text-muted-foreground mb-4">
                    This would show a Google Maps embed with heatmap overlay showing business density
                  </div>
                  <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                    <div className="text-center">
                      <div className="w-4 h-4 bg-red-500 rounded mx-auto mb-2"></div>
                      <div className="text-xs">High Density</div>
                    </div>
                    <div className="text-center">
                      <div className="w-4 h-4 bg-yellow-500 rounded mx-auto mb-2"></div>
                      <div className="text-xs">Medium Density</div>
                    </div>
                    <div className="text-center">
                      <div className="w-4 h-4 bg-green-500 rounded mx-auto mb-2"></div>
                      <div className="text-xs">Low Density</div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Hotspots</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Sleman City Center - 12 new businesses</li>
                      <li>• Malioboro Area - 8 new businesses</li>
                      <li>• Godean Market - 6 new businesses</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Emerging Areas</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Gunung Kidul Beach - 5 new businesses</li>
                      <li>• Northern Sleman - 4 new businesses</li>
                      <li>• Eastern Godean - 3 new businesses</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}