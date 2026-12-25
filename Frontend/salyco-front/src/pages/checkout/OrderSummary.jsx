import { useCart } from "../../context/CartContext";
import { formatPersianPrice, toPersianNumber } from "../../utils/persian";

export default function OrderSummary({ showItems = false, children }) {
  const { items, count, subtotal, discount, coupon, total } = useCart();
  return (
    <aside className="min-w-0 self-start rounded-xl border border-brand-mist bg-white p-4 font-persian lg:sticky lg:top-[calc(var(--navbar-height)+1rem)] lg:p-5">
      <h2 className="mb-4 text-lg font-bold text-brand-navy">خلاصه سفارش</h2>
      {showItems && (
        <ul className="mb-4 divide-y divide-brand-mist border-b border-brand-mist">
          {items.map(item => (
            <li key={item.id} className="pb-3 text-sm not-first:pt-3">
              <p className="font-semibold text-brand-navy">{item.mattress_name}</p>
              {item.size_label && <p className="mt-1 text-text-secondary">سایز <bdi>{item.size_label}</bdi></p>}
              <div className="mt-1 flex flex-wrap justify-between gap-1">
                <span>{toPersianNumber(item.quantity)} عدد</span>
                <span>{formatPersianPrice(item.line_total)} تومان</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <dl className="space-y-3 text-sm text-text-secondary">
        <div className="flex flex-wrap justify-between gap-1">
          <dt>جمع کالاها ({toPersianNumber(count)})</dt>
          <dd>{formatPersianPrice(subtotal)} تومان</dd>
        </div>
        {(coupon || discount > 0) && (
          <div className="flex flex-wrap justify-between gap-1 text-status-success">
            <dt>تخفیف <bdi>{coupon?.code}</bdi></dt>
            <dd>{formatPersianPrice(discount)} تومان</dd>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-1 border-t border-brand-mist pt-4 font-bold text-brand-navy">
          <dt>قابل پرداخت</dt>
          <dd aria-live="polite" className="text-lg">{formatPersianPrice(total)} <span className="text-xs font-normal">تومان</span></dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}
