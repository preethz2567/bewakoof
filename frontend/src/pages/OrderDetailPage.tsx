import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, FastForward, MapPin, Package } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { advanceOrderStatusApi, fetchOrderByIdApi } from "../api/ordersProfile";
import { Button, Footer, Navbar } from "../components/ui";

const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function OrderDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: order, isLoading, isError, error } = useQuery({
    queryKey: ["order", id],
    queryFn: () => fetchOrderByIdApi(id),
  });

  const advanceMut = useMutation({
    mutationFn: () => advanceOrderStatusApi(id),
    onSuccess: (updated) => {
      qc.setQueryData(["order", id], updated);
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Navbar
        variant="storefront"
        showUtilityBar={false}
        onSearchSubmit={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)}
      />

      <main className="container-bwk py-8">
        <nav className="mb-5 flex items-center gap-2 text-xs text-[#757575]">
          <Link to="/orders" className="hover:text-[#212121]">
            My Orders
          </Link>
          <span>&gt;</span>
          <span className="font-semibold text-[#212121]">
            Order #{order?.orderNumber ?? id}
          </span>
        </nav>

        {isLoading && (
          <div className="h-72 animate-pulse rounded-[0.75rem] bg-[#eeeeee]" />
        )}

        {isError && (
          <div className="rounded-[0.75rem] border border-[#ffcdd2] bg-[#ffebee] p-6 text-sm text-[#c62828]">
            {error instanceof Error ? error.message : "Order not found"}
          </div>
        )}

        {order && (
          <div className="space-y-6">
            {/* Tracking Timeline Card */}
            <section className="rounded-[0.75rem] border border-[#e0e0e0] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#eeeeee] pb-4">
                <div>
                  <h1 className="text-xl font-bold text-[#212121]">
                    Order #{order.orderNumber}
                  </h1>
                  <p className="mt-0.5 text-xs text-[#757575]">
                    Current Status:{" "}
                    <strong className="text-[#00a152]">
                      {order.status.replace(/_/g, " ")}
                    </strong>
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  loading={advanceMut.isPending}
                  disabled={order.status === "DELIVERED"}
                  leftIcon={<FastForward className="h-4 w-4" />}
                  onClick={() => advanceMut.mutate()}
                >
                  {order.status === "DELIVERED"
                    ? "Delivered"
                    : "Advance Status (Demo)"}
                </Button>
              </div>

              {/* 5-Stage Horizontal Timeline */}
              <div className="mt-8 grid grid-cols-5 gap-2">
                {order.timeline.map((step, idx) => {
                  const isDone = step.completed;
                  return (
                    <div key={step.stage} className="relative flex flex-col items-center text-center">
                      {/* Connector Line */}
                      {idx < order.timeline.length - 1 && (
                        <div
                          className={[
                            "absolute top-4 left-1/2 h-1 w-full",
                            order.timeline[idx + 1]?.completed
                              ? "bg-[#00c853]"
                              : "bg-[#e0e0e0]",
                          ].join(" ")}
                        />
                      )}

                      {/* Node Circle */}
                      <div
                        className={[
                          "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold",
                          isDone
                            ? "border-[#00c853] bg-[#00c853] text-white"
                            : "border-[#bdbdbd] bg-white text-[#9e9e9e]",
                        ].join(" ")}
                      >
                        {isDone ? <Check className="h-4 w-4 stroke-[3]" /> : idx + 1}
                      </div>

                      <p
                        className={[
                          "mt-2.5 text-xs font-bold",
                          isDone ? "text-[#212121]" : "text-[#9e9e9e]",
                        ].join(" ")}
                      >
                        {step.label}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#757575]">
                        {step.timestamp
                          ? new Date(step.timestamp).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Pending"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Bottom 2-Column Details */}
            <div className="grid grid-cols-12 gap-6">
              {/* Items */}
              <section className="col-span-8 rounded-[0.75rem] border border-[#e0e0e0] bg-white p-6">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#212121]">
                  <Package className="h-4 w-4" />
                  Items in this Order ({order.items.length})
                </h2>
                <div className="divide-y divide-[#eeeeee]">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-4">
                        <Link
                          to={`/products/${item.productId}`}
                          className="flex h-20 w-16 shrink-0 items-center justify-center rounded-[0.5rem] border border-[#eeeeee] bg-[#f5f5f5]"
                        >
                          <span
                            className="h-11 w-9 rounded border border-[#d4d4d4]"
                            style={{ backgroundColor: item.colorHex }}
                          />
                        </Link>
                        <div>
                          <p className="text-xs font-bold text-[#212121]">{item.brand}</p>
                          <Link
                            to={`/products/${item.productId}`}
                            className="text-xs text-[#757575] hover:text-[#212121]"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-1 text-[11px] text-[#757575]">
                            {item.colorName} · Size: <strong>{item.sizeLabel}</strong> · Qty:{" "}
                            <strong>{item.quantity}</strong>
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-[#212121]">
                          {fmt(item.unitPrice * item.quantity)}
                        </p>
                        {item.mrp > item.unitPrice && (
                          <p className="text-xs text-[#9e9e9e] line-through">
                            {fmt(item.mrp * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Shipping Address & Price Summary */}
              <div className="col-span-4 space-y-6">
                <section className="rounded-[0.75rem] border border-[#e0e0e0] bg-white p-5">
                  <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#212121]">
                    <MapPin className="h-4 w-4 text-[#757575]" />
                    Delivery Address
                  </h3>
                  <div className="space-y-1 text-xs text-[#424242]">
                    <p className="font-bold text-[#212121]">
                      {order.addressSnapshot.fullName}
                    </p>
                    <p>{order.addressSnapshot.line1}</p>
                    <p>
                      {order.addressSnapshot.city}, {order.addressSnapshot.state} -{" "}
                      {order.addressSnapshot.pincode}
                    </p>
                    <p className="pt-1 text-[#757575]">
                      Phone: {order.addressSnapshot.phone}
                    </p>
                  </div>
                </section>

                <section className="rounded-[0.75rem] border border-[#e0e0e0] bg-white p-5">
                  <h3 className="mb-3 text-sm font-bold text-[#212121]">
                    Price Summary
                  </h3>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#757575]">Total MRP</dt>
                      <dd>{fmt(order.totalMrp)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#757575]">Bag Discount</dt>
                      <dd className="font-semibold text-[#00a152]">
                        -{fmt(order.bagDiscount)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#757575]">Delivery Fee</dt>
                      <dd>
                        {order.deliveryFee === 0 ? (
                          <span className="font-semibold text-[#00a152]">FREE</span>
                        ) : (
                          fmt(order.deliveryFee)
                        )}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#eeeeee] pt-2 text-sm font-bold text-[#212121]">
                      <dt>Total Paid</dt>
                      <dd>{fmt(order.totalAmount)}</dd>
                    </div>
                  </dl>
                </section>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
