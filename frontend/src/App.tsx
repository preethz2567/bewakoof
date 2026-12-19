import { useQuery } from "@tanstack/react-query";
import { Link, Route, Routes } from "react-router-dom";
import { API_BASE_URL } from "./api/catalog";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { CartDrawer } from "./components/cart/CartDrawer";
import { CouponBanner, Navbar } from "./components/ui";
import { AuthProvider } from "./context/AuthContext";
import { CartDrawerProvider } from "./context/CartDrawerContext";
import { CartPage } from "./pages/CartPage";
import { DevUiPage } from "./pages/DevUiPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { OrderDetailPage } from "./pages/OrderDetailPage";
import { OrdersPage } from "./pages/OrdersPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ProductListingPage } from "./pages/ProductListingPage";
import { ProfilePage } from "./pages/ProfilePage";
import {
  AboutPage,
  ContactUsPage,
  LegalInfoPage,
  OffersPage,
  ReturnPolicyPage,
} from "./pages/StaticInfoPages";
import { WishlistPage } from "./pages/WishlistPage";

interface HealthResponse {
  status: string;
  api: string;
  database: string;
  env?: string;
}

function HelloPage() {
  const { data, isLoading, isError, error, refetch } = useQuery<HealthResponse>({
    queryKey: ["health"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/health`);
      if (!res.ok) {
        throw new Error(`Health check failed with status ${res.status}`);
      }
      return res.json() as Promise<HealthResponse>;
    },
    retry: 1,
  });

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar variant="storefront" />
      <CouponBanner />
      <main className="flex items-center justify-center p-6 py-10">
        <div className="w-full max-w-lg rounded-xl border border-[#e0e0e0] bg-white p-8 shadow-sm">
        <div className="mb-4 inline-block rounded-md bg-[#fdd835] px-3 py-1 text-xs font-bold tracking-wider text-black">
          REVERSE.REBUILT.101
        </div>
        <h1 className="text-2xl font-bold text-[#212121]">Bewakoof Rebuilt</h1>
        <p className="mt-2 text-sm text-[#757575]">
          Connected to Spring Boot <code>/api/health</code> &amp; catalog endpoints.
        </p>

        <div className="mt-6 rounded-lg border border-[#eeeeee] bg-[#fafafa] p-4 text-sm">
          {isLoading && <p className="text-[#757575]">Checking API health…</p>}
          {isError && (
            <p className="font-medium text-[#ff1744]">
              Error: {error instanceof Error ? error.message : "Could not reach API"}
            </p>
          )}
          {data && (
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-[#757575]">Status</dt>
                <dd className="font-semibold text-[#00c853]">{data.status}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#757575]">API</dt>
                <dd className="font-medium text-[#212121]">{data.api}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#757575]">Database</dt>
                <dd className="font-medium text-[#212121]">{data.database}</dd>
              </div>
              {data.env && (
                <div className="flex justify-between">
                  <dt className="text-[#757575]">Environment</dt>
                  <dd className="font-medium text-[#212121]">{data.env}</dd>
                </div>
              )}
            </dl>
          )}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2.5 text-center text-xs font-bold">
          <Link to="/men-clothing" className="rounded-lg bg-[#fdd835] py-2.5 text-black hover:bg-[#fbc02d]">
            Men Clothing
          </Link>
          <Link to="/women-clothing" className="rounded-lg bg-[#fdd835] py-2.5 text-black hover:bg-[#fbc02d]">
            Women Clothing
          </Link>
          <Link to="/accessories" className="rounded-lg bg-[#fdd835] py-2.5 text-black hover:bg-[#fbc02d]">
            Accessories
          </Link>
          <Link to="/products" className="rounded-lg border border-[#e0e0e0] py-2.5 text-[#212121] hover:border-black">
            All Products
          </Link>
          <Link to="/products/1" className="rounded-lg border border-[#e0e0e0] py-2.5 text-[#212121] hover:border-black">
            Sample PDP #1
          </Link>
          <Link to="/dev/ui" className="rounded-lg border border-[#e0e0e0] py-2.5 text-[#212121] hover:border-black">
            /dev/ui
          </Link>
        </div>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 w-full cursor-pointer rounded-lg border border-[#e0e0e0] px-4 py-2 text-xs font-semibold text-[#757575] hover:border-[#212121] hover:text-[#212121]"
          >
            Recheck /api/health
          </button>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartDrawerProvider>
        <CartDrawer />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dev/health" element={<HelloPage />} />
          <Route path="/products" element={<ProductListingPage pageTitle="All Products" />} />
          <Route
            path="/men-clothing"
            element={<ProductListingPage presetGender="men" pageTitle="Clothes for Men" />}
          />
          <Route
            path="/women-clothing"
            element={<ProductListingPage presetGender="women" pageTitle="Women's Clothing" />}
          />
          <Route
            path="/accessories"
            element={
              <ProductListingPage
                presetCategory="accessories"
                pageTitle="Accessories & Footwear"
              />
            }
          />
          <Route
            path="/men-t-shirts"
            element={<ProductListingPage presetCategory="men-t-shirts" pageTitle="Men's T-Shirts" />}
          />
          <Route
            path="/men-hoodies-sweatshirts"
            element={
              <ProductListingPage
                presetCategory="men-hoodies-sweatshirts"
                pageTitle="Men's Hoodies & Sweatshirts"
              />
            }
          />
          <Route
            path="/men-joggers"
            element={
              <ProductListingPage
                presetCategory="men-joggers"
                pageTitle="Men's Joggers & Bottoms"
              />
            }
          />
          <Route
            path="/women-t-shirts"
            element={
              <ProductListingPage
                presetCategory="women-t-shirts"
                pageTitle="Women's T-Shirts & Tops"
              />
            }
          />
          <Route
            path="/women-hoodies-dresses"
            element={
              <ProductListingPage
                presetCategory="women-hoodies-dresses"
                pageTitle="Women's Hoodies & Dresses"
              />
            }
          />
          <Route path="/search" element={<ProductListingPage isSearchPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/p/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/login" element={<LoginPage initialMode="login" />} />
          <Route path="/signup" element={<LoginPage initialMode="signup" />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute>
                <OrderDetailPage />
              </ProtectedRoute>
            }
          />
          <Route path="/contact-us" element={<ContactUsPage />} />
          <Route path="/return-policy" element={<ReturnPolicyPage />} />
          <Route path="/about-us" element={<AboutPage />} />
          <Route
            path="/campaign/delights-coupons-discounts-offers-sale"
            element={<OffersPage />}
          />
          <Route
            path="/terms"
            element={
              <LegalInfoPage
                title="Terms & Conditions"
                subtitle="Bewakoof Rebuilt Hackathon Demo Storefront"
                sections={[
                  {
                    heading: "1. Demo Storefront Usage",
                    body: "This application is a hackathon recreation built for Reverse.Rebuilt.101. All product listings, coupons, and order tracking flows are simulated for demonstration purposes.",
                  },
                  {
                    heading: "2. Pricing & Coupons",
                    body: "Displayed prices, MRP, discounts, and coupon codes (SWAGAT, CARGOS100, TRIBE10) are demonstration values and do not represent real commercial transactions.",
                  },
                ]}
              />
            }
          />
          <Route
            path="/privacy"
            element={
              <LegalInfoPage
                title="Privacy Policy"
                subtitle="How demo account and session data are handled"
                sections={[
                  {
                    heading: "1. Local & Demo Data",
                    body: "Guest cart and wishlist items are keyed by a browser X-Session-Id. Recent searches are stored locally in your browser's localStorage and can be cleared anytime.",
                  },
                  {
                    heading: "2. Authentication",
                    body: "Demo user accounts use JWT authentication against the local Spring Boot backend. Do not enter real personal credentials or payment details.",
                  },
                ]}
              />
            }
          />
          <Route
            path="/careers"
            element={
              <LegalInfoPage
                title="We are Hiring"
                subtitle="Join the engineering & design crew behind Bewakoof Rebuilt"
                sections={[
                  {
                    heading: "Open Roles (Demo)",
                    body: "Full-Stack Engineers (React + Spring Boot), Product Designers, and Merchandising Specialists.",
                  },
                  {
                    heading: "How to Reach Out",
                    body: "Send your portfolio or GitHub profile to care@bewakoof-rebuilt.local.",
                  },
                ]}
              />
            }
          />
          <Route path="/dev/ui" element={<DevUiPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </CartDrawerProvider>
    </AuthProvider>
  );
}
