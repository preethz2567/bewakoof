import { getAuthToken, type UserDto } from "./auth";
import { API_BASE_URL } from "./catalog";

export interface AddressDto {
  id: number;
  fullName: string;
  phone: string;
  pincode: string;
  line1: string;
  city: string;
  state: string;
  addressType: "Home" | "Work" | "Other";
  isDefault: boolean;
}

export interface AddressPayload {
  fullName: string;
  phone: string;
  pincode: string;
  line1: string;
  city: string;
  state: string;
  addressType: "Home" | "Work" | "Other";
  isDefault: boolean;
}

export interface OrderItemDto {
  id: number;
  productId: number;
  variantId?: number | null;
  title: string;
  brand: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  imageUrl?: string | null;
  unitPrice: number;
  mrp: number;
  quantity: number;
}

export interface TrackingStepDto {
  stage: "PLACED" | "PACKED" | "SHIPPED" | "OUT_FOR_DELIVERY" | "DELIVERED";
  label: string;
  completed: boolean;
  timestamp?: string | null;
}

export interface OrderDto {
  id: number;
  orderNumber: string;
  status: string;
  addressSnapshot: {
    fullName?: string;
    phone?: string;
    line1?: string;
    city?: string;
    state?: string;
    pincode?: string;
    addressType?: string;
  };
  totalMrp: number;
  bagDiscount: number;
  deliveryFee: number;
  totalAmount: number;
  createdAt: string;
  items: OrderItemDto[];
  timeline: TrackingStepDto[];
}

function authHeaders(includeJson = false): HeadersInit {
  const token = getAuthToken();
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (includeJson) headers["Content-Type"] = "application/json";
  return headers;
}

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function updateProfileApi(payload: {
  fullName: string;
  phone?: string;
}): Promise<UserDto> {
  const res = await fetch(`${API_BASE_URL}/api/me`, {
    method: "PATCH",
    headers: authHeaders(true),
    body: JSON.stringify(payload),
  });
  return jsonOrThrow<UserDto>(res);
}

export async function fetchAddressesApi(): Promise<AddressDto[]> {
  const res = await fetch(`${API_BASE_URL}/api/me/addresses`, {
    headers: authHeaders(),
  });
  return jsonOrThrow<AddressDto[]>(res);
}

export async function createAddressApi(payload: AddressPayload): Promise<AddressDto> {
  const res = await fetch(`${API_BASE_URL}/api/me/addresses`, {
    method: "POST",
    headers: authHeaders(true),
    body: JSON.stringify(payload),
  });
  return jsonOrThrow<AddressDto>(res);
}

export async function updateAddressApi(
  id: number,
  payload: AddressPayload
): Promise<AddressDto> {
  const res = await fetch(`${API_BASE_URL}/api/me/addresses/${id}`, {
    method: "PUT",
    headers: authHeaders(true),
    body: JSON.stringify(payload),
  });
  return jsonOrThrow<AddressDto>(res);
}

export async function deleteAddressApi(id: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/me/addresses/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return jsonOrThrow<void>(res);
}

export async function fetchOrdersApi(): Promise<OrderDto[]> {
  const res = await fetch(`${API_BASE_URL}/api/orders`, {
    headers: authHeaders(),
  });
  return jsonOrThrow<OrderDto[]>(res);
}

export async function fetchOrderByIdApi(id: string | number): Promise<OrderDto> {
  const res = await fetch(`${API_BASE_URL}/api/orders/${id}`, {
    headers: authHeaders(),
  });
  return jsonOrThrow<OrderDto>(res);
}

export async function createOrderFromCartApi(addressId?: number): Promise<OrderDto> {
  const res = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: authHeaders(true),
    body: JSON.stringify({ addressId: addressId ?? null }),
  });
  return jsonOrThrow<OrderDto>(res);
}

export async function advanceOrderStatusApi(id: string | number): Promise<OrderDto> {
  const res = await fetch(`${API_BASE_URL}/api/orders/${id}/advance`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  return jsonOrThrow<OrderDto>(res);
}
