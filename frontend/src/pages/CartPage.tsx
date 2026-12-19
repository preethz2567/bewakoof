import {
  Banknote,
  ChevronDown,
  MapPin,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createOrderFromCartApi, fetchAddressesApi } from "../api/ordersProfile";
import { Button, Navbar } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import {
  CART_QUERY_KEY,
  useCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "../hooks/useCartWishlist";

const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function CartPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { isAuthenticated } = useAuth();
  const { data: cart, isLoading } = useCartQuery();
  const updateMut = useUpdateCartItemMutation();
  const removeMut = useRemoveCartItemMutation();

  const [summaryOpen, setSummaryOpen] = useState(true);
  const [pincode, setPincode] = useState("");
  const [pincodeMsg, setPincodeMsg] = useState<string | null>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<number | undefined>(
    undefined
  );
  const [orderErr, setOrderErr] = useState<string | null>(null);

  const { data: addresses = [] } = useQuery({
    queryKey: ["addresses"],
    queryFn: fetchAddressesApi,
    enabled: isAuthenticated && checkoutModalOpen,
  });

  useEffect(() => {
    if (addresses.length > 0 && selectedAddressId === undefined) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  const placeOrderMut = useMutation({
    mutationFn: () => createOrderFromCartApi(selectedAddressId),
    onSuccess: async (order) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: CART_QUERY_KEY }),
        qc.invalidateQueries({ queryKey: ["orders"] }),
      ]);
      setCheckoutModalOpen(false);
      navigate(`/orders/${order.id}`);
    },
    onError: (err: Error) => {
      setOrderErr(err.message || "Could not place order");
    },
  });

  const handleProceed = () => {
    if (!isAuthenticated) {
      navigate("/login?src=/cart");
      return;
    }
    setOrderErr(null);
    setCheckoutModalOpen(true);
  };

  const items = cart?.items ?? [];
  const totalQty = cart?.totalQuantity ?? 0;

  return (
    <div className="min-h-screen bg-white">
      <Navbar variant="checkout" />

      <main className="container-bwk py-8">
        <h1 className="mb-6 text-xl font-bold text-[#212121]">
          My Bag{" "}
          <span className="font-normal text-[#757575]">
            ({totalQty} {totalQty === 1 ? "Item" : "Items"})
          </span>
        </h1>

        {isLoading && (
          <div className="grid animate-pulse grid-cols-12 gap-8">
            <div className="col-span-7 h-56 rounded-[0.75rem] bg-[#f5f5f5]" />
            <div className="col-span-5 h-56 rounded-[0.75rem] bg-[#f5f5f5]" />
          </div>
        )}

        {!isLoading && items.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-[0.75rem] border border-[#eeeeee] bg-[#fafafa] py-20 text-center">
            <ShoppingBag className="h-14 w-14 text-[#bdbdbd]" />
            <h2 className="mt-4 text-lg font-bold text-[#212121]">
              Your shopping bag is empty
            </h2>
            <p className="mt-1 text-xs text-[#757575]">
              Looks like you haven&apos;t added anything to your bag yet.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate("/products")}
              className="mt-6"
            >
              Continue Shopping
            </Button>
          </div>
        )}

        {!isLoading && cart && items.length > 0 && (
          <div className="grid grid-cols-12 gap-8">
            {/* Left Column: Delivery Progress + Line Items */}
            <div className="col-span-7 space-y-4">
              {/* Free Delivery Progress Bar */}
              <div className="flex items-center gap-3 rounded-[0.75rem] border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3 text-xs font-medium text-[#1b74b8]">
                <Truck className="h-4 w-4 shrink-0" />
                {cart.amountToFreeDelivery > 0 ? (
                  <span>
                    Shop for <strong>{fmt(cart.amountToFreeDelivery)}</strong> more to get{" "}
                    <strong>FREE delivery</strong>
                  </span>
                ) : (
                  <span>
                    Yayy! You get <strong>FREE delivery</strong> on this order!
                  </span>
                )}
              </div>

              {/* Savings Banner */}
              {cart.bagDiscount > 0 && (
                <div className="rounded-[0.75rem] border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-2.5 text-xs font-semibold text-[#15803d]">
                  You are saving {fmt(cart.bagDiscount)} on this order
                </div>
              )}

              {/* Cart Items */}
              <div className="space-y-4">
                {items.map((item) => {
                  const maxQty = Math.min(10, Math.max(1, item.stockQty));
                  return (
                    <div
                      key={item.id}
                      className="flex gap-4 rounded-[0.75rem] border border-[#e0e0e0] bg-white p-4"
                    >
                      <Link
                        to={`/products/${item.productId}`}
                        className="flex h-32 w-24 shrink-0 items-center justify-center rounded-[0.5rem] border border-[#eeeeee] bg-[#f5f5f5]"
                      >
                        <span
                          className="h-16 w-12 rounded border border-[#d4d4d4]"
                          style={{ backgroundColor: item.colorHex }}
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-[#212121]">
                              {item.brand}
                            </span>
                            <button
                              type="button"
                              aria-label="Remove Product"
                              onClick={() => removeMut.mutate(item.id)}
                              className="cursor-pointer rounded p-1 text-[#9e9e9e] hover:bg-[#f5f5f5] hover:text-[#ff1744]"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          <Link
                            to={`/products/${item.productId}`}
                            className="mt-0.5 block truncate text-xs text-[#757575] hover:text-[#212121]"
                          >
                            {item.title}
                          </Link>

                          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#00a152]">
                            <Truck className="h-3.5 w-3.5" />
                            {item.shipsInLabel}
                          </p>
                        </div>

                        <div className="mt-3 flex items-end justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="rounded-[0.375rem] border border-[#e0e0e0] bg-[#fafafa] px-2.5 py-1 text-xs font-semibold text-[#212121]">
                              Size : {item.sizeLabel}
                            </span>

                            <label className="inline-flex items-center gap-1 rounded-[0.375rem] border border-[#e0e0e0] bg-[#fafafa] px-2.5 py-1 text-xs font-semibold text-[#212121]">
                              <span>Qty :</span>
                              <select
                                value={item.quantity}
                                onChange={(e) =>
                                  updateMut.mutate({
                                    cartItemId: item.id,
                                    quantity: Number(e.target.value),
                                  })
                                }
                                className="cursor-pointer bg-transparent font-bold focus:outline-none"
                              >
                                {Array.from({ length: maxQty }).map((_, i) => (
                                  <option key={i + 1} value={i + 1}>
                                    {i + 1}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>

                          <div className="text-right">
                            <div className="flex items-baseline gap-2">
                              <span className="text-base font-bold text-[#212121]">
                                {fmt(item.lineTotal)}
                              </span>
                              {item.mrp > item.unitPrice && (
                                <span className="text-xs text-[#9e9e9e] line-through">
                                  {fmt(item.mrp * item.quantity)}
                                </span>
                              )}
                            </div>
                            {item.lineSavings > 0 && (
                              <p className="text-[11px] font-semibold text-[#00a152]">
                                {fmt(item.lineSavings)} saved
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Pincode, Coupons, Price Summary, Proceed */}
            <div className="col-span-5 space-y-4">
              {/* Pincode Estimate */}
              <div className="rounded-[0.75rem] border border-[#fde68a] bg-[#fffbeb] p-3.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!/^\d{6}$/.test(pincode.trim())) {
                      setPincodeMsg("Enter a valid 6-digit pincode.");
                    } else {
                      setPincodeMsg(`Delivery to ${pincode.trim()} in 2-4 days.`);
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-[#212121]" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter pincode for delivery estimate"
                    className="flex-1 bg-transparent text-xs font-medium text-[#212121] placeholder:text-[#757575] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer text-xs font-bold text-[#207bb4] hover:underline"
                  >
                    Check
                  </button>
                </form>
                {pincodeMsg && (
                  <p className="mt-1.5 pl-6 text-[11px] font-medium text-[#00a152]">
                    {pincodeMsg}
                  </p>
                )}
              </div>

              {/* Best Offer Card */}
              <div className="relative mt-2 rounded-[0.75rem] border border-[#e9d5ff] bg-[#faf5ff] p-4 pt-5">
                <span className="absolute -top-2.5 left-3 inline-block rounded-full border border-[#e9d5ff] bg-[#f3e8ff] px-2.5 py-0.5 text-[11px] font-bold text-[#6b21a8]">
                  Best offer for you
                </span>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-[#212121]">
                    <strong className="text-[#6b21a8]">SWAGAT</strong> — Flat ₹200 OFF on
                    orders above ₹1499
                  </p>
                  <Tag className="h-4 w-4 shrink-0 text-[#6b21a8]" />
                </div>
              </div>

              {/* Collapsible Price Summary */}
              <div className="rounded-[0.75rem] border border-[#e0e0e0] bg-white p-4">
                <button
                  type="button"
                  onClick={() => setSummaryOpen((o) => !o)}
                  className="flex w-full cursor-pointer items-center justify-between text-sm font-bold text-[#212121]"
                >
                  <span>Price Summary</span>
                  <span className="flex items-center gap-2">
                    <span>{fmt(cart.totalAmount)}</span>
                    <ChevronDown
                      className={[
                        "h-4 w-4 text-[#757575] transition-transform",
                        summaryOpen ? "rotate-180" : "",
                      ].join(" ")}
                    />
                  </span>
                </button>

                {summaryOpen && (
                  <dl className="mt-4 space-y-2.5 border-t border-[#eeeeee] pt-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#757575]">Total MRP (Incl. of taxes)</dt>
                      <dd className="font-medium text-[#212121]">{fmt(cart.totalMrp)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#757575]">Bag Discount</dt>
                      <dd className="font-semibold text-[#00a152]">
                        -{fmt(cart.bagDiscount)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#757575]">Delivery Fee</dt>
                      <dd className="font-medium text-[#212121]">
                        {cart.deliveryFee === 0 ? (
                          <span className="font-semibold text-[#00a152]">FREE</span>
                        ) : (
                          fmt(cart.deliveryFee)
                        )}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#eeeeee] pt-2.5 text-sm font-bold text-[#212121]">
                      <dt>Total</dt>
                      <dd>{fmt(cart.totalAmount)}</dd>
                    </div>
                  </dl>
                )}
              </div>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleProceed}
              >
                PROCEED
              </Button>

              {/* Trust Strip */}
              <div className="grid grid-cols-3 gap-3 pt-2 text-center text-[10px] font-semibold text-[#757575] uppercase">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="h-5 w-5 text-[#212121]" />
                  <span>Quality Assurance</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Banknote className="h-5 w-5 text-[#212121]" />
                  <span>100% Secure Payment</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RotateCcw className="h-5 w-5 text-[#212121]" />
                  <span>Easy Returns</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Demo Checkout Modal (No real payment) */}
      {checkoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-[1rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#eeeeee] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f5e9] text-[#00c853]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#212121]">
                    Confirm Demo Order
                  </h3>
                  <p className="text-[11px] text-[#757575]">
                    No real payment is processed in this hackathon demo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutModalOpen(false)}
                className="rounded p-1 text-[#757575] hover:bg-[#f5f5f5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#757575]">
                  Select Delivery Address
                </span>
                <Link
                  to="/profile"
                  className="text-xs font-semibold text-[#42a2a2] hover:underline"
                >
                  Manage Addresses
                </Link>
              </div>

              {addresses.length === 0 ? (
                <div className="mt-2 rounded border border-dashed border-[#bdbdbd] bg-[#fafafa] p-3 text-xs text-[#757575]">
                  No saved addresses found. You can{" "}
                  <Link
                    to="/profile"
                    className="font-bold text-[#212121] underline"
                  >
                    add one in Profile
                  </Link>{" "}
                  or place with your default account details.
                </div>
              ) : (
                <div className="mt-2 max-h-48 space-y-2 overflow-y-auto pr-1">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-2.5 rounded border p-3 text-xs transition ${
                        selectedAddressId === addr.id
                          ? "border-[#fdd835] bg-[#fffef5]"
                          : "border-[#e0e0e0] hover:border-[#bdbdbd]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="checkoutAddress"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-0.5 accent-[#212121]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#212121]">
                            {addr.fullName}
                          </span>
                          <span className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#424242]">
                            {addr.addressType}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[#424242]">
                          {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between rounded bg-[#f7f7f7] px-4 py-3 text-xs">
              <span className="text-[#757575]">
                Order Total ({totalQty} {totalQty === 1 ? "item" : "items"})
              </span>
              <span className="text-base font-bold text-[#212121]">
                {fmt(cart?.totalAmount ?? 0)}
              </span>
            </div>

            {orderErr && (
              <p className="mt-3 text-xs font-medium text-[#e53935]">{orderErr}</p>
            )}

            <div className="mt-5 flex gap-3">
              <Button
                variant="outline"
                size="md"
                onClick={() => setCheckoutModalOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                disabled={placeOrderMut.isPending}
                onClick={() => placeOrderMut.mutate()}
                className="flex-1"
              >
                {placeOrderMut.isPending ? "PLACING ORDER..." : "PLACE DEMO ORDER"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
