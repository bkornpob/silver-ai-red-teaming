/* ============================================================================
   portal-shell-child.js — Lightweight bridge for pages loaded inside the
   persistent Musicbox Shell (<iframe id="portalFrame">).
   1. Hides duplicate child <nav> when inside shell (standalone URLs keep nav).
   2. Reports page navigation & title back to shell for #pageNav + URL hash sync.
   3. Triggers musicbox start on frontgate ritual click (autoplay-compliant).
   4. Detects embedded YouTube lecture <iframe> play/pause to smoothly duck
      (reduce volume) of the background Musicbox instead of pausing it.
   ========================================================================== */
(function () {
  "use strict";

  var inShell = false;
  try { inShell = window.self !== window.top; } catch (e) { inShell = true; }
  if (!inShell) {
    // External direct visitors must pass through the persistent shell & frontgate ritual
    // so SILVER RADIO activates on user gesture and lands them back on their target page.
    try {
      var qp = new URLSearchParams(location.search);
      if (qp.get("raw") === "1") return;
      var cur = location.pathname.split("/").pop() || "landing-page.html";
      if (cur === "frontgate.html") {
        location.replace("index.html");
      } else if (/^[A-Za-z0-9._-]+\.html$/.test(cur) && cur !== "index.html") {
        location.replace("index.html?next=" + encodeURIComponent(cur));
      }
    } catch (e) {}
    return;
  }

  document.documentElement.classList.add("in-shell");

  function post(payload) {
    try { window.parent.postMessage(payload, "*"); } catch (e) {}
  }

  function currentFile() {
    var base = location.pathname.split("/").pop() || "landing-page.html";
    return base;
  }

  // Notify shell of current page & title
  function reportPage() {
    post({
      type: "mlc-page",
      file: currentFile(),
      title: document.title,
      isFrontgate: document.body && document.body.getAttribute("data-page") === "frontgate"
    });
  }

  // Sync theme changes pushed from shell
  window.addEventListener("message", function (ev) {
    var msg = ev.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "mlc-theme" && msg.theme) {
      var link = document.getElementById("mlc-theme");
      if (link) link.href = msg.theme + ".css";
      document.documentElement.setAttribute("data-theme", msg.theme);
    }
  });

  // Hook frontgate ritual click -> start musicbox immediately on user gesture
  function wireFrontgateTrigger() {
    var gate = document.getElementById("gate-game");
    if (!gate) return;
    gate.addEventListener("click", function (ev) {
      var el = ev.target;
      if (!el) return;
      if (el.classList && (el.classList.contains("target") || el.classList.contains("gate-enter"))) {
        post({ type: "mlc-musicbox-start" });
      }
    });
  }

  // Hook embedded YouTube lecture iframes so playing a lecture ducks Musicbox volume
  function wireLectureDucking() {
    var iframes = document.querySelectorAll('iframe[src*="youtube.com/embed/"], iframe[src*="youtube-nocookie.com/embed/"]');
    if (!iframes.length) return;

    var tracked = [];
    Array.prototype.forEach.call(iframes, function (ifr, idx) {
      var src = ifr.getAttribute("src") || "";
      if (src.indexOf("enablejsapi=1") === -1) {
        var sep = src.indexOf("?") === -1 ? "?" : "&";
        var orig = location.origin && location.origin !== "null" ? "&origin=" + encodeURIComponent(location.origin) : "";
        ifr.setAttribute("src", src + sep + "enablejsapi=1" + orig);
      }
      if (!ifr.id) ifr.id = "mlc-lecture-yt-" + idx;
      tracked.push(ifr.id);
    });

    function attachPlayers() {
      if (!window.YT || !window.YT.Player) return;
      tracked.forEach(function (id) {
        try {
          new window.YT.Player(id, {
            events: {
              onStateChange: function (ev) {
                if (!window.YT) return;
                var playing = ev.data === window.YT.PlayerState.PLAYING;
                post({ type: "mlc-lecture-state", playing: playing });
              }
            }
          });
        } catch (e) {}
      });
    }

    if (window.YT && window.YT.Player) {
      attachPlayers();
    } else {
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prev === "function") prev();
        attachPlayers();
      };
      var s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    }
  }

  function boot() {
    reportPage();
    wireFrontgateTrigger();
    wireLectureDucking();
    // Forward first click inside child page so post-reload resume fires immediately if needed
    window.addEventListener("pointerdown", function () {
      post({ type: "mlc-child-gesture" });
    }, { once: true, capture: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
