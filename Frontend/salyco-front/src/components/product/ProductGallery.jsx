import { useEffect, useRef, useState } from "react";
import { Expand, ZoomIn } from "lucide-react";
import { toPersianNumber } from "../../utils/persian";
import ImageLightbox from "./ImageLightbox";

// Product image gallery: hover-lens on pointer devices, click (or Enter) to
// open the full-screen preview. `images` is [{ src, alt, key }] — the caller
// resolves URLs so this component stays transport-agnostic. Callers should key
// this component by product so a new product starts on its first image.

const FALLBACK_IMAGE = "/matress.png";
const LENS_SCALE = 1.9;

export default function ProductGallery({ images, name }) {
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState({});
  const [open, setOpen] = useState(false);
  const [lens, setLens] = useState(null);

  // Hover-lens is meaningless on touch (there is no cursor to track) and would
  // leave the image stuck mid-zoom after a tap.
  const touch = useRef(null);
  const finePointer = useRef(false);
  useEffect(() => {
    finePointer.current =
      window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;
  }, []);

  const resolve = (img) => (img && !broken[img.src] ? img.src : FALLBACK_IMAGE);
  const safeIndex = Math.min(index, Math.max(0, images.length - 1));
  const active = images[safeIndex];
  const strip = useRef(null);
  useEffect(() => {
    const row = strip.current;
    const thumb = row?.children[safeIndex];
    if (!thumb) return;
    const offset = thumb.getBoundingClientRect().left - row.getBoundingClientRect().left;
    if (offset < 0 || offset + thumb.offsetWidth > row.clientWidth) {
      row.scrollBy({ left: offset - (row.clientWidth - thumb.offsetWidth) / 2 });
    }
  }, [safeIndex]);
  const multiple = images.length > 1;

  const handleMouseMove = (e) => {
    if (!finePointer.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setLens({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  if (images.length === 0) return null;

  return (
    <div className="min-w-0 space-y-1 sm:space-y-3">
      <div className="overflow-hidden rounded-xl border border-brand-mist bg-white shadow-[0_1px_4px_rgba(5,46,95,0.06)]">
        <button
          type="button"
          onClick={() => setOpen(true)}
          onTouchStart={(event) => {
            touch.current = event.touches.length === 1 ? event.touches[0] : null;
          }}
          onTouchEnd={(event) => {
            if (!multiple || !touch.current || event.touches.length) return;
            const dx = event.changedTouches[0].clientX - touch.current.clientX;
            const dy = event.changedTouches[0].clientY - touch.current.clientY;
            touch.current = null;
            if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
              setIndex((safeIndex + (dx > 0 ? 1 : -1) + images.length) % images.length);
            }
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setLens(null)}
          aria-label={`بزرگ‌نمایی تصویر ${name}`}
          className="group relative block aspect-[4/3] max-h-[27svh] sm:max-h-[38svh] min-h-44 lg:max-h-none w-full touch-pan-y touch-pinch-zoom cursor-zoom-in overflow-hidden bg-brand-warm-white focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-navy"
        >
          <img
            src={resolve(active)}
            alt={active?.alt || name}
            draggable={false}
            onError={() =>
              active && setBroken((b) => ({ ...b, [active.src]: true }))
            }
            className="h-full w-full object-contain transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={
              lens
                ? {
                    transform: `scale(${LENS_SCALE})`,
                    transformOrigin: `${lens.x}% ${lens.y}%`,
                  }
                : undefined
            }
          />

          {/* Affordance: the image never looked clickable before. */}
          <span className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-text-primary/55 text-white opacity-90 backdrop-blur-md transition duration-200 group-hover:bg-brand-navy group-hover:opacity-100 motion-reduce:transition-none">
            <Expand size={16} />
          </span>

          <span className="pointer-events-none absolute bottom-3 left-3 hidden sm:inline-flex items-center gap-1.5 rounded-full bg-text-primary/65 px-3 py-1.5 font-persian text-[11px] font-medium text-white backdrop-blur-md transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 motion-reduce:transition-none">
            <ZoomIn size={13} className="shrink-0" />
            برای بزرگ‌نمایی کلیک کنید
          </span>

          {multiple && (
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-text-primary/65 px-2.5 py-1 font-persian text-[11px] font-medium text-white backdrop-blur-md [font-feature-settings:'tnum']">
              {toPersianNumber(safeIndex + 1)} از {toPersianNumber(images.length)}
            </span>
          )}
        </button>
      </div>

      {multiple && (
        <div ref={strip} className="flex gap-2 overflow-x-auto py-1">
          {images.map((img, i) => (
            <button
              key={img.key ?? img.src}
              type="button"
              onClick={() => setIndex(i)}
              onDoubleClick={() => setOpen(true)}
              aria-label={`نمایش تصویر ${toPersianNumber(i + 1)}`}
              aria-current={i === safeIndex}
              className={`h-12 w-12 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy focus-visible:ring-offset-2 motion-reduce:transition-none ${
                i === safeIndex
                  ? "border-brand-navy"
                  : "border-brand-mist opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={resolve(img)}
                loading="lazy"
                alt={img.alt || name}
                draggable={false}
                onError={() => setBroken((b) => ({ ...b, [img.src]: true }))}
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      )}

      {open && (
        <ImageLightbox
          images={images.map((img) => ({ ...img, src: resolve(img) }))}
          index={safeIndex}
          onIndexChange={setIndex}
          onClose={() => setOpen(false)}
          title={name}
        />
      )}
    </div>
  );
}
