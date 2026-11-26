import type { Product } from "./types.mts";

interface ProductResults {
  count: number;
  prev: string | null;
  next: string | null;
  results: Product[];
}

const apiUrl = (
  import.meta.env.PUBLIC_SERVER_URL ?? "http://localhost:3000/api/v1/"
).replace(/\/?$/, "/");

export async function findProductById(id: string): Promise<Product> {
  const response = await fetch(
    `${apiUrl}products/${id}`,
  );

  if (!response.ok) {
    throw new Error("Unable to find product " + id);
  }

  return await response.json();
}

export async function getProducts(
  q = "",
  category = "",
  limit = 5,
  offset = 0
): Promise<ProductResults> {
  const searchTerm = q.trim();
  const params = new URLSearchParams();

  if (searchTerm) params.set("q", searchTerm);
  if (category) params.set("category", category);

  params.set("limit", limit.toString());
  params.set("offset", offset.toString());

  const endpoint = searchTerm ? "products/search" : "products";
  const response = await fetch(`${apiUrl}${endpoint}?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Unable to load products");
  }

  return await response.json();
}
