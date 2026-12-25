import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Star,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  MessageSquarePlus,
  CheckCircle2,
  Loader2,
  LogIn,
  ShoppingCart,
  Droplets,
  Moon,
  Layers,
} from "lucide-react";
import { getMattressDetail, submitReview } from "../api/warranty";
import { getProductImageUrl } from "../utils/productImage";
import {
  toPersianNumber,
  formatPersianPrice,
  hasPrice,
  toPersianDigitsInText,
} from "../utils/persian";
import { CATEGORY_BY_KEY, isValidCategory } from "../config/productCategories";
import { ACCESS_TOKEN } from "../constants";
import { useCart } from "../context/CartContext";
import { studioImages } from "../utils/studioImages";
import ProductGallery from "../components/product/ProductGallery";

const CARD = "min-w-0 border-t border-brand-mist py-6 [overflow-wrap:anywhere]";

function sizeLabel(size) {
  return size.width && size.length
    ? toPersianDigitsInText(`${size.width} × ${size.length}`)
    : toPersianDigitsInText(size.label);
}

function StarRating({ rating, size = 16 }) {
  return (
    <div className="flex gap-0.5" dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={
            i <= Math.round(rating)
              ? "fill-brand-navy text-brand-navy"
              : "text-brand-mist"
          }
        />
      ))}
    </div>
  );
}

/**
 * Firmness scale — a 10-segment bar, the convention sleep brands use to make a
 * subjective property comparable across a range. Only rendered when the product
 * has a firmness authored (mattresses, pillows, toppers; not duvets/bedboxes).
 */
