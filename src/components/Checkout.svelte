<script lang="ts">
  import { onMount } from "svelte";
  import { checkAuth, userStore } from "../js/auth.svelte.ts";
  import type { CartItem } from "../js/types.mts";
  import { getLocalStorage, notifyCartChanged, setLocalStorage } from "../js/utils.mts";

  const apiUrl = (
    import.meta.env.PUBLIC_SERVER_URL ?? "http://localhost:3000/api/v1/"
  ).replace(/\/?$/, "/");

  const states = [
    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI",
    "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN",
    "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH",
    "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA",
    "WV", "WI", "WY",
  ];

  let isReady = $state(false);
  let isSubmitting = $state(false);
  let cartItems: CartItem[] = $state([]);
  let errorMessage = $state("");
  let orderId = $state("");
  let needsLogin = $state(false);
  let formValues = $state({
    name: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "US",
    cardNumber: "",
    cardExpiration: "",
    cardCode: "",
  });

  function roundCurrency(amount: number) {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
  }

  let subtotal = $derived(
    roundCurrency(cartItems.reduce((sum, item) => sum + item.finalPrice, 0)),
  );
  let taxAmount = $derived(roundCurrency(subtotal * 0.06));
  let shippingCost = $derived(
    cartItems.length > 0 ? 10 + 2 * (cartItems.length - 1) : 0,
  );
  let totalPrice = $derived(
    roundCurrency(subtotal + taxAmount + shippingCost),
  );

  function getSelectedColor(item: CartItem) {
    return (
      item.colors.find((color) => color.colorCode === item.selectedColorCode) ??
      item.colors[0]
    );
  }

  function formatCurrency(amount: number) {
    return `$${amount.toFixed(2)}`;
  }

  function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
  }

  function getResponseError(body: unknown, fallback: string) {
    if (!isRecord(body)) return fallback;
    const error = body.error;
    if (isRecord(error) && typeof error.message === "string") {
      return error.message;
    }
    return typeof body.message === "string" ? body.message : fallback;
  }

  onMount(() => {
    checkAuth();
    const user = userStore.user;
    if (!userStore.isLoggedIn || !user?._id || !userStore.token) {
      window.location.href = `/login/?redirect=${encodeURIComponent("/checkout/")}`;
      return;
    }

    formValues.name = user.name;
    const storedCart = getLocalStorage("so-cart");
    cartItems = Array.isArray(storedCart)
      ? storedCart
      : storedCart && typeof storedCart === "object"
        ? [storedCart]
        : [];
    isReady = true;
  });

  async function submitOrder(event: SubmitEvent) {
    event.preventDefault();
    errorMessage = "";
    needsLogin = false;

    if (!cartItems.length) {
      errorMessage = "Your cart is empty. Add items before checking out.";
      return;
    }

    if (!userStore.user?._id || !userStore.token) {
      needsLogin = true;
      errorMessage = "Please sign in again before placing your order.";
      return;
    }

    isSubmitting = true;

    const orderItems = cartItems.map((item) => {
      const selectedColor = getSelectedColor(item);
      return {
        productId: item.id,
        productName: item.name,
        price: item.listPrice,
        finalPrice: item.finalPrice,
        productImageSrc: item.images.primaryMedium,
        productUrl: item.url,
        productCategory: item.category,
        productColor: selectedColor,
        productSize: "",
      };
    });

    try {
      const response = await fetch(`${apiUrl}orders/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userStore.token}`,
        },
        body: JSON.stringify({
          userId: userStore.user._id,
          name: formValues.name.trim(),
          shippingAddress: {
            street: formValues.street.trim(),
            city: formValues.city.trim(),
            state: formValues.state,
            zipCode: formValues.zipCode.trim(),
            country: formValues.country.trim(),
          },
          orderItems,
          totalPrice,
          shippingCost,
          taxAmount,
          cardNumber: formValues.cardNumber.replace(/\s/g, ""),
          cardExpiration: formValues.cardExpiration.trim(),
          cardCode: formValues.cardCode.trim(),
        }),
      });

      let responseBody: unknown;
      try {
        responseBody = await response.json();
      } catch {
        throw new Error("The server returned an invalid response. Please try again.");
      }

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          needsLogin = true;
          throw new Error(
            "Your login session has expired. Please sign in again before placing your order.",
          );
        }
        throw new Error(
          getResponseError(responseBody, "We couldn't place your order. Please try again."),
        );
      }

      if (
        !isRecord(responseBody) ||
        !isRecord(responseBody.order) ||
        typeof responseBody.order.id !== "string"
      ) {
        throw new Error("The server did not confirm the order. Please try again.");
      }

      orderId = responseBody.order.id;
      setLocalStorage("so-cart", []);
      setLocalStorage(`so-cart:${userStore.user._id}`, []);
      notifyCartChanged();
      cartItems = [];
      formValues.cardNumber = "";
      formValues.cardExpiration = "";
      formValues.cardCode = "";
    } catch (error) {
      console.error("Unable to place order:", error);
      errorMessage =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't place your order. Please try again.";
    } finally {
      isSubmitting = false;
    }
  }
</script>

