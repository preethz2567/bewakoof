export interface ColorSwatch {
  colorName: string;
  colorHex: string;
  imageUrl?: string;
}

export interface ProductCardData {
  id: number;
  slug: string;
  title: string;
  brand: string;
  collaboration?: string | null;
  gender: string;
  categorySlug: string;
  categoryName: string;
  fit?: string | null;
  pattern?: string | null;
  sellingPrice: number;
  mrp: number;
  discountPercent: number;
  ratingAvg: number;
  ratingCount: number;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  offerTag?: string | null;
  primaryImageUrl?: string | null;
  colors: ColorSwatch[];
  availableSizes: string[];
}

export interface SizeOption {
  label: string;
  stockQty: number;
  measurements?: {
    chest?: number;
    length?: number;
    sleeve?: number;
  };
}
