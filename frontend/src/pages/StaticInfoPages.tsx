import {
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Mail,
  MessageCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, CouponBanner, Footer, Navbar } from "../components/ui";

const FAQ_DATA = [
  {
    category: "Orders & Delivery",
    items: [
      {
        q: "How do I track my order?",
        a: "Go to My Orders from the top-right account menu or click Track Order in the header. Each order shows a live 5-stage timeline (Placed, Packed, Shipped, Out for Delivery, Delivered).",
      },
      {
        q: "How long does delivery take?",
        a: "Orders typically ship within 1–2 business days and arrive within 3–5 business days across metro cities. Orders above ₹999 qualify for FREE shipping.",
      },
      {
        q: "Can I cancel my order after placing it?",
        a: "Orders can be cancelled before they enter the Shipped stage. Visit My Orders to check your current order status.",
      },
    ],
  },
  {
    category: "Returns & Refunds",
    items: [
      {
        q: "What is your 15-day return & exchange policy?",
        a: "Unused products with original tags and packaging can be returned or exchanged within 15 days of delivery. See our Return & Exchange Policy page for full details.",
      },
      {
        q: "How long do refunds take?",
        a: "Once your returned item passes quality inspection, refunds are initiated within 48 hours to your original payment method or Bewakoof Wallet.",
      },
    ],
  },
  {
    category: "Coupons & Payments",
    items: [
      {
        q: "How do I apply a coupon code?",
        a: "Copy any active code like SWAGAT, CARGOS100, or TRIBE10 from our Offers banner or Offers page and review your savings in My Bag before checkout.",
      },
      {
        q: "Is Cash on Delivery available?",
        a: "Yes, Cash on Delivery is available on eligible pin codes. This hackathon demo simulates checkout without charging real payment methods.",
      },
    ],
  },
];

