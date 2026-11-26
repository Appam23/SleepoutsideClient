<script lang="ts">
  import { onMount } from "svelte";
  import SearchBar from "./SearchBar.svelte";
  import UserMenu from "./UserMenu.svelte";
  import { getLocalStorage } from "../js/utils.mts";

  let cartCount = $state(0);

  function refreshCartCount() {
    const cart = getLocalStorage("so-cart");
    cartCount = Array.isArray(cart) ? cart.length : 0;
  }

  onMount(() => {
    refreshCartCount();
    window.addEventListener("cart-updated", refreshCartCount);
    window.addEventListener("storage", refreshCartCount);

    return () => {
      window.removeEventListener("cart-updated", refreshCartCount);
      window.removeEventListener("storage", refreshCartCount);
    };
  });
</script>

<header class="divider">
  <div class="logo">
    <img src="/images/noun_Tent_2517.svg" alt="tent image for logo" />
    <a href="/"> Sleep<span class="highlight">Outside</span></a>
  </div>
  <nav class="menu-right">
    <SearchBar />
    <div class="user-menu-container">
      <UserMenu />
    </div>
    <div class="cart" id="cartDiv">
      <a
        href="/cart/"
        aria-label={cartCount > 0
          ? `Shopping Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`
          : "Shopping Cart"}
        title="Shopping Cart"
      >
        <img src="/images/noun_Backpack_65884.svg" alt="" />
        <span class="cart-count" aria-hidden="true" hidden={cartCount === 0}>
          {cartCount}
        </span>
      </a>
    </div>
  </nav>
</header>
