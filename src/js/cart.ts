import {
  getLocalStorage,
  notifyCartChanged,
  setLocalStorage,
} from "./utils.mjs";
import type { CartItem } from "./types.mjs";

function renderCartContents() {
  const storedCart = getLocalStorage("so-cart");
  const cartItems = Array.isArray(storedCart)
    ? storedCart
    : storedCart && typeof storedCart === "object"
      ? [storedCart]
      : [];
  const cartFooter = document.querySelector<HTMLElement>(".cart-footer");
  cartFooter?.classList.toggle("hide", cartItems.length === 0);

  const total = cartItems.reduce(
    (sum: number, item: CartItem) => sum + item.finalPrice,
    0,
  );
  const cartTotal = document.querySelector<HTMLElement>(".cart-total");
  if (cartTotal) {
    cartTotal.textContent = `Total: $${total.toFixed(2)}`;
  }

  const listEl = document.querySelector(".product-list");
  if (!listEl) return;

  const htmlItems = cartItems.map((item: CartItem, index: number) =>
    cartItemTemplate(item, index),
  );
  listEl.innerHTML = htmlItems.length
    ? htmlItems.join("")
    : '<li class="cart-empty">Your cart is empty.</li>';
}

function cartItemTemplate(item: CartItem, index: number) {
  const selectedColor =
    item.colors.find((color) => color.colorCode === item.selectedColorCode) ??
    item.colors[0];
  const newItem = `<li class="cart-card divider">
  <a href="#" class="cart-card__image">
    <img
      src="${item.images.primaryLarge}"
      srcset="${item.images.primarySmall} 80w, ${item.images.primaryMedium} 160w, ${item.images.primaryLarge} 320w, ${item.images.primaryExtraLarge} 600w"
      sizes="(min-width: 1300px) 325px, 25vw"
      alt="${item.name}"
    />
  </a>
  <a href="#">
    <h2 class="card__name">${item.name}</h2>
  </a>
  <p class="cart-card__color">${selectedColor.colorName}</p>
  <p class="cart-card__quantity">qty: 1</p>
  <p class="cart-card__price">$${item.finalPrice}</p>
  <button type="button" class="cart-card__remove" data-remove-index="${index}">
    Remove
  </button>
</li>`;

  return newItem;
}

function removeCartItem(event: Event) {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest<HTMLButtonElement>(
    "[data-remove-index]",
  );
  if (!button) return;

  const index = Number(button.dataset.removeIndex);
  const cartItems = getLocalStorage("so-cart");

  if (
    !Array.isArray(cartItems) ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= cartItems.length
  ) {
    console.error("Unable to remove cart item: invalid item index.");
    return;
  }

  cartItems.splice(index, 1);
  setLocalStorage("so-cart", cartItems);
  notifyCartChanged();
  renderCartContents();
}

document
  .querySelector(".product-list")
  ?.addEventListener("click", removeCartItem);

renderCartContents();
