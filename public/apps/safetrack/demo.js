/*
 * SafeTrack's demo server. It lives inside the page: requests to the made-up
 * address below are answered here, from made-up people and places, so the real
 * app can run on the portfolio without an account, a watch or a database.
 * Nothing is sent anywhere.
 */
(() => {
  const HOST = "safetrack-demo.invalid";
  const query = new URLSearchParams(location.search);
  const demo = query.get("demo") || "live";
  const as = query.get("as") || "guardian";
  /* Height of the status bar on the phone around this page. */
  const top = Number(query.get("top")) || 0;
  const MIN = 60000;
  const boot = Date.now();
  const iso = (ms) => new Date(ms).toISOString();
  const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  const ANA = id(1), MIA = id(11), LEO = id(12), HOME = id(21), SCHOOL = id(22), LOLA = id(23);

  /* Home to school along real streets, as [latitude, longitude]. */
  const WAY = [[10.332128,123.935506],[10.332064,123.93554],[10.33198,123.935605],[10.331763,123.935775],[10.331521,123.936049],[10.331459,123.936119],[10.331261,123.936374],[10.331079,123.936617],[10.331027,123.936686],[10.330731,123.937111],[10.330629,123.937258],[10.330549,123.93734],[10.330471,123.937372],[10.330331,123.937383],[10.330282,123.937655],[10.330188,123.938119],[10.330057,123.93865],[10.330014,123.938781],[10.329999,123.938827],[10.329899,123.939131],[10.3298,123.939396],[10.329757,123.9395],[10.329691,123.939657],[10.329638,123.939782],[10.329598,123.939878],[10.32945,123.940197],[10.32929,123.940523],[10.329234,123.940647],[10.329168,123.940797],[10.328927,123.941255],[10.328887,123.941331],[10.3288,123.941486],[10.328778,123.941524],[10.328759,123.94156],[10.328743,123.941592],[10.328546,123.94193],[10.328211,123.942525],[10.328174,123.942601],[10.328102,123.942801],[10.327937,123.942757],[10.327884,123.942721],[10.327809,123.942704],[10.327721,123.942695],[10.32765,123.942697],[10.327558,123.94271],[10.327472,123.942735],[10.327404,123.942753],[10.327356,123.942763],[10.327317,123.942767],[10.327283,123.942766],[10.327246,123.942762],[10.327215,123.942753],[10.327185,123.942828],[10.327172,123.942861],[10.327107,123.943025],[10.327074,123.943109],[10.326979,123.943349],[10.326908,123.943526],[10.326819,123.943751],[10.326702,123.944065],[10.326554,123.944462],[10.326493,123.944439]];
  const metres = (a, b) => Math.hypot((b[0] - a[0]) * 110574, (b[1] - a[1]) * 111320 * Math.cos((a[0] * Math.PI) / 180));
  const LENGTH = WAY.slice(1).reduce((sum, p, i) => sum + metres(WAY[i], p), 0);
  const along = (distance) => {
    let left = Math.max(0, Math.min(LENGTH, distance));
    for (let i = 1; i < WAY.length; i++) {
      const step = metres(WAY[i - 1], WAY[i]);
      if (left <= step || i === WAY.length - 1) {
        const t = step ? Math.min(1, left / step) : 0;
        const a = WAY[i - 1], b = WAY[i];
        const heading = (Math.atan2((b[1] - a[1]) * Math.cos((a[0] * Math.PI) / 180), b[0] - a[0]) * 180) / Math.PI;
        return { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], heading: (heading + 360) % 360 };
      }
      left -= step;
    }
    return { at: WAY[0], heading: 0 };
  };
  const wobble = (n, size) => ((Math.sin(n * 12.9898) * 43758.5453) % 1) * size;

  const day = (n) => boot - n * 1440 * MIN;
  const people = [
    { id: ANA, auth_user_id: id(1), full_name: "Ana Santos", email: "ana@example.com", is_active: true, avatar_path: null, phone_number: "+63 900 000 0000", created_at: iso(day(60)) },
    { id: MIA, auth_user_id: null, full_name: "Mia Santos", email: null, is_active: true },
    { id: LEO, auth_user_id: null, full_name: "Leo Santos", email: null, is_active: true },
  ];
  const children = [
    { id: MIA, guardian_id: ANA, full_name: "Mia Santos", age: 9, relationship: "Daughter", tracking_source: "both", avatar_path: null, created_at: iso(day(58)) },
    { id: LEO, guardian_id: ANA, full_name: "Leo Santos", age: 13, relationship: "Son", tracking_source: "mobile", avatar_path: null, created_at: iso(day(41)) },
  ];
  const zone = (zid, child, name, address, at, radius) => ({
    id: zid, guardian_id: ANA, child_id: child, name, address, latitude: at[0], longitude: at[1], radius_meters: radius, is_enabled: true, created_at: iso(day(50)), updated_at: iso(day(20)),
  });
  const zones = [
    zone(HOME, MIA, "Home", "Mandaue City, Cebu", WAY[0], 120),
    zone(SCHOOL, MIA, "School", "C. Ouano Street, Mandaue City", WAY[WAY.length - 1], 150),
    zone(LOLA, MIA, "Lola's house", "Mandaue City, Cebu", [WAY[0][0] - 0.0061, WAY[0][1] + 0.0024], 90),
    zone(id(24), LEO, "Home", "Mandaue City, Cebu", WAY[0], 120),
  ];

  /* A school morning: at home, the walk, then in class. */
  const logs = [];
  const log = (child, at, when, extra) =>
    logs.push({
      id: id(100000 + logs.length), child_id: child, latitude: at[0], longitude: at[1], accuracy_meters: 9, source: "smartwatch", location_label: null,
      recorded_at: iso(when), speed_mps: 0, heading_degrees: null, travel_mode: "still", mode_confidence: 0.9, ...extra,
    });
  const arrived = boot - 142 * MIN;
  const left = arrived - 17 * MIN;
  for (let t = left - 78 * MIN, n = 0; t < left; t += 3 * MIN, n++) log(MIA, [WAY[0][0] + wobble(n, 0.00005), WAY[0][1] + wobble(n + 9, 0.00005)], t);
  for (let t = left, n = 0; t < arrived; t += 20000, n++) {
    const step = along(((t - left) / (arrived - left)) * LENGTH);
    log(MIA, step.at, t, { speed_mps: 1.3 + wobble(n, 0.25), heading_degrees: step.heading, travel_mode: "walking", mode_confidence: 0.88, accuracy_meters: 6 });
  }
  const end = WAY[WAY.length - 1];
  for (let t = arrived, n = 0; t < boot - 20000; t += 3 * MIN, n++) log(MIA, [end[0] + wobble(n, 0.00012), end[1] + wobble(n + 5, 0.00012)], t);
  const child = { at: end, heading: 200, mode: "still", speed: 0 };
  const latest = {
    ...logs[logs.length - 1], id: id(199999), accuracy_meters: 7,
    get latitude() { return child.at[0]; },
    get longitude() { return child.at[1]; },
    get travel_mode() { return child.mode; },
    get speed_mps() { return child.speed; },
    get recorded_at() { return iso(Date.now() - 9000); },
  };
  logs.push(latest);
  for (let t = boot - 95 * MIN, n = 0; t < boot - MIN; t += 4 * MIN, n++) log(LEO, [WAY[0][0] + wobble(n, 0.00006), WAY[0][1] + wobble(n + 3, 0.00006)], t, { source: "mobile", accuracy_meters: 12 });

  const event = (n, type, title, details, when, geofence, extra) => ({
    id: id(3000 + n), child_id: MIA, geofence_id: geofence, location_log_id: null, event_type: type, title, details, anomaly_score: null, latitude: null, longitude: null, occurred_at: iso(when), ...extra,
  });
  const yesterday = boot - 1440 * MIN;
  const events = [
    event(1, "entry", "Arrived at School", "Mia entered School.", arrived, SCHOOL, { latitude: end[0], longitude: end[1] }),
    event(2, "exit", "Left Home", "Mia left Home.", left, HOME, { latitude: WAY[0][0], longitude: WAY[0][1] }),
    event(3, "entry", "Arrived at Home", "Mia entered Home.", yesterday + 6 * 60 * MIN - 1440 * MIN, HOME),
    event(4, "exit", "Left School", "Mia left School.", yesterday + 5 * 60 * MIN - 1440 * MIN, SCHOOL),
    event(5, "possible_anomaly", "Possible unusual activity", "Away from the usual route at a time Mia is normally at School.", boot - 3 * 1440 * MIN, null, { anomaly_score: -0.21, latitude: WAY[30][0], longitude: WAY[30][1] }),
  ];

  const alerts = [
    {
      id: id(4001), child_id: MIA, guardian_id: ANA, status: "acknowledged", activation_method: "tap_and_hold", is_test: true, location_log_id: null, location_source: "smartwatch",
      latitude: WAY[0][0], longitude: WAY[0][1], accuracy_meters: 8, triggered_at: iso(day(6)), acknowledged_at: iso(day(6) + MIN), realert_count: 0, escalated_at: null, escalated_to: [],
    },
  ];
  const watch = {
    id: id(5001), watch_id: "ST-WATCH-F7MU6729", child_id: MIA, is_active: true, paired_at: iso(day(40)), device_model: "Wear OS watch", last_battery_percent: 76, last_network_type: "wifi",
    get last_seen_at() { return iso(Date.now() - 8000); },
    get last_location_at() { return iso(Date.now() - 9000); },
  };
  const tables = {
    persons: people, children, geofences: zones, location_logs: logs, geofence_events: events, sos_alerts: alerts, smartwatch_devices: [watch],
    person_roles: [{ person_id: ANA, is_active: true, roles: { role_code: "guardian" } }],
    guardian_notification_preferences: [{ guardian_id: ANA, sos_enabled: true, zones_enabled: true, anomaly_enabled: true, watch_enabled: true }],
    guardian_push_tokens: [], sos_call_attempts: [], sos_notification_attempts: [], location_places: [], activity_reports: [], roles: [], menus: [], permissions: [], person_relationships: [],
  };

  /* ---- Live updates, as Supabase sends them ---- */
  const sockets = new Set();
  let walked = 0;
  class DemoSocket extends EventTarget {
    static CONNECTING = 0; static OPEN = 1; static CLOSING = 2; static CLOSED = 3;
    constructor(url) {
      super();
      this.url = url; this.readyState = 0; this.binaryType = "arraybuffer"; this.topics = new Map();
      sockets.add(this);
      setTimeout(() => { this.readyState = 1; this.emit("open", new Event("open")); }, 30);
    }
    emit(type, e) { this["on" + type]?.(e); this.dispatchEvent(e); }
    push(topic, name, payload, ref = null, join = null) {
      if (this.readyState === 1) this.emit("message", new MessageEvent("message", { data: JSON.stringify([join, ref, topic, name, payload]) }));
    }
    send(data) {
      if (typeof data !== "string") return;
      const [join, ref, topic, name, payload] = JSON.parse(data);
      if (name === "phx_join") {
        const changes = (payload?.config?.postgres_changes ?? []).map((c, i) => ({ id: this.topics.size * 10 + i + 1, ...c }));
        this.topics.set(topic, changes);
        setTimeout(() => this.push(topic, "phx_reply", { status: "ok", response: { postgres_changes: changes } }, ref, join), 20);
      } else {
        if (name === "phx_leave") this.topics.delete(topic);
        setTimeout(() => this.push(topic, "phx_reply", { status: "ok", response: {} }, ref, join), 5);
      }
    }
    close() { this.readyState = 3; sockets.delete(this); }
  }
  const Socket = window.WebSocket;
  window.WebSocket = new Proxy(Socket, { construct: (target, [url, protocols]) => (String(url).includes(HOST) ? new DemoSocket(url) : new target(url, protocols)) });
  const changed = (table, type, record, old = {}) =>
    sockets.forEach((socket) =>
      socket.topics.forEach((changes, topic) => {
        const ids = changes.filter((c) => c.table === table && (c.event === "*" || c.event === type)).map((c) => c.id);
        if (ids.length) socket.push(topic, "postgres_changes", { ids, data: { schema: "public", table, type, commit_timestamp: iso(Date.now()), columns: Object.keys(record).map((name) => ({ name, type: "text" })), record, old_record: old, errors: null } });
      }),
    );
  const live = () => {
    const payload = {
      childId: MIA, source: "smartwatch", latitude: child.at[0], longitude: child.at[1], accuracyMeters: 6, recordedAt: iso(Date.now() - 400), sentAt: iso(Date.now() - 200),
      speedMps: child.speed, headingDegrees: child.heading, travelMode: child.mode, modeConfidence: 0.92, batteryPercent: watch.last_battery_percent, networkType: "wifi",
    };
    sockets.forEach((socket) => socket.topics.forEach((_, topic) => topic.endsWith(`child-live:${MIA}`) && socket.push(topic, "broadcast", { type: "broadcast", event: "live", payload })));
  };
  /* What the page around the phone hears about. */
  const shout = (message) => parent !== window && parent.postMessage(message, location.origin);
  /* Class is over: Mia walks home, in half a minute instead of twenty. */
  let going = false, leftSchool = false, home = false, ticks = 0;
  const notice = (type, title, details, fence) => {
    const row = event(events.length + 1, type, title, details, Date.now(), fence, { latitude: child.at[0], longitude: child.at[1] });
    events.unshift(row);
    changed("geofence_events", "INSERT", row);
    shout({ safetrack: "notice", title, details });
  };
  if (demo === "live")
    setInterval(() => {
      ticks += 1;
      if (going && walked < LENGTH) {
        walked = Math.min(LENGTH, walked + 26);
        shout({ safetrack: "step", at: walked / LENGTH });
        const step = along(LENGTH - walked);
        child.at = step.at; child.heading = (step.heading + 180) % 360; child.mode = "walking"; child.speed = 1.4;
        if (!leftSchool && metres(end, child.at) > 160) { leftSchool = true; notice("exit", "Left School", "Mia left School.", SCHOOL); }
        if (!home && metres(WAY[0], child.at) < 110) { home = true; notice("entry", "Arrived at Home", "Mia entered Home.", HOME); }
        if (ticks % 4 === 0) {
          const row = { ...latest, id: id(200000 + ticks), recorded_at: iso(Date.now() - 300) };
          logs.splice(logs.length - 1, 0, row);
          changed("location_logs", "INSERT", row);
        }
      } else if (walked >= LENGTH) { child.mode = "still"; child.speed = 0; }
      if (child.mode !== "still" || ticks % 8 === 0) live();
    }, 600);

  /* ---- An SOS, raised by the watch on the portfolio's page ---- */
  const raise = (method = "tap_and_hold", age = 0) => {
    const row = {
      id: id(4100 + alerts.length), child_id: MIA, guardian_id: ANA, status: "active", activation_method: method, is_test: false, location_log_id: null, location_source: "smartwatch",
      latitude: child.at[0], longitude: child.at[1], accuracy_meters: 7, triggered_at: iso(Date.now() - age), acknowledged_at: null, realert_count: 0, escalated_at: null, escalated_to: [],
    };
    alerts.unshift(row);
    changed("sos_alerts", "INSERT", row);
    return row;
  };
  const settle = (row, status) => {
    const old = { ...row };
    row.status = status;
    if (status === "acknowledged") row.acknowledged_at = iso(Date.now());
    changed("sos_alerts", "UPDATE", row, old);
    shout({ safetrack: status });
  };
  if (demo === "sos") raise("tap_and_hold", 42000);
  addEventListener("message", (e) => {
    if (e.origin !== location.origin) return;
    if (e.data?.safetrack === "sos") raise(e.data.method);
    if (e.data?.safetrack === "walk") going = true;
    if (e.data?.safetrack === "map") window.__map?.getState().update({ mapType: e.data.type });
    if (e.data?.safetrack === "cancel") alerts.filter((a) => a.status === "active").forEach((a) => settle(a, "cancelled"));
  });

  /* ---- Requests ---- */
  const place = { road: "C. Ouano Street", barangay: "Centro", city: "Mandaue City", province: "Cebu", spots: [], v: 2 };
  const homePlace = { road: "Mandaue City", barangay: "Cabancalan", city: "Mandaue City", province: "Cebu", spots: [], v: 2 };
  const manila = (ms) => new Date(ms + 8 * 60 * MIN).toISOString().slice(0, 10);
  const rpc = {
    get_my_child_activity_days: (b) => {
      const out = [];
      for (let t = Date.parse(b.p_from + "T00:00:00Z"); t <= Date.parse(b.p_to + "T00:00:00Z"); t += 1440 * MIN) {
        const key = new Date(t).toISOString().slice(0, 10), week = new Date(t).getUTCDay();
        if (key <= manila(boot) && key > manila(day(40)) && week !== 0) out.push({ day: key, location_count: 180 + ((t / 864e5) % 7) * 21, event_count: week === 6 ? 2 : 4, sos_count: key === manila(day(6)) ? 1 : 0 });
      }
      return out;
    },
    get_my_child_safety_timeline: () => ({ counts: { locationRecords: logs.length, safetyEvents: events.length, sosAlerts: alerts.length }, events, sosAlerts: alerts }),
    list_my_child_emergency_contacts: () => [
      { id: id(6001), fullName: "Lola Rosa", phoneNumber: "+63 900 000 0001", relationship: "Grandmother", priority: 1, hasSafeTrackAccount: false, safeTrackEmail: null },
      { id: id(6002), fullName: "Tito Ben", phoneNumber: "+63 900 000 0002", relationship: "Uncle", priority: 2, hasSafeTrackAccount: true, safeTrackEmail: "ben@example.com" },
    ],
    list_my_escalated_sos: () => [],
    sos_acknowledger_name: () => "Ana Santos",
    acknowledge_my_sos_alert: (b) => {
      const row = alerts.find((a) => a.id === b.p_alert_id);
      if (row) settle(row, "acknowledged");
      return null;
    },
    request_child_live: () => { setTimeout(live, 250); return null; },
    get_child_phone_state: () => {
      const active = alerts.find((a) => a.status === "active");
      return {
        context: { childId: MIA, childName: "Mia Santos", guardianId: ANA, guardianName: "Ana Santos", guardianEmail: "ana@example.com", trackingSource: "both", mobileDeviceActive: true, isLinked: true },
        latestLocation: { ...latest, source: "mobile" },
        safeZoneStatus: { status: "inside", zoneName: "School", message: "You are inside School.", inside: true, latestLocationAt: iso(Date.now() - 20000) },
        activeSos: active ? { id: active.id, childId: MIA, status: "active", activationMethod: active.activation_method, triggeredAt: active.triggered_at, acknowledgedAt: null, realertCount: 0 } : null,
      };
    },
    trigger_child_phone_sos: () => { const row = raise("manual_button"); return { id: row.id, childId: MIA, status: "active", activationMethod: "manual_button", triggeredAt: row.triggered_at, acknowledgedAt: null, realertCount: 0 }; },
    record_child_phone_location_v2: () => ({ location: { ...latest, source: "mobile" }, safeZoneStatus: { status: "inside", zoneName: "School", message: "You are inside School.", inside: true } }),
    get_child_phone_emergency_numbers: () => ({ guardianPhone: null, contactPhone: null }),
  };
  const compare = (value, op, raw) => {
    const text = value === null || value === undefined ? null : String(value);
    const time = text && /^\d{4}-\d\d-\d\dT/.test(text) ? Date.parse(text) : null;
    const a = time ?? (text !== null && text !== "" && !Number.isNaN(Number(text)) ? Number(text) : text);
    const b = time !== null ? Date.parse(raw) : typeof a === "number" ? Number(raw) : raw;
    if (op === "eq") return text === raw || a === b;
    if (op === "neq") return text !== raw;
    if (op === "gt") return a > b;
    if (op === "gte") return a >= b;
    if (op === "lt") return a < b;
    if (op === "lte") return a <= b;
    if (op === "is") return raw === "null" ? text === null : text === raw;
    if (op === "in") return raw.slice(1, -1).split(",").map((x) => x.replace(/^"|"$/g, "")).includes(text ?? "");
    return true;
  };
  const json = (body, status = 200, headers = {}) => new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });
  const answer = async (url, method, headers, body) => {
    const path = url.pathname;
    if (path.startsWith("/auth/v1")) return path.endsWith("/logout") ? json(null, 204) : json(session.user);
    if (path.startsWith("/rest/v1/rpc/")) {
      const run = rpc[path.split("/").pop()];
      return json(run ? run(body ?? {}) : null);
    }
    if (path.startsWith("/rest/v1/")) {
      const table = path.split("/").pop();
      if (table === "location_places") {
        const [row] = (url.searchParams.get("cell") ?? "").replace("eq.", "").split(":").map(Number);
        const near = Math.abs(row / 2000 - end[0]) < 0.0022 ? place : homePlace;
        const label = [near.road !== near.city ? near.road : null, `Brgy. ${near.barangay}`, near.city].filter(Boolean).join(", ");
        const found = [{ label, details: near }];
        return json(headers.get("accept")?.includes("pgrst.object") ? found[0] : found);
      }
      if (method !== "GET" && method !== "HEAD") return json([], 201);
      let rows = [...(tables[table] ?? [])];
      for (const [key, value] of url.searchParams) {
        if (["select", "order", "limit", "offset", "or", "and", "columns"].includes(key)) continue;
        const not = value.startsWith("not.");
        const [op, ...rest] = (not ? value.slice(4) : value).split(".");
        const raw = rest.join(".");
        rows = rows.filter((row) => !(key in row) || compare(row[key], op, raw) !== not);
      }
      const order = url.searchParams.get("order");
      if (order) {
        const keys = order.split(",").map((o) => o.split("."));
        rows.sort((a, b) => {
          for (const [key, direction] of keys) if (a[key] !== b[key]) return (a[key] > b[key] ? 1 : -1) * (direction === "desc" ? -1 : 1);
          return 0;
        });
      }
      const total = rows.length, from = Number(url.searchParams.get("offset") ?? 0), limit = url.searchParams.get("limit");
      rows = rows.slice(from, limit ? from + Number(limit) : undefined);
      const range = { "content-range": `${rows.length ? `${from}-${from + rows.length - 1}` : "*"}/${total}` };
      if (method === "HEAD") return new Response(null, { status: 200, headers: range });
      if (headers.get("accept")?.includes("pgrst.object")) return rows.length ? json(rows[0], 200, range) : json({ code: "PGRST116", message: "No rows", details: null, hint: null }, 406);
      return json(rows, 200, range);
    }
    return json({ message: "Not part of the demo" }, 404);
  };
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const request = input instanceof Request ? input : null;
    const url = new URL(request ? request.url : String(input), location.href);
    if (url.hostname !== HOST) {
      // The app asks OpenStreetMap for street names; the demo already has them.
      if (url.hostname === "nominatim.openstreetmap.org") return json({});
      return realFetch(input, init);
    }
    const body = init.body && typeof init.body === "string" ? JSON.parse(init.body) : null;
    return answer(url, (init.method ?? request?.method ?? "GET").toUpperCase(), new Headers(init.headers ?? request?.headers), body);
  };

  /* ---- Signed in from the start ---- */
  const b64 = (o) => btoa(JSON.stringify(o)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  const expires = Math.floor(boot / 1000) + 864000;
  const session = {
    access_token: `${b64({ alg: "none", typ: "JWT" })}.${b64({ sub: id(1), exp: expires, role: "authenticated" })}.demo`,
    token_type: "bearer", expires_in: 864000, expires_at: expires, refresh_token: "demo",
    user: { id: id(1), aud: "authenticated", role: "authenticated", email: "ana@example.com", user_metadata: { full_name: "Ana Santos" }, app_metadata: {}, created_at: iso(day(60)) },
  };
  /* Kept in memory, so the demo leaves nothing behind in the visitor's browser. */
  const memory = new Map([["sb-safetrack-demo-auth-token", JSON.stringify(session)]]);
  if (as === "child") memory.set("safetrack.childPhone", JSON.stringify({ childId: MIA, deviceToken: "demo" }));
  const theme = query.get("theme");
  const mapType = query.get("map");
  if (mapType) memory.set("safetrack.mapPrefs.v1", JSON.stringify({ mapType }));
  if (theme) memory.set("safetrack.appearance", theme);
  const store = {
    getItem: (k) => memory.get(String(k)) ?? null,
    setItem: (k, v) => void memory.set(String(k), String(v)),
    removeItem: (k) => void memory.delete(String(k)),
    clear: () => memory.clear(),
    key: (n) => [...memory.keys()][n] ?? null,
    get length() { return memory.size; },
  };
  Object.defineProperty(window, "localStorage", { configurable: true, get: () => store });

  /* ---- A guest on someone's page: no sound, no questions, no new tabs ---- */
  const fixed = () => ({ coords: { latitude: child.at[0], longitude: child.at[1], accuracy: 8, altitude: null, altitudeAccuracy: null, heading: null, speed: 0 }, timestamp: Date.now() });
  Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition: (ok) => setTimeout(() => ok(fixed()), 200), watchPosition: (ok) => { setTimeout(() => ok(fixed()), 200); return 1; }, clearWatch() {} } });
  if ("Notification" in window) window.Notification = Object.assign(function () {}, { permission: "denied", requestPermission: async () => "denied" });
  if (navigator.serviceWorker) navigator.serviceWorker.register = async () => { throw new Error("Not in the demo"); };
  HTMLMediaElement.prototype.play = async () => {};
  window.open = () => null;

  /* ---- The phone around the page ---- */
  const computed = window.getComputedStyle.bind(window);
  window.getComputedStyle = (el, pseudo) => {
    const style = computed(el, pseudo);
    if (!top || !el?.style?.paddingTop?.includes("safe-area-inset-top")) return style;
    return { paddingTop: `${top}px`, paddingBottom: "0px", paddingLeft: "0px", paddingRight: "0px" };
  };
  if (parent !== window) {
    const tell = (message) => parent.postMessage(message, location.origin);
    /* Is the app dark behind the clock? Then the clock has to be white. */
    const isDark = () => {
      for (const el of document.elementsFromPoint(40, 14)) {
        const [r, g, b, a = 1] = (computed(el).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
        if (a > 0.5) return 0.299 * r + 0.587 * g + 0.114 * b < 140;
      }
      return false;
    };
    let ready = false, tone = null;
    setInterval(() => {
      if (!ready && /Santos|Hi, Mia|SafeTrack/i.test(document.body?.innerText ?? "") && document.fonts.status === "loaded") {
        ready = true;
        setTimeout(() => tell({ safetrack: "ready" }), 500);
      }
      const now = isDark();
      if (now !== tone) tell({ safetrack: "tone", dark: (tone = now) });
    }, 350);
  }
})();
