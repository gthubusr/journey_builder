import type { ValueOf } from "@/lib/types/valueOf";

/** Ids of the built-in data sources. */
export const DataSourceId = {
  DirectDependencies: "direct-dependencies",
  TransitiveDependencies: "transitive-dependencies",
  GlobalData: "global-data",
} as const;
export type BuiltInDataSourceId = ValueOf<typeof DataSourceId>;

/** How an upstream form relates to the form being configured. */
export const DependencyKind = {
  /** One edge away, e.g. Form B for Form D. */
  Direct: "direct",
  /** Two or more edges away, e.g. Form A for Form D. */
  Transitive: "transitive",
} as const;
export type DependencyKind = ValueOf<typeof DependencyKind>;
