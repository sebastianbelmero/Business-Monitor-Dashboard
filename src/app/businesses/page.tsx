"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Star, 
  MapPin, 
  Phone, 
  Globe,
  Building2,
  TrendingUp,
  Calendar
} from "lucide-react"
import { toast } from "sonner"

interface Business {
  id: string
  name: string
  description?: string
  address?: string
  phone?: string
  website?: string
  rating?: number
  totalReviews: number
  priceLevel?: number
  status: string
  firstSeen: string
  lastUpdated: string
  area: {
    name: string
  }
  category: {
    name: string
    icon?: string
    color?: string
  }
}

export default function BusinessesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedArea, setSelectedArea] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [sortBy, setSortBy] = useState("name")
  const [sortOrder, setSortOrder] = useState("asc")
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null)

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

  const fetchBusinesses = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/businesses")
      if (response.ok) {
        const data = await response.json()
        setBusinesses(data)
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
    const matchesSearch = business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         business.address?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesArea = selectedArea === "all" || business.area.name === selectedArea
    const matchesCategory = selectedCategory === "all" || business.category.name === selectedCategory
    const matchesStatus = selectedStatus === "all" || business.status === selectedStatus
    
    return matchesSearch && matchesArea && matchesCategory && matchesStatus
  })

  const sortedBusinesses = [...filteredBusinesses].sort((a, b) => {
    let aValue: any = a[sortBy as keyof Business]
    let bValue: any = b[sortBy as keyof Business]
    
    if (sortBy === "area") {
      aValue = a.area.name
      bValue = b.area.name
    } else if (sortBy === "category") {
      aValue = a.category.name
      bValue = b.category.name
    }
    
    if (typeof aValue === "string") {
      return sortOrder === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
    }
    
    return sortOrder === "asc" ? aValue - bValue : bValue - aValue
  })

  const exportToCSV = () => {
    const headers = ["Name", "Address", "Area", "Category", "Rating", "Reviews", "Status", "First Seen", "Last Updated"]
    const csvContent = [
      headers.join(","),
      ...sortedBusinesses.map(business => [
        business.name,
        business.address || "",
        business.area.name,
        business.category.name,
        business.rating || "",
        business.totalReviews,
        business.status,
        business.firstSeen,
        business.lastUpdated
      ].join(","))
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "businesses.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const renderPriceLevel = (level?: number) => {
    if (!level) return null
    return "$".repeat(level)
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
          <h1 className="text-3xl font-bold">Business Directory</h1>
          <p className="text-muted-foreground">Browse and manage all monitored businesses</p>
        </div>
        <Button onClick={exportToCSV} className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search businesses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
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
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="rating">Rating</SelectItem>
                <SelectItem value="totalReviews">Reviews</SelectItem>
                <SelectItem value="area">Area</SelectItem>
                <SelectItem value="category">Category</SelectItem>
                <SelectItem value="firstSeen">First Seen</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Business Table */}
      <Card>
        <CardHeader>
          <CardTitle>Businesses ({sortedBusinesses.length})</CardTitle>
          <CardDescription>
            Showing {sortedBusinesses.length} of {businesses.length} businesses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedBusinesses.map((business) => (
                  <TableRow key={business.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{business.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {business.address?.substring(0, 50)}...
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{business.area.name}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge style={{ backgroundColor: business.category.color }}>
                        {business.category.icon} {business.category.name}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{business.rating || "N/A"}</span>
                        <span className="text-muted-foreground">({business.totalReviews})</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={business.status === "ACTIVE" ? "default" : "secondary"}>
                        {business.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedBusiness(business)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>{selectedBusiness?.name}</DialogTitle>
                            <DialogDescription>
                              Business details and information
                            </DialogDescription>
                          </DialogHeader>
                          {selectedBusiness && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Address</label>
                                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                                    <MapPin className="h-4 w-4" />
                                    {selectedBusiness.address || "N/A"}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Phone</label>
                                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                                    <Phone className="h-4 w-4" />
                                    {selectedBusiness.phone || "N/A"}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Website</label>
                                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                                    <Globe className="h-4 w-4" />
                                    {selectedBusiness.website ? (
                                      <a href={selectedBusiness.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                        Visit Website
                                      </a>
                                    ) : "N/A"}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Price Level</label>
                                  <p className="text-sm text-muted-foreground">
                                    {renderPriceLevel(selectedBusiness.priceLevel) || "N/A"}
                                  </p>
                                </div>
                              </div>
                              <div className="grid grid-cols-3 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Rating</label>
                                  <p className="text-lg font-semibold flex items-center gap-1">
                                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                                    {selectedBusiness.rating || "N/A"}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Total Reviews</label>
                                  <p className="text-lg font-semibold">{selectedBusiness.totalReviews}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Status</label>
                                  <Badge variant={selectedBusiness.status === "ACTIVE" ? "default" : "secondary"}>
                                    {selectedBusiness.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">First Seen</label>
                                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    {new Date(selectedBusiness.firstSeen).toLocaleDateString()}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Last Updated</label>
                                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                                    <TrendingUp className="h-4 w-4" />
                                    {new Date(selectedBusiness.lastUpdated).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}