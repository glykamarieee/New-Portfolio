/*
 * Lets the portfolio around this page press a few of the dashboard's own
 * buttons, and tells it how much soap the first dispenser has left.
 */
(() => {
  const first = () => dispensers.find((d) => d.id === activeDetailId) ?? dispensers[0];
  const asked = new URLSearchParams(location.search);
  const view = asked.get("view"), pick = dispensers[asked.get("pick")];
  if (pick) selectDetailDispenser(pick.id);
  if (view) switchView(view);
  // On the portfolio's phone, leave room for the clock.
  const top = Math.min(80, Number(asked.get("top")) || 0);
  if (top) Object.assign(document.querySelector(".topnav").style, { boxSizing: "content-box", paddingTop: `${top}px` });
  if (parent === window) return;
  addEventListener("message", (e) => {
    if (e.origin !== location.origin) return;
    const { restocksense: ask, view: to } = e.data ?? {};
    if (ask === "dispense") for (let i = 0; i < 4; i++) simulateDispense(first().id);
    if (ask === "refill") markRestocked(first().id);
    if (ask === "view" && to) switchView(to);
  });
  let last = null;
  setInterval(() => {
    const d = first();
    if (!d?.telemetry.lastUpdated) return;
    const { pct } = getDispenserMetrics(d);
    const now = `${pct} ${d.name} ${document.getElementById("intro") ? "" : "in"}`;
    if (now === last) return;
    last = now;
    parent.postMessage({ restocksense: "level", percent: pct, grams: Math.max(0, Math.round(d.simWeight - d.bottleGrams)), name: d.name, ready: !document.getElementById("intro") }, location.origin);
  }, 250);
})();
