"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Search, Download, RefreshCw, MapPin, Building } from 'lucide-react'
import { toast } from 'sonner'

interface Area {
  id: string
  name: string
  description?: string
}

interface Category {
  id: string
  name: string
  description?: string
  icon?: string
  color?: string
}

interface GooglePlace {
  place_id: string
  name: string
  formatted_address: string
  formatted_phone_number?: string
  website?: string
  rating?: number
  user_ratings_total?: number
  price_level?: number
  geometry: {
    location: {
      lat: number
      lng: number
    }
  }
  types: string[]
}

export function GooglePlacesIntegration() {
  const [selectedArea, setSelectedArea] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [searchResults, setSearchResults] = useState<GooglePlace[]>([])
  const [areas, setAreas] = useState<Area[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  // Load areas and categories
  useState(() => {
    const loadData = async () => {
      try {
        const [areasRes, categoriesRes] = await Promise.all([
          fetch('/api/areas'),
          fetch('/api/categories')
        ])

        if (areasRes.ok) {
          const areasData = await areasRes.json()
          setAreas(areasData)
        }

        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json()
          setCategories(categoriesData)
        }
      } catch (error) {
        console.error('Error loading data:', error)
        toast.error('Failed to load areas and categories')
      }
    }

    loadData()
  })

  const handleSearch = async () => {
    if (!selectedArea || !selectedCategory) {
      toast.error('Please select both area and category')
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/google-places/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          areaId: selectedArea,
          categoryId: selectedCategory,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to search for businesses')
      }

      const data = await response.json()
      setSearchResults(data.places || [])
      
      if (data.count === 0) {
        toast.info('No new businesses found')
      } else {
        toast.success(`Found ${data.count} new businesses`)
      }
    } catch (error) {
      console.error('Error searching businesses:', error)
      toast.error('Failed to search for businesses')
    } finally {
      setIsLoading(false)
    }
  }

  const handleImport = async () => {
    if (searchResults.length === 0) {
      toast.error('No businesses to import')
      return
    }

    setIsImporting(true)
    try {
      const response = await fetch('/api/google-places/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          places: searchResults,
          areaId: selectedArea,
          categoryId: selectedCategory,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to import businesses')
      }

      const data = await response.json()
      
      if (data.imported > 0) {
        toast.success(`Successfully imported ${data.imported} businesses`)
        setSearchResults([])
      }
      
      if (data.errors > 0) {
        toast.error(`Failed to import ${data.errors} businesses`)
      }
    } catch (error) {
      console.error('Error importing businesses:', error)
      toast.error('Failed to import businesses')
    } finally {
      setIsImporting(false)
    }
  }

  const handleUpdateAll = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/google-places/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessIds: [], // Empty array means update all stale businesses
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update businesses')
      }

      const data = await response.json()
      
      if (data.updated > 0) {
        toast.success(`Successfully updated ${data.updated} businesses`)
      } else {
        toast.info('No businesses needed updating')
      }
    } catch (error) {
      console.error('Error updating businesses:', error)
      toast.error('Failed to update businesses')
    } finally {
      setIsLoading(false)
    }
  }

  const renderPriceLevel = (level?: number) => {
    if (!level) return null
    return '$'.repeat(level)
  }

  const getSelectedAreaName = () => {
    return areas.find(a => a.id === selectedArea)?.name || ''
  }

  const getSelectedCategoryName = () => {
    return categories.find(c => c.id === selectedCategory)?.name || ''
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Google Places Integration
          </CardTitle>
          <CardDescription>
            Search and import new businesses from Google Places API
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Area</label>
              <Select value={selectedArea} onValueChange={setSelectedArea}>
                <SelectTrigger>
                  <SelectValue placeholder="Select area" />
                </SelectTrigger>
                <SelectContent>
                  {areas.map((area) => (
                    <SelectItem key={area.id} value={area.id}>
                      {area.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        {category.icon && <span>{category.icon}</span>}
                        {category.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={handleSearch} 
              disabled={!selectedArea || !selectedCategory || isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Search Businesses
            </Button>
            
            <Button 
              onClick={handleUpdateAll} 
              disabled={isLoading}
              variant="outline"
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Update All Businesses
            </Button>
          </div>
        </CardContent>
      </Card>

      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Search Results ({searchResults.length})
            </CardTitle>
            <CardDescription>
              Found {searchResults.length} new businesses in {getSelectedAreaName()} - {getSelectedCategoryName()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">
                Review the results below and import the businesses you want to monitor
              </p>
              <Button 
                onClick={handleImport} 
                disabled={isImporting}
                className="flex items-center gap-2"
              >
                {isImporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Import All ({searchResults.length})
              </Button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {searchResults.map((place) => (
                <div key={place.place_id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium">{place.name}</h3>
                      <p className="text-sm text-muted-foreground">{place.formatted_address}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {place.rating && (
                        <Badge variant="secondary">
                          {place.rating} ★ ({place.user_ratings_total})
                        </Badge>
                      )}
                      {place.price_level && (
                        <Badge variant="outline">
                          {renderPriceLevel(place.price_level)}
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    {place.formatted_phone_number && (
                      <span>📞 {place.formatted_phone_number}</span>
                    )}
                    {place.website && (
                      <span>🌐 {place.website}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Alert>
        <AlertDescription>
          <strong>Note:</strong> Google Places API integration requires a valid API key configured in your environment variables.
          Make sure to set <code className="bg-muted px-1 rounded">GOOGLE_PLACES_API_KEY</code> in your environment configuration.
        </AlertDescription>
      </Alert>
    </div>
  )
}