import { openUserMenu, updateCartCount } from "./utils.mjs";
import { checkAuth } from "./auth.svelte.ts";

checkAuth()
updateCartCount();

openUserMenu(".user__button");
