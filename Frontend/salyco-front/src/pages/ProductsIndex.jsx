import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../api";
import ProductCard from "../components/product/ProductCard";
import PageBackground from "../components/PageBackground";
import CategoryGrid from "../components/CategoryGrid";

/**
 * Combined catalogue at /products — category cards above every product.
 * The API filter is opt-in, so an unfiltered request returns all categories.
 */

// Shared by the skeleton and the real grid so the two can't drift apart. The
// md step matters: 2→4 columns straight from phone to desktop left tablet
// users with two very wide cards.
const GRID =
  "grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3";

export default function ProductsIndex() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/api/mattress/")
      .then((res) => setProducts(res.data))
      .catch(() => setError("بارگذاری محصولات با خطا مواجه شد."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="relative min-h-screen overflow-hidden bg-brand-warm-white pt-[var(--navbar-height)]">
      <PageBackground />

      <div className="relative mx-auto max-w-[1120px] px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-5" dir="rtl">
          <h1 className="font-persian text-2xl font-bold text-brand-navy md:text-3xl">محصولات سالیکو</h1>
        </header>
        <CategoryGrid />
        <h2 dir="rtl" className="mb-4 mt-7 font-persian text-xl font-bold text-brand-navy">همه محصولات</h2>

        {/* Skeleton cards in the real grid, so the page keeps its shape while
            the request is in flight instead of collapsing to one line. */}
        {loading && (
          <div className={GRID}>
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="animate-pulse overflow-hidden rounded-xl border border-brand-mist bg-white"
              >
                <div className="aspect-[4/3] w-full bg-brand-mist" />
                <div className="space-y-2 p-3 sm:p-6">
                  <div className="h-4 w-4/5 rounded bg-brand-mist" />
                  <div className="h-3 w-full rounded bg-brand-mist" />
                  <div className="h-3 w-2/3 rounded bg-brand-mist" />
                  <div className="mt-3 h-5 w-1/2 rounded bg-brand-mist" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <p className="font-persian text-center text-status-error">{error}</p>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="text-center" dir="rtl">
            <p className="font-persian text-text-secondary">محصولی یافت نشد.</p>
            <Link
              to="/products/mattress"
              className="mt-4 inline-flex items-center gap-2 font-persian text-sm font-medium text-brand-navy hover:text-brand-navy"
            >
              مشاهده تشک‌ها
              <ArrowLeft size={16} />
            </Link>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className={GRID}>
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} wide={products.length === 1} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
