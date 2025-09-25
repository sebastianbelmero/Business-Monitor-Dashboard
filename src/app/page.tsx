"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, TrendingUp, MapPin, Star } from "lucide-react"

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (session) {
      router.push("/dashboard")
    }
  }, [session, router])

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (session) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Business Monitor
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Monitor new businesses on Google Maps with real-time analytics and insights. 
            Track restaurant, hotel, and gym openings across multiple areas.
          </p>
          <Button size="lg" onClick={() => router.push("/login")} className="text-lg px-8 py-3">
            Get Started
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="text-center">
            <CardHeader>
              <Building2 className="h-12 w-12 mx-auto text-blue-600 mb-4" />
              <CardTitle>Business Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Monitor new business openings across multiple areas and categories
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <TrendingUp className="h-12 w-12 mx-auto text-green-600 mb-4" />
              <CardTitle>Real-time Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Get insights into business trends and growth patterns
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <MapPin className="h-12 w-12 mx-auto text-red-600 mb-4" />
              <CardTitle>Location Intelligence</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Track businesses by area with interactive maps and heatmaps
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Star className="h-12 w-12 mx-auto text-yellow-600 mb-4" />
              <CardTitle>Review Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Monitor review spikes and customer sentiment changes
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-center mb-8">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold mb-4">Smart Detection</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Identifies new businesses based on review spikes</li>
                <li>• Detects "Recently opened" labels</li>
                <li>• Tracks new photo uploads</li>
                <li>• Monitors first appearance in database</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4">Comprehensive Monitoring</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Multi-area support (Sleman, Gunung Kidul, Godean)</li>
                <li>• Category-based tracking (Restaurant, Hotel, Gym)</li>
                <li>• Adjustable search radius</li>
                <li>• Weekly and monthly trend analysis</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}