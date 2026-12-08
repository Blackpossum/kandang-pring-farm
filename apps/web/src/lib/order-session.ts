/**
 * The phone used at checkout, remembered per order code for this browser
 * tab, so the status page can ask the API without retyping it. sessionStorage
 * can throw (private mode, storage disabled), so every call is guarded.
 */
const key = (code: string) => `kp-order-phone:${code}`;

export function rememberPhone(code: string, phone: string): void {
  try {
    sessionStorage.setItem(key(code), phone);
  } catch {
    // Not fatal: the status page will ask for the phone instead.
  }
}

export function recallPhone(code: string): string | null {
  try {
    return sessionStorage.getItem(key(code));
  } catch {
    return null;
  }
}
