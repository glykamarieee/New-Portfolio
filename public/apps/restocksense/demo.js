/*
 * RestockSense on made-up dispensers. This runs before the dashboard's own code
 * and answers for its server, so the real interface works here without a
 * scale. Nothing is sent and nothing is kept in the visitor's browser.
 */
(() => {
  const sinks = [
    ["Canteen sink", "Ground floor", 87],
    ["Library, 2nd floor", "Beside the stairs", 143],
    ["Computer lab 3", "Main building", 232],
    ["Clinic", "Ground floor", 361],
    ["Faculty room", "3rd floor", 418],
    ["Gym showers", "Annex", 486],
  ];
  const dispensers = sinks.map(([name, location, simWeight], i) => ({
    id: `disp-${i + 1}`, name, location, url: "demo", fullGrams: 500, bottleGrams: 60, halfPct: 50, emptyPct: 20, simulated: true, simWeight,
  }));
  const memory = new Map([
    ["rs_v4_global_demo", "true"],
    ["rs_v4_dispensers", JSON.stringify(dispensers)],
    ["rs_v4_logs", "[]"],
  ]);
  const store = {
    getItem: (k) => memory.get(String(k)) ?? null,
    setItem: (k, v) => void memory.set(String(k), String(v)),
    removeItem: (k) => void memory.delete(String(k)),
    clear: () => memory.clear(),
    key: (n) => [...memory.keys()][n] ?? null,
    get length() { return memory.size; },
  };
  Object.defineProperty(window, "localStorage", { configurable: true, get: () => store });
  const real = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const { pathname } = new URL(typeof input === "string" ? input : input.url, location.href);
    return pathname.startsWith("/api/") ? new Response("{}", { headers: { "content-type": "application/json" } }) : real(input, init);
  };
})();
