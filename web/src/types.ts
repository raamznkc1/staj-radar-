import type { FitResult, Listing, Status } from "@staj/shared";

export type Row = Listing & { eff: Status; days: number | null; fit: FitResult };

export interface Filters {
  q: string;
  status: Status | "all";
  cities: string[];
  sectors: string[];
  kinds: string[];
  onlyFit: boolean;
  sort: "deadline" | "fit" | "new";
  showHidden: boolean;
}

export const DEFAULT_FILTERS: Filters = {
  q: "",
  status: "all",
  cities: [],
  sectors: [],
  kinds: [],
  onlyFit: false,
  sort: "deadline",
  showHidden: false,
};
