import {
  countActive,
  readGivenFilters,
  writeFilter,
} from "@/domain/querying/filtering";
import {
  defaultDefinitions,
  type DefaultDefinitionKey,
  type DefinitionMap,
  type IncludeDefaults,
  type Parsed,
} from "@/domain/querying/shared";
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

type ResetSelection<D, I> = Partial<Record<keyof D | keyof I, true>>;

const defaultKeys = new Set(Object.keys(defaultDefinitions));

function isDefaultKey(key: string): key is DefaultDefinitionKey {
  return defaultKeys.has(key);
}

const NO_DEFINITIONS = {} as DefinitionMap;
const NO_DEFAULTS = {} as IncludeDefaults;

export function useFilters<
  const D extends DefinitionMap,
  const I extends IncludeDefaults,
>(definitions: D = NO_DEFINITIONS as D, defaults: I = NO_DEFAULTS as I) {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readGivenFilters(searchParams, definitions, defaults);

  function resolveDefinition(key: string) {
    // use Object.hasOwn since the "in" operator matches function like
    // constructors as well. Is too far but still to be on the safe side.
    if (Object.hasOwn(definitions, key)) {
      return definitions[key];
    }

    if (isDefaultKey(key)) {
      return defaultDefinitions[key];
    }

    return null;
  }

  function applyFilter(key: string, value: unknown) {
    // A loosely typed version of setFilter that can be used when the
    // key is not known at compile time.
    const parsedValue = value !== null ? String(value) : null;
    const filter = resolveDefinition(key);

    if (!filter) {
      return;
    }

    setSearchParams(function (prev) {
      return writeFilter(prev, filter, parsedValue);
    });
  }

  function setFilter<T extends keyof D | (keyof I & DefaultDefinitionKey)>(
    key: T,
    value: T extends keyof D
      ? Parsed<D>[T]
      : T extends keyof I & DefaultDefinitionKey
        ? Parsed<typeof defaultDefinitions>[T]
        : never,
  ) {
    applyFilter(String(key), value);
  }

  const activeFiltersCount = useMemo(
    function () {
      return countActive(searchParams, definitions, defaults);
    },
    [searchParams, definitions, defaults],
  );

  const resetFilter = function (selection?: ResetSelection<D, I>) {
    const names =
      selection == undefined
        ? Object.keys(filters) // no particular keys given, reset all
        : Object.keys(selection);

    setSearchParams(function (prev) {
      const next = new URLSearchParams(prev);
      let shouldResetPage = false;

      for (const name of names) {
        const key = String(name);
        const definition = resolveDefinition(key);

        if (!definition) {
          continue;
        }

        next.delete(definition.key);
        shouldResetPage ||= definition.resetsPageOnChange ?? false;
      }

      if (shouldResetPage) {
        next.delete("page");
      }

      return next;
    });
  };

  function handlePageChange(direction: "next" | "previous") {
    if (!("page" in filters)) {
      return;
    }

    const currentPage = filters.page as number;

    if (currentPage === 1 && direction === "previous") {
      return;
    }

    const updated = direction === "next" ? currentPage + 1 : currentPage - 1;
    applyFilter("page", updated);
  }

  function getFilters() {
    return filters;
  }

  return {
    ...filters,
    getFilters,
    handlePageChange,
    setFilter,
    activeFiltersCount,
    resetFilter,
  };
}
