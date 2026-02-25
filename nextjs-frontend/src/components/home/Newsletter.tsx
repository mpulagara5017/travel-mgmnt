'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Send, CheckCircle } from 'lucide-react'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    setIsSubmitted(true)
    setIsLoading(false)
    setEmail('')
  }

  return (
    <section className="py-20 bg-secondary-50">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 text-primary-600 mb-6">
            <Send className="h-8 w-8" />
          </div>

          {/* Content */}
          <h2 className="section-title mb-4">
            Get Exclusive Travel Deals
          </h2>
          <p className="text-secondary-600 text-lg mb-8 max-w-2xl mx-auto">
            Subscribe to our newsletter and be the first to know about special offers, new destinations, and travel tips.
          </p>

          {/* Form */}
          {isSubmitted ? (
            <div className="flex items-center justify-center space-x-3 text-green-600 bg-green-50 rounded-lg py-4 px-6">
              <CheckCircle className="h-6 w-6" />
              <span className="font-medium">Thank you for subscribing! Check your email for a special welcome offer.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="flex-1 input"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary whitespace-nowrap disabled:opacity-70"
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Subscribing...
                  </span>
                ) : (
                  'Subscribe'
                )}
              </button>
            </form>
          )}

          {/* Privacy Note */}
          <p className="text-secondary-500 text-sm mt-4">
            By subscribing, you agree to our{' '}
            <Link href="/privacy" className="text-primary-600 hover:underline">
              Privacy Policy
            </Link>
            . Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  )
}