<h2>Checkout</h2>
{#if !isReady}
  <p role="status">Loading checkout...</p>
{:else if orderId}
  <section class="checkout-success" role="status">
    <h3>Order placed</h3>
    <p>Your order number is {orderId}.</p>
    <p>This demo checkout did not process a payment.</p>
    <a href="/product-list/">Continue shopping</a>
  </section>
{:else if cartItems.length === 0}
  <p>Your cart is empty. Add items before checking out.</p>
  <a href="/cart/">Return to your cart</a>
{:else}
  <p class="demo-notice">
    Demo checkout: card details are validated but never stored, and no payment is processed.
  </p>

  <section class="order-summary" aria-labelledby="order-summary-heading">
    <h3 id="order-summary-heading">Order summary</h3>
    <ul>
      {#each cartItems as item}
        <li>
          <span>
            {item.name}
            {#if getSelectedColor(item)}
              <small>({getSelectedColor(item).colorName})</small>
            {/if}
          </span>
          <span>{formatCurrency(item.finalPrice)}</span>
        </li>
      {/each}
    </ul>
    <dl>
      <div><dt>Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div>
      <div><dt>Sales tax (6%)</dt><dd>{formatCurrency(taxAmount)}</dd></div>
      <div><dt>Shipping</dt><dd>{formatCurrency(shippingCost)}</dd></div>
      <div class="order-total"><dt>Total</dt><dd>{formatCurrency(totalPrice)}</dd></div>
    </dl>
  </section>

  {#if errorMessage}
    <p class="checkout-error" role="alert">
      {errorMessage}
      {#if needsLogin}
        <a href="/login/?redirect=%2Fcheckout%2F">Sign in again</a>
      {/if}
    </p>
  {/if}

  <form class="checkout-form" onsubmit={submitOrder}>
    <h3>Shipping information</h3>
    <label>
      Full name
      <input
        name="name"
        autocomplete="name"
        bind:value={formValues.name}
        required
        minlength="2"
        maxlength="50"
      />
    </label>
    <label>
      Street address
      <input
        name="street"
        autocomplete="street-address"
        bind:value={formValues.street}
        required
        minlength="10"
        maxlength="100"
      />
    </label>
    <div class="checkout-address-row">
      <label>
        City
        <input
          name="city"
          autocomplete="address-level2"
          bind:value={formValues.city}
          required
          minlength="5"
          maxlength="50"
        />
      </label>
      <label>
        State
        <select
          name="state"
          autocomplete="address-level1"
          bind:value={formValues.state}
          required
        >
          <option value="" disabled>Select a state</option>
          {#each states as state}
            <option value={state}>{state}</option>
          {/each}
        </select>
      </label>
    </div>
    <div class="checkout-address-row">
      <label>
        ZIP code
        <input
          name="zipCode"
          autocomplete="postal-code"
          bind:value={formValues.zipCode}
          required
          minlength="3"
          maxlength="12"
          title="Enter your ZIP or postal code."
        />
      </label>
      <label>
        Country code
        <input
          name="country"
          bind:value={formValues.country}
          required
          minlength="2"
          maxlength="30"
          pattern="[A-Za-z0-9_]+"
          title="Use a country code such as US."
        />
      </label>
    </div>
    <h3>Payment details</h3>
    <p>Use demo card details only. Do not enter a real payment card.</p>
    <label>
      Card number
      <input
        name="cardNumber"
        type="text"
        inputmode="numeric"
        autocomplete="cc-number"
        bind:value={formValues.cardNumber}
        required
        minlength="16"
        maxlength="16"
        pattern={"[0-9]{16}"}
        title="Enter a 16-digit demo card number without spaces."
      />
    </label>
    <div class="checkout-address-row">
      <label>
        Expiration (MM/YY)
        <input
          name="cardExpiration"
          type="text"
          inputmode="numeric"
          autocomplete="cc-exp"
          bind:value={formValues.cardExpiration}
          required
          placeholder="MM/YY"
          pattern={"(0[1-9]|1[0-2])/[0-9]{2}"}
          title="Enter the expiration date in MM/YY format."
        />
      </label>
      <label>
        Security code
        <input
          name="cardCode"
          type="password"
          inputmode="numeric"
          autocomplete="cc-csc"
          bind:value={formValues.cardCode}
          required
          minlength="3"
          maxlength="3"
          pattern={"[0-9]{3}"}
          title="Enter the 3-digit demo security code."
        />
      </label>
    </div>
    <button type="submit" disabled={isSubmitting}>
      {isSubmitting ? "Placing order..." : "Place order"}
    </button>
  </form>
{/if}

<style>
  .demo-notice {
    padding: 0.8rem;
    background: #f3f5e8;
    border-left: 4px solid var(--dark-green);
  }

  .order-summary,
  .checkout-form {
    max-width: 640px;
    margin: 1.5rem auto;
    padding: 1rem;
    border: 1px solid var(--light-grey);
    border-radius: 6px;
  }

  .order-summary ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .order-summary li,
  .order-summary dl div {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.5rem 0;
    border-bottom: 1px solid var(--light-grey);
  }

  .order-summary small {
    display: block;
    color: #555;
  }

  .order-summary dl {
    margin: 0.75rem 0 0;
  }

  .order-summary dt,
  .order-summary dd {
    margin: 0;
  }

  .order-total {
    font-weight: 700;
  }

  .checkout-form {
    display: grid;
    gap: 1rem;
  }

  .checkout-form h3 {
    margin: 0;
  }

  .checkout-form label {
    display: grid;
    gap: 0.4rem;
    font-weight: 600;
  }

  .checkout-form input,
  .checkout-form select {
    min-width: 0;
    padding: 0.65rem;
    border: 1px solid #888;
    border-radius: 4px;
    font: inherit;
  }

  .checkout-address-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .checkout-form button {
    min-height: 44px;
    cursor: pointer;
  }

  .checkout-form button:disabled {
    cursor: wait;
    opacity: 0.7;
  }

  .checkout-error {
    color: #a12020;
  }

  .checkout-success {
    max-width: 640px;
    margin: 1.5rem auto;
    padding: 1rem;
    border: 1px solid var(--dark-green);
    border-radius: 6px;
  }

  @media (max-width: 520px) {
    .checkout-address-row {
      grid-template-columns: 1fr;
    }
  }
</style>
