// retrieve data from localstorage
export function getLocalStorage(key: string) {
  const data = localStorage.getItem(key);

  if (!data) {
    return [];
  }

  try {
    return JSON.parse(data);
  } catch (error) {
    console.error(`Invalid localStorage data for "${key}". Resetting it.`);
    localStorage.removeItem(key);
    return [];
  }
}

export function setLocalStorage(key: string, data: unknown) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function notifyCartChanged() {
  window.dispatchEvent(new Event("cart-updated"));
}

export function getParam(param: string): string | null {
  return new URLSearchParams(window.location.search).get(param);
}
