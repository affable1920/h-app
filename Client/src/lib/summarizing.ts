import type { ReactNode } from "react";

type SummaryEntry = {
  definition: SummaryDefinition;
  value: unknown;
};

const DEFAULT_PRIORITY = 10;
const DEFAULT_COLOR = "dark" as const;

const byPriority = (a: SummaryEntry, b: SummaryEntry) => {
  return (
    (a.definition.priority ?? DEFAULT_PRIORITY) -
    (b.definition.priority ?? DEFAULT_PRIORITY)
  );
};

type SummaryColor = "dark" | "secondary" | "green" | "blue";

export type SummaryDefinition = {
  key: string;
  parse: (raw: string | null) => unknown;
  label?: string;
  color?: SummaryColor;
  unit?: ReactNode;
  priority?: number;
};

export type DraftedSummary = {
  key: string;
  value: unknown;
  color: SummaryColor;
  unit?: ReactNode;
};

export type SummaryDefinitionMap = Record<string, SummaryDefinition>;

export function createSummary(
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
