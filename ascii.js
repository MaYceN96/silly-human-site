(function () {
  var el = document.getElementById("ascii-map");
  if (!el) return;

  var reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ramp = " .:-=+*#%@";
  var rows = 9;
  var cols = 48;
  var t = 0;
  var timer = null;

  function computeCols() {
    var w = window.innerWidth || 800;
    if (w < 420) return 32;
    if (w < 640) return 40;
    return 54;
  }

  function renderFrame(phase) {
    var lines = [];
    for (var y = 0; y < rows; y++) {
      var line = "";
      for (var x = 0; x < cols; x++) {
        var nx = x / cols;
        var ny = y / rows;
        var wave1 = Math.sin(nx * 9.5 + phase) * Math.cos(ny * 5.2 - phase * 0.6);
        var wave2 = Math.sin((nx * 5.0 - ny * 4.0) * 1.8 + phase * 0.8) * 0.55;
        var ridge = Math.exp(-Math.pow((nx - 0.52) * 2.4, 2) - Math.pow((ny - 0.48) * 2.1, 2));
        var v = (wave1 * 0.45 + wave2 * 0.35 + ridge * 0.85 + 0.55) * 0.55;
        if (v < 0) v = 0;
        if (v > 0.99) v = 0.99;
        var idx = Math.floor(v * ramp.length);
        line += ramp.charAt(idx);
      }
      lines.push(line);
    }
    el.textContent = lines.join("\n");
  }

  function start() {
    cols = computeCols();
    renderFrame(t);
    if (reducedMotion || timer) return;
    timer = window.setInterval(function () {
      if (document.hidden) return;
      t += 0.14;
      renderFrame(t);
    }, 180);
  }

  window.addEventListener("resize", function () {
    var nextCols = computeCols();
    if (nextCols !== cols) {
      cols = nextCols;
      renderFrame(t);
    }
  });

  start();
})();
