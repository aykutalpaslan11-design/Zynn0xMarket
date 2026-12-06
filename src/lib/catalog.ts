import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Category, ProductCatalogRow, ProductWithCreator, SortOption } from "@/lib/types";

const emptyCatalog: ProductWithCreator[] = [];

function safeSearchTerm(value: string) {
  return value.replace(/[^\p{L}\p{N}\s-]/gu, "").trim().slice(0, 80);
}

function toProductWithCreator(product: ProductCatalogRow, thumbnailUrl?: string | null): ProductWithCreator {
  return {
    ...product,
    average_rating: product.rating_average,
    review_count: product.review_count,
    thumbnail_url: thumbnailUrl || null,
  };
}

export const getCategories = cache(async (): Promise<Category[]> => {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("categories").select("id, name, slug, description, sort_order").eq("is_active", true).order("sort_order");
    return data || [];
  } catch {
    return [];
  }
});

export const getPublicProducts = cache(async (options?: {
  search?: string;
  categorySlug?: string;
  freeOnly?: boolean;
  paidOnly?: boolean;
  sort?: SortOption;
  page?: number;
  pageSize?: number;
}) => {
  if (!isSupabaseConfigured()) return { products: emptyCatalog, total: 0 };
  try {
    const supabase = await createClient();
    const pageSize = Math.min(Math.max(options?.pageSize ?? 12, 1), 48);
    const page = Math.max(options?.page ?? 1, 1);
    let query = supabase.from("product_catalog").select("*", { count: "exact" }).eq("status", "published");

    const term = safeSearchTerm(options?.search || "");
    if (term) query = query.or(`title.ilike.%${term}%,short_description.ilike.%${term}%,description.ilike.%${term}%,creator_name.ilike.%${term}%,creator_username.ilike.%${term}%,category_name.ilike.%${term}%`);

    if (options?.freeOnly) query = query.eq("is_free", true);
    if (options?.paidOnly) query = query.eq("is_free", false);

    if (options?.categorySlug) query = query.eq("category_slug", options.categorySlug);

    switch (options?.sort) {
      case "popular":
        query = query.order("confirmed_sales_count", { ascending: false }).order("published_at", { ascending: false });
        break;
      case "price_asc":
        query = query.order("display_price_robux", { ascending: true }).order("published_at", { ascending: false });
        break;
      case "price_desc":
        query = query.order("display_price_robux", { ascending: false }).order("published_at", { ascending: false });
        break;
      case "rating":
        query = query.order("rating_average", { ascending: false, nullsFirst: false }).order("review_count", { ascending: false });
        break;
      default:
        query = query.order("published_at", { ascending: false });
    }

    const { data, count } = await query.range((page - 1) * pageSize, page * pageSize - 1);
    const products = (data || []).map((product) => {
      const thumbnailUrl = product.thumbnail_path ? supabase.storage.from("product-media").getPublicUrl(product.thumbnail_path).data.publicUrl : null;
      return toProductWithCreator(product as ProductCatalogRow, thumbnailUrl);
    });
    return { products, total: count || 0 };
  } catch {
    return { products: emptyCatalog, total: 0 };
  }
});

export const getPublicProduct = cache(async (slug: string): Promise<ProductWithCreator | null> => {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("product_catalog").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
    if (!data) return null;
    const thumbnailUrl = data.thumbnail_path ? supabase.storage.from("product-media").getPublicUrl(data.thumbnail_path).data.publicUrl : null;
    return toProductWithCreator(data as ProductCatalogRow, thumbnailUrl);
  } catch {
    return null;
  }
});
