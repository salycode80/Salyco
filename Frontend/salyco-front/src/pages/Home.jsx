import Hero from "../components/Hero";
import MobileHero from "../components/home/MobileHero";
import BrandSlogan from "../components/home/BrandSlogan";
import QuickActions from "../components/home/QuickActions";
import WarrantyBanner from "../components/home/WarrantyBanner";
import BannerCarousel from "../components/BannerCarousel";
import FeaturedProducts from "../components/FeaturedProducts";
import FeaturedArticles from "../components/FeaturedArticles";
import CategoriesSection from "../components/CategoriesSection";

export default function Home() {
  return (
    <>
      <div className="lg:hidden">
        <MobileHero />
        <BrandSlogan />
        <QuickActions />
      </div>

      <Hero />
      <BannerCarousel />
      <CategoriesSection />
      <FeaturedProducts />
      <WarrantyBanner />
      <FeaturedArticles />
    </>
  );
}
