(function () {
  var el = document.getElementById("ascii-map");
  var seedEl = document.getElementById("ascii-seed");
  var regenBtn = document.getElementById("ascii-regen");
  var toggleBtn = document.getElementById("ascii-toggle");

  if (el) {
    var reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var rows = 9;
    var cols = 32;
    var seed = 4217;
    var phase = 0;
    var paused = reducedMotion;
    var timer = null;

    var bands = [
      { max: 0.30, cls: "t-sea", chars: "." },
      { max: 0.42, cls: "t-coast", chars: ":~" },
      { max: 0.60, cls: "t-land", chars: "-=" },
      { max: 0.76, cls: "t-hill", chars: "+*" },
      { max: 0.88, cls: "t-peak", chars: "^#" },
      { max: 1.01, cls: "t-peak", chars: "@" }
    ];

    function computeCols() {
      var w = window.innerWidth || 800;
      if (w < 420) return 32;
      if (w < 640) return 42;
      return 58;
    }

    function terrainHeight(nx, ny, s, p) {
      var s1 = (s % 97) * 0.17;
      var s2 = (s % 53) * 0.31;
      var s3 = (s % 29) * 0.47;

      var dx = (nx - 0.5) * 2.0;
      var dy = (ny - 0.5) * 2.0;
      var falloff = Math.max(0, 1.0 - (dx * dx * 0.72 + dy * dy * 1.05));

      var macro =
        Math.sin(nx * 8.4 + s1 + p * 0.3) * Math.cos(ny * 5.2 - s2) * 0.28 +
        Math.cos((nx * 5.8 - ny * 4.4) + s3 - p * 0.22) * 0.24;

      var r1 =
        Math.exp(
          -Math.pow((nx - (0.26 + (s % 17) * 0.014)) * 4.8, 2) -
            Math.pow((ny - (0.38 + (s % 11) * 0.018)) * 3.6, 2)
        ) * 0.27;

      var r2 =
        Math.exp(
          -Math.pow((nx - (0.72 - (s % 13) * 0.013)) * 4.6, 2) -
            Math.pow((ny - (0.58 - (s % 19) * 0.012)) * 3.6, 2)
        ) * 0.25;

      var detail =
        Math.sin(nx * 15.0 + ny * 10.0 + s2 + p * 0.4) * 0.06 +
        Math.cos(nx * 12.0 - ny * 11.0 + s1) * 0.05;

      var h = falloff * 0.34 + macro * 0.42 + r1 + r2 + detail + 0.24;
      if (h < 0) return 0;
      if (h > 0.999) return 0.999;
      return h;
    }

    function pickCell(h) {
      for (var i = 0; i < bands.length; i++) {
        var b = bands[i];
        if (h < b.max) {
          var prev = i === 0 ? 0 : bands[i - 1].max;
          var frac = (h - prev) / (b.max - prev);
          var idx = Math.floor(frac * b.chars.length);
          if (idx < 0) idx = 0;
          if (idx >= b.chars.length) idx = b.chars.length - 1;
          return { cls: b.cls, ch: b.chars.charAt(idx) };
        }
      }
      return { cls: "t-peak", ch: "#" };
    }

    function renderFrame() {
      var frag = document.createDocumentFragment();
      for (var y = 0; y < rows; y++) {
        var curCls = null;
        var buf = "";
        for (var x = 0; x < cols; x++) {
          var h = terrainHeight(x / (cols - 1), y / (rows - 1), seed, phase);
          var cell = pickCell(h);
          if (cell.cls !== curCls) {
            if (buf) {
              var span = document.createElement("span");
              span.className = curCls;
              span.textContent = buf;
              frag.appendChild(span);
            }
            curCls = cell.cls;
            buf = cell.ch;
          } else {
            buf += cell.ch;
          }
        }
        if (buf) {
          var tail = document.createElement("span");
          tail.className = curCls;
          tail.textContent = buf;
          frag.appendChild(tail);
        }
        if (y < rows - 1) {
          frag.appendChild(document.createTextNode("\n"));
        }
      }
      el.textContent = "";
      el.appendChild(frag);
    }

    function syncToggleLabel() {
      if (!toggleBtn) return;
      toggleBtn.textContent = paused ? "play" : "pause";
      toggleBtn.setAttribute("aria-pressed", paused ? "true" : "false");
    }

    function startLoop() {
      if (timer) return;
      timer = window.setInterval(function () {
        if (document.hidden || paused) return;
        phase += 0.09;
        renderFrame();
      }, 220);
    }

    if (regenBtn) {
      regenBtn.addEventListener("click", function () {
        seed = 1000 + Math.floor(Math.random() * 8999);
        if (seedEl) seedEl.textContent = "#" + seed;
        renderFrame();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        paused = !paused;
        syncToggleLabel();
        if (!paused) startLoop();
      });
    }

    window.addEventListener("resize", function () {
      var nextCols = computeCols();
      if (nextCols !== cols) {
        cols = nextCols;
        renderFrame();
      }
    });

    cols = computeCols();
    if (seedEl) seedEl.textContent = "#" + seed;
    syncToggleLabel();
    renderFrame();
    if (!paused) startLoop();
  }

  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    var resetTimer = null;
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "hello@sismail.xyz";
      function markCopied() {
        copyBtn.textContent = "copied";
        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          copyBtn.textContent = "copy";
        }, 1600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(function () {
          window.prompt("Copy email:", email);
        });
      } else {
        window.prompt("Copy email:", email);
      }
    });
  }
})();
