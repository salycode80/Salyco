import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../api";
import ProductCard from "./product/ProductCard";

/**
 * FeaturedProducts — a short, user-friendly preview of the catalogue shown on
 * the home page. Pulls the first few products from the API (unfiltered, so the
 * mix spans every category) and drops them into the same ProductCard used on the
 * products pages so the look stays consistent.
 */
export default function FeaturedProducts() {
  const [mattresses, setMattresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);


  useEffect(() => {
    api
      .get("/api/mattress/")
      .then((res) => setMattresses(res.data.slice(0, 3)))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  // Hide the whole section if there is nothing to show.
  if (!loading && (error || mattresses.length === 0)) return null;

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="relative mx-auto max-w-[1200px] px-4 py-9 sm:px-6 sm:py-14">
        <header dir="rtl" className="mb-5 flex items-center justify-between gap-2">
          <h2 className="font-persian text-xl font-bold text-brand-navy md:text-2xl">منتخب سالیکو</h2>
          <Link to="/products" className="inline-flex min-h-11 items-center gap-2 font-persian text-sm font-semibold text-brand-navy hover:underline">
            همه محصولات <ArrowLeft size={16} aria-hidden="true" />
          </Link>
        </header>

        {loading ? (
          <div className="flex gap-3 overflow-hidden sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-[240px] w-full md:w-[calc((100%-1.5rem)/2)] shrink-0 animate-pulse rounded-xl bg-brand-mist sm:h-[420px] lg:w-[calc((100%-3rem)/3)]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {mattresses.map((item) => (
              <ProductCard key={item.slug} product={item} wide={mattresses.length === 1} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
