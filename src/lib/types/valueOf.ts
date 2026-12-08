/**
 * The union of an object's value types.
 *
 * Used with `as const` objects to get enum-like constants without TypeScript
 * `enum`:
 *
 *   const Color = { Red: "red", Blue: "blue" } as const;
 *   type Color = ValueOf<typeof Color>; // "red" | "blue"
 */
export type ValueOf<T> = T[keyof T];
