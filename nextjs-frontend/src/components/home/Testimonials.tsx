'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react'

interface Testimonial {
  id: number
  name: string
  location: string
  avatar: string
  rating: number
  tour: string
  text: string
  date: string
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Sarah Johnson',
    location: 'New York, USA',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    tour: 'Paris City Walking Tour',
    text: 'Absolutely incredible experience! Our guide was knowledgeable and passionate about the city. The small group size made it feel personal. Would highly recommend to anyone visiting Paris!',
    date: 'December 2023'
  },
  {
    id: 2,
    name: 'Michael Chen',
    location: 'Toronto, Canada',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    tour: 'Northern Lights Adventure',
    text: 'A once-in-a-lifetime experience! The tour operator was extremely professional and took us to the perfect spots. Seeing the Northern Lights was magical and the hot chocolate afterwards was a nice touch!',
    date: 'November 2023'
  },
  {
    id: 3,
    name: 'Emma Williams',
    location: 'London, UK',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    tour: 'Tuscany Wine Tasting',
    text: 'The wine tour exceeded all expectations. We visited three beautiful vineyards, learned about the winemaking process, and enjoyed delicious local food. The scenery was breathtaking!',
    date: 'October 2023'
  },
  {
    id: 4,
    name: 'James Rodriguez',
    location: 'Miami, USA',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    tour: 'Santorini Sunset Cruise',
    text: 'Perfect sunset cruise! The catamaran was beautiful, the crew was friendly, and swimming in the hot springs was amazing. The BBQ dinner while watching the sunset was unforgettable.',
    date: 'September 2023'
  }
]

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0)

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const currentTestimonial = testimonials[currentIndex]

  return (
    <section className="py-20 bg-gradient-hero text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full filter blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full filter blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-primary-200 font-medium mb-2 block">
            Testimonials
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            What Our Travelers Say
          </h2>
          <p className="text-white/80 max-w-2xl mx-auto">
            Don&apos;t just take our word for it. Here&apos;s what travelers who have experienced our tours have to say.
          </p>
        </div>

        {/* Testimonial Card */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-12 relative">
            {/* Quote Icon */}
            <Quote className="absolute top-8 left-8 h-12 w-12 text-white/20" />

            {/* Content */}
            <div className="text-center">
              {/* Rating */}
              <div className="flex items-center justify-center mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-6 w-6 ${
                      i < currentTestimonial.rating
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-white/30'
                    }`}
                  />
                ))}
              </div>

              {/* Testimonial Text */}
              <p className="text-xl md:text-2xl leading-relaxed mb-8 text-white/90">
                &quot;{currentTestimonial.text}&quot;
              </p>

              {/* Tour Name */}
              <p className="text-primary-200 font-medium mb-6">
                Tour: {currentTestimonial.tour}
              </p>

              {/* Author */}
              <div className="flex items-center justify-center">
                <Image
                  src={currentTestimonial.avatar}
                  alt={currentTestimonial.name}
                  width={56}
                  height={56}
                  className="rounded-full border-2 border-white/30 mr-4"
                />
                <div className="text-left">
                  <p className="font-semibold">{currentTestimonial.name}</p>
                  <p className="text-white/70 text-sm">{currentTestimonial.location}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center mt-8 space-x-4">
            <button
              onClick={prevTestimonial}
              className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Dots */}
            <div className="flex items-center space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentIndex
                      ? 'w-8 bg-white'
                      : 'bg-white/40 hover:bg-white/60'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={nextTestimonial}
              className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Next testimonial"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
