import type { FormGraph } from "@/domain/graph/FormGraph";
import type { FormNode } from "@/domain/models/blueprint";

/**
 * One selectable value a data source offers, e.g. "email" on Form A, or
 * "organization_name" in Client Organization Properties.
 * `key` is opaque to the UI: only the data source that produced it needs to
 * understand it. It must be unique within that data source.
 */
export interface PrefillOption {
  key: string;
  label: string;
}

/** A labelled group of options, e.g. all fields of "Form A". */
export interface PrefillOptionGroup {
  id: string;
  label: string;
  /** Optional UI hint, e.g. "direct" / "transitive". */
  badge?: string;
  options: PrefillOption[];
}

/** Everything a data source may need to work out its options. */
export interface DataSourceContext {
  graph: FormGraph;
  /** The form whose fields are being prefilled (e.g. Form D). */
  targetNode: FormNode;
  /** Aborted when the result is no longer needed (e.g. modal closed). */
  signal?: AbortSignal;
}

/**
 * A pluggable source of prefill data. THE extension point of the app.
 *
 * To add a source: implement this interface and register it in
 * dataSources/createDataSourceRegistry.ts. Which sources are active (and in
 * what order) is configuration, not code: see dataSources/config.ts.
 *
 * `getOptionGroups` may return groups directly or a Promise, so sources
 * backed by an API work the same as purely local ones.
 */
export interface DataSource {
  /** Stable id; stored on every mapping this source creates. */
  readonly id: string;
  /** Human-readable name of the source. */
  readonly label: string;
  getOptionGroups(
    context: DataSourceContext,
  ): PrefillOptionGroup[] | Promise<PrefillOptionGroup[]>;
}

/** A group tagged with the data source that produced it, ready to render. */
export interface ResolvedOptionGroup extends PrefillOptionGroup {
  sourceId: string;
  sourceLabel: string;
}

/** The saved choice for one field: which option of which data source. */
export interface PrefillSource {
  sourceId: string;
  optionKey: string;
  /** Display text, e.g. "Form A.email". */
  label: string;
}

/** fieldKey -> chosen source, for one form node. Missing key = no prefill. */
export type FieldMappings = Readonly<Record<string, PrefillSource>>;

/** nodeId -> that node's field mappings. */
export type PrefillMappings = Readonly<Record<string, FieldMappings>>;
