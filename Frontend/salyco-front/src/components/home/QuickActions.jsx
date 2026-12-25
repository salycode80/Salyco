import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, Download } from "lucide-react";

const secondaryLink =
  "flex min-h-14 items-center justify-center gap-2 px-1 text-[clamp(13px,3.6vw,16px)] font-semibold text-brand-navy hover:underline underline-offset-4 focus-visible:-outline-offset-2";

export default function QuickActions() {
  return (
    <nav dir="rtl" aria-label="دسترسی سریع محصولات" className="bg-white px-4 pb-5 font-persian">
      <Link
        to="/products"
        className="group relative flex min-h-20 items-center justify-between gap-3 overflow-hidden rounded-xl bg-brand-navy px-5 py-4 text-white transition-colors hover:bg-action-hover sm:px-7"
      >
        {/* Echo the diamond stitching on the mattress side panel. */}
        <svg aria-hidden="true" className="absolute inset-y-0 left-0 h-full w-2/5" width="100%" height="100%">
          <defs>
            <pattern id="salyco-quilt" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M18 0 36 18 18 36 0 18Z" fill="none" stroke="white" strokeOpacity=".22" strokeDasharray="3 2" />
            </pattern>
            <linearGradient id="quilt-fade">
              <stop stopColor="white" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="quilt-mask">
              <rect width="100%" height="100%" fill="url(#quilt-fade)" />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="url(#salyco-quilt)" mask="url(#quilt-mask)" />
        </svg>
        <span className="relative">
          <span className="block text-lg font-bold leading-7">مشاهده مدل‌ها</span>
          <span className="block text-sm leading-6 text-brand-mist">بررسی ابعاد، ویژگی‌ها و قیمت</span>
        </span>
        <ArrowLeft aria-hidden="true" size={26} className="relative shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-x-1" />
      </Link>
      <div className="mt-1 grid grid-cols-2 items-center border-b border-brand-mist">
        <a href="/catalog.pdf" download className={secondaryLink}>
          <Download aria-hidden="true" size={20} strokeWidth={1.8} />
          دانلود کاتالوگ
        </a>
        <a href="/articles/" className={`${secondaryLink} relative before:absolute before:right-0 before:h-5 before:w-px before:bg-brand-mist`}>
          <BookOpen aria-hidden="true" size={20} strokeWidth={1.8} />
          راهنمای خرید
        </a>
      </div>
    </nav>
  );
}
