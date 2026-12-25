import { BRAND } from "../config/brand";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  Info,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { getPaymentStatus } from "../api/payments";
import { toPersianNumber } from "../utils/persian";
import OrderSteps from "./checkout/OrderSteps";

const CARD =
  "rounded-xl border border-brand-mist bg-white shadow-[0_1px_4px_rgba(5,46,95,0.06)]";

const SALES_PHONE = BRAND.mobile;

// Keyed by the `status` the backend redirects with — settlement.py's outcome
// constants. Kept as data so a new outcome is one entry, not a new branch.
const OUTCOMES = {
  success: {
    icon: CheckCircle2,
    tone: "text-status-success",
    title: "پرداخت شما با موفقیت انجام شد",
    body: "سفارش شما ثبت و تأیید شد. جزئیات سفارش از طریق پیامک برای شما ارسال می‌شود.",
  },
  cancelled: {
    icon: Info,
    tone: "text-text-secondary",
    title: "پرداخت لغو شد",
    body: "پرداخت توسط شما لغو شد. سبد خرید شما دست‌نخورده باقی مانده و می‌توانید دوباره تلاش کنید.",
  },
  failed: {
    icon: XCircle,
    tone: "text-status-error",
    title: "پرداخت انجام نشد",
    body: "اگر مبلغی از حسابتان کسر شده، پیش از پرداخت دوباره با پشتیبانی تماس بگیرید.",
  },
  pending: {
    icon: Loader2,
    tone: "text-brand-navy",
    title: "پرداخت شما در حال بررسی است",
    body: "تا مشخص شدن نتیجه، دوباره پرداخت نکنید. برای بررسی وضعیت با پشتیبانی تماس بگیرید.",
  },
  mismatch: {
    icon: XCircle,
    tone: "text-status-error",
    title: "عدم تطابق مبلغ پرداخت",
    body: "مبلغ پرداخت‌شده با مبلغ سفارش مطابقت ندارد. لطفاً با پشتیبانی تماس بگیرید تا بررسی شود.",
  },
  notfound: {
    icon: XCircle,
    tone: "text-status-error",
    title: "اطلاعات پرداخت یافت نشد",
    body: "این پرداخت در سیستم ما ثبت نشده است. اگر مبلغی از حساب شما کسر شده، با پشتیبانی تماس بگیرید.",
  },
};

export default function PaymentResult() {
  const [params] = useSearchParams();
  const reported = params.get("status") || "failed";
  const orderId = params.get("order");
  const refNumber = params.get("ref");
  const message = params.get("message");
  const trackId = params.get("trackId");

  // The query string is what the gateway redirected with; the database is the
  // authority. Re-read it when a trackId is present so a reloaded or shared URL
  // cannot show a stale — or hand-edited — result.
  const [confirmed, setConfirmed] = useState(null);
  useEffect(() => {
    if (!trackId) return;
    let alive = true;
    getPaymentStatus(trackId)
      .then((data) => alive && setConfirmed({ ...data, trackId }))
      .catch(() => {
        /* The redirect params are enough to render — this is corroboration. */
      });
    return () => {
      alive = false;
    };
  }, [trackId]);

  const result = confirmed?.trackId === trackId ? confirmed : null;
  const outcomeKey = result ? ({
    VERIFIED: "success",
    FAILED: reported === "mismatch" ? "mismatch" : "failed",
    CANCELLED: "cancelled",
  }[result.status] || "pending") : reported;
  const outcome = OUTCOMES[outcomeKey] || OUTCOMES.failed;
  const Icon = outcome.icon;
  const shownRef = result ? result.ref_number : refNumber;
  const shownOrderId = result?.order_id || orderId;
  const shownMessage = result?.failure_reason || (outcomeKey === reported ? message : null);

  return (
    <section className="relative min-h-screen overflow-hidden bg-brand-warm-white pt-[var(--navbar-height)]">
      <div className="relative mx-auto max-w-[560px] px-4 py-6 sm:px-6 sm:py-12" dir="rtl">
        <OrderSteps step={2} />
        <div className={`${CARD} flex flex-col items-center p-5 text-center [overflow-wrap:anywhere] sm:p-9`}>
          <Icon
            className={`h-16 w-16 ${outcome.tone} ${
              outcomeKey === "pending" ? "animate-spin" : ""
            }`}
          />
          <h1 className="mt-4 font-persian text-xl font-bold text-brand-navy sm:text-2xl">
            {outcome.title}
          </h1>
          <p className="mt-2 font-persian text-sm leading-7 text-text-secondary">
            {outcome.body}
          </p>

          {shownMessage && outcomeKey !== "success" && (
            <p className="mt-4 w-full rounded-lg bg-status-error-bg px-4 py-3 font-persian text-sm text-status-error">
              {shownMessage}
            </p>
          )}

          {(shownOrderId || shownRef) && (
            <dl className="mt-6 w-full divide-y divide-brand-mist rounded-lg bg-brand-warm-white px-4 text-sm">
              {shownOrderId && (
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="font-persian text-text-secondary">شماره سفارش</dt>
                  <dd className="font-persian font-bold text-text-primary">
                    {toPersianNumber(shownOrderId)}
                  </dd>
                </div>
              )}
              {shownRef && (
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="font-persian text-text-secondary">شماره پیگیری</dt>
                  <dd
                    className="font-persian font-bold text-text-primary [font-feature-settings:'tnum']"
                    dir="ltr"
                  >
                    {shownRef}
                  </dd>
                </div>
              )}
            </dl>
          )}

          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
            {outcomeKey === "success" ? (
              <>
                <Link
                  to="/user-info"
                  className="flex-1 rounded-lg bg-brand-navy px-6 py-3 font-persian text-sm font-bold text-white transition hover:bg-action-hover"
                >
                  سفارش‌های من
                </Link>
                <Link
                  to="/products"
                  className="flex-1 rounded-lg border-2 border-brand-navy px-6 py-3 font-persian text-sm font-bold text-brand-navy transition hover:bg-brand-navy hover:text-white"
                >
                  ادامه خرید
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/cart"
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-navy px-6 py-3 font-persian text-sm font-bold text-white transition hover:bg-action-hover"
                >
                  <ArrowRight size={16} />
                  بازگشت به سبد خرید
                </Link>
                <a
                  href={`tel:${SALES_PHONE}`}
                  className="flex-1 rounded-lg border-2 border-brand-navy px-6 py-3 font-persian text-sm font-bold text-brand-navy transition hover:bg-brand-navy hover:text-white"
                >
                  پشتیبانی <bdi dir="ltr">{toPersianNumber(SALES_PHONE)}</bdi>
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
