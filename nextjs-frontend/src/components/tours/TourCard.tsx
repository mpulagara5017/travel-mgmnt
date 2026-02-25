'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Star, Clock, MapPin, Heart, Users } from 'lucide-react'

export interface Tour {
  id: number
  title: string
  slug?: string
  image: string
  location: string
  duration: string
  rating: number
  reviewCount: number
  price: number
  originalPrice?: number
  maxGroupSize: number
  isFeatured?: boolean
  category: string
}

interface TourCardProps {
  tour: Tour
}

export default function TourCard({ tour }: TourCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false)

  const {
    id,
    title,
    slug,
    image,
    location,
    duration,
    rating,
    reviewCount,
    price,
    originalPrice,
    maxGroupSize,
    isFeatured,
    category
  } = tour

  const discount = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0

  return (
    <div className="card group">
      {/* Image Container */}
      <div className="relative overflow-hidden aspect-[4/3]">
        <Image
          src={image}
          alt={title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {isFeatured && (
            <span className="px-3 py-1 bg-primary-500 text-white text-xs font-medium rounded-full">
              Featured
            </span>
          )}
          {discount > 0 && (
            <span className="px-3 py-1 bg-red-500 text-white text-xs font-medium rounded-full">
              {discount}% OFF
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={() => setIsWishlisted(!isWishlisted)}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-white transition-colors"
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              isWishlisted ? 'fill-red-500 text-red-500' : 'text-secondary-600'
            }`}
          />
        </button>

        {/* Category Tag */}
        <div className="absolute bottom-4 left-4">
          <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-secondary-700 text-xs font-medium rounded-full">
            {category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Location */}
        <div className="flex items-center text-secondary-500 text-sm mb-2">
          <MapPin className="h-4 w-4 mr-1" />
          <span>{location}</span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-secondary-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
          <Link href={`/tours/${slug || id}`}>{title}</Link>
        </h3>

        {/* Meta Info */}
        <div className="flex items-center gap-4 text-sm text-secondary-500 mb-4">
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            <span>{duration}</span>
          </div>
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-1" />
            <span>Max {maxGroupSize}</span>
          </div>
        </div>

        {/* Rating & Price */}
        <div className="flex items-center justify-between pt-4 border-t border-secondary-100">
          {/* Rating */}
          <div className="flex items-center">
            <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
            <span className="ml-1 font-medium text-secondary-900">{rating}</span>
            <span className="ml-1 text-secondary-500 text-sm">({reviewCount})</span>
          </div>

          {/* Price */}
          <div className="text-right">
            {originalPrice && (
              <span className="text-secondary-400 line-through text-sm mr-2">
                ${originalPrice}
              </span>
            )}
            <span className="text-secondary-500 text-sm">From </span>
            <span className="text-xl font-bold text-primary-600">${price}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
