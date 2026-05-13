/** Guest cart id sent as X-Cart-Session; persisted so anonymous cart survives reload and can merge after login. */

const CART_SESSION_KEY = "pharma_cart_session";
const MERGE_AFTER_AUTH_KEY = "pharma_cart_merge_pending";

export function getCartSessionId(): string | null {
  try {
    const v = localStorage.getItem(CART_SESSION_KEY);
    return v && v.trim() ? v.trim().slice(0, 80) : null;
  } catch {
    return null;
  }
}

export function getOrCreateCartSessionId(): string {
  let id = getCartSessionId();
  if (!id) {
    id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    try {
      localStorage.setItem(CART_SESSION_KEY, id);
    } catch {
      // ignore
    }
  }
  return id;
}

/** Call after successful POST /cart/merge so the next anonymous session gets a fresh id. */
export function rotateCartSessionId(): void {
  try {
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(CART_SESSION_KEY, id);
  } catch {
    // ignore
  }
}

/** Call from login/register after storing the token so CartProvider merges guest cart once. */
export function markGuestCartMergePending(): void {
  try {
    sessionStorage.setItem(MERGE_AFTER_AUTH_KEY, "1");
  } catch {
    // ignore
  }
}

export function isGuestCartMergePending(): boolean {
  try {
    return sessionStorage.getItem(MERGE_AFTER_AUTH_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearGuestCartMergePending(): void {
  try {
    sessionStorage.removeItem(MERGE_AFTER_AUTH_KEY);
  } catch {
    // ignore
  }
}
