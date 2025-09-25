"use client"

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { 
  MapPin, 
  Filter, 
  Layers, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  Building2,
  Star,
  Phone,
  Globe
} from "lucide-react"
import { toast } from "sonner"

interface Business {
  id: string
  name: string
  address?: string
  phone?: string
  website?: string
  rating?: number
  totalReviews: number
  latitude?: number
  longitude?: number
  status: string
  area: {
    name: string
  }
  category: {
    name: string
    icon?: string
    color?: string
  }
}

interface MapMarker {
  id: string
  position: {
    lat: number
    lng: number
  }
  title: string
  business: Business
}

export default function MapsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const mapRef = useRef<HTMLDivElement>(null)
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedArea, setSelectedArea] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [map, setMap] = useState<any>(null)
  const [markers, setMarkers] = useState<any[]>([])
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchBusinesses()
    }
  }, [session])

  useEffect(() => {
    if (businesses.length > 0 && mapLoaded) {
      initializeMap()
    }
  }, [businesses, mapLoaded])

  useEffect(() => {
    // Load Google Maps script
    const loadGoogleMaps = () => {
      if (typeof window !== 'undefined' && !window.google) {
        const script = document.createElement('script')
        script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`
        script.async = true
        script.onload = () => {
          setMapLoaded(true)
        }
        document.head.appendChild(script)
      } else if (window.google) {
        setMapLoaded(true)
      }
    }

    loadGoogleMaps()
  }, [])

  const fetchBusinesses = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/businesses")
      if (response.ok) {
        const data = await response.json()
        setBusinesses(data.filter(b => b.latitude && b.longitude))
      } else {
        toast.error("Failed to fetch businesses")
      }
    } catch (error) {
      console.error("Error fetching businesses:", error)
      toast.error("Failed to fetch businesses")
    } finally {
      setLoading(false)
    }
  }

  const filteredBusinesses = businesses.filter(business => {
    const matchesArea = selectedArea === "all" || business.area.name === selectedArea
    const matchesCategory = selectedCategory === "all" || business.category.name === selectedCategory
    const matchesStatus = selectedStatus === "all" || business.status === selectedStatus
    
    return matchesArea && matchesCategory && matchesStatus
  })

  const initializeMap = () => {
    if (!mapRef.current || !window.google) return

    // Default center (Indonesia coordinates)
    const center = { lat: -7.7956, lng: 110.3695 }

    const mapInstance = new window.google.maps.Map(mapRef.current, {
      zoom: 10,
      center: center,
      styles: [
        {
          featureType: "poi",
          elementType: "labels",
          stylers: [{ visibility: "off" }]
        }
      ]
    })

    setMap(mapInstance)

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null))
    setMarkers([])

    // Add markers for businesses
    const newMarkers = filteredBusinesses.map(business => {
      const marker = new window.google.maps.Marker({
        position: { lat: business.latitude!, lng: business.longitude! },
        map: mapInstance,
        title: business.name,
        icon: {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="${business.category.color || '#3b82f6'}" stroke="white" stroke-width="2"/>
              <text x="16" y="20" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${business.category.icon || '📍'}</text>
            </svg>
          `)}`,
          scaledSize: new window.google.maps.Size(32, 32)
        }
      })

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 10px; max-width: 300px;">
            <h3 style="margin: 0 0 10px 0; font-weight: bold;">${business.name}</h3>
            <p style="margin: 0 0 5px 0; color: #666;">${business.address || 'No address available'}</p>
            <div style="display: flex; align-items: center; gap: 10px; margin: 10px 0;">
              <span style="display: flex; align-items: center; gap: 2px;">
                ⭐ ${business.rating || 'N/A'} (${business.totalReviews})
              </span>
              <span style="background: ${business.category.color}; color: white; padding: 2px 6px; border-radius: 4px; font-size: 12px;">
                ${business.category.icon} ${business.category.name}
              </span>
            </div>
            <div style="display: flex; gap: 5px;">
              ${business.phone ? `<span>📞 ${business.phone}</span>` : ''}
              ${business.website ? `<a href="${business.website}" target="_blank" style="color: #3b82f6;">🌐 Website</a>` : ''}
            </div>
            <button onclick="window.selectBusiness('${business.id}')" style="margin-top: 10px; padding: 5px 10px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer;">
              View Details
            </button>
          </div>
        `
      })

      marker.addListener('click', () => {
        infoWindow.open(mapInstance, marker)
      })

      return marker
    })

    setMarkers(newMarkers)

    // Make selectBusiness function available globally
    (window as any).selectBusiness = (businessId: string) => {
      const business = businesses.find(b => b.id === businessId)
      if (business) {
        setSelectedBusiness(business)
      }
    }

    // Fit map to show all markers
    if (newMarkers.length > 0) {
      const bounds = new window.google.maps.LatLngBounds()
      newMarkers.forEach(marker => {
        bounds.extend(marker.getPosition())
      })
      mapInstance.fitBounds(bounds)
    }
  }

  const handleZoomIn = () => {
    if (map) {
      map.setZoom(map.getZoom() + 1)
    }
  }

  const handleZoomOut = () => {
    if (map) {
      map.setZoom(map.getZoom() - 1)
    }
  }

  const handleReset = () => {
    if (map) {
      map.setCenter({ lat: -7.7956, lng: 110.3695 })
      map.setZoom(10)
    }
  }

  if (status === "loading" || loading) {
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
          <h1 className="text-3xl font-bold">Business Maps</h1>
          <p className="text-muted-foreground">Interactive map showing all monitored businesses</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleZoomIn}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleZoomOut}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={selectedArea} onValueChange={setSelectedArea}>
              <SelectTrigger>
                <SelectValue placeholder="Select area" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Areas</SelectItem>
                <SelectItem value="Sleman">Sleman</SelectItem>
                <SelectItem value="Gunung Kidul">Gunung Kidul</SelectItem>
                <SelectItem value="Godean">Godean</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Restaurant">Restaurant</SelectItem>
                <SelectItem value="Hotel">Hotel</SelectItem>
                <SelectItem value="Gym">Gym</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
                <SelectItem value="PERMANENTLY_CLOSED">Permanently Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Map and Business Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Business Locations
              </CardTitle>
              <CardDescription>
                Showing {filteredBusinesses.length} businesses on map
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                ref={mapRef} 
                className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center"
              >
                {!mapLoaded && (
                  <div className="text-center">
                    <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-500">Loading map...</p>
                    <p className="text-sm text-gray-400">Make sure Google Maps API is configured</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Business Details */}
        <div className="space-y-4">
          {/* Legend */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5" />
                Legend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-red-500"></div>
                  <span className="text-sm">Restaurant</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                  <span className="text-sm">Hotel</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-green-500"></div>
                  <span className="text-sm">Gym</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Selected Business Details */}
          {selectedBusiness && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Business Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold">{selectedBusiness.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedBusiness.address}</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge style={{ backgroundColor: selectedBusiness.category.color }}>
                      {selectedBusiness.category.icon} {selectedBusiness.category.name}
                    </Badge>
                    <Badge variant="outline">{selectedBusiness.area.name}</Badge>
                  </div>

                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{selectedBusiness.rating || 'N/A'}</span>
                    <span className="text-muted-foreground">({selectedBusiness.totalReviews} reviews)</span>
                  </div>

                  <div className="space-y-1 text-sm">
                    {selectedBusiness.phone && (
                      <div className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        <span>{selectedBusiness.phone}</span>
                      </div>
                    )}
                    {selectedBusiness.website && (
                      <div className="flex items-center gap-1">
                        <Globe className="h-3 w-3" />
                        <a href={selectedBusiness.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          Visit Website
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <Badge variant={selectedBusiness.status === "ACTIVE" ? "default" : "secondary"}>
                      {selectedBusiness.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Map Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total Businesses:</span>
                  <span className="font-medium">{filteredBusinesses.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active:</span>
                  <span className="font-medium text-green-600">
                    {filteredBusinesses.filter(b => b.status === "ACTIVE").length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Closed:</span>
                  <span className="font-medium text-red-600">
                    {filteredBusinesses.filter(b => b.status !== "ACTIVE").length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}