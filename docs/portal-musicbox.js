/* ============================================================================
   portal-musicbox.js — Persistent Shell Router + YouTube Playlist Musicbox (v2)
   Features:
     - Hidden on frontgate ritual; starts immediately when SEEKER clicks target icon
     - Zero-disruption playback across frontgate -> landing -> lab pages
     - Capture-phase interception of #pageNav / #bookNav so top-nav NEVER escapes shell
     - Reload resume: persists track index, playback second, and playing state in
       sessionStorage so F5 resumes the same song & timestamp (with 1st-click fallback
       if the browser blocks unmuted autoplay on reload)
     - Smooth volume ducking (not pause) while an embedded Lab lecture video plays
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
  var STORAGE_STATE = "mlc-mb-state";
  var STORAGE_GATE = "mlc-gate-passed";

  var defaultVol = typeof cfg.default_volume === "number" ? cfg.default_volume : 40;
  var duckVol = typeof cfg.duck_volume === "number" ? cfg.duck_volume : 10;
  var playlistId = cfg.playlist_id || "";
  var loopEnabled = cfg.loop !== false;
  var labelText = cfg.label || "MUSICBOX";

  var userVol = defaultVol;
  var isMuted = false;
  var savedState = null;
  try {
    var sv = localStorage.getItem(STORAGE_VOL);
    if (sv !== null && !isNaN(Number(sv))) userVol = Math.max(0, Math.min(100, Number(sv)));
    isMuted = localStorage.getItem(STORAGE_MUTE) === "1";
    var rawSt = sessionStorage.getItem(STORAGE_STATE);
    if (rawSt) {
      var parsed = JSON.parse(rawSt);
      // Only honor reload state saved within the last 15 minutes
      if (parsed && parsed.ts && (Date.now() - parsed.ts) < 15 * 60 * 1000) {
        savedState = parsed;
      }
    }
  } catch (e) {}

  var player = null;
  var playerReady = false;
  var pendingPlay = false;
  var pendingResume = null;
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
  var trackViewport = null;
  if (trackNameEl && trackNameEl.parentNode) {
    if (trackNameEl.parentNode.classList && trackNameEl.parentNode.classList.contains("mb-track-viewport")) {
      trackViewport = trackNameEl.parentNode;
    } else {
      trackViewport = document.createElement("span");
      trackViewport.className = "mb-track-viewport";
      trackNameEl.parentNode.insertBefore(trackViewport, trackNameEl);
      trackViewport.appendChild(trackNameEl);
    }
  }
  var drawer = document.getElementById("mbDrawer");
  var frame = document.getElementById("portalFrame");
  var pageNav = document.getElementById("pageNav");
  var bookNav = document.getElementById("bookNav");
  var themeSelect = document.getElementById("themeSelect");

  if (volSlider) volSlider.value = String(userVol);
  if (trackNameEl) trackNameEl.textContent = labelText;

  function persistPlaybackState() {
    if (!player || !playerReady) return;
    try {
      var idx = typeof player.getPlaylistIndex === "function" ? player.getPlaylistIndex() : 0;
      var cur = typeof player.getCurrentTime === "function" ? player.getCurrentTime() : 0;
      sessionStorage.setItem(STORAGE_STATE, JSON.stringify({
        playing: isPlaying,
        index: idx >= 0 ? idx : 0,
        time: Math.max(0, Math.floor(cur)),
        ts: Date.now()
      }));
    } catch (e) {}
  }

  setInterval(function () {
    if (isPlaying) persistPlaybackState();
  }, 1500);
  window.addEventListener("beforeunload", persistPlaybackState);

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

  function updateTrackMarquee() {
    if (!trackNameEl || !trackViewport) return;
    trackNameEl.classList.remove("is-scrolling");
    trackNameEl.style.removeProperty("--mb-shift");
    trackNameEl.style.removeProperty("--mb-dur");
    requestAnimationFrame(function () {
      if (!trackNameEl || !trackViewport) return;
      var overflow = trackNameEl.scrollWidth - trackViewport.clientWidth;
      if (overflow > 4) {
        var dur = Math.max(6, Math.min(22, Math.round((overflow / 26) * 2 + 3)));
        trackNameEl.style.setProperty("--mb-shift", "-" + Math.ceil(overflow) + "px");
        trackNameEl.style.setProperty("--mb-dur", dur + "s");
        trackNameEl.classList.add("is-scrolling");
      }
    });
  }

  window.addEventListener("resize", updateTrackMarquee);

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
        if (trackNameEl.textContent !== data.title) {
          trackNameEl.textContent = data.title;
          trackNameEl.title = data.title + (data.video_id ? " [" + data.video_id + "]" : "");
        }
        updateTrackMarquee();
      }
    } catch (e) {}
  }

  function resumeAt(idx, sec) {
    if (!player || !playerReady) return;
    try {
      if (isMuted) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(isDucked ? Math.min(userVol, duckVol) : userVol);
      }
      if (typeof idx === "number" && idx >= 0 && typeof player.playVideoAt === "function") {
        player.playVideoAt(idx);
      } else {
        player.playVideo();
      }
      if (typeof sec === "number" && sec > 1) {
        setTimeout(function () {
          try { player.seekTo(sec, true); } catch (e) {}
        }, 700);
      }
      setTimeout(refreshTrackInfo, 900);
    } catch (e) {}
  }

  function armFirstGestureResume() {
    if (!pendingResume) return;
    var fire = function () {
      if (!pendingResume) return;
      var r = pendingResume;
      pendingResume = null;
      resumeAt(r.index, r.time);
      window.removeEventListener("pointerdown", fire, true);
      window.removeEventListener("keydown", fire, true);
    };
    window.addEventListener("pointerdown", fire, true);
    window.addEventListener("keydown", fire, true);
  }

  function startMusicbox() {
    if (!player || !playerReady) {
      pendingPlay = true;
      return;
    }
    if (pendingResume) {
      var r = pendingResume;
      pendingResume = null;
      resumeAt(r.index, r.time);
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
      persistPlaybackState();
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
            } else if (savedState && savedState.playing) {
              // Attempt immediate seamless resume at saved track & timestamp after reload
              var idx = savedState.index || 0;
              var sec = savedState.time || 0;
              resumeAt(idx, sec);
              // If browser blocked unmuted autoplay after hard reload, resume on first user click
              setTimeout(function () {
                if (!isPlaying) {
                  pendingResume = { index: idx, time: sec };
                  armFirstGestureResume();
                }
              }, 1600);
            }
          },
          onStateChange: function (ev) {
            if (!window.YT) return;
            if (ev.data === window.YT.PlayerState.PLAYING) {
              pendingResume = null;
              setPlayUI(true);
              refreshTrackInfo();
              persistPlaybackState();
            } else if (ev.data === window.YT.PlayerState.PAUSED || ev.data === window.YT.PlayerState.ENDED) {
              setPlayUI(false);
              persistPlaybackState();
            }
            if (ev.data === window.YT.PlayerState.ENDED && loopEnabled) {
              try { player.playVideoAt(0); } catch (e) {}
            }
          },
          onError: function () {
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

  // ---- Persistent Shell Routing & Cache-Proof Nav Interception ----
  function sanitizePage(raw) {
    if (!raw) return "";
    var clean = String(raw).replace(/^#/, "").replace(/^\.\//, "");
    if (!/^[A-Za-z0-9._/-]+\.html$/.test(clean)) return "";
    if (clean.indexOf("..") !== -1 || clean === "index.html") return "";
    return clean;
  }

  function loadInShell(pageFile, updateHash) {
    var clean = sanitizePage(pageFile);
    if (!frame || !clean) return;
    frame.src = clean;
    if (clean === "frontgate.html") {
      document.body.setAttribute("data-page", "frontgate");
    } else {
      document.body.removeAttribute("data-page");
    }
    if (updateHash !== false) {
      try {
        var newHash = clean === "frontgate.html" ? "" : "#" + clean;
        history.replaceState(null, "", newHash || location.pathname);
      } catch (e) {}
    }
  }

  // Capture-phase nav interception guarantees #pageNav & #bookNav NEVER escape the shell
  // even if a browser serves a stale cached portal-nav.js!
  if (pageNav) {
    pageNav.addEventListener("change", function (ev) {
      var val = pageNav.value;
      if (!val || /^https?:\/\//i.test(val)) return;
      ev.stopImmediatePropagation();
      loadInShell(val);
    }, true);
  }
  if (bookNav) {
    bookNav.addEventListener("change", function (ev) {
      var val = bookNav.value;
      if (!val || /^https?:\/\//i.test(val)) return;
      ev.stopImmediatePropagation();
      loadInShell(val);
    }, true);
  }

  // Initial route from ?next=, #hash, or ?p= (external arrivals pass frontgate ritual first)
  if (frame) {
    var params = new URLSearchParams(location.search);
    var nextPage = sanitizePage(params.get("next"));
    var directPage = sanitizePage(location.hash) || sanitizePage(params.get("p"));
    var targetPage = nextPage || directPage || "frontgate.html";
    var gatePassed = false;
    try { gatePassed = sessionStorage.getItem(STORAGE_GATE) === "1"; } catch (e) {}

    if (targetPage !== "frontgate.html" && !gatePassed) {
      document.body.setAttribute("data-page", "frontgate");
      frame.src = "frontgate.html?next=" + encodeURIComponent(targetPage);
    } else if (targetPage !== "frontgate.html") {
      document.body.removeAttribute("data-page");
      frame.src = targetPage;
      try { history.replaceState(null, "", "#" + targetPage); } catch (e) {}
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
      try { sessionStorage.setItem(STORAGE_GATE, "1"); } catch (e) {}
      if (cfg.start_on_frontgate !== false && !isPlaying) {
        startMusicbox();
      }
      return;
    }

    if (msg.type === "mlc-child-gesture") {
      if (pendingResume && !isPlaying) {
        var r = pendingResume;
        pendingResume = null;
        resumeAt(r.index, r.time);
      }
      return;
    }

    if (msg.type === "mlc-lecture-state") {
      applyDuck(!!msg.playing);
      return;
    }

    if (msg.type === "mlc-page") {
      applyDuck(false);
      if (msg.isFrontgate) {
        document.body.setAttribute("data-page", "frontgate");
      } else {
        document.body.removeAttribute("data-page");
        updateTrackMarquee();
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
      if (themeSelect && frame && frame.contentWindow) {
        try {
          frame.contentWindow.postMessage({ type: "mlc-theme", theme: themeSelect.value }, "*");
        } catch (e) {}
      }
    }
  });

  window.__mlcShellLoad = loadInShell;
})();
