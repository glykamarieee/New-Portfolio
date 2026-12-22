/**
 * The map under SafeTrack's markers on this site: OpenStreetMap streets, and
 * names over satellite pictures. The app's own map code asks for it by name.
 * Libraries: MapLibre GL JS (BSD-3-Clause), maplibre-gl-leaflet (ISC).
 */
(function () {
  var HERE = "/apps/safetrack/map/";
  var waiting = null;
  function load(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = HERE + src; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }
  function library() {
    return waiting || (waiting = load("maplibre-gl.js").then(function () { return load("leaflet-maplibre-gl.js"); }));
  }
  var css = document.createElement("style");
  css.textContent = ".leaflet-gl-layer{position:absolute;z-index:2;opacity:0;transition:opacity .35s}.leaflet-gl-layer.on{opacity:1}.maplibregl-canvas-container{width:100%;height:100%}.maplibregl-canvas{position:absolute;left:0;top:0}.maplibregl-control-container{display:none}";
  document.head.appendChild(css);

  /* Places wear a colored disc with a white mark. */
  var MARKS = {
    food: ["#ef7d1a", "M8 4v5a2 2 0 0 0 4 0V4M10 4v16M16.5 4c-1.7 1.2-2.2 3-2.2 5.3V13h2.2M16.5 4v16", 1],
    shop: ["#3f83f0", "M6.5 9h11l1 10.5h-13zM9 9V7.5a3 3 0 0 1 6 0V9", 1],
    health: ["#e4483d", "M10 4.5h4V10h5.5v4H14v5.5h-4V14H4.5v-4H10z"],
    school: ["#7689a3", "M12 5.5 2.5 10 12 14.5 21.5 10zM6.5 13.3v3.7c3 2.5 8 2.5 11 0v-3.7L12 16z"],
    green: ["#2fa355", "M12 3 6.5 11H9l-3.5 5.5H11V21h2v-4.5h5.5L15 11h2.5z"],
    worship: ["#7689a3", "M10.6 3.5h2.8v4.8h4.9v2.8h-4.9v9.4h-2.8v-9.4H5.7V8.3h4.9z"],
    bank: ["#6676c9", "M4 9.5 12 4.5l8 5v1.5H4zM6 12.5h2.4v5H6zM10.8 12.5h2.4v5h-2.4zM15.6 12.5H18v5h-2.4zM4 18.8h16v1.7H4z"],
    fuel: ["#3f83f0", "M6 4.5h7.5v15H6zM6 10.5h7.5M13.5 12h2v4a1.7 1.7 0 0 0 3.4 0V9L16 6", 1],
    bed: ["#e5608f", "M4 6v13M4 16h16v3M20 16v-3a3 3 0 0 0-3-3h-6v6M7.5 13h.1", 1],
    bus: ["#3f83f0", "M6.5 5h11v11.5h-11zM6.5 11h11M9 16.5V19M15 16.5V19", 1],
    hall: ["#7689a3", "M12 4.5l2.3 4.7 5.2.8-3.7 3.6.9 5.1L12 16.3l-4.7 2.4.9-5.1L4.5 10l5.2-.8z"],
  };
  function disc(gl, id) {
    var m = MARKS[id.replace("st-", "")];
    if (!m || gl.hasImage(id)) return;
    var size = 76, c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = c.height = size;
    x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 5; x.shadowOffsetY = 1.5;
    x.fillStyle = "#fff"; x.beginPath(); x.arc(38, 37, 32, 0, 7); x.fill();
    x.shadowColor = "transparent";
    x.fillStyle = m[0]; x.beginPath(); x.arc(38, 37, 28.5, 0, 7); x.fill();
    x.translate(18.2, 17.2); x.scale(1.65, 1.65);
    var p = new Path2D(m[1]);
    if (m[2]) { x.strokeStyle = "#fff"; x.lineWidth = 2; x.lineCap = x.lineJoin = "round"; x.stroke(p); } else { x.fillStyle = "#fff"; x.fill(p); }
    gl.addImage(id, x.getImageData(0, 0, size, size), { pixelRatio: 2 });
  }

  var credit = {
    street: '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
  };
  /** A Leaflet layer that draws one of the styles in this folder. `spare` is used when a browser cannot draw it. */
  window.stBase = function (look, spare) {
    var L = window.L, inner = null, gone = false, map = null;
    var layer = new (L.Layer.extend({
      getAttribution: function () { return credit.street; },
      onAdd: function (m) {
        map = m; gone = false;
        var self = this;
        library().then(function () {
          if (gone) return;
          inner = L.maplibreGL({ style: HERE + look + ".json", interactive: false, attributionControl: false, padding: 0.12, fadeDuration: 120 });
          inner.addTo(map);
          var gl = inner.getMaplibreMap();
          gl.on("styleimagemissing", function (e) { disc(gl, e.id); });
          gl.once("load", function () { inner && inner.getContainer().classList.add("on"); self.fire("tileload"); });
          gl.once("idle", function () { document.documentElement.dataset.drawn = look; });
        }).catch(function () {
          if (gone || !spare) return;
          inner = L.layerGroup(spare.map(function (s) { return L.tileLayer(s.url, s.options); })).addTo(map);
          self.fire("tileload");
        });
        return this;
      },
      onRemove: function (m) { gone = true; if (inner) m.removeLayer(inner); inner = null; },
    }))();
    return layer;
  };
})();
