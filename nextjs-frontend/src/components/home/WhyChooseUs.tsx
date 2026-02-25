import { Shield, Clock, CreditCard, Headphones, Award, ThumbsUp, LucideIcon } from 'lucide-react'

interface Feature {
  icon: LucideIcon
  title: string
  description: string
}

const features: Feature[] = [
  {
    icon: Shield,
    title: 'Best Price Guarantee',
    description: 'Find a lower price? We\'ll match it and give you an additional 10% off.'
  },
  {
    icon: Clock,
    title: 'Free Cancellation',
    description: 'Plans change. Cancel up to 24 hours before your tour for a full refund.'
  },
  {
    icon: CreditCard,
    title: 'Secure Payment',
    description: 'Your payment information is processed securely with industry-standard encryption.'
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Our travel experts are available around the clock to assist you.'
  },
  {
    icon: Award,
    title: 'Handpicked Tours',
    description: 'Every tour is carefully vetted by our team to ensure quality experiences.'
  },
  {
    icon: ThumbsUp,
    title: 'Verified Reviews',
    description: 'Read authentic reviews from real travelers who have taken the tours.'
  }
]

const stats = [
  { value: '50K+', label: 'Happy Travelers' },
  { value: '1,200+', label: 'Tours & Activities' },
  { value: '100+', label: 'Destinations' },
  { value: '4.9', label: 'Average Rating' }
]

export default function WhyChooseUs() {
  return (
    <section className="py-20 bg-white">
      <div className="container-custom">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-primary-600 font-medium mb-2 block">
            Why TourVista
          </span>
          <h2 className="section-title">
            Why Travel With Us
          </h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            We&apos;re committed to providing you with the best travel experience possible. Here&apos;s what sets us apart.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="text-center p-8 rounded-2xl bg-secondary-50 hover:bg-primary-50 transition-colors duration-300 group"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 text-primary-600 mb-6 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300">
                <feature.icon className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-secondary-900 mb-3">
                {feature.title}
              </h3>
              <p className="text-secondary-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl md:text-5xl font-display font-bold text-primary-600 mb-2">
                {stat.value}
              </div>
              <div className="text-secondary-600 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
