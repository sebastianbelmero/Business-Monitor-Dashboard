# Google Places API Setup Guide

This guide will help you set up the Google Places API integration for the Business Monitor application.

## Prerequisites

1. A Google Cloud Platform account
2. A project created in Google Cloud Console
3. Billing enabled for your project (required for Places API)

## Step 1: Enable Google Places API

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project or create a new one
3. Navigate to "APIs & Services" > "Library"
4. Search for "Places API" and click on it
5. Click "Enable"

## Step 2: Create API Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API key"
3. Copy the generated API key
4. (Recommended) Restrict the API key to only work with Places API

## Step 3: Configure Environment Variables

Add your Google Places API key to your environment variables:

### For Development (.env.local)

```bash
GOOGLE_PLACES_API_KEY=your-api-key-here
```

### For Production

Set the environment variable in your hosting platform:
- Vercel: Project Settings > Environment Variables
- Other platforms: Follow their specific instructions

## Step 4: Test the Integration

1. Restart your development server
2. Log in to the application (admin@example.com / admin123)
3. Navigate to the Dashboard
4. Click on the "Google Places" tab
5. Select an area and category
6. Click "Search Businesses" to test the integration

## Features Available

### Search for New Businesses
- Search Google Places for new businesses in specific areas and categories
- Filter out businesses that already exist in your database
- Preview results before importing

### Import Businesses
- Import found businesses into your database
- Automatically fetch business details, reviews, and ratings
- Create initial snapshots for analytics

### Update Existing Businesses
- Update business information (ratings, reviews, contact details)
- Track changes over time with snapshots
- Automated updates for stale data

## API Endpoints

The following API endpoints are available for Google Places integration:

- `POST /api/google-places/search` - Search for new businesses
- `POST /api/google-places/import` - Import businesses into database
- `POST /api/google-places/update` - Update existing businesses
- `GET /api/google-places/update` - Get businesses that need updating

## Rate Limits and Costs

Be aware of Google's rate limits and pricing:
- Free tier: 1000 requests per day
- Paid tier: $0.032 per request (as of 2024)
- Always monitor your usage in Google Cloud Console

## Troubleshooting

### Common Issues

1. **API Key Not Found**
   - Make sure `GOOGLE_PLACES_API_KEY` is set in your environment variables
   - Restart the server after making changes

2. **Invalid API Key**
   - Verify your API key is correct
   - Check if the API key is properly restricted

3. **API Not Enabled**
   - Make sure Places API is enabled in your Google Cloud project
   - Check if billing is enabled for your project

4. **Quota Exceeded**
   - Monitor your usage in Google Cloud Console
   - Consider upgrading to a paid plan if needed

### Error Messages

- "Google Places API key not configured": Check your environment variables
- "Google Places API error": Check the specific error message in the console
- "Failed to search/import/update businesses": Check your internet connection and API key

## Security Best Practices

1. **Restrict Your API Key**
   - Only allow the Places API to be used with your key
   - Add IP restrictions if possible

2. **Environment Variables**
   - Never commit API keys to version control
   - Use different keys for development and production

3. **Monitor Usage**
   - Set up alerts for unusual usage patterns
   - Regularly review your API usage in Google Cloud Console

## Support

If you encounter any issues with the Google Places integration:
1. Check the browser console for error messages
2. Verify your API key and project configuration
3. Review Google's Places API documentation
4. Check the application logs for detailed error information