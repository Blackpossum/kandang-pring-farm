/**
 * The values of a constant object, as a type. Used for every "enum" in this
 * package: `const X = {...} as const` plus `type X = ValueOf<typeof X>`.
 * Unlike a TypeScript `enum` it is plain JavaScript, so Node's type
 * stripping, Vite and isolatedModules all handle it, and the values are the
 * same strings that travel over HTTP.
 */
export type ValueOf<T> = T[keyof T];
