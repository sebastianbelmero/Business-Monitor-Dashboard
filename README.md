# 🏢 Business Monitor Dashboard

A comprehensive business monitoring system that tracks new businesses on Google Maps with real-time analytics and insights. Built with Next.js 15, TypeScript, and modern web technologies.

## ✨ Features

### 🎯 Core Functionality
- **Business Tracking**: Monitor new business openings across multiple areas and categories
- **Real-time Analytics**: Get insights into business trends and growth patterns
- **Google Maps Integration**: Interactive maps showing business locations
- **Google Places API**: Real-time data synchronization with Google Places
- **Advanced Filtering**: Filter businesses by area, category, status, and more
- **Notification System**: Real-time alerts for new businesses and review spikes

### 🎨 User Interface
- **Responsive Design**: Mobile-first design with beautiful dark/light mode
- **Modern Sidebar**: Collapsible navigation with role-based access
- **Interactive Dashboard**: Comprehensive analytics and statistics
- **Business Directory**: Advanced table with sorting, filtering, and export capabilities
- **Reports Generation**: Export detailed reports in PDF, CSV, and Excel formats

### 🔐 Authentication & Security
- **NextAuth.js**: Secure authentication system
- **Role-based Access**: Admin and user roles with different permissions
- **Session Management**: Secure session handling with JWT tokens

### 🗄️ Database & Backend
- **Prisma ORM**: Type-safe database operations
- **SQLite Database**: Lightweight and easy to setup
- **RESTful APIs**: Clean API endpoints for all operations

## 🚀 Technology Stack

### 🎯 Core Framework
- **⚡ Next.js 15** - React framework with App Router
- **📘 TypeScript 5** - Type-safe JavaScript
- **🎨 Tailwind CSS 4** - Utility-first CSS framework

### 🧩 UI Components & Styling
- **🧩 shadcn/ui** - High-quality accessible components
- **🎯 Lucide React** - Beautiful icon library
- **🌈 Next Themes** - Dark/light mode support
- **🎨 Framer Motion** - Smooth animations

### 📊 Data & Visualization
- **📊 Recharts** - Chart library for data visualization
- **🔄 TanStack Query** - Data synchronization
- **📋 TanStack Table** - Advanced data tables

### 🔐 Authentication & Database
- **🔐 NextAuth.js** - Authentication solution
- **🗄️ Prisma** - Next-generation ORM
- **🗄️ SQLite** - Lightweight database

### 🌍 External APIs
- **🗺️ Google Maps API** - Interactive maps
- **📍 Google Places API** - Real-time business data

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Google Places API key
- Google Maps API key (optional, for maps functionality)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd business-monitor
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API keys:
```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Google Places API
GOOGLE_PLACES_API_KEY="your-google-places-api-key-here"

# Google Maps API
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-google-maps-api-key-here"

# Socket.io
SOCKET_PORT=3000
```

4. **Set up the database**
```bash
# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Seed the database with initial data
npm run db:seed
```

5. **Start the development server**
```bash
npm run dev
```

6. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

### Default Login Credentials
- **Email**: admin@example.com
- **Password**: admin123

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── businesses/        # Business directory
│   ├── analytics/         # Analytics page
│   ├── maps/             # Maps page
│   ├── notifications/    # Notifications page
│   ├── reports/          # Reports page
│   ├── settings/         # Settings page
│   ├── profile/          # Profile page
│   └── login/            # Login page
├── components/           # Reusable React components
│   ├── ui/              # shadcn/ui components
│   ├── app-sidebar.tsx  # Main sidebar component
│   ├── google-places-integration.tsx
│   ├── session-provider.tsx
│   └── theme-provider.tsx
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions
│   ├── auth.ts          # NextAuth configuration
│   ├── db.ts            # Database client
│   └── google-places.ts # Google Places service
└── prisma/               # Database schema and migrations
    ├── schema.prisma
    └── seed.ts
