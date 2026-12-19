import { getAuthToken } from "./auth";
import { API_BASE_URL } from "./catalog";
import { getSessionId } from "./session";

export interface LookItemDto {
  slot: "TOP" | "BOTTOM" | "LAYER" | "ACCESSORY" | "FOOTWEAR" | string;
  pinned: boolean;
  inCart: boolean;
  productId: number;
  slug: string;
  title: string;
  brand: string;
  sellingPrice: number;
  mrp: number;
  imageUrl?: string | null;
  defaultVariantId?: number | null;
  sizeLabel?: string | null;
  colorName: string;
  colorHex: string;
  fit?: string | null;
  occasion?: string | null;
  styleTags: string[];
  availableSizes?: {
    variantId: number;
    sizeLabel: string;
    stockQty: number;
  }[];
}

export interface ScoreBreakdownDto {
  colourHarmony: number;
  styleTagOverlap: number;
  occasionAndFit: number;
  priceBandProximity: number;
  tiebreaker: number;
}

export interface GeneratedLookDto {
  templateName: string;
  colourStrategy: string;
  items: LookItemDto[];
  totalPrice: number;
  overallScore: number;
  scoreBreakdown: ScoreBreakdownDto;
  palette: string[];
  reasons: string[];
}

export interface AddOutfitResponseDto {
  added: {
    productId: number;
    variantId: number;
    title: string;
    sizeLabel: string;
    colorName: string;
    reason: string;
  }[];
  skipped: {
    productId: number;
    variantId: number;
    title: string;
    sizeLabel: string;
    colorName: string;
    reason: string;
  }[];
  outOfStock: {
    productId: number;
    variantId: number;
    title: string;
    sizeLabel: string;
    colorName: string;
    reason: string;
  }[];
}

export interface LookResponseDto {
  pinnedProductId: number;
  looks: GeneratedLookDto[];
}

export interface AlternativeItemDto {
  item: LookItemDto;
  newOverallScore: number;
  scoreDelta: number;
  scoreBreakdown: ScoreBreakdownDto;
}

export interface AlternativesResponseDto {
  pinnedProductId: number;
  slot: string;
  templateName: string;
  baselineScore: number;
  alternatives: AlternativeItemDto[];
}

export interface RescoreResponseDto {
  pinnedProductId: number;
  templateName: string;
  items: LookItemDto[];
  totalPrice: number;
  overallScore: number;
  scoreBreakdown: ScoreBreakdownDto;
  palette: string[];
  reasons: string[];
}

export interface AddOutfitResponseDto {
  added: {
    productId: number;
    variantId: number;
    title: string;
    sizeLabel: string;
    colorName: string;
    reason: string;
  }[];
  skipped: {
    productId: number;
    variantId: number;
    title: string;
    sizeLabel: string;
    colorName: string;
    reason: string;
  }[];
  outOfStock: {
    productId: number;
    variantId: number;
    title: string;
    sizeLabel: string;
    colorName: string;
    reason: string;
  }[];
}

function lookHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    "X-Session-Id": getSessionId(),
  };
  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchLooksForProduct(
  productId: number | string
): Promise<LookResponseDto> {
  const res = await fetch(
    `${API_BASE_URL}/api/looks?productId=${encodeURIComponent(String(productId))}`,
    { headers: lookHeaders() }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? `Failed to load styled looks (${res.status})`);
  }
  return res.json() as Promise<LookResponseDto>;
}

export async function fetchLookAlternatives(params: {
  productId: number;
  slot: string;
  currentItems: number[];
  templateName: string;
}): Promise<AlternativesResponseDto> {
  const sp = new URLSearchParams();
  sp.set("productId", String(params.productId));
  sp.set("slot", params.slot);
  sp.set("currentItems", params.currentItems.join(","));
  sp.set("templateName", params.templateName);

  const res = await fetch(`${API_BASE_URL}/api/looks/alternatives?${sp.toString()}`, {
    headers: lookHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? `Failed to load alternatives (${res.status})`);
  }
  return res.json() as Promise<AlternativesResponseDto>;
}

export async function rescoreLookApi(payload: {
  pinnedProductId: number;
  items: number[];
  templateName: string;
}): Promise<RescoreResponseDto> {
  const res = await fetch(`${API_BASE_URL}/api/looks/rescore`, {
    method: "POST",
    headers: {
      ...lookHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? `Failed to rescore look (${res.status})`);
  }
  return res.json() as Promise<RescoreResponseDto>;
}

export async function addOutfitToCartApi(
  items: { productId: number; variantId: number }[]
): Promise<AddOutfitResponseDto> {
  const res = await fetch(`${API_BASE_URL}/api/cart/outfit`, {
    method: "POST",
    headers: {
      ...lookHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ items }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message ?? `Failed to add outfit (${res.status})`);
  }
  return res.json() as Promise<AddOutfitResponseDto>;
}
