import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HeroBanner from './components/home/HeroBanner';
import PopularCategories from './components/home/PopularCategories';
import FeaturedTours from './components/home/FeaturedTours';
import WhyChooseUs from './components/home/WhyChooseUs';
import Testimonials from './components/home/Testimonials';
import Newsletter from './components/home/Newsletter';

function App() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main>
        {/* Hero Section with Search */}
        <HeroBanner />

        {/* Popular Categories */}
        <PopularCategories />

        {/* Featured Tours */}
        <FeaturedTours />

        {/* Why Choose Us */}
        <WhyChooseUs />

        {/* Testimonials */}
        <Testimonials />

        {/* Newsletter */}
        <Newsletter />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
