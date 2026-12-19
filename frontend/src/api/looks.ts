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

export interface LookResponseDto {
  pinnedProductId: number;
  looks: GeneratedLookDto[];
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
