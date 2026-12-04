export type DatePreset = "30" | "60" | "90" | "custom";

export type SearchFormValues = {
  city: string;
  artists: string[];
  datePreset: DatePreset;
  startDate: string;
  endDate: string;
};

export type SearchRequest = {
  city: string;
  artists: string[];
  startDate: string;
  endDate: string;
};

export type SearchFormErrors = Partial<
  Record<"city" | "artists" | "startDate" | "endDate", string>
>;

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getPresetRange(days: 30 | 60 | 90, today = new Date()) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + days);

  return {
    startDate: toDateInputValue(start),
    endDate: toDateInputValue(end),
  };
}

export function validateSearchForm(
  values: SearchFormValues,
  today = toDateInputValue(new Date()),
): SearchFormErrors {
  const errors: SearchFormErrors = {};

  if (!values.city.trim()) {
    errors.city = "Enter a city to search.";
  }

  if (values.artists.length === 0) {
    errors.artists = "Add at least one favorite artist.";
  }

  if (values.datePreset === "custom") {
    if (!values.startDate) {
      errors.startDate = "Choose a start date.";
    } else if (values.startDate < today) {
      errors.startDate = "The start date must be today or later.";
    }

    if (!values.endDate) {
      errors.endDate = "Choose an end date.";
    } else if (values.startDate && values.endDate < values.startDate) {
      errors.endDate = "The end date must be on or after the start date.";
    }
  }

  return errors;
}

export function createSearchRequest(values: SearchFormValues, today = new Date()): SearchRequest {
  const range =
    values.datePreset === "custom"
      ? { startDate: values.startDate, endDate: values.endDate }
      : getPresetRange(Number(values.datePreset) as 30 | 60 | 90, today);

  return {
    city: values.city.trim(),
    artists: values.artists,
    ...range,
  };
}
