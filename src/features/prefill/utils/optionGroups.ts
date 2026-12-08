import type {
  PrefillOption,
  PrefillSource,
  ResolvedOptionGroup,
} from "@/features/prefill/types";

/**
 * Keeps options whose label matches the query (case-insensitive). If a
 * group's own label matches (e.g. "form a"), all its options are kept.
 * Groups left with no options are dropped.
 */
export function filterOptionGroups(
  groups: readonly ResolvedOptionGroup[],
  query: string,
): ResolvedOptionGroup[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...groups];

  return groups.flatMap((group) => {
    if (group.label.toLowerCase().includes(needle)) return [group];
    const options = group.options.filter((option) =>
      option.label.toLowerCase().includes(needle),
    );
    return options.length > 0 ? [{ ...group, options }] : [];
  });
}

export interface SourceSection {
  sourceId: string;
  sourceLabel: string;
  groups: ResolvedOptionGroup[];
}

/** Groups option groups under their data source, keeping source order. */
export function groupBySource(groups: readonly ResolvedOptionGroup[]): SourceSection[] {
  const sections = new Map<string, SourceSection>();
  for (const group of groups) {
    const section = sections.get(group.sourceId) ?? {
      sourceId: group.sourceId,
      sourceLabel: group.sourceLabel,
      groups: [],
    };
    section.groups.push(group);
    sections.set(group.sourceId, section);
  }
  return [...sections.values()];
}

/** The mapping to save when an option is chosen, e.g. label "Form A.email". */
export function toPrefillSource(
  group: ResolvedOptionGroup,
  option: PrefillOption,
): PrefillSource {
  return {
    sourceId: group.sourceId,
    optionKey: option.key,
    label: `${group.label}.${option.label}`,
  };
}

/** True if `source` is this exact option of this group's data source. */
export function isSameOption(
  source: PrefillSource | undefined,
  group: ResolvedOptionGroup,
  option: PrefillOption,
): boolean {
  return source?.sourceId === group.sourceId && source.optionKey === option.key;
}
