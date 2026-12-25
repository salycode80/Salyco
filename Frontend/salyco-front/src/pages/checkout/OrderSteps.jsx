import { Check } from "lucide-react";
import { toPersianNumber } from "../../utils/persian";

export default function OrderSteps({ step }) {
  return (
    <ol dir="rtl" aria-label="مراحل خرید" className="mb-6 flex items-center font-persian text-xs font-medium sm:text-sm">
      {["سبد خرید", "تحویل", "پرداخت"].map((label, index) => (
        <li key={label} aria-current={index === step ? "step" : undefined}
          className="flex items-center gap-1.5 text-text-secondary not-last:flex-1 not-last:after:mx-1 not-last:after:h-px not-last:after:flex-1 not-last:after:bg-brand-mist aria-[current=step]:font-bold aria-[current=step]:text-brand-navy">
          <span className={`grid size-7 place-items-center rounded-full border ${index === step ? "border-brand-navy bg-brand-navy text-white" : "border-brand-mist bg-white text-brand-navy"}`}>
            {index < step ? <Check size={16} aria-hidden="true" /> : toPersianNumber(index + 1)}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}
