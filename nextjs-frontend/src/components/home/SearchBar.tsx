'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, MapPin, Calendar, Users, ChevronDown } from 'lucide-react'

export default function SearchBar() {
  const router = useRouter()
  const [destination, setDestination] = useState('')
  const [date, setDate] = useState('')
  const [guests, setGuests] = useState(2)
  const [isGuestDropdownOpen, setIsGuestDropdownOpen] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (destination) params.set('q', destination)
    if (date) params.set('date', date)
    if (guests) params.set('guests', guests.toString())
    router.push(`/tours?${params.toString()}`)
  }

  return (
    <form
      onSubmit={handleSearch}
      className="bg-white rounded-2xl shadow-2xl p-2 md:p-3"
    >
      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-0">
        {/* Destination */}
        <div className="flex-1 px-4 py-3 md:border-r border-secondary-200">
          <label className="block text-xs font-medium text-secondary-500 mb-1">
            Where to?
          </label>
          <div className="flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-primary-500" />
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Search destinations..."
              className="w-full text-secondary-800 placeholder-secondary-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Date */}
        <div className="flex-1 px-4 py-3 md:border-r border-secondary-200">
          <label className="block text-xs font-medium text-secondary-500 mb-1">
            When?
          </label>
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-primary-500" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-secondary-800 focus:outline-none"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>

        {/* Guests */}
        <div className="flex-1 px-4 py-3 relative">
          <label className="block text-xs font-medium text-secondary-500 mb-1">
            Guests
          </label>
          <button
            type="button"
            onClick={() => setIsGuestDropdownOpen(!isGuestDropdownOpen)}
            className="w-full flex items-center justify-between"
          >
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-primary-500" />
              <span className="text-secondary-800">
                {guests} {guests === 1 ? 'Guest' : 'Guests'}
              </span>
            </div>
            <ChevronDown className={`h-4 w-4 text-secondary-400 transition-transform ${isGuestDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Guest Dropdown */}
          {isGuestDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg p-4 z-50 animate-slide-down">
              <div className="flex items-center justify-between">
                <span className="text-secondary-700">Number of guests</span>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setGuests(Math.max(1, guests - 1))}
                    className="w-8 h-8 rounded-full border border-secondary-300 flex items-center justify-center text-secondary-600 hover:border-primary-500 hover:text-primary-500 transition-colors"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-medium">{guests}</span>
                  <button
                    type="button"
                    onClick={() => setGuests(Math.min(20, guests + 1))}
                    className="w-8 h-8 rounded-full border border-secondary-300 flex items-center justify-center text-secondary-600 hover:border-primary-500 hover:text-primary-500 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search Button */}
        <div className="px-2">
          <button
            type="submit"
            className="w-full md:w-auto btn btn-primary flex items-center justify-center space-x-2"
          >
            <Search className="h-5 w-5" />
            <span>Search</span>
          </button>
        </div>
      </div>
    </form>
  )
}
