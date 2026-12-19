import { Heart, LogOut, Package, ShoppingBag, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Footer, Navbar } from "../components/ui";
import { useAuth } from "../context/AuthContext";

export function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar
        variant="storefront"
        showUtilityBar={false}
        onSearchSubmit={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)}
      />

      <main className="container-bwk py-10">
        <div className="grid grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="col-span-3 space-y-2 rounded-[0.75rem] border border-[#e0e0e0] bg-white p-4">
            <div className="border-b border-[#eeeeee] pb-3">
              <p className="text-xs text-[#757575]">Signed in as</p>
              <p className="text-sm font-bold text-[#212121]">{user?.fullName}</p>
              <p className="text-xs text-[#757575]">{user?.email}</p>
            </div>
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-[0.5rem] bg-[#fffde7] px-3 py-2 text-xs font-bold text-[#212121]"
            >
              <User className="h-4 w-4" />
              My Profile
            </Link>
            <Link
              to="/orders"
              className="flex items-center gap-2.5 rounded-[0.5rem] px-3 py-2 text-xs font-medium text-[#424242] hover:bg-[#f5f5f5]"
            >
              <Package className="h-4 w-4" />
              My Orders
            </Link>
            <Link
              to="/wishlist"
              className="flex items-center gap-2.5 rounded-[0.5rem] px-3 py-2 text-xs font-medium text-[#424242] hover:bg-[#f5f5f5]"
            >
              <Heart className="h-4 w-4" />
              My Wishlist
            </Link>
            <Link
              to="/cart"
              className="flex items-center gap-2.5 rounded-[0.5rem] px-3 py-2 text-xs font-medium text-[#424242] hover:bg-[#f5f5f5]"
            >
              <ShoppingBag className="h-4 w-4" />
              My Bag
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/");
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-[0.5rem] px-3 py-2 text-left text-xs font-semibold text-[#ff1744] hover:bg-[#ffebee]"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </aside>

          {/* Profile Details */}
          <section className="col-span-9 rounded-[0.75rem] border border-[#e0e0e0] bg-white p-8">
            <h1 className="border-b border-[#eeeeee] pb-4 text-xl font-bold text-[#212121]">
              My Profile
            </h1>

            <dl className="mt-6 grid grid-cols-2 gap-6 text-sm">
              <div>
                <dt className="text-xs text-[#757575]">Full Name</dt>
                <dd className="mt-1 font-semibold text-[#212121]">{user?.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#757575]">Email Address</dt>
                <dd className="mt-1 font-semibold text-[#212121]">{user?.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#757575]">Phone</dt>
                <dd className="mt-1 font-semibold text-[#212121]">
                  {user?.phone || "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#757575]">Role</dt>
                <dd className="mt-1 font-semibold text-[#212121]">{user?.role}</dd>
              </div>
            </dl>

            <div className="mt-8 flex gap-3">
              <Button variant="primary" size="md" onClick={() => navigate("/products")}>
                Continue Shopping
              </Button>
              <Button variant="outline" size="md" onClick={() => navigate("/orders")}>
                View Orders
              </Button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
