import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addCartItem,
  addToWishlist,
  fetchCart,
  fetchWishlist,
  removeCartItem,
  removeFromWishlist,
  updateCartItem,
  type CartResponse,
  type WishlistResponse,
} from "../api/cartWishlist";
import type { ProductCardData } from "../types/catalog";

export const CART_QUERY_KEY = ["cart"] as const;
export const WISHLIST_QUERY_KEY = ["wishlist"] as const;

function recomputeCartTotals(cart: CartResponse): CartResponse {
  const items = cart.items.map((item) => {
    const lineTotal = item.unitPrice * item.quantity;
    const lineSavings = Math.max(0, item.mrp - item.unitPrice) * item.quantity;
    return { ...item, lineTotal, lineSavings };
  });
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalMrp = items.reduce((sum, i) => sum + i.mrp * i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const bagDiscount = Math.max(0, totalMrp - subtotal);
  const threshold = cart.freeDeliveryThreshold ?? 999;
  const deliveryFee = subtotal > 0 && subtotal < threshold ? 30 : 0;
  const totalAmount = subtotal + deliveryFee;
  const amountToFreeDelivery = subtotal >= threshold ? 0 : threshold - subtotal;

  return {
    ...cart,
    items,
    totalQuantity,
    totalMrp,
    bagDiscount,
    subtotal,
    deliveryFee,
    totalAmount,
    amountToFreeDelivery,
  };
}

export function useCartQuery() {
  return useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: fetchCart,
    staleTime: 30_000,
  });
}

export function useAddToCartMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: addCartItem,
    onMutate: async ({ variantId, quantity }) => {
      await qc.cancelQueries({ queryKey: CART_QUERY_KEY });
      const prev = qc.getQueryData<CartResponse>(CART_QUERY_KEY);
      if (prev) {
        const idx = prev.items.findIndex((i) => i.variantId === variantId);
        if (idx >= 0) {
          const nextItems = prev.items.map((it, i) =>
            i === idx ? { ...it, quantity: it.quantity + quantity } : it
          );
          qc.setQueryData(CART_QUERY_KEY, recomputeCartTotals({ ...prev, items: nextItems }));
        } else {
          qc.setQueryData(CART_QUERY_KEY, {
            ...prev,
            totalQuantity: prev.totalQuantity + quantity,
          });
        }
      }
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(CART_QUERY_KEY, ctx.prev);
    },
    onSuccess: (data) => {
      qc.setQueryData(CART_QUERY_KEY, data);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
}

export function useUpdateCartItemMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ cartItemId, quantity }: { cartItemId: number; quantity: number }) =>
      updateCartItem(cartItemId, quantity),
    onMutate: async ({ cartItemId, quantity }) => {
      await qc.cancelQueries({ queryKey: CART_QUERY_KEY });
      const prev = qc.getQueryData<CartResponse>(CART_QUERY_KEY);
      if (prev) {
        const nextItems = prev.items.map((it) =>
          it.id === cartItemId ? { ...it, quantity } : it
        );
        qc.setQueryData(CART_QUERY_KEY, recomputeCartTotals({ ...prev, items: nextItems }));
      }
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(CART_QUERY_KEY, ctx.prev);
    },
    onSuccess: (data) => {
      qc.setQueryData(CART_QUERY_KEY, data);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
}

export function useRemoveCartItemMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: removeCartItem,
    onMutate: async (cartItemId) => {
      await qc.cancelQueries({ queryKey: CART_QUERY_KEY });
      const prev = qc.getQueryData<CartResponse>(CART_QUERY_KEY);
      if (prev) {
        const nextItems = prev.items.filter((it) => it.id !== cartItemId);
        qc.setQueryData(CART_QUERY_KEY, recomputeCartTotals({ ...prev, items: nextItems }));
      }
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(CART_QUERY_KEY, ctx.prev);
    },
    onSuccess: (data) => {
      qc.setQueryData(CART_QUERY_KEY, data);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
}

export function useWishlistQuery() {
  return useQuery({
    queryKey: WISHLIST_QUERY_KEY,
    queryFn: fetchWishlist,
    staleTime: 30_000,
  });
}

export function useToggleWishlistMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      currentlyWishlisted,
    }: {
      productId: number;
      currentlyWishlisted: boolean;
      productSnapshot?: ProductCardData;
    }) => {
      return currentlyWishlisted
        ? removeFromWishlist(productId)
        : addToWishlist(productId);
    },
    onMutate: async ({ productId, currentlyWishlisted, productSnapshot }) => {
      await qc.cancelQueries({ queryKey: WISHLIST_QUERY_KEY });
      const prev = qc.getQueryData<WishlistResponse>(WISHLIST_QUERY_KEY);
      if (prev) {
        const nextItems = currentlyWishlisted
          ? prev.items.filter((p) => p.id !== productId)
          : productSnapshot
          ? [productSnapshot, ...prev.items]
          : prev.items;
        qc.setQueryData(WISHLIST_QUERY_KEY, {
          ...prev,
          items: nextItems,
          totalItems: currentlyWishlisted
            ? Math.max(0, prev.totalItems - 1)
            : prev.totalItems + 1,
        });
      }
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(WISHLIST_QUERY_KEY, ctx.prev);
    },
    onSuccess: (data) => {
      qc.setQueryData(WISHLIST_QUERY_KEY, data);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY });
    },
  });
}
