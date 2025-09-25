"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { GooglePlacesIntegration } from "@/components/google-places-integration"
import { 
  Globe, 
  Search, 
  Download, 
  Upload, 
  Settings, 
  MapPin, 
  Building2,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock
} from "lucide-react"
import { toast } from "sonner"

interface SearchConfig {
  area: string
  category: string
  radius: number
  keywords: string[]
}

interface ImportJob {
  id: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  area: string
  category: string
  total: number
  processed: number
  progress: number
  startedAt: string
  completedAt?: string
  error?: string
}

interface SearchResult {
  placeId: string
  name: string
  address: string
  rating?: number
  totalReviews: number
  category: string
  isNew: boolean
  coordinates: {
    lat: number
    lng: number
  }
}

export default function GooglePlacesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("search")
  const [searchConfig, setSearchConfig] = useState<SearchConfig>({
    area: "",
    category: "",
    radius: 5000,
    keywords: []
  })
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [importJobs, setImportJobs] = useState<ImportJob[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [newKeyword, setNewKeyword] = useState("")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchImportJobs()
    }
  }, [session])

  const fetchImportJobs = async () => {
    try {
      const response = await fetch('/api/google-places/jobs')
      if (response.ok) {
        const jobs = await response.json()
        setImportJobs(jobs)
      }
    } catch (error) {
      console.error('Error fetching import jobs:', error)
    }
  }

  const handleSearch = async () => {
    if (!searchConfig.area || !searchConfig.category) {
      toast.error("Please select area and category")
      return
    }

    setIsSearching(true)
    try {
      const response = await fetch('/api/google-places/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(searchConfig)
      })

      if (!response.ok) {
        throw new Error('Search failed')
      }

      const results = await response.json()
      setSearchResults(results)
      toast.success(`Found ${results.length} places`)
    } catch (error) {
      console.error('Error searching places:', error)
      toast.error("Search failed")
    } finally {
      setIsSearching(false)
    }
  }

  const handleImport = async (placeIds?: string[]) => {
    const ids = placeIds || searchResults.map(r => r.placeId)
    if (ids.length === 0) {
      toast.error("No places to import")
      return
    }

    setIsImporting(true)
    try {
      const response = await fetch('/api/google-places/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          placeIds: ids,
          area: searchConfig.area,
          category: searchConfig.category
        })
      })

      if (!response.ok) {
        throw new Error('Import failed')
      }

      const job = await response.json()
      setImportJobs(prev => [job, ...prev])
      toast.success("Import job started")
      
      // Switch to jobs tab
      setActiveTab("jobs")
      
      // Refresh jobs every 5 seconds
      const interval = setInterval(fetchImportJobs, 5000)
      setTimeout(() => clearInterval(interval), 60000) // Stop after 1 minute
      
    } catch (error) {
      console.error('Error starting import:', error)
      toast.error("Import failed to start")
    } finally {
      setIsImporting(false)
    }
  }

  const addKeyword = () => {
    if (newKeyword.trim() && !searchConfig.keywords.includes(newKeyword.trim())) {
      setSearchConfig(prev => ({
        ...prev,
        keywords: [...prev.keywords, newKeyword.trim()]
      }))
      setNewKeyword("")
    }
  }

  const removeKeyword = (keyword: string) => {
    setSearchConfig(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }))
  }

  const getJobStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'running':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />
    }
  }

  if (status === "loading") {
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Google Places Integration</h1>
        <p className="text-muted-foreground">
          Search and import business data from Google Places API
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="search" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Search Places
          </TabsTrigger>
          <TabsTrigger value="jobs" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Import Jobs
          </TabsTrigger>
          <TabsTrigger value="config" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Configuration
          </TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-4">
          {/* Search Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Search Configuration</CardTitle>
              <CardDescription>
                Configure your Google Places search parameters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="area">Area</Label>
                  <Select value={searchConfig.area} onValueChange={(value) => 
                    setSearchConfig(prev => ({ ...prev, area: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Select area" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sleman">Sleman</SelectItem>
                      <SelectItem value="gunungkidul">Gunung Kidul</SelectItem>
                      <SelectItem value="godean">Godean</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={searchConfig.category} onValueChange={(value) => 
                    setSearchConfig(prev => ({ ...prev, category: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="restaurant">Restaurant</SelectItem>
                      <SelectItem value="hotel">Hotel</SelectItem>
                      <SelectItem value="gym">Gym</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="radius">Search Radius (meters)</Label>
                <Input
                  type="number"
                  value={searchConfig.radius}
                  onChange={(e) => setSearchConfig(prev => ({ 
                    ...prev, 
                    radius: parseInt(e.target.value) || 5000 
                  }))}
                  min="1000"
                  max="50000"
                  step="1000"
                />
              </div>

              <div className="space-y-2">
                <Label>Keywords</Label>
                <div className="flex gap-2">
                  <Input
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="Add search keyword"
                    onKeyDown={(e) => e.key === 'Enter' && addKeyword()}
                  />
                  <Button onClick={addKeyword} variant="outline">
                    Add
                  </Button>
                </div>
                {searchConfig.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {searchConfig.keywords.map((keyword, index) => (
                      <Badge key={index} variant="secondary" className="cursor-pointer"
                        onClick={() => removeKeyword(keyword)}
                      >
                        {keyword} ×
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <Button 
                onClick={handleSearch} 
                disabled={isSearching || !searchConfig.area || !searchConfig.category}
                className="w-full"
              >
                {isSearching ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Search className="h-4 w-4 mr-2" />
                )}
                {isSearching ? "Searching..." : "Search Places"}
              </Button>
            </CardContent>
          </Card>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Search Results ({searchResults.length})</span>
                  <Button 
                    onClick={() => handleImport()} 
                    disabled={isImporting}
                    size="sm"
                  >
                    {isImporting ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 mr-2" />
                    )}
                    Import All
                  </Button>
                </CardTitle>
                <CardDescription>
                  Review and import places from Google Places API
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {searchResults.map((result, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4" />
                          <span className="font-medium">{result.name}</span>
                          {result.isNew && <Badge>New</Badge>}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {result.address}
                          </div>
                          <div className="flex items-center gap-4 mt-1">
                            <span>Rating: {result.rating || 'N/A'}</span>
                            <span>Reviews: {result.totalReviews}</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleImport([result.placeId])}
                        disabled={isImporting}
                      >
                        Import
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="jobs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Import Jobs</CardTitle>
              <CardDescription>
                Monitor the progress of Google Places import operations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {importJobs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No import jobs found. Start by searching and importing places.
                </div>
              ) : (
                <div className="space-y-4">
                  {importJobs.map((job) => (
                    <div key={job.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getJobStatusIcon(job.status)}
                          <span className="font-medium">
                            {job.area} - {job.category}
                          </span>
                          <Badge variant={
                            job.status === 'completed' ? 'default' :
                            job.status === 'failed' ? 'destructive' :
                            job.status === 'running' ? 'secondary' : 'outline'
                          }>
                            {job.status}
                          </Badge>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(job.startedAt).toLocaleString()}
                        </span>
                      </div>

                      {job.status === 'running' && (
                        <div className="space-y-2">
                          <Progress value={job.progress} className="h-2" />
                          <div className="text-sm text-muted-foreground">
                            {job.processed} / {job.total} processed ({job.progress.toFixed(1)}%)
                          </div>
                        </div>
                      )}

                      {job.status === 'completed' && (
                        <div className="text-sm text-green-600">
                          Completed: {job.total} places imported in {
                            job.completedAt ? 
                            Math.round((new Date(job.completedAt).getTime() - new Date(job.startedAt).getTime()) / 1000) :
                            0
                          }s
                        </div>
                      )}

                      {job.status === 'failed' && job.error && (
                        <div className="text-sm text-red-600">
                          Error: {job.error}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="config" className="space-y-4">
          <GooglePlacesIntegration />
        </TabsContent>
      </Tabs>
    </div>
  )
}
