import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  Package,
  TicketPercent,
  X,
  Loader2,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../hooks/UseAuth";
import { getProductImageUrl } from "../utils/productImage";
import { toPersianNumber, formatPersianPrice } from "../utils/persian";
import { productUrl } from "../config/productCategories";
import OrderSteps from "./checkout/OrderSteps";
import OrderSummary from "./checkout/OrderSummary";
import { studioImages } from "../utils/studioImages";

const CARD =
  "rounded-xl border border-brand-mist bg-white shadow-[0_1px_4px_rgba(5,46,95,0.06)]";

// A single cart line rendered as an order card.
function OrderCard({ item, onQty, onRemove }) {
  // Cart lines carry the product's category (mattress_category from the server
  // serializer, or the local-cart mirror), so a pillow links to its own page.
  const href = productUrl({
    category: item.mattress_category,
    slug: item.mattress_slug,
  });

  const photo = studioImages({ category: item.mattress_category, name: item.mattress_name })[0];
  return (
    <article className={`${CARD} grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 p-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:p-5`}>
      <Link
        to={href}
        className="aspect-square overflow-hidden rounded-lg bg-white"
      >
        <img
          src={photo?.src || getProductImageUrl(item.mattress_image)}
          alt={item.mattress_name}
          onError={(e) => {
            e.currentTarget.src = "/matress.png";
          }}
          className="h-full w-full object-contain"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={href}
            className="font-persian text-base font-semibold text-brand-navy hover:text-brand-navy"
          >
            {item.mattress_name}
          </Link>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`حذف ${item.mattress_name}`}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-text-secondary transition hover:bg-status-error-bg"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {item.size_label && (
          <span className="mt-0.5 text-sm text-text-secondary">
            سایز <bdi>{item.size_label}</bdi>
          </span>
        )}

      </div>
        <div className="col-span-full flex flex-wrap items-center justify-between gap-2 border-t border-brand-mist pt-3">
          {/* Quantity stepper */}
          <div className="flex items-center rounded-lg border border-brand-mist">
            <button
              type="button"
              onClick={() => onQty(item, item.quantity - 1)}
              disabled={item.quantity <= 1}
              aria-label="کاهش تعداد"
              className="flex h-11 w-11 items-center justify-center text-brand-navy transition hover:bg-brand-warm-white disabled:opacity-30"
            >
              <Minus size={15} />
            </button>
            <span className="min-w-6 text-center font-persian text-sm font-medium text-text-primary [font-feature-settings:'tnum']">
              {toPersianNumber(item.quantity)}
            </span>
            <button
              type="button"
              onClick={() => onQty(item, item.quantity + 1)}
              aria-label="افزایش تعداد"
              className="flex h-11 w-11 items-center justify-center text-brand-navy transition hover:bg-brand-warm-white disabled:opacity-30"
            >
              <Plus size={15} />
            </button>
          </div>

          <span className="font-persian text-base font-bold text-brand-navy [font-feature-settings:'tnum']">
            {formatPersianPrice(item.line_total)}
            <span className="mr-1 text-xs font-normal text-text-secondary">تومان</span>
          </span>
        </div>
    </article>
  );
}

/* The code input, its applied state, and the error the server sent back.
   Rendered only for a signed-in cart: applying a code needs a server-side cart
   to persist it on, and the API is authenticated. */
function CouponBox({ coupon, onApply, onRemove, busy, setBusy }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (busy || !code.trim()) return;
    setBusy(true);
    try {
      await onApply(code);
      setCode("");
    } catch (err) {
      // Shown verbatim: the server writes the rule wording in Persian.
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (coupon) {
    return (
      <div className={`${CARD} flex items-center justify-between gap-3 p-4`}>
        <span className="flex min-w-0 flex-wrap items-center gap-2 font-persian text-sm text-text-primary">
          <TicketPercent size={18} className="text-brand-navy" aria-hidden="true" />
          کد تخفیف: <strong className="font-bold">{coupon.code}</strong>
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-persian text-sm font-medium text-status-error transition hover:bg-status-error-bg"
        >
          <X size={16} aria-hidden="true" />
          حذف
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={`${CARD} p-4`}>
      <label
        htmlFor="coupon-code"
        className="mb-1.5 block font-persian text-sm font-medium text-text-primary"
      >
        کد تخفیف
      </label>
      <div className="flex gap-2">
        <input
          id="coupon-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="کد تخفیف را وارد کنید"
          className="h-12 min-w-0 flex-1 rounded-lg border border-brand-mist bg-white px-4 font-persian text-sm text-text-primary placeholder-text-secondary outline-none transition focus:border-brand-navy focus:ring-2 focus:ring-brand-navy/20"
        />
        <button
          type="submit"
          disabled={busy || !code.trim()}
          className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-lg bg-brand-navy px-5 font-persian text-sm font-bold text-white transition hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          اعمال
        </button>
      </div>
      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-status-error-bg px-4 py-2.5 font-persian text-sm text-status-error"
        >
          {error}
        </p>
      )}
    </form>
  );
}

