import HeroBanner from '@/components/home/HeroBanner'
import SearchBar from '@/components/home/SearchBar'
import FeaturedTours from '@/components/home/FeaturedTours'
import PopularCategories from '@/components/home/PopularCategories'
import WhyChooseUs from '@/components/home/WhyChooseUs'
import Testimonials from '@/components/home/Testimonials'
import Newsletter from '@/components/home/Newsletter'

export default function Home() {
  return (
    <>
      <HeroBanner />
      <SearchBar />
      <FeaturedTours />
      <PopularCategories />
      <WhyChooseUs />
      <Testimonials />
      <Newsletter />
    </>
  )
}