export function ContactUsPage() {
  const [faqSearch, setFaqSearch] = useState("");
  const [activeCat, setActiveCat] = useState(FAQ_DATA[0].category);
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const activeItems =
    faqSearch.trim().length > 0
      ? FAQ_DATA.flatMap((c) => c.items).filter(
          (item) =>
            item.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
            item.a.toLowerCase().includes(faqSearch.toLowerCase())
        )
      : FAQ_DATA.find((c) => c.category === activeCat)?.items ?? [];

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar variant="storefront" />

      {/* Hero */}
      <section className="bg-[#fdd835] py-10">
        <div className="container-bwk flex items-center justify-between gap-8">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#212121] uppercase">
              Customer Care &amp; Help Center
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-[#212121]">
              How can we help you today?
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#424242]">
              Search answers on orders, 15-day returns, sizing, and offers, or reach
              our support team directly.
            </p>
          </div>
          <div className="w-full max-w-md">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#757575]" />
              <input
                type="search"
                value={faqSearch}
                onChange={(e) => {
                  setFaqSearch(e.target.value);
                  setOpenIdx(0);
                }}
                placeholder="Search FAQs (e.g. track, refund, coupon)"
                className="h-11 w-full rounded-lg border border-[#e0e0e0] bg-white pr-4 pl-10 text-sm text-[#212121] shadow-xs focus:border-[#212121] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <main className="container-bwk py-10 space-y-8">
        {/* Support Channels */}
        <div className="grid grid-cols-3 gap-5">
          <div className="rounded-xl border border-[#e0e0e0] bg-white p-5">
            <MessageCircle className="h-6 w-6 text-[#00c853]" />
            <h2 className="mt-3 text-sm font-bold text-[#212121]">WhatsApp Us</h2>
            <p className="mt-1 text-xs text-[#757575]">
              Instant order updates and quick help from 9 AM – 9 PM IST.
            </p>
            <Link
              to="/orders"
              className="mt-3 inline-block text-xs font-bold text-[#42a2a2] hover:underline"
            >
              Track an existing order →
            </Link>
          </div>

          <div className="rounded-xl border border-[#e0e0e0] bg-white p-5">
            <HelpCircle className="h-6 w-6 text-[#42a2a2]" />
            <h2 className="mt-3 text-sm font-bold text-[#212121]">
              Self-Serve Returns
            </h2>
            <p className="mt-1 text-xs text-[#757575]">
              15-day hassle-free returns and size exchanges on all apparel.
            </p>
            <Link
              to="/return-policy"
              className="mt-3 inline-block text-xs font-bold text-[#42a2a2] hover:underline"
            >
              Read Return &amp; Exchange Policy →
            </Link>
          </div>

          <div className="rounded-xl border border-[#e0e0e0] bg-white p-5">
            <Mail className="h-6 w-6 text-[#fdd835]" />
            <h2 className="mt-3 text-sm font-bold text-[#212121]">Email Support</h2>
            <p className="mt-1 text-xs text-[#757575]">
              Write to{" "}
              <span className="font-semibold text-[#212121]">
                care@bewakoof-rebuilt.local
              </span>{" "}
              for account or billing queries.
            </p>
            <Link
              to="/profile"
              className="mt-3 inline-block text-xs font-bold text-[#42a2a2] hover:underline"
            >
              Manage my account →
            </Link>
          </div>
        </div>

        {/* FAQ Tabs + Accordions */}
        <div className="grid grid-cols-12 gap-8 rounded-xl border border-[#e0e0e0] bg-white p-6">
          <aside className="col-span-4 space-y-1.5 border-r border-[#eeeeee] pr-6">
            <h3 className="mb-3 text-xs font-bold tracking-wider text-[#757575] uppercase">
              Help Topics
            </h3>
            {FAQ_DATA.map((cat) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => {
                  setFaqSearch("");
                  setActiveCat(cat.category);
                  setOpenIdx(0);
                }}
                className={`w-full cursor-pointer rounded-lg px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  !faqSearch && activeCat === cat.category
                    ? "border-l-4 border-[#fdd835] bg-[#fffef2] font-bold text-[#212121]"
                    : "text-[#424242] hover:bg-[#f5f5f5]"
                }`}
              >
                {cat.category}
              </button>
            ))}
          </aside>

          <section className="col-span-8 space-y-3">
            <h3 className="text-base font-bold text-[#212121]">
              {faqSearch.trim()
                ? `Search results for "${faqSearch.trim()}"`
                : activeCat}
            </h3>

            {activeItems.length === 0 ? (
              <p className="py-6 text-xs text-[#757575]">
                No FAQ entries matched your search. Try "track", "refund", or "coupon".
              </p>
            ) : (
              activeItems.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-lg border border-[#e0e0e0] bg-[#fafafa]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-xs font-bold text-[#212121]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#757575] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="border-t border-[#eeeeee] bg-white px-4 py-3 text-xs leading-relaxed text-[#616161]">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export function ReturnPolicyPage() {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar variant="storefront" />

      <main className="container-bwk py-10 space-y-8">
        <div className="rounded-xl border border-[#e0e0e0] bg-white p-8">
          <span className="inline-block rounded bg-[#fff9c4] px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#212121] uppercase">
            15-Day Promise
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-[#212121]">
            Return, Refund &amp; Exchange Policy
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#616161]">
            Changed your mind or need a different fit? We offer hassle-free returns
            and size exchanges within 15 days of order delivery.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-6">
            <div className="rounded-lg border border-[#eeeeee] bg-[#fafafa] p-5">
              <RefreshCw className="h-5 w-5 text-[#42a2a2]" />
              <h2 className="mt-3 text-sm font-bold text-[#212121]">
                15-Day Window
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#616161]">
                Raise a return or size exchange within 15 days from the date your
                order was marked Delivered.
              </p>
            </div>
            <div className="rounded-lg border border-[#eeeeee] bg-[#fafafa] p-5">
              <Truck className="h-5 w-5 text-[#fdd835]" />
              <h2 className="mt-3 text-sm font-bold text-[#212121]">
                Free Reverse Pickup
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#616161]">
                Our courier partner picks up the item from your saved address at
                zero additional pickup charge.
              </p>
            </div>
            <div className="rounded-lg border border-[#eeeeee] bg-[#fafafa] p-5">
              <ShieldCheck className="h-5 w-5 text-[#00c853]" />
              <h2 className="mt-3 text-sm font-bold text-[#212121]">
                48-Hour Refund Initiation
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#616161]">
                Refunds are processed within 48 hours of pickup quality check to your
                original payment method.
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-[#eeeeee] pt-6">
            <h3 className="text-sm font-bold text-[#212121]">
              Eligibility Checklist
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#424242]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#00c853]" />
                Item must be unworn, unwashed, and in original condition with all
                price tags intact.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#00c853]" />
                Footwear boxes and accessories packaging must be returned undamaged.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#00c853]" />
                Combo-pack items should be returned together if claiming a full refund.
              </li>
            </ul>

            <div className="mt-6 flex items-center gap-4">
              <Link to="/orders">
                <Button variant="primary" size="md">
                  VIEW MY ORDERS
                </Button>
              </Link>
              <Link to="/contact-us">
                <Button variant="outline" size="md">
                  NEED HELP? CONTACT US
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar variant="storefront" />

      <section className="bg-[#212121] py-12 text-white">
        <div className="container-bwk flex items-center justify-between gap-8">
          <div>
            <span className="inline-block rounded bg-[#fdd835] px-2.5 py-1 text-[11px] font-bold tracking-wider text-black uppercase">
              Our Story
            </span>
            <h1 className="mt-3 text-3xl font-extrabold">
              Distinctive Fashion for the Expressive Generation
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#d4d4d4]">
              Bewakoof Rebuilt is a full-stack e-commerce recreation crafted for the
              Reverse.Rebuilt.101 hackathon, bringing expressive oversized tees,
              cargos, hoodies, and streetwear accessories to a fast desktop experience.
            </p>
          </div>
          <Sparkles className="h-16 w-16 shrink-0 text-[#fdd835]" />
        </div>
      </section>

      <main className="container-bwk py-10 space-y-8">
        <div className="grid grid-cols-3 gap-6">
          <div className="rounded-xl border border-[#e0e0e0] bg-white p-6 text-center">
            <p className="text-3xl font-extrabold text-[#212121]">10 Cr+</p>
            <p className="mt-1 text-xs font-semibold text-[#757575] uppercase">
              Products Sold
            </p>
          </div>
          <div className="rounded-xl border border-[#e0e0e0] bg-white p-6 text-center">
            <p className="text-3xl font-extrabold text-[#212121]">2 Cr+</p>
            <p className="mt-1 text-xs font-semibold text-[#757575] uppercase">
              Happy Customers
            </p>
          </div>
          <div className="rounded-xl border border-[#e0e0e0] bg-white p-6 text-center">
            <p className="text-3xl font-extrabold text-[#212121]">100%</p>
            <p className="mt-1 text-xs font-semibold text-[#757575] uppercase">
              In-House Designs
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#e0e0e0] bg-white p-6">
          <div>
            <h2 className="text-base font-bold text-[#212121]">
              Ready to explore the catalog?
            </h2>
            <p className="mt-1 text-xs text-[#757575]">
              Browse Men&apos;s Oversized Tees, Women&apos;s Boyfriend Fits, and
              Streetwear Accessories.
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/men-clothing">
              <Button variant="primary" size="md">
                SHOP MEN
              </Button>
            </Link>
            <Link to="/women-clothing">
              <Button variant="outline" size="md">
                SHOP WOMEN
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export function OffersPage() {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar variant="storefront" />

      <main className="container-bwk py-8 space-y-6">
        <div className="rounded-xl bg-[#fdd835] p-6">
          <p className="text-[11px] font-bold tracking-widest text-[#212121] uppercase">
            Deals &amp; Delights
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#212121]">
            Active Coupons &amp; Combo Offers
          </h1>
          <p className="mt-1 text-xs text-[#424242]">
            Copy any code below and unlock extra savings on oversized tees, cargos,
            and hoodies.
          </p>
        </div>

        <CouponBanner />
      </main>

      <Footer />
    </div>
  );
}

export function LegalInfoPage({
  title,
  subtitle,
  sections,
}: {
  title: string;
  subtitle: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar variant="storefront" />

      <main className="container-bwk py-10">
        <div className="rounded-xl border border-[#e0e0e0] bg-white p-8 space-y-6">
          <div className="border-b border-[#eeeeee] pb-4">
            <h1 className="text-2xl font-extrabold text-[#212121]">{title}</h1>
            <p className="mt-1 text-xs text-[#757575]">{subtitle}</p>
          </div>

          <div className="space-y-5">
            {sections.map((s) => (
              <div key={s.heading}>
                <h2 className="text-sm font-bold text-[#212121]">{s.heading}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#616161]">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
