import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays } from "lucide-react";
import api from "../api";
import { getArticleImageUrl, formatArticleDate } from "../utils/articleImage";

/**
 * FeaturedArticles — a compact, editorial preview of the blog on the home page.
 * Deliberately different from both the products grid and the full Articles page:
 * one large featured story on the right, a slim numbered "latest" list on the
 * left. Sits on a soft wheat band so it reads as its own chapter of the page.
 */
export default function FeaturedArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    api
      .get("/api/articles/")
      .then((res) => setArticles(res.data.slice(0, 4)))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && (error || articles.length === 0)) return null;

  const featured = articles[0];
  const rest = articles.slice(1, 4);

  return (
    <section className="relative overflow-hidden bg-brand-warm-white" dir="rtl">
      <div className="relative mx-auto max-w-[1200px] px-4 py-9 sm:px-6 sm:py-14">
        <header className="mb-5 flex items-center justify-between gap-2 font-persian text-brand-navy">
          <h2 className="text-xl font-bold md:text-2xl">راهنمای خرید و خواب</h2>
          <a href="/articles/" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold hover:underline">
            همه مقالات <ArrowLeft size={16} aria-hidden="true" />
          </a>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="flex flex-col gap-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-xl bg-brand-mist"
                />
              ))}
            </div>
            <div className="min-h-[360px] animate-pulse rounded-xl bg-brand-mist" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
            {/* ── Numbered latest list ── */}
            {rest.length > 0 && <ol className="order-last flex flex-col gap-3">
              {rest.map((article, i) => (
                <li key={article.slug}>
                  <a
                    href={`/articles/${article.slug}/`}
                    className="group flex items-start gap-4 rounded-xl bg-white p-4 border border-brand-mist shadow-[0_1px_4px_rgba(5,46,95,0.06)] transition hover:shadow-[0_4px_16px_rgba(5,46,95,0.1)]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-navy font-persian text-sm font-bold text-white">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-persian text-sm font-bold leading-snug text-brand-navy line-clamp-2 transition-colors group-hover:text-brand-navy">
                        {article.title}
                      </h3>
                      <span className="mt-1.5 flex items-center gap-1.5 font-persian text-xs text-text-secondary">
                        <CalendarDays size={12} />
                        {formatArticleDate(
                          article.published_at || article.created_at,
                        )}
                      </span>
                    </div>
                  </a>
                </li>
              ))}

            </ol>}

            {/* ── Featured story ── */}
            {featured && (
              <a
                href={`/articles/${featured.slug}/`}
                className="group relative flex min-h-56 flex-col justify-end overflow-hidden rounded-xl bg-brand-navy only:col-span-full sm:min-h-72"
              >
                <img
                  src={featured.image ? getArticleImageUrl(featured.image) : "/salyco-hero-morning.png"}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover object-left"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent sm:bg-gradient-to-l sm:from-brand-navy sm:via-brand-navy/75" />

                <div className="relative z-10 p-5 sm:max-w-[65%] sm:p-8">
                  {featured.category && (
                    <span className="mb-3 inline-block rounded-full bg-brand-navy px-3 py-1 font-persian text-xs font-medium text-white">
                      {featured.category}
                    </span>
                  )}
                  <h3 className="font-persian text-xl font-bold leading-snug text-white drop-shadow sm:text-2xl">
                    {featured.title}
                  </h3>
                  <p className="mt-2 max-w-xl font-persian text-sm leading-relaxed text-white line-clamp-2">
                    {featured.excerpt || featured.summary}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-persian text-sm font-medium text-white transition-colors group-hover:text-white">
                    مطالعه بیشتر
                    <ArrowLeft size={16} />
                  </span>
                </div>
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
