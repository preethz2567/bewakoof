import type {
  CategoryDto,
  PagedProductsResponse,
  ProductDetailDto,
  SearchSuggestResponse,
} from "../types/catalog";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export interface ProductQueryParams {
  category?: string;
  gender?: string;
  minPrice?: string;
  maxPrice?: string;
  size?: string;
  q?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export async function fetchCategories(): Promise<CategoryDto[]> {
  const res = await fetch(`${API_BASE_URL}/api/categories`);
  if (!res.ok) {
    throw new Error(`Failed to fetch categories (${res.status})`);
  }
  return res.json() as Promise<CategoryDto[]>;
}

export async function fetchProducts(
  params: ProductQueryParams
): Promise<PagedProductsResponse> {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.gender) sp.set("gender", params.gender);
  if (params.minPrice) sp.set("minPrice", params.minPrice);
  if (params.maxPrice) sp.set("maxPrice", params.maxPrice);
  if (params.size) sp.set("size", params.size);
  if (params.q) sp.set("q", params.q);
  if (params.sort) sp.set("sort", params.sort);
  sp.set("page", String(params.page ?? 0));
  sp.set("pageSize", String(params.pageSize ?? 12));

  const res = await fetch(`${API_BASE_URL}/api/products?${sp.toString()}`);
  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message ?? `Failed to fetch products (${res.status})`);
  }
  return res.json() as Promise<PagedProductsResponse>;
}

export async function fetchProductById(id: string | number): Promise<ProductDetailDto> {
  const res = await fetch(`${API_BASE_URL}/api/products/${id}`);
  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.message ?? `Product not found (${res.status})`);
  }
  return res.json() as Promise<ProductDetailDto>;
}

export async function fetchSearchSuggestions(
  q: string
): Promise<SearchSuggestResponse> {
  const sp = new URLSearchParams();
  sp.set("q", q);
  const res = await fetch(`${API_BASE_URL}/api/search/suggest?${sp.toString()}`);
  if (!res.ok) {
    throw new Error(`Search suggest failed (${res.status})`);
  }
  return res.json() as Promise<SearchSuggestResponse>;
}
