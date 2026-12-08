import type {
  DataSource,
  DataSourceContext,
  ResolvedOptionGroup,
} from "@/features/prefill/types";

export interface FailedDataSource {
  sourceId: string;
  sourceLabel: string;
  error: unknown;
}

export interface OptionGroupsResult {
  groups: ResolvedOptionGroup[];
  /** Sources that threw; their groups are missing but the rest still show. */
  failedSources: FailedDataSource[];
}

/**
 * Asks every data source for its option groups, in parallel.
 *
 * Uses Promise.allSettled (not Promise.all) so one failing source cannot
 * blank out the whole picker. Groups keep the order of `sources`.
 */
export async function loadOptionGroups(
  sources: readonly DataSource[],
  context: DataSourceContext,
): Promise<OptionGroupsResult> {
  const settled = await Promise.allSettled(
    sources.map(async (source) => {
      const groups = await source.getOptionGroups(context);
      return groups.map((group): ResolvedOptionGroup => ({
        ...group,
        sourceId: source.id,
        sourceLabel: source.label,
      }));
    }),
  );

  const result: OptionGroupsResult = { groups: [], failedSources: [] };
  settled.forEach((outcome, index) => {
    const source = sources[index]!;
    if (outcome.status === "fulfilled") {
      result.groups.push(...outcome.value);
    } else {
      result.failedSources.push({
        sourceId: source.id,
        sourceLabel: source.label,
        error: outcome.reason,
      });
    }
  });
  return result;
}
