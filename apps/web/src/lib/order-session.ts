import { StorageKey } from '../constants/storage-keys';

/**
 * The phone used at checkout, remembered per order code for this browser
 * tab, so the status page can ask the API without retyping it. sessionStorage
 * can throw (private mode, storage disabled), so every call is guarded.
 */
export function rememberPhone(orderCode: string, phone: string): void {
  try {
    sessionStorage.setItem(StorageKey.orderPhone(orderCode), phone);
  } catch {
    // Not fatal: the status page will ask for the phone instead.
  }
}

export function recallPhone(orderCode: string): string | null {
  try {
    return sessionStorage.getItem(StorageKey.orderPhone(orderCode));
  } catch {
    return null;
  }
}
