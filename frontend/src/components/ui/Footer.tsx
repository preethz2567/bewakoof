import { Banknote, RotateCcw, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { BewakoofWordmark } from "./Navbar";

export interface FooterProps {
  onSubscribe?: (email: string) => void;
}

export function Footer({ onSubscribe }: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onSubscribe?.(email.trim());
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-[#181818] pt-12 pb-10 text-[#d4d4d4]">
      <div className="container-bwk">
        {/* Brand Wordmark */}
        <div className="mb-8">
          <BewakoofWordmark light />
        </div>

        {/* 4 Top Columns */}
        <div className="grid grid-cols-4 gap-8 border-b border-[#2e2e2e] pb-10 text-xs">
          <div>
            <h4 className="mb-4 font-bold tracking-wider text-[#fdd835] uppercase">
              Customer Service
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/contact-us" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/orders" className="hover:text-white">Track Order</Link></li>
              <li><Link to="/return-policy" className="hover:text-white">Return &amp; Exchange Policy</Link></li>
              <li><Link to="/orders?status=returned" className="hover:text-white">Return Order</Link></li>
              <li><Link to="/contact-us" className="hover:text-white">Cancel Order</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-bold tracking-wider text-[#fdd835] uppercase">
              Company
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/about-us" className="hover:text-white">About Us</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/careers" className="hover:text-white">We are Hiring</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-bold tracking-wider text-[#fdd835] uppercase">
              Connect With Us
            </h4>
            <ul className="space-y-2.5 text-[#bdbdbd]">
              <li>4.7M People like this on Facebook</li>
              <li>1M Followers on Instagram</li>
              <li>care@bewakoof-rebuilt.local</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-bold tracking-wider text-[#fdd835] uppercase">
              Keep Up To Date
            </h4>
            <form onSubmit={handleSubscribe} className="flex">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubscribed(false);
                }}
                placeholder="Enter Email Id:"
                className="h-9 flex-1 border-b border-[#fdd835] bg-[#212121] px-3 text-xs text-white placeholder:text-[#9e9e9e] focus:outline-none"
              />
              <button
                type="submit"
                className="h-9 cursor-pointer bg-[#fdd835] px-4 text-xs font-bold text-black uppercase transition-colors hover:bg-[#fbc02d]"
              >
                Subscribe
              </button>
            </form>
            {subscribed && (
              <p className="mt-2 text-[11px] font-medium text-[#00c853]">
                Subscribed! Watch your inbox for drops.
              </p>
            )}
          </div>
        </div>

        {/* Trust, App & Payment Row */}
        <div className="grid grid-cols-3 gap-8 border-b border-[#2e2e2e] py-8 text-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <RotateCcw className="h-4 w-4 text-[#fdd835]" />
              <span>15 Days Return Policy*</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Banknote className="h-4 w-4 text-[#fdd835]" />
              <span>Cash On Delivery*</span>
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-bold tracking-wider text-[#fdd835] uppercase">
              Download The App
            </h4>
            <div className="flex items-center gap-2.5">
              <span className="rounded border border-[#424242] bg-[#212121] px-3 py-1.5 text-[11px] font-semibold text-white">
                Google Play
              </span>
              <span className="rounded border border-[#424242] bg-[#212121] px-3 py-1.5 text-[11px] font-semibold text-white">
                App Store
              </span>
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-bold tracking-wider text-[#fdd835] uppercase">
              100% Secure Payment
            </h4>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#bdbdbd]">
              <ShieldCheck className="h-4 w-4 text-[#00c853]" />
              <span className="rounded bg-[#262626] px-2 py-1">UPI</span>
              <span className="rounded bg-[#262626] px-2 py-1">VISA</span>
              <span className="rounded bg-[#262626] px-2 py-1">Mastercard</span>
              <span className="rounded bg-[#262626] px-2 py-1">RuPay</span>
              <span className="rounded bg-[#262626] px-2 py-1">COD</span>
            </div>
          </div>
        </div>

        {/* SEO Category Directory */}
        <div className="grid grid-cols-4 gap-8 pt-8 text-xs">
          <div>
            <h5 className="mb-3 font-bold text-white uppercase">Men&apos;s Clothing</h5>
            <ul className="space-y-1.5 text-[#9e9e9e]">
              <li><Link to="/men-t-shirts" className="hover:text-white">Men&apos;s T-Shirts</Link></li>
              <li><Link to="/men-t-shirts?q=oversized" className="hover:text-white">Oversized T-Shirts</Link></li>
              <li><Link to="/men-hoodies-sweatshirts" className="hover:text-white">Hoodies &amp; Sweatshirts</Link></li>
              <li><Link to="/men-joggers" className="hover:text-white">Cargo Joggers</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="mb-3 font-bold text-white uppercase">Women&apos;s Clothing</h5>
            <ul className="space-y-1.5 text-[#9e9e9e]">
              <li><Link to="/women-t-shirts" className="hover:text-white">Women&apos;s T-Shirts</Link></li>
              <li><Link to="/women-t-shirts" className="hover:text-white">Boyfriend T-Shirts</Link></li>
              <li><Link to="/women-hoodies-dresses" className="hover:text-white">Hoodies &amp; Dresses</Link></li>
              <li><Link to="/women-hoodies-dresses" className="hover:text-white">Co-ord Sets</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="mb-3 font-bold text-white uppercase">Accessories &amp; Footwear</h5>
            <ul className="space-y-1.5 text-[#9e9e9e]">
              <li><Link to="/accessories" className="hover:text-white">Casual Sneakers</Link></li>
              <li><Link to="/accessories" className="hover:text-white">Sliders</Link></li>
              <li><Link to="/accessories" className="hover:text-white">Baseball Caps</Link></li>
              <li><Link to="/accessories" className="hover:text-white">Sling Bags</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="mb-3 font-bold text-white uppercase">Explore</h5>
            <ul className="space-y-1.5 text-[#9e9e9e]">
              <li><Link to="/campaign/delights-coupons-discounts-offers-sale" className="hover:text-white">Offers</Link></li>
              <li><Link to="/fanbook-testimonial-reviews" className="hover:text-white">Fanbook</Link></li>
              <li><Link to="/dev/ui" className="text-[#fdd835] hover:underline">UI Design System (/dev/ui)</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
