import {
  getLocalStorage,
  notifyCartChanged,
  setLocalStorage,
} from "./utils.mts";
const baseURL = import.meta.env.PUBLIC_SERVER_URL;

function cartForUser(userId: string) {
  const key = `so-cart:${userId}`;
  const storedCart = getLocalStorage(key);
  const activeCart = getLocalStorage("so-cart");
  const savedCartExists = localStorage.getItem(key) !== null;
  const normalizeCart = (cart: unknown) =>
    Array.isArray(cart) ? cart : cart ? [cart] : [];
  const cart = savedCartExists
    ? [...normalizeCart(storedCart), ...normalizeCart(activeCart)]
    : normalizeCart(activeCart);

  setLocalStorage(key, cart);
  setLocalStorage("so-cart", cart);
  notifyCartChanged();
}

function saveCartAndClear(userId?: string) {
  const storedCart = getLocalStorage("so-cart");
  const cart = Array.isArray(storedCart)
    ? storedCart
    : storedCart
      ? [storedCart]
      : [];

  if (userId) {
    setLocalStorage(`so-cart:${userId}`, cart);
  }

  setLocalStorage("so-cart", []);
  notifyCartChanged();
}

interface UserStore {
  isLoggedIn:boolean,
  user?:{
      name:string
      email:string
      _id:string
  },
  token:string
}
export const userStore = $state( {isLoggedIn: false, user: {}, token: ""}) as UserStore;

export async function login(email:string, password:string) {
  const res = await fetch(`${baseURL}users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json();
  if(res.ok) {
    cartForUser(data.user._id);
    userStore.user = data.user;
    userStore.isLoggedIn = true;
    userStore.token = data.token;
    setLocalStorage("so-user", userStore);
    return data
  } else {
    throw new Error(data.error.message);
  }
  
}

export async function register(email: string, password: string, name: string) {
  const res = await fetch(`${baseURL}users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error?.message ?? data.message ?? "Registration failed.");
  }

  cartForUser(data.user._id);
  userStore.user = data.user;
  userStore.isLoggedIn = true;
  userStore.token = data.token;
  setLocalStorage("so-user", userStore);
  return data;
}

export function logout() {
  saveCartAndClear(userStore.user?._id);
  userStore.user = undefined;
  userStore.token = "";
  userStore.isLoggedIn = false;
  setLocalStorage('so-user', null);
  // we should probably do something if they are on a protected page when they logout...
}

export function checkAuth() {
  // really we are just initilizing our store with data from local storage. We aren't really checking to see if the token is still valid. That will happen the next time we try to use it.
  // if we use it and get an error from the server, we should logout and clear our local storage. 
    const userData = getLocalStorage("so-user");
    // console.log(userData)
    if(userData) {
      userStore.user = userData.user
      userStore.token = userData.token;
      userStore.isLoggedIn = true;
    } else {
      userStore.isLoggedIn = false;
      userStore.user = undefined;
      userStore.token = "";
    }
    // the double bang !! turns a variable into a boolean this will return a true or false.
    return !!userData;
}