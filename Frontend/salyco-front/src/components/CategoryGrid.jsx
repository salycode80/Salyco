import { NavLink } from "react-router-dom";
import { PRODUCT_CATEGORIES } from "../config/productCategories";

export default function CategoryGrid() {
  return (
    <nav aria-label="دسته‌بندی محصولات" dir="rtl"
      className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-brand-navy bg-brand-mist sm:grid-cols-5">
      {PRODUCT_CATEGORIES.map(({ key, label, icon: Icon }) => (
        <NavLink
          key={key}
          to={`/products/${key}`}
          className="flex min-h-12 items-center justify-center gap-2 bg-brand-navy px-1 py-3 text-white outline-offset-[-3px] transition-colors last:odd:col-span-2 hover:bg-action-hover focus-visible:outline-white aria-[current=page]:bg-white aria-[current=page]:text-brand-navy sm:flex-col sm:py-5 sm:last:odd:col-span-1 lg:flex-row lg:gap-3"
        >
          <Icon aria-hidden="true" size={23} strokeWidth={1.6} />
          <span className="text-center font-persian text-sm font-semibold lg:text-base">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
