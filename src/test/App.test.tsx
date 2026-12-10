import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "../App";
import { jsonResponse, lagosForecast, lagosSearch } from "./fixtures";

const fetchMock = vi.fn<typeof fetch>();

function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe("Weather dashboard", () => {
  it("shows the empty state when no place has been chosen", () => {
    renderApp();
    expect(screen.getByText("Check the weather anywhere")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("searches, selects a city, shows a skeleton, then the forecast", async () => {
    const user = userEvent.setup();
    let resolveForecast!: (r: Response) => void;

    fetchMock.mockImplementation((input) => {
      const url = String(input);
      if (url.includes("geocoding-api")) return Promise.resolve(jsonResponse(lagosSearch));
      return new Promise((resolve) => (resolveForecast = resolve));
    });

    renderApp();
    await user.type(screen.getByRole("combobox"), "Lagos");

    const options = await screen.findAllByRole("option");
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent("Lagos, Nigeria");

    await user.click(options[0]);
    expect(screen.getByLabelText("Loading weather")).toBeInTheDocument();

    resolveForecast(jsonResponse(lagosForecast));

    expect(await screen.findByRole("heading", { name: "Lagos" })).toBeInTheDocument();
    expect(screen.getByText("Partly cloudy", { selector: ".condition" })).toBeInTheDocument();
    expect(screen.getByText("31")).toBeInTheDocument();

    const forecast = screen.getByRole("heading", { name: /5-day forecast/ }).closest("section")!;
    expect(within(forecast).getAllByRole("listitem")).toHaveLength(5);
    expect(within(forecast).getByText("Today")).toBeInTheDocument();
  });

  it("debounces search so typing fires one request", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue(jsonResponse(lagosSearch));
    renderApp();

    await user.type(screen.getByRole("combobox"), "Lagos");
    await screen.findAllByRole("option");

    const searchCalls = fetchMock.mock.calls.filter(([u]) => String(u).includes("geocoding-api"));
    expect(searchCalls).toHaveLength(1);
    expect(String(searchCalls[0][0])).toContain("name=Lagos");
  });

  it("shows an error with a working retry when the forecast fails", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      "skycast:place",
      JSON.stringify({ id: "1", name: "Lagos", region: "Lagos, Nigeria", latitude: 6.45, longitude: 3.39 }),
    );
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: true, reason: "Server overloaded" }, 503))
      .mockResolvedValueOnce(jsonResponse(lagosForecast));

    renderApp();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Couldn't load the weather for Lagos");
    expect(alert).toHaveTextContent("Server overloaded");

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Partly cloudy", { selector: ".condition" })).toBeInTheDocument();
  });

  it("refetches in °F when the unit is switched", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      "skycast:place",
      JSON.stringify({ id: "1", name: "Lagos", region: "Lagos, Nigeria", latitude: 6.45, longitude: 3.39 }),
    );
    fetchMock.mockImplementation(() => Promise.resolve(jsonResponse(lagosForecast)));
    renderApp();
    await screen.findByText("Partly cloudy", { selector: ".condition" });

    await user.click(screen.getByRole("radio", { name: "°F" }));
    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([u]) => String(u).includes("temperature_unit=fahrenheit"))).toBe(true),
    );
    expect(localStorage.getItem("skycast:unit")).toBe('"imperial"');
  });

  it("explains a denied location permission", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: {
        getCurrentPosition: (_ok: unknown, fail: (e: { code: number }) => void) => fail({ code: 1 }),
      },
    });
    renderApp();

    await user.click(screen.getAllByRole("button", { name: "Use my location" })[0]);
    expect(await screen.findByRole("alert")).toHaveTextContent("Location access was denied");
  });
});
