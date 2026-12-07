import type { ReactNode } from "react";

const DEFAULT_PRIORITY = 10;
const DEFAULT_COLOR = "dark" as const;

export type SummaryColor = "dark" | "secondary" | "green" | "blue";

export type SummaryDefinition<
  TKey extends string = string,
  TValue = unknown,
> = {
  key: TKey;
  parse: (raw: string | null) => TValue;
  label?: string;
  color?: SummaryColor;
  // NoInfer - to only infer from parse
  unit?: ((value: NoInfer<TValue>) => ReactNode) | ReactNode;
  priority?: number;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDefinition = SummaryDefinition<string, any>;

// helper: keeps the literal key and the real parse return type
// a bare annotation would still give us unknown for the value, but a function can infer
// The helper does nothing at runtime. It exists only to trigger inference.
export const defineSummary = <K extends string, V>(
  definition: SummaryDefinition<K, V>,
) => definition;

export type DraftedSummary<D extends AnyDefinition = AnyDefinition> =
  D extends SummaryDefinition<infer K, infer V>
    ? {
        key: K;
        value: V;
        color: SummaryColor;
        unit?: SummaryDefinition["unit"];
      }
    : never;

type SummaryEntry<D extends AnyDefinition = AnyDefinition> = {
  definition: D;
  value: ReturnType<D["parse"]>;
};

const byPriority = (a: SummaryEntry, b: SummaryEntry) =>
  (a.definition.priority ?? DEFAULT_PRIORITY) -
  (b.definition.priority ?? DEFAULT_PRIORITY);

export type SummaryDefinitionMap = Record<string, AnyDefinition>;

export function createSummaries(
  filters: Record<string, unknown>,
  definitions: Partial<SummaryDefinitionMap>,
  defaultColor: SummaryColor = DEFAULT_COLOR,
): Array<DraftedSummary> {
  return Object.entries(filters)
    .flatMap(function ([key, raw]): Array<SummaryEntry> {
      const definition = definitions[key.toLowerCase()];

      if (!definition || !raw) {
        return [];
      }

      const parsed = definition.parse(String(raw));

      if (!parsed) {
        return [];
      }

      return [
        {
          definition: definition,
          value: parsed,
        },
      ];
    })
    .sort(byPriority)
    .map(function ({ definition, value }) {
      return {
        key: definition.label ?? definition.key,
        value,
        color: definition.color ?? defaultColor,
        unit: definition.unit,
      };
    });
}
