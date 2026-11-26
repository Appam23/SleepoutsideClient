import type { CartItem, Product } from "./types.mts";
import { getLocalStorage, notifyCartChanged, setLocalStorage } from "./utils.mts";
import { findProductById } from "./productData.mts";

function addProductToCart(product: Product, selectedColorCode: string) {
  const storedCart = getLocalStorage("so-cart");

  const cart: CartItem[] = Array.isArray(storedCart)
    ? storedCart
    : storedCart
      ? [storedCart]
      : [];

  cart.push({ ...product, selectedColorCode });

  setLocalStorage("so-cart", cart);
  notifyCartChanged();

  const cartIcon = document.getElementById("cartDiv");
  if (cartIcon) {
    cartIcon.classList.remove("pulse");
    void cartIcon.offsetWidth;
    cartIcon.classList.add("pulse");
  }
}

async function addToCartHandler(e: Event) {
  const button = e.currentTarget as HTMLButtonElement;
  const productId = button.dataset.id;

  if (!productId) return;

  const selectedColor = document.querySelector<HTMLInputElement>(
    'input[name="product-color"]:checked',
  );
  if (!selectedColor) {
    console.error("Cannot add product without selecting a color.");
    return;
  }

  const product = await findProductById(productId);

  if (product) {
    addProductToCart(product, selectedColor.value);
  }
}

document
  .querySelectorAll<HTMLInputElement>('input[name="product-color"]')
  .forEach((input) => {
    input.addEventListener("change", () => {
      const selectedColorName = document.getElementById("selectedColorName");
      if (selectedColorName) {
        selectedColorName.textContent = input.dataset.colorName ?? "";
      }
    });
  });

document
  .getElementById("addToCart")
  ?.addEventListener("click", addToCartHandler);
