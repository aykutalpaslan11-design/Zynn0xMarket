export type ProductStatus = "draft" | "pending_review" | "published" | "rejected" | "archived";

export type Product = {
  id: string;
  creator_id: string;
  category_id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  price_robux: number;
  original_price_robux: number | null;
  is_free: boolean;
  game_pass_id: string | null;
  status: ProductStatus;
  version: string;
  thumbnail_path: string | null;
  features: string[];
  requirements: string | null;
  installation: string | null;
  compatibility: string | null;
  confirmed_sales_count: number;
  rating_average: number | null;
  review_count: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

export type ProductWithCreator = Product & {
  creator_name: string;
  creator_username: string;
  creator_verified: boolean;
  category_name: string;
  category_slug: string;
  average_rating: number | null;
  review_count: number;
  display_price_robux: number;
  sale_original_price_robux: number | null;
  sale_ends_at: string | null;
  thumbnail_url: string | null;
};

export type ProductCatalogRow = Product & {
  creator_name: string;
  creator_username: string;
  creator_verified: boolean;
  category_name: string;
  category_slug: string;
  display_price_robux: number;
  sale_original_price_robux: number | null;
  sale_ends_at: string | null;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
};

export type SortOption = "newest" | "popular" | "price_asc" | "price_desc" | "rating";
