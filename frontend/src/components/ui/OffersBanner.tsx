import { Check, Copy, Sparkles, Tag, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const ANNOUNCEMENTS = [
  {
    icon: Sparkles,
    text: "10 Crores+ Products Sold  •  Free Delivery on orders above ₹999",
    ctaLabel: "Shop Bestsellers",
    to: "/products?sort=bestseller",
  },
  {
    icon: Tag,
    text: "NEW USER OFFER: Flat ₹200 OFF on orders above ₹1,499 — Code: SWAGAT",
    ctaLabel: "Explore Now",
    to: "/products",
  },
  {
    icon: Truck,
    text: "BUY 2 OVERSIZED T-SHIRTS FOR ₹1,199  •  15-Day Easy Returns",
    ctaLabel: "Shop Men's Tees",
    to: "/men-t-shirts",
  },
];

export function OffersStrip() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const current = ANNOUNCEMENTS[idx];
  const Icon = current.icon;

  return (
    <div className="w-full bg-[#212121] text-white">
      <div className="container-bwk flex h-8 items-center justify-between text-[11px] font-medium">
        <div className="flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-[#fdd835]" />
          <span>{current.text}</span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to={current.to}
            className="font-bold text-[#fdd835] hover:underline"
          >
            {current.ctaLabel} →
          </Link>
          <div className="flex items-center gap-1">
            {ANNOUNCEMENTS.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Announcement ${i + 1}`}
                onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === idx ? "w-4 bg-[#fdd835]" : "w-1.5 bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const COUPONS = [
  {
    code: "SWAGAT",
    badge: "BESTSELLER OFFER",
    title: "Flat ₹200 OFF",
    subtitle: "On orders above ₹1,499",
    accent: "bg-[#faf5ff] border-[#d8b4fe]",
    pill: "bg-[#6b21a8] text-white",
  },
  {
    code: "CARGOS100",
    badge: "BOTTOMWEAR",
    title: "Flat ₹100 OFF",
    subtitle: "On Cargo Joggers & Track Pants",
    accent: "bg-[#fffef2] border-[#fdd835]",
    pill: "bg-[#212121] text-[#fdd835]",
  },
  {
    code: "TRIBE10",
    badge: "MEMBERSHIP",
    title: "Extra 10% OFF",
    subtitle: "TriBe Exclusive on Hoodies & Tees",
    accent: "bg-[#f0fdfa] border-[#5eead4]",
    pill: "bg-[#0f766e] text-white",
  },
];

export function CouponBanner() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000);
  };

  return (
    <section className="container-bwk my-4">
      <div className="rounded-xl border border-[#eeeeee] bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#fdd835] text-black">
              <Tag className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-sm font-bold tracking-wide text-[#212121] uppercase">
              Extra Savings &amp; Coupon Offers
            </h2>
          </div>
          <span className="text-[11px] font-medium text-[#757575]">
            Click to copy coupon code for checkout
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {COUPONS.map((c) => {
            const isCopied = copiedCode === c.code;
            return (
              <div
                key={c.code}
                className={`flex items-center justify-between rounded-lg border border-dashed px-4 py-3 ${c.accent}`}
              >
                <div>
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase ${c.pill}`}
                  >
                    {c.badge}
                  </span>
                  <p className="mt-1 text-sm font-extrabold text-[#212121]">
                    {c.title}
                  </p>
                  <p className="text-[11px] text-[#616161]">{c.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(c.code)}
                  className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded border border-[#212121] bg-white px-3 py-1.5 text-xs font-bold text-[#212121] transition hover:bg-[#212121] hover:text-white"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#00c853]" />
                      <span>COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{c.code}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
