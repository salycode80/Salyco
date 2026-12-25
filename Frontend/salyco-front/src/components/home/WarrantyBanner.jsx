import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function WarrantyBanner() {
  return (
    <section dir="rtl" className="mx-auto max-w-[1200px] px-4 pb-9 sm:px-6 sm:pb-14">
      <Link to="/productregistration" className="group flex items-stretch overflow-hidden rounded-xl bg-brand-navy font-persian text-white hover:bg-action-hover">
        <img src="/matress.png" alt="" loading="lazy"
          className="w-1/3 object-cover object-center sm:h-44 sm:w-2/5" />
        <div className="flex flex-1 flex-col justify-center gap-2 p-4 sm:px-10">
          <h2 className="text-lg font-bold sm:text-2xl">گارانتی سالیکو</h2>
          <p className="text-sm leading-6 text-brand-mist sm:text-base">برای ثبت تشک، شماره سریال روی برچسب را آماده کنید.</p>
          <span className="mt-1 inline-flex items-center gap-2 text-sm font-bold">
            ثبت محصول <ArrowLeft size={17} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </section>
  );
}
