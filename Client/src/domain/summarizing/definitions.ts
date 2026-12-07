import { getSpecializationIcon } from "@/utils/constants";
import { parseNonEmptyString, isOneOf, parseNumber } from "@/utils/utils";
import { defineSummary, type SummaryDefinitionMap } from "./script";

export const defaultSummaryDefs = {
  sortcolumn: defineSummary({
    key: "sortcolumn",
    label: "Sorting by",
    parse: parseNonEmptyString,
  }),
  sortorder: defineSummary({
    key: "sortorder",
    label: "Sort Order",
    parse(raw) {
      return isOneOf(raw, ["asc", "desc"]);
    },
  }),
} satisfies SummaryDefinitionMap;

export const directoryViewDefinitions = {
  viewing: defineSummary({
    key: "viewing",
    label: "Viewing",
    parse(raw) {
      return isOneOf(raw, ["doctors", "clinics"]);
    },
    priority: -1,
    color: "blue",
  }),
  specialization: defineSummary({
    key: "specialization",
    label: "Specialization",
    parse: parseNonEmptyString,
    color: "green",
    priority: 0,
    unit: function (specialization) {
      return (
        getSpecializationIcon((specialization as string).toLowerCase()) ?? ""
      );
    },
  }),
  minrating: defineSummary({
    key: "minrating",
    label: "Min Rating",
    parse: parseNumber,
    priority: 1,
    color: "green",
  }),
  gender: {
    key: "gender",
    label: "Gender",
    parse: function (raw) {
      return isOneOf(raw, ["male", "female"]);
    },
  },
  experience: {
    key: "experience",
    parse: parseNumber,
    unit: " Y",
  },
  verified: {
    key: "verified",
    label: "Verified",
    parse: function (raw) {
      return isOneOf(raw, ["true", "1"]);
    },
    color: "green",
    priority: 2,
  },
  fee: defineSummary({
    key: "fee",
    parse: parseNumber,
    unit: " $",
    color: "secondary",
  }),
} satisfies SummaryDefinitionMap;