```

## 🗄️ Database Setup

### Prisma Configuration
The application uses Prisma as the ORM with SQLite as the database. The database schema includes:

- **Users**: Authentication and user management
- **Areas**: Geographical areas to monitor (Sleman, Gunung Kidul, Godean)
- **Categories**: Business categories (Restaurant, Hotel, Gym)
- **Businesses**: Business information and Google Places data
- **Reviews**: Customer reviews from Google Places
- **Business Snapshots**: Analytics snapshots for trend tracking
- **Notifications**: User notifications and alerts

### Database Seeding
The database is seeded with:
- Default admin user (admin@example.com / admin123)
- Three monitoring areas with coordinates
- Three business categories with icons and colors
- Sample business data (when Google Places API is configured)

### Database Commands
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Create and run migrations
npm run db:migrate

# Reset database
npm run db:reset

# Seed database with initial data
npm run db:seed
```

## 🔑 API Configuration

### Google Places API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the **Places API** under "APIs & Services" > "Library"
4. Create API credentials under "APIs & Services" > "Credentials"
5. Copy the API key and add it to your `.env.local` file

### Google Maps API (Optional)
1. In the same Google Cloud project
2. Enable the **Maps JavaScript API**
3. Use the same API key or create a new one
4. Add it to your `.env.local` as `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`

### API Rate Limits
- **Google Places API**: Free tier includes 1000 requests per day
- **Google Maps API**: Free tier includes 28,000 map loads per month
- Consider upgrading to paid plans for production use

## 🎨 Features Overview

### Dashboard
- Business overview with key metrics
- Filtering by area and timeframe
- Top businesses leaderboard
- Analytics charts and trends
- Google Places integration tab

### Business Directory
- Advanced search and filtering
- Sort by name, rating, reviews, etc.
- Detailed business information modal
- Export to CSV functionality
- Status indicators

### Analytics
- Comprehensive business statistics
- Area-based analytics
- Category-based analytics
- Top performing businesses
- Growth trends and patterns

### Maps
- Interactive Google Maps integration
- Business location markers
- Color-coded by category
- Business details on click
- Map controls and legend

### Notifications
- Real-time business alerts
- Review spike notifications
- Status change alerts
- Mark as read functionality
- Notification statistics

### Reports
- Customizable report generation
- Export to PDF, CSV, Excel
- Filter by area, category, timeframe
- Executive summaries
- Performance metrics

### Settings
- User profile management
- Notification preferences
- Display settings (theme, language)
- System configuration (admin only)
- API key management

## 🔐 Authentication

The application uses NextAuth.js for authentication with the following features:

- **JWT-based sessions**
- **Role-based access control**
- **Secure session management**
- **Protected routes**
- **Automatic logout**

### User Roles
- **ADMIN**: Full access to all features and system settings
- **USER**: Access to dashboard, business directory, and personal settings

## 🌙 Dark Mode

The application includes a built-in dark mode with the following features:

- **System preference detection**
- **Manual theme switching**
- **Persistent theme selection**
- **Smooth transitions**
- **Consistent styling across all components**

## 📱 Responsive Design

The application is fully responsive with:

- **Mobile-first approach**
- **Collapsible sidebar**
- **Touch-friendly interactions**
- **Optimized layouts for all screen sizes**
- **Consistent user experience**

## 🚀 Deployment

### Environment Setup
1. Configure all environment variables in your hosting platform
2. Ensure Google APIs are properly configured
3. Set up the database (SQLite for development, consider PostgreSQL for production)

### Build Commands
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Production Considerations
- Use a production database (PostgreSQL recommended)
- Configure proper environment variables
- Set up monitoring and logging
- Implement backup strategies
- Consider using CDN for static assets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

1. Check the documentation
2. Review existing issues
3. Create a new issue with detailed information
4. Ensure all environment variables are properly configured

---

Built with ❤️ for business monitoring and analytics. 🚀
