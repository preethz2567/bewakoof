import type { ProductCardData } from "../types/catalog";
import { getAuthToken } from "./auth";
import { API_BASE_URL } from "./catalog";
import { getSessionId } from "./session";

export interface CartItemDto {
  id: number;
  variantId: number;
  productId: number;
  slug: string;
  title: string;
  brand: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  stockQty: number;
  quantity: number;
  unitPrice: number;
  mrp: number;
  lineTotal: number;
  lineSavings: number;
  imageUrl?: string | null;
  shipsInLabel: string;
}

export interface CartResponse {
  sessionId: string;
  items: CartItemDto[];
  totalQuantity: number;
  totalMrp: number;
  bagDiscount: number;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
}

export interface WishlistResponse {
  sessionId: string;
  totalItems: number;
  items: ProductCardData[];
}

function sessionHeaders(includeJson = false): HeadersInit {
  const headers: Record<string, string> = {
    "X-Session-Id": getSessionId(),
  };
  const token = getAuthToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (includeJson) headers["Content-Type"] = "application/json";
  return headers;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function fetchCart(): Promise<CartResponse> {
  const res = await fetch(`${API_BASE_URL}/api/cart`, {
    headers: sessionHeaders(),
  });
  return parseJsonOrThrow<CartResponse>(res);
}

export async function addCartItem(payload: {
  variantId: number;
  quantity: number;
}): Promise<CartResponse> {
  const res = await fetch(`${API_BASE_URL}/api/cart/items`, {
    method: "POST",
    headers: sessionHeaders(true),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<CartResponse>(res);
}

export async function updateCartItem(
  cartItemId: number,
  quantity: number
): Promise<CartResponse> {
  const res = await fetch(`${API_BASE_URL}/api/cart/items/${cartItemId}`, {
    method: "PATCH",
    headers: sessionHeaders(true),
    body: JSON.stringify({ quantity }),
  });
  return parseJsonOrThrow<CartResponse>(res);
}

export async function removeCartItem(cartItemId: number): Promise<CartResponse> {
  const res = await fetch(`${API_BASE_URL}/api/cart/items/${cartItemId}`, {
    method: "DELETE",
    headers: sessionHeaders(),
  });
  return parseJsonOrThrow<CartResponse>(res);
}

export async function fetchWishlist(): Promise<WishlistResponse> {
  const res = await fetch(`${API_BASE_URL}/api/wishlist`, {
    headers: sessionHeaders(),
  });
  return parseJsonOrThrow<WishlistResponse>(res);
}

export async function addToWishlist(productId: number): Promise<WishlistResponse> {
  const res = await fetch(`${API_BASE_URL}/api/wishlist/${productId}`, {
    method: "POST",
    headers: sessionHeaders(),
  });
  return parseJsonOrThrow<WishlistResponse>(res);
}

export async function removeFromWishlist(
  productId: number
): Promise<WishlistResponse> {
  const res = await fetch(`${API_BASE_URL}/api/wishlist/${productId}`, {
    method: "DELETE",
    headers: sessionHeaders(),
  });
  return parseJsonOrThrow<WishlistResponse>(res);
}
