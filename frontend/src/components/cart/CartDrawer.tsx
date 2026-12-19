import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCartDrawer } from "../../context/CartDrawerContext";
import {
  useCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "../../hooks/useCartWishlist";
import { Button } from "../ui/Button";

const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function CartDrawer() {
  const { isOpen, closeDrawer } = useCartDrawer();
  const navigate = useNavigate();
  const { data: cart } = useCartQuery();
  const updateMut = useUpdateCartItemMutation();
  const removeMut = useRemoveCartItemMutation();

  if (!isOpen) return null;

  const items = cart?.items ?? [];
  const totalQty = cart?.totalQuantity ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
      <div
        className="flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#eeeeee] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#212121]" />
            <h2 className="text-base font-bold text-[#212121]">
              My Bag ({totalQty} {totalQty === 1 ? "Item" : "Items"})
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close bag"
            onClick={closeDrawer}
            className="cursor-pointer rounded-full p-1 text-[#757575] hover:bg-[#f5f5f5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {cart && items.length > 0 && (
          <div className="border-b border-[#eeeeee] bg-[#f0f7ff] px-5 py-2.5 text-xs font-medium text-[#1b74b8]">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0" />
              {cart.amountToFreeDelivery > 0 ? (
                <span>
                  Add <strong>{fmt(cart.amountToFreeDelivery)}</strong> more for{" "}
                  <strong>FREE delivery</strong>
                </span>
              ) : (
                <span>
                  Yayy! You unlocked <strong>FREE delivery</strong> on this order!
                </span>
              )}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-[#bdbdbd]" />
              <p className="mt-3 text-base font-bold text-[#212121]">
                Nothing in your bag yet!
              </p>
              <p className="mt-1 text-xs text-[#757575]">
                Explore Men, Women, or Accessories to add your favorites.
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  closeDrawer();
                  navigate("/products");
                }}
                className="mt-5"
              >
                Start Shopping
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 rounded-[0.75rem] border border-[#eeeeee] p-3"
                >
                  <div
                    onClick={() => {
                      closeDrawer();
                      navigate(`/products/${item.productId}`);
                    }}
                    className="flex h-24 w-20 shrink-0 cursor-pointer items-center justify-center rounded-[0.5rem] border border-[#eeeeee] bg-[#f5f5f5]"
                  >
                    <span
                      className="h-12 w-10 rounded border border-[#e0e0e0]"
                      style={{ backgroundColor: item.colorHex }}
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-[#212121]">
                          {item.brand}
                        </span>
                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() => removeMut.mutate(item.id)}
                          className="cursor-pointer text-[#9e9e9e] hover:text-[#ff1744]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="truncate text-xs text-[#757575]">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#757575]">
                        {item.colorName} · Size: <strong>{item.sizeLabel}</strong>
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded border border-[#e0e0e0]">
                        <button
                          type="button"
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            updateMut.mutate({
                              cartItemId: item.id,
                              quantity: item.quantity - 1,
                            })
                          }
                          className="cursor-pointer px-2 py-1 text-[#212121] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          disabled={item.quantity >= Math.min(10, item.stockQty)}
                          onClick={() =>
                            updateMut.mutate({
                              cartItemId: item.id,
                              quantity: item.quantity + 1,
                            })
                          }
                          className="cursor-pointer px-2 py-1 text-[#212121] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-bold text-[#212121]">
                          {fmt(item.lineTotal)}
                        </span>
                        {item.lineSavings > 0 && (
                          <p className="text-[10px] font-semibold text-[#00a152]">
                            Saved {fmt(item.lineSavings)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart && items.length > 0 && (
          <div className="border-t border-[#eeeeee] bg-[#fafafa] p-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-medium text-[#757575]">
                Total ({cart.deliveryFee === 0 ? "Free Delivery" : "incl. ₹30 delivery"})
              </span>
              <span className="text-lg font-bold text-[#212121]">
                {fmt(cart.totalAmount)}
              </span>
            </div>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => {
                closeDrawer();
                navigate("/cart");
              }}
            >
              GO TO BAG
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
