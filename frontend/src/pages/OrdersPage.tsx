import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Heart, LogOut, Package, ShoppingBag, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { fetchOrdersApi } from "../api/ordersProfile";
import { Button, Footer, Navbar } from "../components/ui";
import { useAuth } from "../context/AuthContext";

const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const STATUS_BADGE: Record<string, string> = {
  PLACED: "bg-[#fff8e1] text-[#e65100] border-[#ffe082]",
  PACKED: "bg-[#e3f2fd] text-[#1565c0] border-[#bbdefb]",
  SHIPPED: "bg-[#ede9fe] text-[#6b21a8] border-[#ddd6fe]",
  OUT_FOR_DELIVERY: "bg-[#fff3e0] text-[#ef6c00] border-[#ffcc80]",
  DELIVERED: "bg-[#e8f5e9] text-[#00a152] border-[#c8e6c9]",
};

export function OrdersPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: fetchOrdersApi,
  });

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar
        variant="storefront"
        showUtilityBar={false}
        onSearchSubmit={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)}
      />

      <main className="container-bwk py-10">
        <div className="grid grid-cols-12 gap-8">
          {/* Account Sidebar */}
          <aside className="col-span-3 h-fit space-y-2 rounded-[0.75rem] border border-[#e0e0e0] bg-white p-4">
            <div className="border-b border-[#eeeeee] pb-3">
              <p className="text-xs text-[#757575]">Signed in as</p>
              <p className="text-sm font-bold text-[#212121]">{user?.fullName}</p>
              <p className="text-xs text-[#757575]">{user?.email}</p>
            </div>
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-[0.5rem] px-3 py-2 text-xs font-medium text-[#424242] hover:bg-[#f5f5f5]"
            >
              <User className="h-4 w-4" />
              My Profile
            </Link>
            <Link
              to="/orders"
              className="flex items-center gap-2.5 rounded-[0.5rem] bg-[#fffde7] px-3 py-2 text-xs font-bold text-[#212121]"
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

          {/* Orders List */}
          <section className="col-span-9 space-y-4">
            <h1 className="text-xl font-bold text-[#212121]">
              My Orders{" "}
              <span className="font-normal text-[#757575]">({orders.length})</span>
            </h1>

            {isLoading && (
              <div className="space-y-4">
                <div className="h-40 animate-pulse rounded-[0.75rem] bg-[#eeeeee]" />
                <div className="h-40 animate-pulse rounded-[0.75rem] bg-[#eeeeee]" />
              </div>
            )}

            {!isLoading && orders.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-[0.75rem] border border-[#e0e0e0] bg-white py-20 text-center">
                <Package className="h-12 w-12 text-[#bdbdbd]" />
                <h2 className="mt-4 text-base font-bold text-[#212121]">
                  No orders placed yet
                </h2>
                <p className="mt-1 text-xs text-[#757575]">
                  Add items to your bag and place a demo order to track it live.
                </p>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate("/products")}
                  className="mt-5"
                >
                  Start Shopping
                </Button>
              </div>
            )}

            {!isLoading &&
              orders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => navigate(`/orders/${order.id}`)}
                  className="cursor-pointer rounded-[0.75rem] border border-[#e0e0e0] bg-white p-5 transition-shadow hover:shadow-[0_6px_12px_rgba(0,0,0,0.08)]"
                >
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-3">
                    <div className="flex items-center gap-4 text-xs">
                      <span className="font-bold text-[#212121]">
                        Order #{order.orderNumber}
                      </span>
                      <span className="text-[#757575]">
                        Placed on{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={[
                          "rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase",
                          STATUS_BADGE[order.status] ??
                            "border-[#e0e0e0] bg-[#fafafa] text-[#212121]",
                        ].join(" ")}
                      >
                        {order.status.replace(/_/g, " ")}
                      </span>
                      <span className="text-sm font-bold text-[#212121]">
                        {fmt(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-[0.375rem] border border-[#eeeeee] bg-[#f5f5f5]">
                            <span
                              className="h-9 w-7 rounded border border-[#d4d4d4]"
                              style={{ backgroundColor: item.colorHex }}
                            />
                          </div>
                          <div className="max-w-[240px]">
                            <p className="truncate text-xs font-bold text-[#212121]">
                              {item.brand}
                            </p>
                            <p className="truncate text-xs text-[#757575]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#757575]">
                              Size: {item.sizeLabel} · Qty: {item.quantity} ·{" "}
                              <strong className="text-[#212121]">
                                {fmt(item.unitPrice)}
                              </strong>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#207bb4]">
                      Track Order
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              ))}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
