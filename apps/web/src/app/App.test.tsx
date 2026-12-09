import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { getPresetRange } from "../features/search/model/search-form-model";

afterEach(() => {
  vi.unstubAllGlobals();
});

const sampleSearchResponse = {
  city: "Warsaw",
  startDate: "2026-01-01",
  endDate: "2026-03-01",
  results: [
    {
      id: "radiohead-1",
      artist: "Radiohead",
      venue: "PGE Narodowy",
      city: "Warsaw",
      date: "2027-01-20",
      ticketUrl: "https://example.com/radiohead",
      matchType: "exact",
      matchedFavoriteArtist: "Radiohead",
    },
    {
      id: "thom-yorke-1",
      artist: "Thom Yorke",
      venue: "COS Torwar",
      city: "Warsaw",
      date: "2027-01-28",
      ticketUrl: "https://example.com/thom-yorke",
      matchType: "similar",
      matchedFavoriteArtist: "Radiohead",
    },
  ],
};

function stubHealthyApi(searchResponse = sampleSearchResponse) {
  const fetchMock = vi.fn((input: RequestInfo | URL, _init?: RequestInit) => {
    if (String(input) === "/api/health") {
      return Promise.resolve({ ok: true, json: async () => ({ status: "ok" }) });
    }
    if (String(input) === "/api/auth/me") {
      return Promise.resolve({ ok: false, status: 401, json: async () => ({}) });
    }
    return Promise.resolve({ ok: true, json: async () => searchResponse });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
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

  it("loads saved city and artists into the search form when signed in", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        if (String(input) === "/api/health") {
          return Promise.resolve({ ok: true, json: async () => ({ status: "ok" }) });
        }
        if (String(input) === "/api/auth/me") {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({
              user: {
                id: "user-1",
                email: "listener@example.test",
                city: "Krakow",
                favoriteArtists: ["Radiohead"],
              },
            }),
          });
        }
        return Promise.resolve({ ok: true, json: async () => sampleSearchResponse });
      }),
    );

    render(<App />);

    expect(await screen.findByDisplayValue("Krakow")).toBeInTheDocument();
    expect(screen.getByText("listener@example.test")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Save current search preferences" }),
    ).toBeInTheDocument();
  });

  it("validates required fields before previewing a search", async () => {
    stubHealthyApi();
    const user = userEvent.setup();

    render(<App />);
    await user.click(screen.getByRole("button", { name: "Search concerts" }));

    expect(screen.getByText("Enter a city to search.")).toBeInTheDocument();
    expect(screen.getByText("Add at least one favorite artist.")).toBeInTheDocument();
    expect(screen.queryByText(/Search ready for/)).not.toBeInTheDocument();
  });

  it("submits normalized criteria and displays exact and related fixture results", async () => {
    const fetchMock = stubHealthyApi();
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText("City"), " Warsaw ");
    await user.type(screen.getByLabelText("Favorite artists"), "Radiohead");
    await user.click(screen.getByRole("button", { name: "Add favorite artist" }));
    await user.click(screen.getByRole("button", { name: "90 days" }));
    await user.click(screen.getByRole("button", { name: "Search concerts" }));

    expect(screen.getByRole("heading", { name: "Radiohead" })).toBeInTheDocument();
    expect(
      await screen.findByRole("region", { name: "Concert results in Warsaw" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Thom Yorke" })).toBeInTheDocument();
    expect(screen.getByText("Related act")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "90 days" })).toHaveAttribute("aria-pressed", "true");

    const searchCall = fetchMock.mock.calls.find(
      ([input]) => String(input) === "/api/concert-search",
    );
    expect(JSON.parse(String(searchCall?.[1]?.body))).toMatchObject({
      city: "Warsaw",
      artists: ["Radiohead"],
      ...getPresetRange(90),
    });
  });

  it("shows a loading state while concert results are requested", async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL, _init?: RequestInit) => {
      if (String(input) === "/api/health") {
        return Promise.resolve({ ok: true, json: async () => ({ status: "ok" }) });
      }
      return new Promise(() => {});
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText("City"), "Warsaw");
    await user.type(screen.getByLabelText("Favorite artists"), "Radiohead");
    await user.keyboard("{Enter}");
    await user.click(screen.getByRole("button", { name: "Search concerts" }));

    expect(await screen.findByText("Looking for shows in Warsaw…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Searching…" })).toBeDisabled();
  });

  it("shows an error when the search endpoint fails", async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL, _init?: RequestInit) => {
      if (String(input) === "/api/health") {
        return Promise.resolve({ ok: true, json: async () => ({ status: "ok" }) });
      }
      if (String(input) === "/api/auth/me") {
        return Promise.resolve({ ok: false, status: 401, json: async () => ({}) });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText("City"), "Warsaw");
    await user.type(screen.getByLabelText("Favorite artists"), "Radiohead");
    await user.keyboard("{Enter}");
    await user.click(screen.getByRole("button", { name: "Search concerts" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't search concerts right now. Please try again.",
    );
  });

  it("shows an empty state when the search has no matches", async () => {
    stubHealthyApi({ ...sampleSearchResponse, results: [] });
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText("City"), "Reykjavik");
    await user.type(screen.getByLabelText("Favorite artists"), "Radiohead");
    await user.keyboard("{Enter}");
    await user.click(screen.getByRole("button", { name: "Search concerts" }));

    expect(await screen.findByText(/No matching shows found in Reykjavik/)).toBeInTheDocument();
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
