import { db } from '@/lib/db'
import { Area, Category } from '@prisma/client'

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

interface GooglePlacesResponse {
  results: GooglePlace[]
  status: string
  next_page_token?: string
}

interface GooglePlaceDetailsResponse {
  result: {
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
    reviews?: Array<{
      author_name: string
      rating: number
      text: string
      time: number
    }>
  }
  status: string
}

export class GooglePlacesService {
  private apiKey: string
  private baseUrl: string = 'https://maps.googleapis.com/maps/api'

  constructor() {
    this.apiKey = process.env.GOOGLE_PLACES_API_KEY || ''
    if (!this.apiKey) {
      console.warn('Google Places API key not found in environment variables')
    }
  }

  async searchPlaces(
    query: string,
    location: { lat: number; lng: number },
    radius: number = 5000,
    type?: string
  ): Promise<GooglePlace[]> {
    if (!this.apiKey) {
      throw new Error('Google Places API key not configured')
    }

    const params = new URLSearchParams({
      key: this.apiKey,
      query: query,
      location: `${location.lat},${location.lng}`,
      radius: radius.toString(),
    })

    if (type) {
      params.append('type', type)
    }

    try {
      const response = await fetch(`${this.baseUrl}/place/textsearch/json?${params}`)
      const data: GooglePlacesResponse = await response.json()

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        throw new Error(`Google Places API error: ${data.status}`)
      }

      return data.results || []
    } catch (error) {
      console.error('Error searching places:', error)
      throw error
    }
  }

  async getPlaceDetails(placeId: string): Promise<GooglePlaceDetailsResponse['result']> {
    if (!this.apiKey) {
      throw new Error('Google Places API key not configured')
    }

    const params = new URLSearchParams({
      key: this.apiKey,
      place_id: placeId,
      fields: 'name,formatted_address,formatted_phone_number,website,rating,user_ratings_total,price_level,geometry,types,reviews'
    })

    try {
      const response = await fetch(`${this.baseUrl}/place/details/json?${params}`)
      const data: GooglePlaceDetailsResponse = await response.json()

      if (data.status !== 'OK') {
        throw new Error(`Google Places API error: ${data.status}`)
      }

      return data.result
    } catch (error) {
      console.error('Error getting place details:', error)
      throw error
    }
  }

  async findNewBusinesses(area: Area, category: Category): Promise<GooglePlace[]> {
    const coordinates = JSON.parse(area.coordinates || '{}')
    
    if (!coordinates.lat || !coordinates.lng) {
      throw new Error('Area coordinates not properly configured')
    }

    // Map category to Google Places type
    const typeMap: Record<string, string> = {
      'Restaurant': 'restaurant',
      'Hotel': 'lodging',
      'Gym': 'gym'
    }

    const searchType = typeMap[category.name] || 'establishment'
    const searchQuery = `${category.name} in ${area.name}`

    try {
      const places = await this.searchPlaces(
        searchQuery,
        { lat: coordinates.lat, lng: coordinates.lng },
        coordinates.radius || 5000,
        searchType
      )

      // Filter out places that already exist in our database
      const existingPlaceIds = await db.business.findMany({
        where: {
          areaId: area.id,
          categoryId: category.id,
        },
        select: {
          placeId: true
        }
      })

      const existingIds = new Set(existingPlaceIds.map(b => b.placeId))
      
      return places.filter(place => !existingIds.has(place.place_id))
    } catch (error) {
      console.error(`Error finding new businesses for ${area.name} - ${category.name}:`, error)
      throw error
    }
  }

  async importBusiness(place: GooglePlace, areaId: string, categoryId: string) {
    try {
      // Get detailed information including reviews
      const details = await this.getPlaceDetails(place.place_id)

      // Create the business
      const business = await db.business.create({
        data: {
          placeId: place.place_id,
          name: place.name,
          description: place.formatted_address,
          address: place.formatted_address,
          phone: place.formatted_phone_number,
          website: place.website,
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng,
          rating: place.rating,
          totalReviews: place.user_ratings_total || 0,
          priceLevel: place.price_level,
          areaId,
          categoryId,
        }
      })

      // Import reviews if available
      if (details.reviews && details.reviews.length > 0) {
        const reviewsData = details.reviews.map(review => ({
          authorName: review.author_name,
          rating: review.rating,
          text: review.text,
          time: new Date(review.time * 1000),
          businessId: business.id
        }))

        await db.review.createMany({
          data: reviewsData
        })
      }

      // Create initial snapshot
      await this.createBusinessSnapshot(business.id)

      return business
    } catch (error) {
      console.error(`Error importing business ${place.name}:`, error)
      throw error
    }
  }

  async createBusinessSnapshot(businessId: string) {
    try {
      const business = await db.business.findUnique({
        where: { id: businessId },
        include: {
          reviews: {
            where: {
              time: {
                gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
              }
            }
          }
        }
      })

      if (!business) {
        throw new Error('Business not found')
      }

      const recentReviews = business.reviews.length
      const reviewSpike = recentReviews > 10 // More than 10 reviews in 30 days
      const lowReviewCount = business.totalReviews < 5
      const newInArea = business.firstSeen > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Created in last 7 days

      await db.businessSnapshot.create({
        data: {
          businessId,
          rating: business.rating,
          totalReviews: business.totalReviews,
          photoCount: 0, // Would need to fetch from Google Places API
          recentReviews,
          isRecentlyOpened: newInArea,
          hasNewPhotos: false,
          reviewSpike,
          lowReviewCount,
          newInArea
        }
      })
    } catch (error) {
      console.error(`Error creating snapshot for business ${businessId}:`, error)
      throw error
    }
  }

  async updateBusinessData(businessId: string) {
    try {
      const business = await db.business.findUnique({
        where: { id: businessId }
      })

      if (!business) {
        throw new Error('Business not found')
      }

      const details = await this.getPlaceDetails(business.placeId)

      // Update business information
      const updatedBusiness = await db.business.update({
        where: { id: businessId },
        data: {
          name: details.name,
          address: details.formatted_address,
          phone: details.formatted_phone_number,
          website: details.website,
          rating: details.rating,
          totalReviews: details.user_ratings_total || 0,
          priceLevel: details.price_level,
          lastUpdated: new Date()
        }
      })

      // Update reviews
      if (details.reviews) {
        // Get existing reviews to avoid duplicates
        const existingReviews = await db.review.findMany({
          where: { businessId },
          select: { reviewId: true }
        })

        const existingReviewIds = new Set(existingReviews.map(r => r.reviewId).filter(Boolean))

        const newReviews = details.reviews.filter(review => 
          !existingReviewIds.has(review.author_name + review.time)
        )

        if (newReviews.length > 0) {
          await db.review.createMany({
            data: newReviews.map(review => ({
              authorName: review.author_name,
              rating: review.rating,
              text: review.text,
              time: new Date(review.time * 1000),
              businessId,
              reviewId: review.author_name + review.time
            }))
          })
        }
      }

      // Create new snapshot
      await this.createBusinessSnapshot(businessId)

      return updatedBusiness
    } catch (error) {
      console.error(`Error updating business ${businessId}:`, error)
      throw error
    }
  }
}

export const googlePlacesService = new GooglePlacesService()