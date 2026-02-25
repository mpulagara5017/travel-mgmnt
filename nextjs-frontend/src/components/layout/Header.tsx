'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X, ChevronDown, MapPin, User } from 'lucide-react'

const navigation = [
  { name: 'Home', href: '/' },
  {
    name: 'Tours',
    href: '/tours',
    children: [
      { name: 'All Tours', href: '/tours' },
      { name: 'City Tours', href: '/tours?category=city' },
      { name: 'Adventure', href: '/tours?category=adventure' },
      { name: 'Cultural', href: '/tours?category=cultural' },
      { name: 'Day Trips', href: '/tours?category=day-trips' },
    ]
  },
  { name: 'Events', href: '/events' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
]

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white shadow-md py-2'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <MapPin className={`h-8 w-8 ${isScrolled ? 'text-primary-600' : 'text-white'}`} />
            <span className={`text-2xl font-display font-bold ${isScrolled ? 'text-secondary-900' : 'text-white'}`}>
              TourVista
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navigation.map((item) => (
              <div
                key={item.name}
                className="relative"
                onMouseEnter={() => item.children && setActiveDropdown(item.name)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link
                  href={item.href}
                  className={`flex items-center space-x-1 font-medium transition-colors ${
                    isScrolled
                      ? 'text-secondary-700 hover:text-primary-600'
                      : 'text-white/90 hover:text-white'
                  }`}
                >
                  <span>{item.name}</span>
                  {item.children && <ChevronDown className="h-4 w-4" />}
                </Link>

                {/* Dropdown Menu */}
                {item.children && activeDropdown === item.name && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 animate-slide-down">
                    {item.children.map((child) => (
                      <Link
                        key={child.name}
                        href={child.href}
                        className="block px-4 py-2 text-secondary-700 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Desktop CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-4">
            <Link
              href="/login"
              className={`flex items-center space-x-2 font-medium transition-colors ${
                isScrolled
                  ? 'text-secondary-700 hover:text-primary-600'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              <User className="h-5 w-5" />
              <span>Login</span>
            </Link>
            <Link
              href="/tours"
              className={`btn ${
                isScrolled
                  ? 'btn-primary'
                  : 'bg-white text-primary-600 hover:bg-gray-100'
              }`}
            >
              Book Now
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`lg:hidden p-2 rounded-lg ${
              isScrolled ? 'text-secondary-700' : 'text-white'
            }`}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="lg:hidden mt-4 pb-4 animate-slide-down">
            <nav className="flex flex-col space-y-2">
              {navigation.map((item) => (
                <div key={item.name}>
                  <Link
                    href={item.href}
                    className={`block py-2 font-medium ${
                      isScrolled
                        ? 'text-secondary-700'
                        : 'text-white'
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    {item.name}
                  </Link>
                  {item.children && (
                    <div className="pl-4 mt-1 space-y-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.href}
                          className={`block py-1 text-sm ${
                            isScrolled
                              ? 'text-secondary-500'
                              : 'text-white/70'
                          }`}
                          onClick={() => setIsOpen(false)}
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
            <div className="mt-4 flex flex-col space-y-2">
              <Link href="/login" className="btn btn-secondary" onClick={() => setIsOpen(false)}>
                Login
              </Link>
              <Link href="/tours" className="btn btn-primary" onClick={() => setIsOpen(false)}>
                Book Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
