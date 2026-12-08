import type { DataSource } from "@/features/prefill/types";

/**
 * Catalogue of every data source the app knows about, looked up by id.
 *
 * Registering a source makes it AVAILABLE; config decides which registered
 * sources are ACTIVE (see config.ts and `resolve`).
 */
export class DataSourceRegistry {
  private readonly sources = new Map<string, DataSource>();

  /** Adds a source. Returns the registry so calls can be chained. */
  register(source: DataSource): this {
    if (this.sources.has(source.id)) {
      throw new Error(`Data source "${source.id}" is already registered`);
    }
    this.sources.set(source.id, source);
    return this;
  }

  get(id: string): DataSource | undefined {
    return this.sources.get(id);
  }

  getAll(): DataSource[] {
    return [...this.sources.values()];
  }

  /**
   * The sources for the given ids, in that order. Unknown ids throw, so a
   * typo in configuration fails at startup instead of silently hiding data.
   */
  resolve(ids: readonly string[]): DataSource[] {
    return ids.map((id) => {
      const source = this.sources.get(id);
      if (!source) {
        const known = [...this.sources.keys()].join(", ");
        throw new Error(`Unknown data source "${id}". Registered: ${known}`);
      }
      return source;
    });
  }
}
