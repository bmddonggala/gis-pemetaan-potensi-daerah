// import type Map
import type { Map } from "./map";

// --- Interface Category
export interface Category {
  id: number;
  image: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  Maps?: Map[];           // relasi one-to-many ke Map (opsional di response publik)
  created_at: string;
  updated_at: string;
}

// --- Struktur respons API untuk list Category (pagination)
export interface CategoriesResponse {
  current_page: number;
  data: Category[];
  last_page: number;
  total: number;
  per_page: number;
  next_page_url: string | null;
  prev_page_url: string | null;
  from: number;
  to: number;
  path: string;
}

// --- Interface untuk request membuat Category
export interface CategoryCreateRequest {
  image: File | null;     // file upload (form-data)
  name: string;
  description: string;
  color: string;          // contoh: "#000000"
}

// --- Interface untuk request update Category
export interface CategoryUpdateRequest {
  id: number;
  image?: File | null;    // opsional; sertakan hanya jika ingin ganti gambar
  name: string;
  description: string;
  color: string;
}