export default function CartPage() {
  const { items, loading, loadError, refresh, total, updateItem, removeItem, coupon, applyCoupon, removeCoupon } = useCart();
  const { isAuthenticated } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function change(action) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message || "سبد خرید به‌روز نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="min-h-screen bg-brand-warm-white pt-[var(--navbar-height)]">
      <div className="mx-auto max-w-[1120px] px-4 py-6 font-persian [overflow-wrap:anywhere] sm:px-6 sm:py-10" dir="rtl">
        <OrderSteps step={0} />
        <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold text-brand-navy md:text-3xl">سبد خرید</h1>
          {items.length > 0 && <Link to="/products" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand-navy">
            <Plus size={16} /> افزودن محصول
          </Link>}
        </header>
        {loading ? <p role="status">در حال دریافت سبد خرید…</p> : loadError ? (
          <div className={`${CARD} p-6 text-center`}>
            <p role="alert">{loadError}</p>
            <button type="button" className="mt-4 rounded-lg bg-brand-navy px-5 py-3 text-white" onClick={refresh}>تلاش دوباره</button>
          </div>
        ) : items.length === 0 ? (
          <div className={`${CARD} flex flex-col items-center px-4 py-12 text-center`}>
            <Package size={48} className="text-brand-navy" />
            <p className="mt-4 text-lg font-bold text-brand-navy">سبد خرید شما خالی است</p>
            <Link to="/products" className="mt-5 rounded-lg bg-brand-navy px-6 py-3 font-bold text-white">مشاهده محصولات</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.7fr_1fr] lg:gap-8">
            <div className="min-w-0 space-y-3">
              <fieldset disabled={busy} className="min-w-0 space-y-3" aria-label="کالاهای سبد">
                {items.map(item => (
                  <OrderCard key={item.id} item={item}
                    onQty={(line, next) => change(() => updateItem(line.id, next))}
                    onRemove={id => change(() => removeItem(id))} />
                ))}
              </fieldset>
              {error && <p role="alert" className="text-sm text-status-error">{error}</p>}
              {isAuthenticated && (
                <CouponBox busy={busy} setBusy={setBusy} coupon={coupon} onApply={applyCoupon} onRemove={() => change(removeCoupon)} />
              )}
            </div>
            <OrderSummary>
              {!isAuthenticated && <p className="mt-3 text-sm leading-6 text-text-secondary">برای ثبت نشانی و استفاده از کد تخفیف، در مرحله بعد وارد حساب خود شوید.</p>}
              <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-2 border-t border-brand-mist bg-white px-4 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] lg:static lg:mt-5 lg:border-0 lg:p-0">
                <div className="text-xs text-text-secondary lg:hidden">
                  قابل پرداخت
                  <p className="text-base font-bold text-brand-navy">{formatPersianPrice(total)} <span className="text-xs font-normal">تومان</span></p>
                </div>
                <Link to="/checkout" aria-disabled={busy} onClick={event => { if (busy) event.preventDefault(); }}
                  className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-navy px-4 text-sm font-bold text-white hover:bg-action-hover aria-disabled:opacity-60 lg:w-full">
                  {isAuthenticated ? "ثبت نشانی" : "ورود و ادامه"} <ArrowLeft size={17} />
                </Link>
              </div>
            </OrderSummary>
          </div>
        )}
      </div>
    </section>
  );
}
