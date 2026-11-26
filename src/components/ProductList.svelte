<script lang="ts">
  import { onMount } from "svelte";
  import { getProducts } from "../js/productData.mts";
  import type { Product } from "../js/types.mts";
  import { getParam } from "../js/utils.mts";
  import ProductSummary from "./ProductSummary.svelte";

  let category = $state("");
  let query = $state("");
  let products: Product[] = $state([]);
  let loading = $state(true);
  let errorMessage = $state("");

  async function init() {
    category = getParam("category") || "";
    query = getParam("q")?.trim() || "";

    try {
      const data = await getProducts(query, category);
      products = data.results;
    } catch (error) {
      console.error("Unable to load products:", error);
      errorMessage = "Unable to load products. Please try again.";
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    void init();
  });
</script>

<h2>
  {query
    ? `Search results for "${query}"`
    : category
      ? `Top products: ${category}`
      : "Top products"}
</h2>

<ul class="product-list">
  {#if loading}
    <li role="status">Loading products...</li>
  {:else if errorMessage}
    <li role="alert">{errorMessage}</li>
  {:else if products.length === 0}
    <li>No products found.</li>
  {:else}
    {#each products as product}
      <ProductSummary product={product} />
    {/each}
  {/if}
</ul>