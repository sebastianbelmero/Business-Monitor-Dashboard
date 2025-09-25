import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN'
    }
  })

  // Create areas
  const areas = await Promise.all([
    prisma.area.upsert({
      where: { name: 'Sleman' },
      update: {},
      create: {
        name: 'Sleman',
        description: 'Sleman area monitoring',
        coordinates: JSON.stringify({
          lat: -7.7478,
          lng: 110.3765,
          radius: 5000
        })
      }
    }),
    prisma.area.upsert({
      where: { name: 'Gunung Kidul' },
      update: {},
      create: {
        name: 'Gunung Kidul',
        description: 'Gunung Kidul area monitoring',
        coordinates: JSON.stringify({
          lat: -7.9833,
          lng: 110.6167,
          radius: 5000
        })
      }
    }),
    prisma.area.upsert({
      where: { name: 'Godean' },
      update: {},
      create: {
        name: 'Godean',
        description: 'Godean area monitoring',
        coordinates: JSON.stringify({
          lat: -7.7167,
          lng: 110.3000,
          radius: 5000
        })
      }
    })
  ])

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'Restaurant' },
      update: {},
      create: {
        name: 'Restaurant',
        description: 'Restaurants and food establishments',
        icon: 'utensils',
        color: '#ef4444'
      }
    }),
    prisma.category.upsert({
      where: { name: 'Hotel' },
      update: {},
      create: {
        name: 'Hotel',
        description: 'Hotels and accommodations',
        icon: 'bed',
        color: '#3b82f6'
      }
    }),
    prisma.category.upsert({
      where: { name: 'Gym' },
      update: {},
      create: {
        name: 'Gym',
        description: 'Gyms and fitness centers',
        icon: 'dumbbell',
        color: '#10b981'
      }
    })
  ])

  console.log('Seed data created successfully!')
  console.log('Admin user:', admin)
  console.log('Areas:', areas)
  console.log('Categories:', categories)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })