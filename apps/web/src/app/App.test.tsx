import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { getPresetRange } from "../features/search/model/search-form-model";

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubHealthyApi() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "ok" }) }),
  );
}

describe("App", () => {
  it("shows a loading state while the API request is pending", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})),
    );

    render(<App />);

    expect(screen.getByText("Connecting")).toBeInTheDocument();
  });

  it("shows the connected state when the API responds successfully", async () => {
    stubHealthyApi();

    render(<App />);

    expect(await screen.findByText("API online")).toBeInTheDocument();
  });

  it("shows a clear error when the API request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    render(<App />);

    expect(await screen.findByText("API offline")).toBeInTheDocument();
  });

  it("validates required fields before previewing a search", async () => {
    stubHealthyApi();
    const user = userEvent.setup();

    render(<App />);
    await user.click(screen.getByRole("button", { name: "Preview search" }));

    expect(screen.getByText("Enter a city to search.")).toBeInTheDocument();
    expect(screen.getByText("Add at least one favorite artist.")).toBeInTheDocument();
    expect(screen.queryByText(/Search ready for/)).not.toBeInTheDocument();
  });

  it("adds artists, selects a preset, and previews normalized criteria", async () => {
    stubHealthyApi();
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText("City"), " Warsaw ");
    await user.type(screen.getByLabelText("Favorite artists"), "Radiohead");
    await user.click(screen.getByRole("button", { name: "Add favorite artist" }));
    await user.click(screen.getByRole("button", { name: "90 days" }));
    await user.click(screen.getByRole("button", { name: "Preview search" }));

    expect(screen.getByText("Radiohead")).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === "P" &&
          Boolean(element.textContent?.includes("Search ready for Warsaw with 1 artist")),
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "90 days" })).toHaveAttribute("aria-pressed", "true");
  });

  it("reveals the custom date fields when that range is selected", async () => {
    stubHealthyApi();
    const user = userEvent.setup();
    const expectedRange = getPresetRange(90);

    render(<App />);
    await user.click(screen.getByRole("button", { name: "90 days" }));
    await user.click(screen.getByRole("button", { name: "Custom dates" }));

    expect(screen.getByLabelText("From")).toBeEnabled();
    expect(screen.getByLabelText("To")).toBeEnabled();
    expect(screen.getByLabelText("From")).toHaveValue(expectedRange.startDate);
    expect(screen.getByLabelText("To")).toHaveValue(expectedRange.endDate);
    expect(screen.getByRole("button", { name: "Custom dates" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