function FirmnessScale({ value }) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <span className="font-persian text-sm font-medium text-text-primary">
          سطح سفتی
        </span>
        <span className="font-persian text-xs text-text-secondary [font-feature-settings:'tnum']">
          {toPersianNumber(value)} از ۱۰
        </span>
      </div>
      <div className="flex gap-1" dir="ltr">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full transition-colors ${
              i < value ? "bg-brand-navy" : "bg-brand-mist"
            }`}
          />
        ))}
      </div>
      <div className="flex justify-between font-persian text-[11px] text-text-secondary">
        <span>نرم</span>
        <span>سخت</span>
      </div>
    </div>
  );
}

function FAQItem({ faq }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-brand-mist last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-right"
      >
        <span className="font-medium text-text-primary">{faq.question}</span>
        {open ? (
          <ChevronUp size={18} className="shrink-0 text-text-secondary" />
        ) : (
          <ChevronDown size={18} className="shrink-0 text-text-secondary" />
        )}
      </button>
      {open && (
        <p className="pb-4 text-sm leading-7 text-text-secondary">{faq.answer}</p>
      )}
    </div>
  );
}

// Interactive star picker for the review form.
function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1" dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          className="transition-transform hover:scale-110"
          aria-label={`${i} ستاره`}
        >
          <Star
            size={28}
            className={
              i <= (hover || value)
                ? "fill-brand-navy text-brand-navy"
                : "text-brand-mist"
            }
          />
        </button>
      ))}
    </div>
  );
}

// Review submission form shown at the bottom of the detail page. Requires the
// visitor to be logged in; on success the review is queued for admin approval.
function ReviewForm({ slug, onSubmitted }) {
  const isAuthenticated = !!localStorage.getItem(ACCESS_TOKEN);
  const [form, setForm] = useState({
    rating: 0,
    title: "",
    body: "",
    pros: "",
    cons: "",
  });
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [error, setError] = useState("");

  const inputBase =
    "w-full rounded-lg border border-brand-mist bg-white px-4 py-3 font-persian text-sm text-text-primary placeholder-text-secondary transition focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-navy/20";

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.rating < 1) {
      setError("لطفاً امتیاز خود را انتخاب کنید.");
      return;
    }
    setStatus("sending");
    try {
      await submitReview(slug, form);
      setStatus("success");
      setForm({ rating: 0, title: "", body: "", pros: "", cons: "" });
      onSubmitted?.();
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className={CARD}>
        <h2 className="mb-2 font-persian text-xl font-semibold text-brand-navy">
          ثبت نظر
        </h2>
        <p className="mb-4 font-persian text-sm text-text-secondary">
          برای ثبت نظر ابتدا وارد حساب کاربری خود شوید.
        </p>
        <Link
          to="/auth"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-navy px-6 py-3 font-persian text-sm font-bold text-white transition hover:bg-action-hover"
        >
          <LogIn size={16} />
          ورود / ثبت‌نام
        </Link>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className={CARD}>
        <div className="flex flex-col items-center justify-center rounded-xl bg-status-success-bg p-8 text-center ring-1 ring-status-success/30">
          <CheckCircle2 className="h-14 w-14 text-status-success" />
          <h3 className="mt-4 font-persian text-lg font-bold text-text-primary">
            نظر شما ثبت شد
          </h3>
          <p className="mt-2 font-persian text-sm text-text-secondary">
            نظر شما پس از تأیید توسط کارشناسان ما نمایش داده خواهد شد.
            سپاسگزاریم.
          </p>
          <button
            onClick={() => setStatus("idle")}
            className="mt-6 rounded-lg border-2 border-brand-navy px-6 py-2 font-persian text-sm font-medium text-brand-navy transition hover:bg-brand-navy hover:text-white"
          >
            ثبت نظر جدید
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={CARD}>
      <h2 className="mb-1 flex items-center gap-2 font-persian text-xl font-semibold text-brand-navy">
        <MessageSquarePlus size={20} />
        ثبت نظر
      </h2>
      <p className="mb-6 font-persian text-sm text-text-secondary">
        تجربه خود از این محصول را با دیگران به اشتراک بگذارید.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* rating */}
        <div>
          <label className="mb-1.5 block font-persian text-sm font-medium text-text-primary">
            امتیاز شما
          </label>
          <StarPicker
            value={form.rating}
            onChange={(r) => setForm((f) => ({ ...f, rating: r }))}
          />
        </div>

        {/* title */}
        <div>
          <label className="mb-1.5 block font-persian text-sm font-medium text-text-primary">
            عنوان نظر
          </label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            maxLength={200}
            placeholder="مثلاً: کیفیت عالی و خواب راحت"
            className={inputBase}
          />
        </div>

        {/* body */}
        <div>
          <label className="mb-1.5 block font-persian text-sm font-medium text-text-primary">
            متن نظر
          </label>
          <textarea
            name="body"
            value={form.body}
            onChange={handleChange}
            required
            rows={4}
            placeholder="نظر خود را درباره این محصول بنویسید..."
            className={`${inputBase} resize-none`}
          />
        </div>

        {/* pros + cons */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-persian text-sm font-medium text-status-success">
              نقاط مثبت (اختیاری)
            </label>
            <input
              name="pros"
              value={form.pros}
              onChange={handleChange}
              placeholder="مثلاً: راحتی بالا"
              className={inputBase}
            />
          </div>
          <div>
            <label className="mb-1.5 block font-persian text-sm font-medium text-status-error">
              نقاط منفی (اختیاری)
            </label>
            <input
              name="cons"
              value={form.cons}
              onChange={handleChange}
              placeholder="مثلاً: قیمت بالا"
              className={inputBase}
            />
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-status-error-bg px-4 py-2.5 font-persian text-sm text-status-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="mt-2 inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-brand-navy px-6 py-3 font-persian text-sm font-bold text-white shadow-[0_1px_4px_rgba(5,46,95,0.06)] transition hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              در حال ارسال...
            </>
          ) : (
            <>
              <MessageSquarePlus size={17} />
              ثبت نظر
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default function ProductDetail() {
  const { category, slug } = useParams();
  return <ProductView key={`${category}/${slug}`} category={category} slug={slug} />;
}

function ProductView({ category, slug }) {
  const validCategory = isValidCategory(category);
  const meta = CATEGORY_BY_KEY[category] ?? CATEGORY_BY_KEY.mattress;

  const { addItem, count } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [cartStatus, setCartStatus] = useState("idle");

  useEffect(() => {
    if (!validCategory) return;
    getMattressDetail(slug)
      .then((data) => {
        setProduct(data);
        if (data.sizes?.length > 0) setSelectedSize(data.sizes.find((size) => size.in_stock) ?? null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug, validCategory]);

  // Gallery images, primary first (the gallery shows index 0 on load), then the
  // remaining images in API order. Products with no gallery fall back to the
  // single `image` field.
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const studio = studioImages(product);
    const extra = product.images ?? [];
    if (extra.length === 0) {
      if (studio.length && !product.image) return studio;
      return [
        ...studio,
        {
          key: "base",
          src: getProductImageUrl(product.image),
          alt: product.name,
        },
      ];
    }
    const ordered = [
      ...extra.filter((img) => img.is_primary),
      ...extra.filter((img) => !img.is_primary),
    ];
    return studio.concat(ordered.map((img) => ({
      key: img.id,
      src: getProductImageUrl(img.image),
      alt: img.alt_text || product.name,
    })));
  }, [product]);

  if (!validCategory) {
    return (
      <section className="min-h-screen bg-brand-warm-white pt-[var(--navbar-height)]">
        <div
          className="mx-auto max-w-[1200px] px-4 py-10 text-center sm:px-6 sm:py-16"
          dir="rtl"
        >
          <p className="font-persian text-status-error">محصول یافت نشد.</p>
          <Link
            to="/products"
            className="mt-4 inline-flex items-center gap-2 font-persian text-sm font-medium text-brand-navy hover:text-brand-navy"
          >
            <ArrowRight size={16} />
            مشاهده همه محصولات
          </Link>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="min-h-screen bg-brand-warm-white pt-[var(--navbar-height)]">
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-16">
          <p className="font-persian text-center text-text-secondary">
            در حال بارگذاری...
          </p>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="min-h-screen bg-brand-warm-white pt-[var(--navbar-height)]">
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-16">
          <p className="font-persian text-center text-status-error">
            {error || "محصول یافت نشد."}
          </p>
        </div>
      </section>
    );
  }

  // Warranty is authored in months. Rounding straight to years reads as
  // "۰ سال گارانتی" for the 12-month guarantee a pillow ships with, so only
  // show years when they divide cleanly.
  const warrantyMonths = Number(product.warranty_months ?? 0);
  const warrantyText =
    warrantyMonths >= 12 && warrantyMonths % 12 === 0
      ? `${toPersianNumber(warrantyMonths / 12)} سال گارانتی`
      : `${toPersianNumber(warrantyMonths)} ماه گارانتی`;

  // Price and discount must come from the same source. Each size is priced
  // independently and carries its own discount_price, so pairing a size's
  // price with the base product's discount would quote a bogus saving.
  const priceSource = selectedSize || product;
  const displayPrice = priceSource.price;
  const discountPrice = priceSource.discount_price ?? null;
  const isOnSale =
    product.is_on_off && product.off_percentage > 0 && hasPrice(discountPrice);
  const hasSizes = product.sizes?.length > 0;
  const inStock = hasSizes ? selectedSize?.in_stock : product.is_available;
  const price = isOnSale ? discountPrice : displayPrice;
  const canBuy = inStock && hasPrice(price);
  const pending = cartStatus === "pending";

  const handleAddToCart = async () => {
    if (!canBuy || pending) return;
    setCartStatus("pending");
    try {
      await addItem(product, selectedSize, 1);
      setCartStatus("added");
    } catch {
      setCartStatus("error");
    }
  };

  const pros = product.pros_cons?.filter((p) => p.type === "PRO") || [];
  const cons = product.pros_cons?.filter((p) => p.type === "CON") || [];

  const displayRating = Number(product.rating ?? 5);
  const reviewCount = Number(product.review_count ?? 0);

  return (
    <section className="bg-white pt-[var(--navbar-height)]" dir="rtl">
      <div className="mx-auto max-w-[1160px] px-4 pb-8 sm:px-6">
        <nav className="flex min-h-12 items-center justify-between text-sm font-medium text-brand-navy lg:min-h-16">
          <Link to={`/products/${category}`} className="inline-flex min-h-11 items-center gap-2">
            <ArrowRight size={16} /> {meta.labelPlural}
          </Link>
          <Link to="/cart" className="inline-flex min-h-11 items-center gap-2 lg:hidden">
            <ShoppingCart size={18} /> سبد خرید ({toPersianNumber(count)})
          </Link>
        </nav>
        <div className="grid grid-cols-1 gap-2 [overflow-wrap:anywhere] lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0 lg:sticky lg:top-[calc(var(--navbar-height)+1rem)] lg:self-start">
            <ProductGallery key={slug} images={galleryImages} name={product.name} />
          </div>
          <div className="flex min-w-0 flex-col gap-2 lg:gap-5">
            <header>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-sm text-brand-navy">
                <span>{product.category_label || meta.label} سالیکو</span>
                {warrantyMonths > 0 && (
                  <span className="inline-flex items-center gap-1 font-medium">
                    <ShieldCheck size={17} /> {warrantyText}
                  </span>
                )}
              </div>
              <h1 className="font-persian text-2xl font-bold text-brand-navy md:text-3xl">{product.name}</h1>
              {reviewCount > 0 && (
                <div className="mt-2 flex items-center gap-2 text-sm text-text-secondary">
                  <StarRating rating={displayRating} /> {toPersianNumber(reviewCount)} نظر
                </div>
              )}
            </header>
            {product.subtitle && (
              <p className="text-sm leading-6 font-persian text-text-secondary lg:text-base">
                {toPersianDigitsInText(product.subtitle)}
              </p>
            )}

            {hasSizes && (
              <fieldset id="product-sizes" className="scroll-mt-[calc(var(--navbar-height)+1rem)] min-w-0 border-t border-brand-mist pt-3">
                <legend className="float-right mb-3 flex w-full flex-wrap items-center justify-between gap-1 text-base font-bold text-brand-navy">
                  انتخاب سایز
                  {meta.sizeMode === "standard" && <span className="text-xs font-normal text-text-secondary">عرض × طول (سانتی‌متر)</span>}
                </legend>
                <div className="clear-both grid grid-cols-2 gap-1.5 min-[350px]:grid-cols-3 sm:gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize?.id === size.id;
                    const amount = product.is_on_off && product.off_percentage > 0
                      ? size.discount_price ?? size.price : size.price;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        aria-pressed={active}
                        disabled={!size.in_stock || pending}
                        onClick={() => { setSelectedSize(size); setCartStatus("idle"); }}
                        className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2 transition-colors disabled:cursor-not-allowed ${active
                          ? "border-brand-navy bg-brand-navy text-white"
                          : "border-brand-mist text-brand-navy enabled:hover:border-brand-navy disabled:bg-brand-warm-white disabled:text-text-secondary"}`}
                      >
                        <span className="inline-flex items-center gap-1 text-sm font-bold min-[385px]:text-base">
                          {active && <Check size={14} aria-hidden="true" />}
                          <bdi dir={size.width && size.length ? "ltr" : "auto"}>{sizeLabel(size)}</bdi>
                        </span>
                        <span className="text-[11px] min-[385px]:text-xs">
                          {!size.in_stock ? "ناموجود" : hasPrice(amount) ? `${formatPersianPrice(amount)} تومان` : "استعلام قیمت"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-mist bg-white px-3 pt-2 pb-[calc(.5rem+env(safe-area-inset-bottom))] lg:static lg:z-auto lg:px-0 lg:pt-4">
              {cartStatus === "error" && <p role="alert" className="mb-2 text-sm text-status-error">افزودن به سبد انجام نشد. دوباره تلاش کنید.</p>}
              <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
                <div aria-live="polite" className="min-w-0 leading-5 text-brand-navy">
                  {(selectedSize || isOnSale) && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {selectedSize && (
                        <button type="button" className="inline-flex items-center gap-1 font-bold underline underline-offset-4"
                          aria-label={`تغییر سایز ${sizeLabel(selectedSize)}`}
                          onClick={() => document.getElementById("product-sizes")?.scrollIntoView({ block: "center" })}>
                          <bdi dir={selectedSize.width ? "ltr" : "auto"}>{sizeLabel(selectedSize)}</bdi>
                          <ChevronUp size={14} />
                        </button>
                      )}
                      {isOnSale && <span className="font-bold">{toPersianNumber(product.off_percentage)}٪ تخفیف</span>}
                    </div>
                  )}
                  {!inStock ? <strong>ناموجود</strong> : !canBuy ? <Link to="/contact">استعلام قیمت</Link> : (
                    <>
                      {isOnSale && <del className="block text-xs text-text-secondary">{formatPersianPrice(displayPrice)} تومان</del>}
                      <strong className="text-base min-[370px]:text-lg sm:text-xl">{formatPersianPrice(price)} <span className="text-xs font-normal">تومان</span></strong>
                    </>
                  )}
                </div>
                {cartStatus === "added" ? (
                  <Link to="/cart" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg bg-brand-navy px-4 text-sm font-bold text-white">
                    <Check size={16} /> مشاهده سبد
                  </Link>
                ) : (
                  <button type="button" onClick={handleAddToCart} disabled={!canBuy || pending}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-navy px-3 text-sm font-bold text-white hover:bg-action-hover disabled:opacity-50 sm:px-6">
                    {pending ? <Loader2 className="animate-spin" size={18} /> : <ShoppingCart size={18} />}
                    افزودن به سبد
                  </button>
                )}
              </div>
            </div>

            {product.description && product.description.trim() !== product.subtitle?.trim() && (
              <p className="leading-8 text-text-secondary">{toPersianDigitsInText(product.description)}</p>
            )}
            {/* Sleep-brand property badges — each rendered only when authored. */}
            {(product.material ||
              product.is_washable ||
              product.trial_nights > 0) && (
              <div className="flex flex-wrap gap-2">
                {product.material && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-brand-navy">
                    <Layers size={14} className="text-brand-navy" />
                    {product.material}
                  </span>
                )}
                {product.is_washable && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-brand-navy">
                    <Droplets size={14} />
                    قابل شستشو
                  </span>
                )}
                {product.trial_nights > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-brand-navy">
                    <Moon size={14} />
                    {toPersianNumber(product.trial_nights)} شب تست رایگان
                  </span>
                )}
              </div>
            )}

            {/* Firmness — the scale sleep brands use to make a subjective
                property comparable. Null for duvets and bedboxes. */}
            {product.firmness != null && (
              <div className="rounded-xl border border-brand-mist bg-white p-4 shadow-[0_1px_4px_rgba(5,46,95,0.06)]">
                <FirmnessScale value={Number(product.firmness)} />
              </div>
            )}

            {/* Features */}
            {product.features?.length > 0 && (
              <div className="grid gap-3 rounded-xl bg-brand-warm-white p-4 sm:grid-cols-2">
                {product.features.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-start gap-2"
                  >
                    <Check size={16} className="mt-0.5 shrink-0 text-brand-navy" />
                    <span className="text-sm font-persian text-text-primary">
                      {f.title}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Detailed sections */}
        <div className="mt-7 lg:mt-12" dir="rtl">
          {/* Long description */}
          {product.long_description && (
            <div className={CARD}>
              <h2 className="mb-4 font-persian text-xl font-semibold text-brand-navy">
                توضیحات تکمیلی
              </h2>
              <div className="max-w-3xl whitespace-pre-wrap leading-8 text-text-secondary">
                {product.long_description}
              </div>
            </div>
          )}

          {/* Specifications */}
          {product.specifications?.length > 0 && (
            <div className={CARD}>
              <h2 className="mb-4 font-persian text-xl font-semibold text-brand-navy">
                مشخصات فنی
              </h2>
              <div className="divide-y divide-brand-mist">
                {product.specifications.map((spec) => (
                  <div key={spec.id} className="grid grid-cols-[2fr_3fr] gap-3 px-2 py-3 odd:bg-brand-warm-white">
                    <span className="text-sm font-medium text-text-primary">
                      {spec.key}
                    </span>
                    <span className="text-sm text-text-secondary">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pros & Cons */}
          {(pros.length > 0 || cons.length > 0) && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {pros.length > 0 && (
                <div className={CARD}>
                  <h2 className="mb-4 font-persian text-lg font-semibold text-status-success">
                    مزایا
                  </h2>
                  <ul className="space-y-3">
                    {pros.map((p) => (
                      <li key={p.id} className="flex items-start gap-3">
                        <Check
                          size={16}
                          className="mt-1 shrink-0 text-status-success"
                        />
                        <span className="text-sm leading-6 text-text-secondary">
                          {p.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {cons.length > 0 && (
                <div className={CARD}>
                  <h2 className="mb-4 font-persian text-lg font-semibold text-status-error">
                    معایب
                  </h2>
                  <ul className="space-y-3">
                    {cons.map((c) => (
                      <li key={c.id} className="flex items-start gap-3">
                        <X size={16} className="mt-1 shrink-0 text-status-error" />
                        <span className="text-sm leading-6 text-text-secondary">
                          {c.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* FAQs */}
          {product.faqs?.length > 0 && (
            <div className={CARD}>
              <h2 className="mb-2 font-persian text-xl font-semibold text-brand-navy">
                سوالات متداول
              </h2>
              <div>
                {product.faqs.map((faq) => (
                  <FAQItem key={faq.id} faq={faq} />
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {product.reviews?.length > 0 && (
            <div className={CARD}>
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-persian text-xl font-semibold text-brand-navy">
                  نظرات کاربران
                </h2>
                <div className="flex items-center gap-2">
                  {/* Same figure as the hero: this block only renders when
                      approved reviews exist, so displayRating is the real
                      average here, not the unreviewed default. */}
                  <StarRating rating={displayRating} size={18} />
                  <span className="text-sm text-text-secondary">
                    {toPersianNumber(displayRating.toFixed(1))} از ۵
                  </span>
                </div>
              </div>
              <div className="divide-y divide-brand-mist">
                {product.reviews.map((review) => (
                  <div key={review.id} className="py-5 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-warm-white text-sm font-bold text-brand-navy">
                        {review.customer_name?.charAt(0) || "ک"}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text-primary">
                          {review.customer_name}
                        </p>
                        <StarRating rating={review.rating} size={12} />
                      </div>
                    </div>
                    <h4 className="mt-3 font-medium text-text-primary">
                      {review.title}
                    </h4>
                    <p className="mt-2 text-sm leading-7 text-text-secondary">
                      {review.body}
                    </p>
                    {(review.pros || review.cons) && (
                      <div className="mt-3 flex flex-wrap gap-4 text-xs">
                        {review.pros && (
                          <span className="text-status-success">
                            <Check size={12} className="ml-1 inline" />
                            {review.pros}
                          </span>
                        )}
                        {review.cons && (
                          <span className="text-status-error">
                            <X size={12} className="ml-1 inline" />
                            {review.cons}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Review submission */}
          <ReviewForm slug={slug} />
        </div>
      </div>
    </section>
  );
}
