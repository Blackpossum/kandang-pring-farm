/** Browser storage keys, in one place so they never collide. */
export const StorageKey = {
  Cart: 'kp-cart',
  orderPhone: (orderCode: string) => `kp-order-phone:${orderCode}`,
} as const;
