import Image from 'next/image'
import Link from 'next/link'
import { Map, Mountain, Utensils, Camera, Compass, Ship, LucideIcon } from 'lucide-react'

interface Category {
  name: string
  icon: LucideIcon
  count: number
  image: string
  href: string
}

const categories: Category[] = [
  {
    name: 'City Tours',
    icon: Map,
    count: 156,
    image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=400&q=80',
    href: '/tours?category=city'
  },
  {
    name: 'Adventure',
    icon: Mountain,
    count: 89,
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80',
    href: '/tours?category=adventure'
  },
  {
    name: 'Food & Wine',
    icon: Utensils,
    count: 72,
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=400&q=80',
    href: '/tours?category=food-wine'
  },
  {
    name: 'Cultural',
    icon: Camera,
    count: 124,
    image: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?auto=format&fit=crop&w=400&q=80',
    href: '/tours?category=cultural'
  },
  {
    name: 'Day Trips',
    icon: Compass,
    count: 98,
    image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=400&q=80',
    href: '/tours?category=day-trips'
  },
  {
    name: 'Cruises',
    icon: Ship,
    count: 45,
    image: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=400&q=80',
    href: '/tours?category=cruises'
  }
]

export default function PopularCategories() {
  return (
    <section className="py-20 bg-white">
      <div className="container-custom">
        {/* Section Header */}
        <div className="text-center mb-12">
          <span className="text-primary-600 font-medium mb-2 block">
            Browse by Category
          </span>
          <h2 className="section-title">
            Explore Our Top Categories
          </h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Find the perfect experience based on your interests
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={category.href}
              className="group relative overflow-hidden rounded-2xl aspect-[3/4]"
            >
              {/* Background Image */}
              <Image
                src={category.image}
                alt={category.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

              {/* Content */}
              <div className="absolute inset-0 p-4 flex flex-col justify-end">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 group-hover:bg-primary-500 transition-colors">
                  <category.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-1">
                  {category.name}
                </h3>
                <p className="text-white/70 text-sm">
                  {category.count} tours
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
