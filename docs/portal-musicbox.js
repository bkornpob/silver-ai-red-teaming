/* ============================================================================
   portal-musicbox.js — Persistent Shell Router + YouTube Playlist Musicbox
   Features:
     - Zero-disruption playback across frontgate -> landing -> lab pages
     - YouTube IFrame Player API playlist loop (play/pause, prev/next, vol/mute, track name)
     - Starts on frontgate ritual click (100% browser autoplay-compliant)
     - Smooth volume ducking (not pause) while an embedded Lab lecture video plays
     - Syncs theme, #pageNav selection, and URL hash (#silver-lab-1.html)
   ========================================================================== */
(function () {
  "use strict";

  var cfgEl = document.getElementById("musicbox-config");
  var cfg = {};
  if (cfgEl) {
    try { cfg = JSON.parse(cfgEl.textContent || "{}"); } catch (e) {}
  }

  var STORAGE_VOL = "mlc-mb-volume";
  var STORAGE_MUTE = "mlc-mb-muted";

  var defaultVol = typeof cfg.default_volume === "number" ? cfg.default_volume : 40;
  var duckVol = typeof cfg.duck_volume === "number" ? cfg.duck_volume : 10;
  var playlistId = cfg.playlist_id || "";
  var loopEnabled = cfg.loop !== false;
  var labelText = cfg.label || "MUSICBOX";

  var userVol = defaultVol;
  var isMuted = false;
  try {
    var sv = localStorage.getItem(STORAGE_VOL);
    if (sv !== null && !isNaN(Number(sv))) userVol = Math.max(0, Math.min(100, Number(sv)));
    isMuted = localStorage.getItem(STORAGE_MUTE) === "1";
  } catch (e) {}

  var player = null;
  var playerReady = false;
  var pendingPlay = false;
  var isPlaying = false;
  var isDucked = false;
  var fadeTimer = null;

  // DOM refs
  var box = document.getElementById("musicbox");
  var btnPrev = box && box.querySelector(".mb-btn-prev");
  var btnPlay = box && box.querySelector(".mb-btn-play");
  var btnNext = box && box.querySelector(".mb-btn-next");
  var btnMute = box && box.querySelector(".mb-btn-mute");
  var btnDrawer = box && box.querySelector(".mb-btn-drawer");
  var volSlider = box && box.querySelector(".mb-vol");
  var trackNumEl = box && box.querySelector(".mb-track-num");
  var trackNameEl = box && box.querySelector(".mb-track-name");
  var drawer = document.getElementById("mbDrawer");
  var frame = document.getElementById("portalFrame");
  var pageNav = document.getElementById("pageNav");
  var themeSelect = document.getElementById("themeSelect");

  if (volSlider) volSlider.value = String(userVol);
  if (trackNameEl) trackNameEl.textContent = labelText;

  function setPlayUI(playing) {
    isPlaying = playing;
    if (!btnPlay) return;
    btnPlay.textContent = playing ? "⏸" : "▶";
    btnPlay.title = playing ? "Pause musicbox" : "Play musicbox";
    btnPlay.classList.toggle("is-playing", playing);
  }

  function setMuteUI(muted) {
    isMuted = muted;
    if (!btnMute) return;
    btnMute.textContent = muted || userVol === 0 ? "🔇" : (userVol < 45 ? "🔉" : "🔊");
  }

  function smoothVolumeTo(targetVol) {
    if (!player || !playerReady) return;
    if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
    var current = typeof player.getVolume === "function" ? player.getVolume() : userVol;
    var steps = 8;
    var step = 0;
    var delta = (targetVol - current) / steps;
    fadeTimer = setInterval(function () {
      step++;
      var next = step >= steps ? targetVol : Math.round(current + delta * step);
      try { player.setVolume(Math.max(0, Math.min(100, next))); } catch (e) {}
      if (step >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, 35);
  }

  function applyDuck(duck) {
    isDucked = !!duck;
    if (box) box.classList.toggle("is-ducked", isDucked);
    if (!player || !playerReady || isMuted) return;
    var target = isDucked ? Math.min(userVol, duckVol) : userVol;
    smoothVolumeTo(target);
  }

  function refreshTrackInfo() {
    if (!player || !playerReady) return;
    try {
      var idx = typeof player.getPlaylistIndex === "function" ? player.getPlaylistIndex() : -1;
      var pl = typeof player.getPlaylist === "function" ? player.getPlaylist() : null;
      var data = typeof player.getVideoData === "function" ? player.getVideoData() : null;
      if (trackNumEl) {
        if (idx >= 0 && pl && pl.length) {
          trackNumEl.textContent = "#" + String(idx + 1).padStart(2, "0") + "/" + String(pl.length).padStart(2, "0");
        } else if (idx >= 0) {
          trackNumEl.textContent = "#" + String(idx + 1).padStart(2, "0");
        }
      }
      if (trackNameEl && data && data.title) {
        trackNameEl.textContent = data.title;
        trackNameEl.title = data.title + (data.video_id ? " [" + data.video_id + "]" : "");
      }
    } catch (e) {}
  }

  function startMusicbox() {
    if (!player || !playerReady) {
      pendingPlay = true;
      return;
    }
    try {
      if (isMuted) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(isDucked ? Math.min(userVol, duckVol) : userVol);
      }
      player.playVideo();
      setTimeout(refreshTrackInfo, 600);
    } catch (e) {}
  }

  function togglePlay() {
    if (!player || !playerReady) {
      pendingPlay = true;
      return;
    }
    if (isPlaying) {
      try { player.pauseVideo(); } catch (e) {}
    } else {
      startMusicbox();
    }
  }

  // Wire controls
  if (btnPlay) btnPlay.addEventListener("click", togglePlay);
  if (btnPrev) btnPrev.addEventListener("click", function () {
    if (player && playerReady) { try { player.previousVideo(); setTimeout(refreshTrackInfo, 600); } catch (e) {} }
  });
  if (btnNext) btnNext.addEventListener("click", function () {
    if (player && playerReady) { try { player.nextVideo(); setTimeout(refreshTrackInfo, 600); } catch (e) {} }
  });
  if (btnMute) btnMute.addEventListener("click", function () {
    isMuted = !isMuted;
    try { localStorage.setItem(STORAGE_MUTE, isMuted ? "1" : "0"); } catch (e) {}
    setMuteUI(isMuted);
    if (player && playerReady) {
      try {
        if (isMuted) player.mute();
        else { player.unMute(); player.setVolume(isDucked ? Math.min(userVol, duckVol) : userVol); }
      } catch (e) {}
    }
  });
  if (volSlider) volSlider.addEventListener("input", function () {
    userVol = Math.max(0, Math.min(100, Number(volSlider.value)));
    try { localStorage.setItem(STORAGE_VOL, String(userVol)); } catch (e) {}
    if (userVol > 0 && isMuted) {
      isMuted = false;
      try { localStorage.setItem(STORAGE_MUTE, "0"); } catch (e) {}
    }
    setMuteUI(isMuted);
    if (player && playerReady) {
      try {
        if (userVol === 0) player.mute();
        else {
          player.unMute();
          player.setVolume(isDucked ? Math.min(userVol, duckVol) : userVol);
        }
      } catch (e) {}
    }
  });
  if (btnDrawer && drawer) {
    btnDrawer.addEventListener("click", function () {
      var collapsed = drawer.classList.toggle("is-collapsed");
      btnDrawer.textContent = collapsed ? "▾" : "▴";
    });
  }

  setMuteUI(isMuted);
  setPlayUI(false);

  // Load YouTube IFrame Player API
  if (playlistId && document.getElementById("mbPlayerHost")) {
    var prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevReady === "function") prevReady();
      player = new window.YT.Player("mbPlayerHost", {
        width: "244",
        height: "138",
        playerVars: {
          listType: "playlist",
          list: playlistId,
          loop: loopEnabled ? 1 : 0,
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin: location.origin !== "null" ? location.origin : undefined
        },
        events: {
          onReady: function () {
            playerReady = true;
            try {
              if (loopEnabled && typeof player.setLoop === "function") player.setLoop(true);
              if (isMuted) player.mute();
              else player.setVolume(userVol);
            } catch (e) {}
            refreshTrackInfo();
            if (pendingPlay) {
              pendingPlay = false;
              startMusicbox();
            }
          },
          onStateChange: function (ev) {
            if (!window.YT) return;
            if (ev.data === window.YT.PlayerState.PLAYING) {
              setPlayUI(true);
              refreshTrackInfo();
            } else if (ev.data === window.YT.PlayerState.PAUSED || ev.data === window.YT.PlayerState.ENDED) {
              setPlayUI(false);
            }
            // Loop fallback if YT playlist reaches end without auto-wrapping
            if (ev.data === window.YT.PlayerState.ENDED && loopEnabled) {
              try { player.playVideoAt(0); } catch (e) {}
            }
          },
          onError: function () {
            // Skip any unembeddable video cleanly to keep the playlist flowing
            if (player && playerReady) {
              try { player.nextVideo(); } catch (e) {}
            }
          }
        }
      });
    };
    var tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  }

  // ---- Persistent Shell Routing & Child Iframe Bridge ----
  function sanitizePage(raw) {
    if (!raw) return "";
    var clean = String(raw).replace(/^#/, "").replace(/^\.\//, "");
    if (!/^[A-Za-z0-9._/-]+\.html$/.test(clean)) return "";
    if (clean.indexOf("..") !== -1 || clean === "index.html") return "";
    return clean;
  }

  function loadInShell(pageFile, updateHash) {
    if (!frame || !pageFile) return;
    frame.src = pageFile;
    if (updateHash !== false) {
      try {
        var newHash = pageFile === "frontgate.html" ? "" : "#" + pageFile;
        history.replaceState(null, "", newHash || location.pathname);
      } catch (e) {}
    }
  }

  // Initial route from #hash or ?p=
  if (frame) {
    var params = new URLSearchParams(location.search);
    var initPage = sanitizePage(location.hash) || sanitizePage(params.get("p")) || "frontgate.html";
    if (initPage !== "frontgate.html") {
      document.body.removeAttribute("data-page");
      frame.src = initPage;
    }
  }

  // Sync theme changes to inner iframe
  if (themeSelect && frame) {
    themeSelect.addEventListener("change", function () {
      try {
        if (frame.contentWindow) {
          frame.contentWindow.postMessage({ type: "mlc-theme", theme: themeSelect.value }, "*");
        }
      } catch (e) {}
    });
  }

  // Listen to messages from child pages inside #portalFrame
  window.addEventListener("message", function (ev) {
    var msg = ev.data;
    if (!msg || typeof msg !== "object") return;

    if (msg.type === "mlc-musicbox-start") {
      if (cfg.start_on_frontgate !== false && !isPlaying) {
        startMusicbox();
      }
      return;
    }

    if (msg.type === "mlc-lecture-state") {
      applyDuck(!!msg.playing);
      return;
    }

    if (msg.type === "mlc-page") {
      // Leaving a page with a playing lecture -> restore musicbox volume
      applyDuck(false);
      if (msg.isFrontgate) {
        document.body.setAttribute("data-page", "frontgate");
      } else {
        document.body.removeAttribute("data-page");
      }
      if (msg.title) document.title = msg.title;
      var f = sanitizePage(msg.file);
      if (f) {
        try {
          history.replaceState(null, "", f === "frontgate.html" ? location.pathname : "#" + f);
        } catch (e) {}
        if (pageNav) {
          Array.prototype.forEach.call(pageNav.options, function (o, i) {
            if (o.value && o.value.split("/").pop() === f) pageNav.selectedIndex = i;
          });
        }
      }
      // Sync current shell theme into newly loaded child
      if (themeSelect && frame && frame.contentWindow) {
        try {
          frame.contentWindow.postMessage({ type: "mlc-theme", theme: themeSelect.value }, "*");
        } catch (e) {}
      }
    }
  });

  // Expose shell helper for portal-nav.js
  window.__mlcShellLoad = loadInShell;
})();
