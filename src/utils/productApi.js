import { apiUrl } from "./api";

export async function fetchProducts() {
  const response = await fetch(apiUrl("/products"));
  const result = await response.json();

  if (!response.ok || !result.success || !Array.isArray(result.products)) {
    throw new Error(result.message || "Không thể tải danh sách sản phẩm.");
  }

  return result.products;
}
