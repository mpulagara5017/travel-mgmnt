import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import TourCard, { Tour } from '../tours/TourCard'

const featuredTours: Tour[] = [
  {
    id: 1,
    title: 'Paris City Walking Tour: Eiffel Tower to Champs-Élysées',
    slug: 'paris-city-walking-tour',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    location: 'Paris, France',
    duration: '3 hours',
    rating: 4.9,
    reviewCount: 128,
    price: 99,
    originalPrice: 129,
    maxGroupSize: 15,
    isFeatured: true,
    category: 'City Tour'
  },
  {
    id: 2,
    title: 'Tuscany Wine Tasting Experience with Vineyard Tour',
    slug: 'tuscany-wine-tasting',
    image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=800&q=80',
    location: 'Tuscany, Italy',
    duration: 'Full day',
    rating: 4.8,
    reviewCount: 96,
    price: 149,
    maxGroupSize: 12,
    isFeatured: true,
    category: 'Food & Wine'
  },
  {
    id: 3,
    title: 'Northern Lights Adventure in Iceland',
    slug: 'northern-lights-iceland',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=800&q=80',
    location: 'Reykjavik, Iceland',
    duration: '5 hours',
    rating: 4.9,
    reviewCount: 234,
    price: 199,
    originalPrice: 249,
    maxGroupSize: 20,
    isFeatured: true,
    category: 'Adventure'
  },
  {
    id: 4,
    title: 'Ancient Rome Colosseum & Vatican Private Tour',
    slug: 'rome-colosseum-vatican',
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
    location: 'Rome, Italy',
    duration: '6 hours',
    rating: 4.7,
    reviewCount: 189,
    price: 175,
    maxGroupSize: 10,
    isFeatured: false,
    category: 'Cultural'
  },
  {
    id: 5,
    title: 'Santorini Sunset Sailing Cruise',
    slug: 'santorini-sunset-cruise',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80',
    location: 'Santorini, Greece',
    duration: '5 hours',
    rating: 5.0,
    reviewCount: 156,
    price: 225,
    originalPrice: 275,
    maxGroupSize: 14,
    isFeatured: true,
    category: 'Cruise'
  },
  {
    id: 6,
    title: 'Machu Picchu Full-Day Expedition',
    slug: 'machu-picchu-expedition',
    image: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?auto=format&fit=crop&w=800&q=80',
    location: 'Cusco, Peru',
    duration: 'Full day',
    rating: 4.9,
    reviewCount: 312,
    price: 299,
    maxGroupSize: 16,
    isFeatured: false,
    category: 'Adventure'
  }
]

export default function FeaturedTours() {
  return (
    <section className="py-20 bg-secondary-50">
      <div className="container-custom">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <span className="text-primary-600 font-medium mb-2 block">
              Popular Experiences
            </span>
            <h2 className="section-title">
              Featured Tours & Activities
            </h2>
            <p className="section-subtitle max-w-2xl">
              Discover our handpicked selection of the most popular tours and experiences loved by travelers worldwide.
            </p>
          </div>
          <Link
            href="/tours"
            className="mt-6 md:mt-0 inline-flex items-center text-primary-600 font-medium hover:text-primary-700 transition-colors"
          >
            View All Tours
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>

        {/* Tours Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredTours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>

        {/* Load More Button */}
        <div className="text-center mt-12">
          <Link href="/tours" className="btn btn-secondary">
            Explore More Tours
          </Link>
        </div>
      </div>
    </section>
  )
}
