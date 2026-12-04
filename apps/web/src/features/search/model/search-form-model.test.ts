import { describe, expect, it } from "vitest";
import {
  createSearchRequest,
  getPresetRange,
  toDateInputValue,
  validateSearchForm,
} from "./search-form-model";
import type { SearchFormValues } from "./search-form-model";

const validValues: SearchFormValues = {
  city: " Warsaw ",
  artists: ["Radiohead"],
  datePreset: "30",
  startDate: "",
  endDate: "",
};

describe("search form model", () => {
  it("creates preset date ranges across a year boundary", () => {
    const today = new Date(2026, 11, 4);

    expect(getPresetRange(30, today)).toEqual({
      startDate: "2026-12-04",
      endDate: "2027-01-03",
    });
  });

  it("formats dates using the local calendar date", () => {
    expect(toDateInputValue(new Date(2026, 0, 9))).toBe("2026-01-09");
  });

  it("requires a city and at least one favorite artist", () => {
    expect(validateSearchForm({ ...validValues, city: "  ", artists: [] }, "2026-12-04")).toEqual({
      city: "Enter a city to search.",
      artists: "Add at least one favorite artist.",
    });
  });

  it("validates custom date ranges and rejects dates in the past", () => {
    const errors = validateSearchForm(
      {
        ...validValues,
        datePreset: "custom",
        startDate: "2026-12-10",
        endDate: "2026-12-09",
      },
      "2026-12-04",
    );

    expect(errors).toEqual({
      endDate: "The end date must be on or after the start date.",
    });
    expect(
      validateSearchForm(
        { ...validValues, datePreset: "custom", startDate: "2026-12-03", endDate: "2026-12-05" },
        "2026-12-04",
      ).startDate,
    ).toBe("The start date must be today or later.");
  });

  it("builds a normalized search request", () => {
    expect(createSearchRequest(validValues, new Date(2026, 11, 4))).toEqual({
      city: "Warsaw",
      artists: ["Radiohead"],
      startDate: "2026-12-04",
      endDate: "2027-01-03",
    });
  });
});
