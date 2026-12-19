export interface ColorSwatch {
  colorName: string;
  colorHex: string;
  imageUrl?: string;
}

export interface CategoryDto {
  id: number;
  slug: string;
  name: string;
  genderScope: string;
  imageUrl?: string | null;
  sortOrder: number;
  productCount: number;
}

export interface SearchSuggestResponse {
  query: string;
  categories: {
    id: number;
    name: string;
    slug: string;
    genderScope: string;
  }[];
  products: {
    id: number;
    title: string;
    brand: string;
    slug: string;
    price: number;
    mrp: number;
    discountPercent: number;
    imageUrl?: string | null;
    categoryName?: string | null;
    categorySlug?: string | null;
  }[];
  totalCount: number;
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

export interface PagedProductsResponse {
  items: ProductCardData[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
}

export interface ProductImageDto {
  id: number;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface ProductVariantDto {
  id: number;
  sku: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  stockQty: number;
  effectivePrice: number;
  isDefault: boolean;
}

export interface ProductDetailDto {
  id: number;
  slug: string;
  title: string;
  brand: string;
  collaboration?: string | null;
  gender: string;
  category: {
    id: number;
    slug: string;
    name: string;
  };
  fit?: string | null;
  pattern?: string | null;
  fabricTag?: string | null;
  description?: string | null;
  careNotes?: string | null;
  highlights?: Record<string, string> | null;
  sellingPrice: number;
  mrp: number;
  discountPercent: number;
  ratingAvg: number;
  ratingCount: number;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  shipsInLabel: string;
  images: ProductImageDto[];
  variants: ProductVariantDto[];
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
