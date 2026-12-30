/* ==========================================================================
   A2G Project Page Interactive Engine
   - Synchronized Unitree G1 Video <-> Live Policy-Graph Telemetry HUD
   - PEAR-style Scroll Choreography (IntersectionObserver .rise.in + Replay)
   - Interactive Multi-Agent Protocol Explorer (Routing & Negotiation)
   - Interactive Offline Evolution Curve (R0..R8) with Hover Crosshair & Tooltip
   - Benchmark Switcher (R2R-CE <-> Zero-Shot RxR-CE) & Efficiency Scale Slider
   - Lightbox Figure Inspector & BibTeX Copy
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     0. DeepMind-Style Scroll-Driven 1 -> 4 -> 16 Hero Video Split Wall
        (To swap in real-world Unitree G1 videos later, simply replace
         assets/video/wall/wall_01.mp4 .. wall_16.mp4 and posters!)
     ------------------------------------------------------------------------ */
  const HERO_WALL_CLIPS = [
    // Slot 1 = Full-Screen Hero (1x1) at grid center-left (row 1, col 1) — Real Unitree G1
    { slot: 1,  tier: 1, src: "assets/video/wall/wall_01.mp4?v=20261228l", poster: "assets/video/wall/wall_01.jpg?v=20261228l", label: "Unitree G1 · Living Room → Coffee Table" },
    // Slots 2..4 = First Split (2x2) completing center 2x2 real-world Unitree G1 showcase
    { slot: 2,  tier: 2, src: "assets/video/wall/wall_02.mp4?v=20261228l", poster: "assets/video/wall/wall_02.jpg?v=20261228l", label: "Unitree G1 · Living Room → Stool" },
    { slot: 3,  tier: 2, src: "assets/video/wall/wall_03.mp4?v=20261228l", poster: "assets/video/wall/wall_03.jpg?v=20261228l", label: "Unitree G1 · Corridor → First Door" },
    { slot: 4,  tier: 2, src: "assets/video/wall/wall_04.mp4?v=20261228l", poster: "assets/video/wall/wall_04.jpg?v=20261228l", label: "Unitree G1 · Living Room → Balcony" },
    // Slots 5..16 = Full Wall (4x4) surrounding outer 12 environments
    { slot: 5,  tier: 3, src: "assets/video/wall/wall_05.mp4", poster: "assets/video/wall/wall_05.jpg", label: "Grand Gallery · Ep. #906" },
    { slot: 6,  tier: 3, src: "assets/video/wall/wall_06.mp4", poster: "assets/video/wall/wall_06.jpg", label: "Great Room · Ep. #696" },
    { slot: 7,  tier: 3, src: "assets/video/wall/wall_07.mp4", poster: "assets/video/wall/wall_07.jpg", label: "Stone Bedroom · Ep. #263" },
    { slot: 8,  tier: 3, src: "assets/video/wall/wall_08.mp4", poster: "assets/video/wall/wall_08.jpg", label: "Staircase Hall · Ep. #1417" },
    { slot: 9,  tier: 3, src: "assets/video/wall/wall_09.mp4", poster: "assets/video/wall/wall_09.jpg", label: "Portrait Hall · Ep. #1225" },
    { slot: 10, tier: 3, src: "assets/video/wall/wall_10.mp4", poster: "assets/video/wall/wall_10.jpg", label: "Spa Lounge · Ep. #230" },
    { slot: 11, tier: 3, src: "assets/video/wall/wall_11.mp4", poster: "assets/video/wall/wall_11.jpg", label: "Arched Corridor · Ep. #449" },
    { slot: 12, tier: 3, src: "assets/video/wall/wall_12.mp4", poster: "assets/video/wall/wall_12.jpg", label: "Glass Loft · Ep. #1149" },
    { slot: 13, tier: 3, src: "assets/video/wall/wall_13.mp4", poster: "assets/video/wall/wall_13.jpg", label: "Glass Atrium · Ep. #1033" },
    { slot: 14, tier: 3, src: "assets/video/wall/wall_14.mp4?v=20261228j", poster: "assets/video/wall/wall_14.jpg?v=20261228j", label: "Timber Lodge · Ep. #756" },
    { slot: 15, tier: 3, src: "assets/video/wall/wall_15.mp4", poster: "assets/video/wall/wall_15.jpg", label: "Villa Archway · Ep. #1207" },
    { slot: 16, tier: 3, src: "assets/video/wall/wall_16.mp4", poster: "assets/video/wall/wall_16.jpg", label: "Mezzanine · Ep. #1048" },
  ];

  // Row-major 4x4 layout placing slot 1 at (1,1) and slots 1..4 in center 2x2
  const WALL_GRID_ORDER = [
    5,  6,  7,  8,
    9,  1,  2, 10,
    11, 3,  4, 12,
    13, 14, 15, 16,
  ];

  try {
    const topbar = document.getElementById("topbar");
    const runway = document.getElementById("top");
    const wallGrid = document.getElementById("wall-grid");
    const wallScrim = document.getElementById("wall-scrim");
    const coverOverlay = document.getElementById("cover-overlay");
    const coverButtons = document.querySelector(".cover-buttons");
    const stageCap = document.getElementById("wall-stage-cap");
    const stageText = document.getElementById("wall-stage-text");
    const progFill = document.getElementById("wall-prog-fill");
    const wallSkip = document.getElementById("wall-skip");

    if (runway && wallGrid) {
      const clipBySlot = Object.fromEntries(HERO_WALL_CLIPS.map((c) => [c.slot, c]));
      const tileVideos = [];

      wallGrid.innerHTML = WALL_GRID_ORDER.map((slot) => {
        const c = clipBySlot[slot];
        // Give 100% of initial bandwidth exclusively to Tier 1 hero video (wall_01.mp4)
        const preload = c.tier === 1 ? "auto" : "none";
        const autoAttr = c.tier === 1 ? "autoplay" : "";
        return `
          <div class="wall-tile" data-tier="${c.tier}">
            <div class="wall-tile-inner">
              <video ${autoAttr} muted loop playsinline preload="${preload}" poster="${c.poster}" src="${c.src}" data-tier="${c.tier}"></video>
              <span class="wall-tile-tag">${c.label}</span>
            </div>
          </div>`;
      }).join("");

      wallGrid.querySelectorAll("video").forEach((v) => {
        // Explicitly set DOM properties so Chrome/Safari always permit muted autoplay on JS-created videos
        v.muted = true;
        v.defaultMuted = true;
        v.playsInline = true;
        tileVideos.push(v);
      });
      const heroVid = tileVideos.find((v) => Number(v.dataset.tier) === 1);
      const prewarmedTiers = new Set([1]);

      function safePlay(v) {
        if (!v) return;
        v.muted = true;
        v.defaultMuted = true;
        if (v.preload === "none") v.preload = "auto";
        const p = v.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }

      function prewarmTier(tier) {
        if (prewarmedTiers.has(tier)) return;
        prewarmedTiers.add(tier);
        tileVideos.forEach((v) => {
          if (Number(v.dataset.tier) === tier) {
            v.preload = "auto";
          }
        });
      }

      const smoothstep = (x) => {
        const t = Math.max(0, Math.min(1, x));
        return t * t * (3 - 2 * t);
      };

      // Piecewise cinema timing (9.8s total: 1x1 hold -> 1->4 -> 2x2 hold -> 4->16 -> 4x4 hold -> auto-enter paper)
      const PHASE_TIMES = [
        { ms: 0,    p: 0.00 },
        { ms: 2600, p: 0.14 }, // Hold 1x1 full-screen Unitree G1 + Cover
        { ms: 4000, p: 0.44 }, // Smooth split 1 -> 4
        { ms: 6000, p: 0.56 }, // Hold 2x2 (4 real-world Unitree G1 rollouts)
        { ms: 7400, p: 0.86 }, // Smooth split 4 -> 16
        { ms: 9800, p: 1.00 }, // Hold 4x4 (16 environments) -> auto enter main content
      ];

      function msToP(ms) {
        if (ms <= 0) return 0;
        if (ms >= 9800) return 1;
        for (let i = 1; i < PHASE_TIMES.length; i++) {
          const a = PHASE_TIMES[i - 1], b = PHASE_TIMES[i];
          if (ms <= b.ms) {
            return a.p + ((ms - a.ms) / (b.ms - a.ms)) * (b.p - a.p);
          }
        }
        return 1;
      }

      function pToMs(p) {
        if (p <= 0) return 0;
        if (p >= 1) return 9800;
        for (let i = 1; i < PHASE_TIMES.length; i++) {
          const a = PHASE_TIMES[i - 1], b = PHASE_TIMES[i];
          if (p <= b.p) {
            return a.ms + ((p - a.p) / (b.p - a.p)) * (b.ms - a.ms);
          }
        }
        return 9800;
      }

      let activeTier = 1;
      let isHeroVisible = true;
      let autoElapsedMs = 0;
      let lastFrameTs = null;
      let autoRunning = window.scrollY < 40 && !window.location.hash;
      let autoEnteredDone = !autoRunning;
      let wallLockedFull = false;
      let coverHover = false;
      let lastScrollY = window.scrollY;

      if (coverButtons) {
        coverButtons.addEventListener("mouseenter", () => { coverHover = true; });
        coverButtons.addEventListener("mouseleave", () => { coverHover = false; });
      }
      if (wallSkip) {
        wallSkip.addEventListener("click", () => {
          autoRunning = false;
          autoEnteredDone = true;
          wallLockedFull = true;
        });
      }
      document.querySelectorAll('a[href^="#"]').forEach((a) => {
        a.addEventListener("click", () => {
          const h = a.getAttribute("href");
          if (h && h !== "#top") {
            autoRunning = false;
            autoEnteredDone = true;
            wallLockedFull = true;
          }
        });
      });

      function syncVideoPlayback(neededTier, visible) {
        if (!visible) {
          if (isHeroVisible) {
            isHeroVisible = false;
            tileVideos.forEach((v) => { if (!v.paused) v.pause(); });
          }
          return;
        }
        isHeroVisible = true;
        tileVideos.forEach((v) => {
          const vt = Number(v.dataset.tier || "3");
          if (vt <= neededTier) {
            if (v.paused) safePlay(v);
          } else {
            if (!v.paused) v.pause();
          }
        });
      }

      function applyWallVisual(p, rect) {
        if (topbar) {
          topbar.classList.toggle("over-dark", rect.bottom > 72);
        }

        let s = 4.0, tx = -100.0, ty = -100.0, seam = 0.0;
        let coverOp = 1.0, coverY = 0.0, scrimOp = 1.0;
        let neededTier = 1;
        let activeStage = "1";

        if (p < 0.14) {
          s = 4.0; tx = -100.0; ty = -100.0; seam = 0.0;
          coverOp = 1.0; coverY = 0.0; scrimOp = 1.0;
          neededTier = p > 0.08 ? 2 : 1;
          activeStage = "1";
        } else if (p < 0.44) {
          const u = smoothstep((p - 0.14) / 0.30);
          s = 4.0 - 2.0 * u;
          tx = -100.0 + 50.0 * u;
          ty = -100.0 + 50.0 * u;
          seam = u * 0.72;
          const fade = smoothstep(Math.min(1, u / 0.48));
          coverOp = 1.0 - fade;
          coverY = -28.0 * fade;
          scrimOp = 1.0 - 0.80 * u;
          neededTier = 2;
          if (p > 0.36) prewarmTier(3);
          activeStage = u < 0.45 ? "1" : "4";
        } else if (p < 0.56) {
          s = 2.0; tx = -50.0; ty = -50.0; seam = 0.72;
          coverOp = 0.0; coverY = -28.0; scrimOp = 0.20;
          neededTier = p > 0.48 ? 3 : 2;
          activeStage = "4";
        } else if (p < 0.86) {
          const v = smoothstep((p - 0.56) / 0.30);
          s = 2.0 - 1.0 * v;
          tx = -50.0 + 50.0 * v;
          ty = -50.0 + 50.0 * v;
          seam = 0.72 + 0.28 * v;
          coverOp = 0.0; coverY = -28.0; scrimOp = 0.20 - 0.06 * v;
          neededTier = 3;
          activeStage = v < 0.45 ? "4" : "16";
        } else {
          s = 1.0; tx = 0.0; ty = 0.0; seam = 1.0;
          coverOp = 0.0; coverY = -28.0; scrimOp = 0.14;
          neededTier = 3;
          activeStage = "16";
        }

        wallGrid.style.transform = `translate3d(${tx.toFixed(3)}%, ${ty.toFixed(3)}%, 0) scale(${s.toFixed(4)})`;
        wallGrid.style.setProperty("--seam", seam.toFixed(3));
        wallGrid.classList.toggle("show-tags", seam > 0.5);

        if (wallScrim) wallScrim.style.opacity = scrimOp.toFixed(3);
        if (coverOverlay) {
          coverOverlay.style.opacity = coverOp.toFixed(3);
          coverOverlay.style.transform = `translate3d(0, ${coverY.toFixed(1)}px, 0)`;
          coverOverlay.style.pointerEvents = coverOp > 0.12 ? "auto" : "none";
        }
        if (stageCap && stageText) {
          const showCap = p >= 0.28;
          stageCap.classList.toggle("on", showCap);
          stageText.textContent =
            activeStage === "16"
              ? "4 Real-World + 12 Unseen Sim Environments · 1 Frozen Policy Graph G* · 0 Online Calls"
              : "4 Real-World Unitree G1 Rollouts · 1 Frozen Policy Graph G* · 0 Online Calls";
        }
        if (progFill) progFill.style.width = `${(p * 100).toFixed(1)}%`;

        const visible = rect.bottom > -80 && rect.top < window.innerHeight + 80;
        if (neededTier !== activeTier || visible !== isHeroVisible) {
          activeTier = neededTier;
          syncVideoPlayback(neededTier, visible);
        }
      }

      function getScrollP() {
        const rect = runway.getBoundingClientRect();
        const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
        const scrollP = Math.max(0, Math.min(1, -rect.top / scrollable));
        return { rect, scrollable, scrollP };
      }

      // Automatic animation loop (pauses cleanly when user hovers CTA buttons or scrolls manually back)
      function tickAuto(ts) {
        if (!autoRunning) return;
        const { rect, scrollP } = getScrollP();
        if (lastFrameTs === null) lastFrameTs = ts;
        const dt = Math.min(60, ts - lastFrameTs);
        lastFrameTs = ts;

        const currentP = msToP(autoElapsedMs);
        if (!(coverHover && currentP < 0.13)) {
          autoElapsedMs = Math.min(9800, autoElapsedMs + dt);
        }

        const autoP = msToP(autoElapsedMs);
        const effectiveP = Math.max(autoP, scrollP);
        if (scrollP > autoP + 0.005) {
          autoElapsedMs = pToMs(scrollP);
        }

        applyWallVisual(effectiveP, rect);

        if (effectiveP >= 1.0 && !autoEnteredDone) {
          autoEnteredDone = true;
          autoRunning = false;
          wallLockedFull = true;
          // Auto-transition directly into main paper content once 1->4->16 sequence completes
          if (rect.bottom > window.innerHeight * 0.5) {
            const tldr = document.getElementById("tldr");
            if (tldr) {
              const targetY = tldr.getBoundingClientRect().top + window.scrollY - 56;
              window.scrollTo({ top: targetY, behavior: "smooth" });
            }
          }
          return;
        }
        requestAnimationFrame(tickAuto);
      }

      let rafPending = false;
      function updateWallFromScroll() {
        rafPending = false;
        const curY = window.scrollY;
        const deltaY = curY - lastScrollY;
        const { rect, scrollable, scrollP } = getScrollP();

        // Release full-wall lock once smooth-scroll reaches main content
        if (wallLockedFull && rect.bottom <= 90) {
          wallLockedFull = false;
        }

        // If impatient reader scrolls down: fast-forward smoothly from current auto stage
        if (deltaY > 1 && autoRunning) {
          const boostMs = (deltaY / scrollable) * 9800 * 1.15;
          autoElapsedMs = Math.min(9800, Math.max(autoElapsedMs + boostMs, pToMs(scrollP)));
          if (scrollP >= 0.99 || rect.bottom <= window.innerHeight + 20) {
            autoRunning = false;
            autoEnteredDone = true;
          }
        } else if (deltaY < -5) {
          // Reader explicitly scrolled UP: hand full manual 16<->4<->1 scrubbing control to scroll
          autoRunning = false;
          autoEnteredDone = true;
          wallLockedFull = false;
        }
        lastScrollY = curY;

        const effectiveP = wallLockedFull
          ? 1.0
          : autoRunning
          ? Math.max(msToP(autoElapsedMs), scrollP)
          : scrollP;
        applyWallVisual(effectiveP, rect);
      }

      const onScroll = () => {
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(updateWallFromScroll);
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });

      // Respect reduced motion: still allow scroll scrubbing without auto-jump
      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        autoRunning = false;
        autoEnteredDone = true;
      }

      updateWallFromScroll();

      // Start the 1->4->16 auto timer only once wall_01 is actually playing (1.2s safety fallback)
      let clockBooted = false;
      function bootAutoClock() {
        if (clockBooted) return;
        clockBooted = true;
        // Now that wall_01 is smoothly playing, silently pre-warm the 3 remaining 2x2 real-world videos
        prewarmTier(2);
        if (autoRunning) {
          lastFrameTs = null;
          requestAnimationFrame(tickAuto);
        }
      }
      if (heroVid) {
        const tryPlayHero = () => { if (heroVid.paused) safePlay(heroVid); };
        heroVid.addEventListener("loadeddata", tryPlayHero);
        heroVid.addEventListener("canplay", tryPlayHero);
        if (!heroVid.paused && heroVid.readyState >= 3) {
          bootAutoClock();
        } else {
          heroVid.addEventListener("playing", bootAutoClock, { once: true });
          safePlay(heroVid);
          setTimeout(bootAutoClock, 1200);
        }
      } else {
        bootAutoClock();
      }
    }
  } catch (e) {
    console.error("heroWall:", e);
  }

  /* ------------------------------------------------------------------------
     1. Sticky TOC Dropdown
     ------------------------------------------------------------------------ */
  const tocb = document.getElementById("tocb");
  const tocbBtn = document.getElementById("tocb-btn");
  const tocbPanel = document.getElementById("tocb-panel");
  if (tocb && tocbBtn && tocbPanel) {
    tocbBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = tocb.classList.toggle("open");
      tocbBtn.setAttribute("aria-expanded", String(open));
      tocbPanel.hidden = !open;
    });
    document.addEventListener("click", (e) => {
      if (!tocb.contains(e.target)) {
        tocb.classList.remove("open");
        tocbBtn.setAttribute("aria-expanded", "false");
        tocbPanel.hidden = true;
      }
    });
    tocbPanel.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        tocb.classList.remove("open");
        tocbBtn.setAttribute("aria-expanded", "false");
        tocbPanel.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Floating Dark Tooltip (PEAR .tip)
     ------------------------------------------------------------------------ */
  const tip = document.getElementById("tip");
  function showTip(ev, title, val, note) {
    if (!tip) return;
    tip.innerHTML =
      `<div class="tl">${title}</div>` +
      (val ? `<div class="tv">${val}</div>` : "") +
      (note ? `<div class="tn">${note}</div>` : "");
    tip.classList.add("on");
    moveTip(ev);
  }
  function moveTip(ev) {
    if (!tip) return;
    const pad = 14;
    const tw = tip.offsetWidth || 220;
    const th = tip.offsetHeight || 70;
    let x = ev.clientX + pad;
    let y = ev.clientY - th - 10;
    if (x + tw > window.innerWidth - 10) x = ev.clientX - tw - pad;
    if (y < 10) y = ev.clientY + 18;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }
  function hideTip() {
    if (tip) tip.classList.remove("on");
  }

  /* ------------------------------------------------------------------------
     3. Synchronized 2x2 Real-World Unitree G1 Video Cards
     ------------------------------------------------------------------------ */
  const RW_TIMELINES = {
    balcony: {
      dur: "1:15",
      steps: [
        { t0: 0,  t1: 8,  seg: 0, chap: 0 },
        { t0: 8,  t1: 30, seg: 1, chap: 1 },
        { t0: 30, t1: 42, seg: 2, chap: 1 },
        { t0: 42, t1: 58, seg: 3, chap: 2 },
        { t0: 58, t1: 99, seg: 4, chap: 3 },
      ],
    },
    coffee: {
      dur: "0:54",
      steps: [
        { t0: 0,  t1: 18, seg: 0, chap: 0 },
        { t0: 18, t1: 38, seg: 1, chap: 1 },
        { t0: 38, t1: 99, seg: 2, chap: 2 },
      ],
    },
    stool: {
      dur: "1:08",
      steps: [
        { t0: 0,  t1: 16, seg: 0, chap: 0 },
        { t0: 16, t1: 36, seg: 1, chap: 1 },
        { t0: 36, t1: 54, seg: 2, chap: 2 },
        { t0: 54, t1: 99, seg: 3, chap: 3 },
      ],
    },
    corridor: {
      dur: "1:26",
      steps: [
        { t0: 0,  t1: 22, seg: 0, chap: 0 },
        { t0: 22, t1: 60, seg: 1, chap: 1 },
        { t0: 60, t1: 74, seg: 2, chap: 2 },
        { t0: 74, t1: 99, seg: 3, chap: 3 },
      ],
    },
  };

  try {
    const rwCards = document.querySelectorAll(".rw-card");
    const rwVideos = [];

    rwCards.forEach((card) => {
      const key = card.dataset.rw;
      const cfg = RW_TIMELINES[key];
      const video = card.querySelector("video");
      const timeEl = card.querySelector(".th-time");
      const segs = card.querySelectorAll(".inst-seg");
      const chBtns = card.querySelectorAll(".ch-btn");
      const spdBtns = card.querySelectorAll(".spd-btn");
      if (!video || !cfg) return;

      rwVideos.push(video);
      video.playbackRate = 1.5;
      let lastIdx = -1;

      function syncCard(t) {
        if (timeEl) {
          const mm = Math.floor(t / 60);
          const ss = Math.floor(t % 60);
          timeEl.textContent = `${mm}:${String(ss).padStart(2, "0")} / ${cfg.dur}`;
        }
        let idx = cfg.steps.length - 1;
        for (let i = 0; i < cfg.steps.length; i++) {
          if (t >= cfg.steps[i].t0 && t < cfg.steps[i].t1) {
            idx = i;
            break;
          }
        }
        if (idx === lastIdx) return;
        lastIdx = idx;
        const st = cfg.steps[idx];
        segs.forEach((el, i) => {
          el.classList.toggle("active", i === st.seg);
          el.classList.toggle("done", i < st.seg);
        });
        chBtns.forEach((el, i) => {
          el.classList.toggle("active", i === st.chap);
        });
      }

      video.addEventListener("timeupdate", () => syncCard(video.currentTime));
      syncCard(0);

      chBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = parseFloat(btn.dataset.t || "0");
          video.currentTime = target;
          video.play().catch(() => {});
          syncCard(target);
        });
      });

      spdBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const rate = parseFloat(btn.dataset.rate || "1.5");
          video.playbackRate = rate;
          spdBtns.forEach((b) => b.classList.toggle("active", b === btn));
        });
      });
    });

    // Auto-play the 4 real-world videos smoothly when Section 5 is near view, pause off-screen
    const rwGrid = document.getElementById("rw-grid");
    if (rwGrid && "IntersectionObserver" in window) {
      const rwIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            rwVideos.forEach((v) => {
              if (en.isIntersecting) {
                if (v.preload === "none") v.preload = "auto";
                if (v.paused) v.play().catch(() => {});
              } else {
                if (!v.paused) v.pause();
              }
            });
          });
        },
        { threshold: 0.02, rootMargin: "240px 0px 240px 0px" }
      );
      rwIO.observe(rwGrid);
    }

    // Lazy-play Section 3 simulation videos only when scrolled near view (zero load contention at t=0)
    const scGrid = document.getElementById("pp4-anim");
    const scVideos = scGrid ? Array.from(scGrid.querySelectorAll("video.sc-video")) : [];
    if (scGrid && scVideos.length && "IntersectionObserver" in window) {
      const scIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            scVideos.forEach((v) => {
              if (en.isIntersecting) {
                if (v.preload === "none") v.preload = "auto";
                if (v.paused) v.play().catch(() => {});
              } else {
                if (!v.paused) v.pause();
              }
            });
          });
        },
        { threshold: 0.02, rootMargin: "240px 0px 240px 0px" }
      );
      scIO.observe(scGrid);
    }
  } catch (e) {
    console.error("rwGrid:", e);
  }

  /* ------------------------------------------------------------------------
     4. Scroll-Triggered Reveal (.rise -> .in) & Animation Replay Controls
     ------------------------------------------------------------------------ */
  const riseEls = document.querySelectorAll(".rise");
  function activateRise(el) {
    el.classList.add("in");
    if (el.classList.contains("h7")) el.classList.add("play");
    if (el.classList.contains("pp4")) el.classList.add("playing");
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) activateRise(en.target);
        });
      },
      { threshold: 0.02, rootMargin: "120px 0px 120px 0px" }
    );
    riseEls.forEach((el) => {
      io.observe(el);
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 120) activateRise(el);
    });
  } else {
    riseEls.forEach(activateRise);
  }

  const rpHow = document.getElementById("rp-how");
  const h7El = document.getElementById("h7-anim");
  if (rpHow && h7El) {
    rpHow.addEventListener("click", () => {
      h7El.classList.remove("play");
      void h7El.offsetWidth;
      h7El.classList.add("play");
    });
  }

  const rpScen = document.getElementById("rp-scen");
  const pp4El = document.getElementById("pp4-anim");
  if (rpScen && pp4El) {
    rpScen.addEventListener("click", () => {
      pp4El.classList.remove("playing");
      void pp4El.offsetWidth;
      pp4El.classList.add("playing");
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive Multi-Agent Protocol Explorer (Light Editorial Visuals)
     ------------------------------------------------------------------------ */
  const PROTO_DATA = {
    coord: {
      hero: `
        <div class="proto-hero-imgs"><img src="assets/img/agents/coordinator_full.png" alt="Coordinator Agent"></div>
        <div class="proto-hero-meta">
          <span class="proto-hero-role">Coordinator Agent</span>
          <span class="proto-hero-sub">Global failure triage · Single-focus delegation · Anti-regression lock</span>
        </div>`,
      k: "Failure-Aware Context Routing · View 1 / 3",
      title: "Coordinator View — System-Level Failure Attribution",
      desc: `Instead of reading verbose step-by-step logs, the Coordinator receives aggregated failure-mode statistics (drift, blockage, premature stop), a capability audit of <span class="math">G</span>, and triggered-vs-untriggered success rates per node. It selects a single unresolved bottleneck per round and freezes all unrelated working subgraphs.`,
      tags: ["Cross-Episode Stats", "Node Attribution", "Single-Focus Lock", "Anti-Regression"],
      vis: `
        <div class="pv-head"><span>Training Batch <span class="math">B<sub>r</sub></span> · Failure Attribution</span><span>Scoped Slice</span></div>
        <div class="pv-card">
          <div class="pv-bar-row"><span>Kinematic Blockage</span><div class="pv-bar-track"><i style="width:76%;background:#e48a0a"></i></div><span class="pv-bar-val">High</span></div>
          <div class="pv-bar-row"><span>Topological Drift</span><div class="pv-bar-track"><i style="width:62%;background:#23408e"></i></div><span class="pv-bar-val">Med</span></div>
          <div class="pv-bar-row"><span>Premature Stop</span><div class="pv-bar-track"><i style="width:45%;background:#7a4ca5"></i></div><span class="pv-bar-val">Med</span></div>
        </div>
        <div class="pv-card">
          <div class="pv-kv-row"><span class="pv-k">Focus</span><span class="pv-pill warn">uncertainty_gated_consensus</span></div>
          <div class="pv-kv-row"><span class="pv-k">Unlock</span><span class="pv-pill ok">staged_cruise</span></div>
          <div class="pv-kv-row"><span class="pv-k">Frozen</span><span class="pv-pill">initialize_stages</span><span class="pv-pill">arrival_guard</span></div>
        </div>
        <div class="pv-step">
          <span class="pv-step-n">ROUTE</span>
          <div><b>Scoped Delegation:</b> isolates the top failure bottleneck and delegates target contract <span class="math">k<sub>cruise</sub></span> while locking unrelated subgraphs against regression.</div>
        </div>`,
    },
    subgraph: {
      hero: `
        <div class="proto-hero-imgs"><img src="assets/img/agents/subgraph_full.png" alt="Subgraph Agent"></div>
        <div class="proto-hero-meta">
          <span class="proto-hero-role">Subgraph Engineer Agent (<span class="math">A<sub>m</sub></span>)</span>
          <span class="proto-hero-sub">Localized skill wiring · Typed I/O schemas · Isolated edits</span>
        </div>`,
      k: "Failure-Aware Context Routing · View 2 / 3",
      title: "Per-Subgraph View — Isolated Skill & Interface Synthesis",
      desc: `Each subgraph agent <span class="math">A<sub>m</sub></span> responsible for <span class="math">G<sub>m</sub></span> sees only execution slices touching <span class="math">G<sub>m</sub></span>: resolved typed inputs <span class="math">I<sub>m</sub></span>, local skill invocations, and exit transitions <span class="math">X<sub>m</sub></span>. Strict isolation prevents cascading cross-module edits while letting <span class="math">A<sub>m</sub></span> wire skills from the frozen library <span class="math">S</span>.`,
      tags: [`Scoped Trace Slice`, `Frozen Skill Library <span class="math">S</span>`, `Typed Schemas <span class="math">I<sub>m</sub> / O<sub>m</sub></span>`],
      vis: `
        <div class="pv-head"><span>Subgraph Agent <span class="math">A<sub>cruise</sub></span> · Contract <span class="math">k<sub>m</sub></span></span><span>Isolated View</span></div>
        <div class="pv-card">
          <div class="pv-kv-row"><span class="pv-k">Inputs <span class="math">I<sub>m</sub></span></span><span class="pv-pill">active_stage</span><span class="pv-pill">odom_pose</span></div>
          <div class="pv-kv-row"><span class="pv-k">Outputs <span class="math">O<sub>m</sub></span></span><span class="pv-pill blue">action_margin</span><span class="pv-pill blue">disp_to_path</span></div>
          <div class="pv-kv-row"><span class="pv-k">Exits <span class="math">X<sub>m</sub></span></span><span class="pv-pill ok">continue</span><span class="pv-pill warn">blocked</span><span class="pv-pill blue">arrived</span></div>
        </div>
        <div class="pv-step">
          <span class="pv-step-n">EDIT</span>
          <div><b>Localized Skill Wiring:</b> invokes frozen <code>vla_consensus_step</code> only when <code>action_margin &lt; 0.10</code>, keeping unrelated subgraphs untouched.</div>
        </div>`,
    },
    checkpoint: {
      hero: `
        <div class="proto-hero-imgs"><img src="assets/img/agents/checkpoint_full.png" alt="Checkpoint Inspector Agent"></div>
        <div class="proto-hero-meta">
          <span class="proto-hero-role">Checkpoint Inspector Agent (<span class="math">A<sub>chk</sub></span>)</span>
          <span class="proto-hero-sub"><span class="math">D<sup>+</sup></span> vs. <span class="math">D<sup>&minus;</sup></span> exit audit · Deterministic gates <span class="math"><span class="rm">&Phi;</span><sub>m</sub></span> · Counter-proposals</span>
        </div>`,
      k: "Failure-Aware Context Routing · View 3 / 3",
      title: "Checkpoint View — Paired Exit Evidence Distributions",
      desc: `For every subgraph exit <span class="math">e &isin; X<sub>m</sub></span>, the Checkpoint agent contrasts boundary observables on successful trajectories <span class="math">D<sup>+</sup></span> against failed trajectories <span class="math">D<sup>&minus;</sup></span>. When existing features separate outcomes, it calibrates deterministic gate <span class="math"><span class="rm">&Phi;</span><sub>m</sub></span>; when distributions overlap, it issues an upward counter-proposal.`,
      tags: [`<span class="math">D<sup>+</sup></span> vs. <span class="math">D<sup>&minus;</sup></span> Contrast`, `Deterministic Gate <span class="math"><span class="rm">&Phi;</span><sub>m</sub></span>`, `Zero Online VLM Critic`],
      vis: `
        <div class="pv-head"><span>Boundary Exit Audit · <span class="math">D<sup>+</sup></span> vs. <span class="math">D<sup>&minus;</sup></span></span><span>Deterministic Gate</span></div>
        <div class="pv-card">
          <table class="pv-tbl">
            <thead><tr><th>Observable</th><th>Success (<span class="math">D<sup>+</sup></span>)</th><th>Failure (<span class="math">D<sup>&minus;</sup></span>)</th></tr></thead>
            <tbody>
              <tr><td>action_margin</td><td><span class="pv-pill ok">higher</span></td><td><span class="pv-pill bad">low / flat</span></td></tr>
              <tr><td>disp_to_path</td><td><span class="pv-pill ok">consistent</span></td><td><span class="pv-pill bad">stalled / loop</span></td></tr>
              <tr><td>stop_candidate</td><td><span class="pv-pill ok">verified</span></td><td><span class="pv-pill bad">premature</span></td></tr>
            </tbody>
          </table>
        </div>
        <div class="pv-step">
          <span class="pv-step-n">GATE <span class="math"><span class="rm">&Phi;</span></span></span>
          <div><b>Outcome Separation:</b> calibrates lightweight scalar gate <span class="math"><span class="rm">&Phi;</span><sub>m</sub></span>, or counter-proposes missing observables when <span class="math">D<sup>+</sup></span> and <span class="math">D<sup>&minus;</sup></span> overlap.</div>
        </div>`,
    },
    negotiate: {
      hero: `
        <div class="proto-hero-imgs">
          <img src="assets/img/agents/coordinator_full.png" alt="Coordinator">
          <img src="assets/img/agents/subgraph_full.png" alt="Subgraph">
          <img src="assets/img/agents/checkpoint_full.png" alt="Checkpoint">
        </div>
        <div class="proto-hero-meta">
          <span class="proto-hero-role">3-Agent Contract Negotiation</span>
          <span class="proto-hero-sub">Top-down delegation ↔ Bottom-up <span class="math"><span class="rm">&Delta;</span>k<sub>m</sub></span> counter-proposals</span>
        </div>`,
      k: "Bidirectional Contract Negotiation · 3-Phase Protocol",
      title: "Top-Down Delegation + Bottom-Up Counter-Proposals",
      desc: `Instead of unstructured multi-agent chat, A2G runs a typed 3-phase protocol over <span class="math">k<sub>m</sub> <span class="rm">=</span> (I<sub>m</sub>, O<sub>m</sub>, X<sub>m</sub>, <span class="rm">&Phi;</span><sub>m</sub>)</span>: (1) Coordinator delegates target contracts to 1–2 implicated subgraphs; (2) Subgraph &amp; Checkpoint agents emit structured upward change requests <span class="math"><span class="rm">&Delta;</span>k<sub>m</sub></span> for missing observables, inputs, or recovery exits; (3) Coordinator reconciles and static verification enforces schema, data-flow, and pre-STOP safety before any rollout.`,
      tags: [`Upward <span class="math"><span class="rm">&Delta;</span>O<sub>m</sub> / <span class="rm">&Delta;</span>I<sub>m</sub> / <span class="rm">&Delta;</span>X<sub>m</sub></span>`, `Static Verification`, `Paired Tournament`],
      vis: `
        <div class="pv-head"><span>Typed 3-Phase Contract Protocol</span><span>Pre-Rollout Safe</span></div>
        <div class="pv-step"><span class="pv-step-n">P1</span><div><b>Top-Down Delegation:</b> Coordinator scopes bottleneck &amp; unlocks 1–2 subgraphs.</div></div>
        <div class="pv-step"><span class="pv-step-n">P2</span><div><b>Upward Counter-Proposal <span class="math"><span class="rm">&Delta;</span>k<sub>m</sub></span>:</b> Checkpoint requests missing observables (<span class="math"><span class="rm">&Delta;</span>O<sub>m</sub></span>) or recovery exits (<span class="math"><span class="rm">&Delta;</span>X<sub>m</sub></span>).</div></div>
        <div class="pv-step"><span class="pv-step-n">P3</span><div><b>Reconcile &amp; Static Verify:</b>
          <div class="pv-checks">
            <span class="pv-pill ok">✓ Schema</span>
            <span class="pv-pill ok">✓ Data-Flow Closure</span>
            <span class="pv-pill ok">✓ Pre-STOP Guard</span>
          </div>
        </div></div>`,
    },
  };

  const protoTabs = document.querySelectorAll(".proto-tab");
  const protoHero = document.getElementById("proto-hero");
  const protoK = document.getElementById("proto-k");
  const protoTitle = document.getElementById("proto-title");
  const protoDesc = document.getElementById("proto-desc");
  const protoTags = document.getElementById("proto-tags");
  const protoVis = document.getElementById("proto-vis");

  function renderProto(key) {
    const d = PROTO_DATA[key];
    if (!d) return;
    if (protoHero) protoHero.innerHTML = d.hero || "";
    if (protoK) protoK.textContent = d.k;
    if (protoTitle) protoTitle.textContent = d.title;
    if (protoDesc) protoDesc.innerHTML = d.desc;
    if (protoTags) protoTags.innerHTML = d.tags.map((t) => `<span class="proto-tag">${t}</span>`).join("");
    if (protoVis) protoVis.innerHTML = d.vis;
  }
  protoTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      protoTabs.forEach((b) => b.classList.toggle("active", b === btn));
      renderProto(btn.dataset.proto);
    });
  });
  try { renderProto("coord"); } catch (e) { console.error("renderProto:", e); }

  /* ------------------------------------------------------------------------
     6. Interactive Offline Evolution Curve (R0..R8, Verified VWQech Val-440)
     ------------------------------------------------------------------------ */
  const EVOL_ROUNDS = [
    { r: 0, sr: 67.3, spl: 63.1, ne: 3.59, status: "baseline", note: "Zero-prior seed graph G₀ synthesized solely from neutral skill API signatures." },
    { r: 1, sr: 76.8, spl: 71.0, ne: 2.67, status: "promoted", note: "Promoted (+9.5 pp SR): wired uncertainty-gated multi-horizon consensus probing." },
    { r: 2, sr: 76.8, spl: 71.0, ne: 2.67, status: "rejected", note: "Rejected by promotion gate: validation workflow fault caught without regressing incumbent." },
    { r: 3, sr: 78.0, spl: 71.8, ne: 2.67, status: "promoted", note: "Promoted (+1.2 pp SR): calibrated local recovery tolerance and retry routing." },
    { r: 4, sr: 78.0, spl: 71.8, ne: 2.67, status: "kept",     note: "Incumbent preserved: candidate showed no separating pre-STOP local observable." },
    { r: 5, sr: 78.0, spl: 71.8, ne: 2.67, status: "kept",     note: "Incumbent preserved: revision limit reached; retained validated R3 policy graph." },
    { r: 6, sr: 78.6, spl: 72.0, ne: 2.58, status: "promoted", note: "Promoted (+0.6 pp SR, -0.09 m NE): tightened recovery escalation and exit contracts." },
    { r: 7, sr: 80.9, spl: 73.4, ne: 2.45, status: "star",     note: "Promoted G* (+13.6 pp SR / +10.3 pp SPL over R0): transfers zero-shot to 9B (82.1% R2R / 84.2% RxR)." },
    { r: 8, sr: 80.9, spl: 73.4, ne: 2.45, status: "kept",     note: "Converged: no further Pareto promotion; frozen policy graph G* finalized." },
  ];

  const evolSvg = document.getElementById("evol-svg");
  if (evolSvg) {
    const W = 760, H = 250;
    const x0 = 54, x1 = 732, y0 = 26, y1 = 212;
    const yLo = 60, yHi = 88;
    const px = (r) => x0 + 26 + (r / 8) * (x1 - x0 - 52);
    const py = (v) => y1 - ((v - yLo) / (yHi - yLo)) * (y1 - y0);

    let html = "";
    // Horizontal gridlines
    [60, 65, 70, 75, 80, 85].forEach((yv) => {
      const y = py(yv);
      html += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${yv === 60 ? "#bdb8ac" : "#efede7"}" stroke-width="1" ${yv > 60 ? 'stroke-dasharray="4 4"' : ""}/>`;
      html += `<text x="${x0 - 10}" y="${y + 4}" text-anchor="end" font-size="11.5" fill="#6b727c" font-family="JetBrains Mono, monospace">${yv}%</text>`;
    });

    // Emerald gain fill above R0 baseline
    const r0y = py(67.3);
    const polyPts = EVOL_ROUNDS.map((d) => `${px(d.r).toFixed(1)},${py(d.sr).toFixed(1)}`).join(" ") + ` ${px(8).toFixed(1)},${r0y.toFixed(1)} ${px(0).toFixed(1)},${r0y.toFixed(1)}`;
    html += `<polygon points="${polyPts}" fill="#059669" fill-opacity="0.08"/>`;
    html += `<line x1="${x0}" y1="${r0y}" x2="${x1}" y2="${r0y}" stroke="#a7f3d0" stroke-width="1.2" stroke-dasharray="5 4"/>`;

    // Hover crosshair line
    html += `<line id="ev-xh" x1="${px(7)}" y1="${y0}" x2="${px(7)}" y2="${y1}" stroke="#1e242b" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;

    // SPL & SR polylines
    const splPath = "M " + EVOL_ROUNDS.map((d) => `${px(d.r).toFixed(1)} ${py(d.spl).toFixed(1)}`).join(" L ");
    const srPath = "M " + EVOL_ROUNDS.map((d) => `${px(d.r).toFixed(1)} ${py(d.sr).toFixed(1)}`).join(" L ");
    html += `<path class="ev-path" d="${splPath}" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    html += `<path class="ev-path" d="${srPath}" fill="none" stroke="#059669" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;

    // X labels & markers
    EVOL_ROUNDS.forEach((d) => {
      const cx = px(d.r), ysr = py(d.sr), yspl = py(d.spl);
      html += `<text x="${cx}" y="${y1 + 22}" text-anchor="middle" font-size="12" font-weight="${d.status === "star" ? 700 : 500}" fill="${d.status === "star" ? "#065f46" : "#464e59"}" font-family="JetBrains Mono, monospace">R${d.r}</text>`;

      // SPL square
      const splFill = d.status === "promoted" || d.status === "star" || d.status === "baseline" ? "#2563eb" : "#fff";
      html += `<rect x="${cx - 4}" y="${yspl - 4}" width="8" height="8" rx="1.5" fill="${splFill}" stroke="#2563eb" stroke-width="1.5"/>`;

      // SR marker
      if (d.status === "star") {
        html += `<circle cx="${cx}" cy="${ysr}" r="11" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>`;
        html += `<circle class="ev-dot" data-r="${d.r}" cx="${cx}" cy="${ysr}" r="6" fill="#059669" stroke="#fff" stroke-width="1.8"/>`;
        html += `<text x="${cx}" y="${ysr - 16}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#065f46" font-family="IBM Plex Sans, sans-serif">80.9% (G*)</text>`;
      } else if (d.status === "rejected") {
        html += `<circle class="ev-dot" data-r="${d.r}" cx="${cx}" cy="${ysr}" r="7.5" fill="#fee2e2" stroke="#fca5a5" stroke-width="1.2"/>`;
        html += `<path d="M ${cx - 3.5} ${ysr - 3.5} L ${cx + 3.5} ${ysr + 3.5} M ${cx + 3.5} ${ysr - 3.5} L ${cx - 3.5} ${ysr + 3.5}" stroke="#dc2626" stroke-width="2" stroke-linecap="round"/>`;
        html += `<text x="${cx}" y="${ysr + 22}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#991b1b" font-family="IBM Plex Sans, sans-serif">Gate Reject ×</text>`;
      } else if (d.status === "promoted" || d.status === "baseline") {
        html += `<circle class="ev-dot" data-r="${d.r}" cx="${cx}" cy="${ysr}" r="5.5" fill="#059669" stroke="#fff" stroke-width="1.6"/>`;
        if ([0, 1, 3, 6].includes(d.r)) {
          html += `<text x="${cx}" y="${ysr - 11}" text-anchor="middle" font-size="11.5" font-weight="650" fill="#065f46" font-family="JetBrains Mono, monospace">${d.sr.toFixed(1)}</text>`;
        }
      } else {
        html += `<circle class="ev-dot" data-r="${d.r}" cx="${cx}" cy="${ysr}" r="4.5" fill="#fff" stroke="#94a3b8" stroke-width="1.8"/>`;
      }

      // Invisible wide hit column for smooth hovering anywhere along X
      html += `<rect class="ev-hit" data-r="${d.r}" x="${cx - 32}" y="${y0}" width="64" height="${y1 - y0}" fill="transparent" style="cursor:crosshair"/>`;
    });

    // Subtle annotations
    html += `<text x="${px(1)}" y="${y0 + 14}" text-anchor="middle" font-size="11" font-weight="600" fill="#6d28d9" font-family="IBM Plex Sans, sans-serif">R1: +Consensus</text>`;
    html += `<text x="${px(4.8)}" y="${y0 + 14}" text-anchor="middle" font-size="11" font-weight="600" fill="#b45309" font-family="IBM Plex Sans, sans-serif">R3–R7: +Recovery &amp; Stop Gating</text>`;

    evolSvg.innerHTML = html;
    const xh = evolSvg.querySelector("#ev-xh");
    evolSvg.querySelectorAll(".ev-hit, .ev-dot").forEach((el) => {
      el.addEventListener("mouseenter", (ev) => {
        const d = EVOL_ROUNDS[Number(el.dataset.r)];
        if (xh) {
          xh.setAttribute("x1", px(d.r));
          xh.setAttribute("x2", px(d.r));
          xh.setAttribute("opacity", "0.45");
        }
        showTip(ev, `Round ${d.r} (${d.status.toUpperCase()})`, `SR ${d.sr.toFixed(1)}% · SPL ${d.spl.toFixed(1)}% · NE ${d.ne.toFixed(2)} m`, d.note);
      });
      el.addEventListener("mousemove", moveTip);
      el.addEventListener("mouseleave", () => {
        if (xh) xh.setAttribute("opacity", "0");
        hideTip();
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Interactive Benchmark Bar Chart Switcher (R2R-CE <-> Zero-Shot RxR-CE)
     ------------------------------------------------------------------------ */
  const BENCH_DATA = {
    r2r: [
      { name: "A2G (Ours)",    tag: "0 calls",   sr: 82.1, spl: 73.9, ne: 2.31, ours: true,  color: "#059669" },
      { name: "NavHarness",    tag: "581k tok",  sr: 79.0, spl: 66.6, ne: 3.27, ours: false, color: "#7c3aed" },
      { name: "SimpleVLN",     tag: "VLN only",  sr: 76.7, spl: 72.6, ne: 3.29, ours: false, color: "#94a3b8" },
      { name: "Codex CLI",     tag: "Agentic",   sr: 74.0, spl: 62.5, ne: 4.49, ours: false, color: "#8b5cf6" },
      { name: "Efficient-VLN", tag: "Trained",   sr: 73.2, spl: 65.0, ne: 3.29, ours: false, color: "#94a3b8" },
      { name: "Qwen-RobotNav", tag: "Pano",      sr: 72.1, spl: 66.6, ne: 3.74, ours: false, color: "#94a3b8" },
      { name: "OmniNav",       tag: "Pano",      sr: 69.5, spl: 66.1, ne: 3.74, ours: false, color: "#94a3b8" },
      { name: "DualVLN",       tag: "Dual-Sys",  sr: 64.3, spl: 58.5, ne: 4.05, ours: false, color: "#94a3b8" },
    ],
    rxr: [
      { name: "A2G (Ours)",    tag: "0-shot",    sr: 84.2, spl: 71.7, ne: 2.19, ours: true,  color: "#059669" },
      { name: "NavHarness",    tag: "1.54M tok", sr: 82.5, spl: 64.7, ne: 2.42, ours: false, color: "#7c3aed" },
      { name: "SimpleVLN",     tag: "VLN only",  sr: 80.1, spl: 69.9, ne: 2.51, ours: false, color: "#94a3b8" },
      { name: "Qwen-RobotNav", tag: "Pano",      sr: 76.5, spl: 65.7, ne: 3.58, ours: false, color: "#94a3b8" },
      { name: "Codex CLI",     tag: "Agentic",   sr: 76.3, spl: 60.0, ne: 3.14, ours: false, color: "#8b5cf6" },
      { name: "Efficient-VLN", tag: "Trained",   sr: 75.6, spl: 60.0, ne: 3.18, ours: false, color: "#94a3b8" },
      { name: "OmniNav",       tag: "Pano",      sr: 73.6, spl: 62.0, ne: 3.77, ours: false, color: "#94a3b8" },
      { name: "DualVLN",       tag: "Dual-Sys",  sr: 61.4, spl: 51.8, ne: 4.58, ours: false, color: "#94a3b8" },
    ],
  };

  const benchChart = document.getElementById("bench-chart");
  const benchSub = document.getElementById("bench-sub");
  const BENCH_MIN = 60;
  const BENCH_MAX = 85;
  function benchPct(val) {
    return Math.max(3, Math.min(100, ((val - BENCH_MIN) / (BENCH_MAX - BENCH_MIN)) * 100));
  }

  function renderBench(split) {
    if (!benchChart) return;
    const rows = BENCH_DATA[split];
    const deltaLabel = split === "r2r" ? "+5.4" : "+4.1";
    if (benchSub) {
      benchSub.textContent =
        split === "r2r"
          ? "Monocular R2R-CE Val-Unseen (1,839 episodes) · Success Rate (%) & SPL · Axis: 60%–85%"
          : "Zero-shot transfer to RxR-CE Val-Unseen (3,669 episodes, zero RxR data) · SR (%) & SPL · Axis: 60%–85%";
    }
    benchChart.innerHTML =
      rows
        .map(
          (r, i) => `
      <div class="hb-row" data-tip-t="${r.name}" data-tip-v="SR ${r.sr.toFixed(1)}% · SPL ${r.spl.toFixed(1)}%" data-tip-n="NE ${r.ne.toFixed(2)} m · ${r.tag}">
        <div class="hb-lbl ${r.ours ? "o" : ""}">${r.name}<small>${r.tag}</small></div>
        <div class="hb-track">
          <div class="hb-fill" style="width:${benchPct(r.sr).toFixed(2)}%;background:${r.color};--d:${i * 45}ms"></div>
        </div>
        <div class="hb-val ${r.ours ? "o" : ""}">${r.sr.toFixed(1)}%${r.ours ? ` <span class="hb-delta">${deltaLabel}</span>` : ""} <em>${r.spl.toFixed(1)} SPL</em></div>
      </div>`
        )
        .join("") +
      `<div class="hb-axis" aria-hidden="true">
        <span></span>
        <div class="hb-axis-ticks">
          <span style="left:0%">60%</span>
          <span style="left:20%">65%</span>
          <span style="left:40%">70%</span>
          <span style="left:60%">75%</span>
          <span style="left:80%">80%</span>
          <span style="left:100%">85%</span>
        </div>
        <span></span>
      </div>`;
    bindRowTips(benchChart);
  }
  function bindRowTips(container) {
    container.querySelectorAll("[data-tip-t]").forEach((row) => {
      row.addEventListener("mouseenter", (ev) => {
        showTip(ev, row.dataset.tipT, row.dataset.tipV, row.dataset.tipN);
      });
      row.addEventListener("mousemove", moveTip);
      row.addEventListener("mouseleave", hideTip);
    });
  }
  document.querySelectorAll(".seg-btn[data-split]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".seg-btn[data-split]").forEach((b) => b.classList.toggle("active", b === btn));
      renderBench(btn.dataset.split);
    });
  });
  renderBench("r2r");

  const ablChart = document.getElementById("abl-chart");
  if (ablChart) bindRowTips(ablChart);

  /* ------------------------------------------------------------------------
     8. Interactive Deployment Scale Efficiency Calculator (Chapter 6)
     ------------------------------------------------------------------------ */
  const epSlider = document.getElementById("ep-slider");
  const epLabel = document.getElementById("ep-label");
  const calcBars = document.getElementById("calc-bars");
  const calcSummary = document.getElementById("calc-summary");

  function fmtTokens(t) {
    if (t >= 1e9) return (t / 1e9).toFixed(2) + "B";
    if (t >= 1e6) return (t / 1e6).toFixed(2) + "M";
    if (t >= 1e3) return (t / 1e3).toFixed(1) + "k";
    return String(Math.round(t));
  }

  function updateScaleCalc() {
    if (!epSlider || !calcBars) return;
    const N = Number(epSlider.value);
    if (epLabel) epLabel.textContent = `${N.toLocaleString()} episodes`;

    const items = [
      { name: "NavHarness (Online)",          total: N * 581000, perEp: 581000, color: "#8b5cf6", ours: false },
      { name: "NavGPT-3 Sync (10.7 calls)",   total: N * 191000, perEp: 191000, color: "#6366f1", ours: false },
      { name: "NavGPT-3 Async (3.9 calls)",   total: N * 155000, perEp: 155000, color: "#94a3b8", ours: false },
      { name: "A2G (Ours · 0 online calls)",  total: 4790000,    perEp: 4790000 / N, color: "#059669", ours: true },
    ];
    // Fixed max scale at 1,839 R2R-CE Val-Unseen episodes (1.07B) so dragging from 8 to 1,839
    // visibly grows online agentic bars all the way across while A2G stays flat!
    const maxScale = 1839 * 581000;
    calcBars.innerHTML = items
      .map((it) => {
        const pct = Math.min(100, Math.max(1.2, (it.total / maxScale) * 100));
        const valStr = it.ours
          ? `${fmtTokens(it.total)} total (${fmtTokens(it.perEp)}/ep)`
          : `${fmtTokens(it.total)} (${fmtTokens(it.perEp)}/ep)`;
        return `
        <div class="calc-row">
          <div class="calc-name ${it.ours ? "o" : ""}">${it.name}</div>
          <div class="calc-track">
            <div class="calc-fill" style="width:${pct.toFixed(2)}%;background:${it.color}"></div>
          </div>
          <div class="calc-val ${it.ours ? "o" : ""}">${valStr}</div>
        </div>`;
      })
      .join("");

    if (calcSummary) {
      const ratioNav = Math.max(1, Math.round((N * 581000) / 4790000));
      const ratioGpt = Math.max(1, Math.round((N * 155000) / 4790000));
      calcSummary.innerHTML =
        `At <b>${N.toLocaleString()} deployed episodes</b>, A2G’s one-time <b>4.79M</b> offline compilation cost amortizes to ` +
        `<b>${fmtTokens(4790000 / N)} tokens/ep</b> (<b>0 online tokens</b>) — ` +
        `<b>${ratioGpt}×–${ratioNav}× cheaper</b> than online agentic systems.`;
    }
  }
  if (epSlider) {
    epSlider.addEventListener("input", updateScaleCalc);
    epSlider.addEventListener("change", updateScaleCalc);
    updateScaleCalc();
  }

  /* ------------------------------------------------------------------------
     9. Click-to-Zoom Lightbox & BibTeX Copy
     ------------------------------------------------------------------------ */
  const lb = document.getElementById("lb");
  const lbImg = document.getElementById("lb-img");
  const lbCap = document.getElementById("lb-cap");
  document.querySelectorAll(".fig-frame img").forEach((img) => {
    img.addEventListener("click", () => {
      if (!lb || !lbImg || !lbCap) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      const fc = img.closest("figure")?.querySelector("figcaption");
      lbCap.textContent = fc ? fc.textContent.trim() : img.alt;
      lb.hidden = false;
    });
  });
  if (lb) {
    lb.addEventListener("click", () => { lb.hidden = true; });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") lb.hidden = true;
    });
  }

  const copyBtn = document.getElementById("copy-bib");
  const bibCode = document.getElementById("bib-code");
  if (copyBtn && bibCode) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(bibCode.textContent.trim()).then(() => {
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => (copyBtn.textContent = "Copy"), 1800);
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Live Synchronized Figure 3 Animation (Habitat Top-Down <-> Frozen G* Signal)
     ------------------------------------------------------------------------ */
  try {
    const f5Wrap = document.getElementById("fig5-live");
    const f5Svg = document.getElementById("f5-svg");
    if (f5Wrap && f5Svg) {
      const PHASES = [
        {
          t0: 0.00, t1: 0.16, color: "#1C9C8C", glow: "rgba(28,156,140,0.24)",
          label: "I · LOCALISE — context → check → split → init_gate",
          pId: "f5-a2g-p0", hId: "f5-a2g-h0", gId: "f5-g-track0",
          nodes: [[345.22, 162.41], [381.60, 162.41], [417.99, 162.41], [455.78, 162.41]],
        },
        {
          t0: 0.16, t1: 0.42, color: "#E48A0A", glow: "rgba(228,138,10,0.26)",
          label: "III · RECOVER — blocked / stall → recover_local_stage → retry",
          pId: "f5-a2g-p1", hId: "f5-a2g-h1", gId: "f5-g-track1",
          nodes: [[527.15, 162.41], [685.29, 162.41], [591.52, 257.58], [496.92, 162.41]],
        },
        {
          t0: 0.42, t1: 0.76, color: "#23408E", glow: "rgba(35,64,142,0.24)",
          label: "II · CRUISE + Consensus — margin < 0.1 → multi-horizon voting → drive",
          pId: "f5-a2g-p2", hId: "f5-a2g-h2", gId: "f5-g-track2",
          nodes: [[584.53, 162.41], [623.71, 162.41], [586.49, 114.83], [654.50, 162.41], [527.15, 162.41]],
        },
        {
          t0: 0.76, t1: 0.93, color: "#7A4CA5", glow: "rgba(122,76,165,0.26)",
          label: "IV · ARRIVE & STOP — arrived_gate → route_gate → stop_gate → verify → GOAL",
          pId: "f5-a2g-p3", hId: "f5-a2g-h3", gId: "f5-g-track3",
          nodes: [[742.67, 162.41], [788.85, 162.41], [833.63, 162.41], [872.82, 162.41], [907.80, 162.41], [937.19, 162.41]],
        },
      ];

      const vlnPath = document.getElementById("f5-vln-path");
      const vlnHalo = document.getElementById("f5-vln-halo");
      const vlnDot = document.getElementById("f5-vln-dot");
      const vlnLen = vlnPath ? vlnPath.getTotalLength() : 1;

      const robotRing = document.getElementById("f5-robot-ring");
      const robotCore = document.getElementById("f5-robot-core");
      const sigRipple = document.getElementById("f5-sig-ripple");
      const sigOuter = document.getElementById("f5-sig-outer");
      const sigInner = document.getElementById("f5-sig-inner");
      const nodeRing = document.getElementById("f5-node-ring");
      const recRing = document.getElementById("f5-l-rec-ring");
      const conRing = document.getElementById("f5-l-con-ring");
      const goalRing = document.getElementById("f5-l-goal-ring");

      const sdot = document.getElementById("f5-sdot");
      const stxt = document.getElementById("f5-stxt");
      const jBtns = Array.from(f5Wrap.querySelectorAll(".f5-jbtn"));
      const toggleBtn = document.getElementById("f5-toggle");
      const replayBtn = document.getElementById("f5-replay");
      const scrub = document.getElementById("f5-scrub");
      const scrubFill = document.getElementById("f5-scrub-fill");
      const scrubThumb = document.getElementById("f5-scrub-thumb");

      const phaseObjs = PHASES.map((ph) => {
        const pEl = document.getElementById(ph.pId);
        const hEl = document.getElementById(ph.hId);
        const gEl = document.getElementById(ph.gId);
        const pLen = pEl ? pEl.getTotalLength() : 1;
        const gLen = gEl ? gEl.getTotalLength() : 1;
        if (pEl) { pEl.style.strokeDasharray = `${pLen}`; pEl.style.strokeDashoffset = `${pLen}`; }
        if (hEl) { hEl.style.strokeDasharray = `${pLen}`; hEl.style.strokeDashoffset = `${pLen}`; }
        return { ...ph, pEl, hEl, gEl, pLen, gLen };
      });
      if (vlnPath) { vlnPath.style.strokeDasharray = `${vlnLen}`; vlnPath.style.strokeDashoffset = `${vlnLen}`; }
      if (vlnHalo) { vlnHalo.style.strokeDasharray = `${vlnLen}`; vlnHalo.style.strokeDashoffset = `${vlnLen}`; }

      const CYCLE_MS = 11500;
      let progress = 0;
      let playing = true;
      let inView = false;
      let lastTs = null;
      let lastPhaseIdx = -1;

      function setStrokeFrac(el, len, frac) {
        if (!el) return;
        const f = Math.max(0, Math.min(1, frac));
        el.style.strokeDashoffset = (len * (1 - f)).toFixed(2);
      }

      function renderFrame(t) {
        const clamped = Math.max(0, Math.min(1, t));
        // 1. VLN-Only failing trajectory draws from t=0..0.72 simultaneously
        const vFrac = Math.min(1, clamped / 0.72);
        setStrokeFrac(vlnPath, vlnLen, vFrac);
        setStrokeFrac(vlnHalo, vlnLen, vFrac);
        if (vlnPath && vlnDot) {
          const vp = vlnPath.getPointAtLength(vlnLen * vFrac);
          vlnDot.setAttribute("cx", vp.x.toFixed(2));
          vlnDot.setAttribute("cy", vp.y.toFixed(2));
          vlnDot.setAttribute("opacity", vFrac >= 0.995 ? "0" : "1");
        }

        // 2. Determine active phase (hold final state during t=0.93..1.00)
        let activeIdx = 3;
        let localU = 1;
        for (let i = 0; i < phaseObjs.length; i++) {
          const ph = phaseObjs[i];
          if (clamped < ph.t1) {
            activeIdx = i;
            localU = Math.max(0, Math.min(1, (clamped - ph.t0) / (ph.t1 - ph.t0)));
            break;
          }
        }

        // Update 4 A2G segments & right active track highlight
        phaseObjs.forEach((ph, i) => {
          const frac = i < activeIdx ? 1 : i === activeIdx ? localU : 0;
          setStrokeFrac(ph.pEl, ph.pLen, frac);
          setStrokeFrac(ph.hEl, ph.pLen, frac);
          if (ph.gEl) {
            ph.gEl.setAttribute("opacity", i === activeIdx ? "0.42" : "0");
          }
        });

        const cur = phaseObjs[activeIdx];
        const pulseWave = 0.5 + 0.5 * Math.sin(clamped * Math.PI * 34);

        // 3. Move Left Robot Orb along active A2G path tip
        if (cur.pEl && robotCore && robotRing) {
          const rp = cur.pEl.getPointAtLength(cur.pLen * localU);
          robotCore.setAttribute("cx", rp.x.toFixed(2));
          robotCore.setAttribute("cy", rp.y.toFixed(2));
          robotCore.setAttribute("fill", cur.color);
          robotRing.setAttribute("cx", rp.x.toFixed(2));
          robotRing.setAttribute("cy", rp.y.toFixed(2));
          robotRing.setAttribute("stroke", cur.color);
          robotRing.setAttribute("r", (6.5 + 5.0 * pulseWave).toFixed(2));
          robotRing.setAttribute("opacity", (0.85 - 0.55 * pulseWave).toFixed(2));
        }

        // 4. Move Right Execution Signal Orb synchronously along active G* path!
        if (cur.gEl && sigOuter && sigInner && sigRipple) {
          const gp = cur.gEl.getPointAtLength(cur.gLen * localU);
          sigOuter.setAttribute("cx", gp.x.toFixed(2));
          sigOuter.setAttribute("cy", gp.y.toFixed(2));
          sigOuter.setAttribute("fill", cur.color);
          sigInner.setAttribute("cx", gp.x.toFixed(2));
          sigInner.setAttribute("cy", gp.y.toFixed(2));
          sigRipple.setAttribute("cx", gp.x.toFixed(2));
          sigRipple.setAttribute("cy", gp.y.toFixed(2));
          sigRipple.setAttribute("stroke", cur.color);
          sigRipple.setAttribute("r", (8.5 + 6.5 * pulseWave).toFixed(2));
          sigRipple.setAttribute("opacity", (0.88 - 0.58 * pulseWave).toFixed(2));

          // Highlight nearest station node on Panel (b) as signal passes it
          if (nodeRing) {
            let bestDist = 999, bestNode = null;
            cur.nodes.forEach((nd) => {
              const d = Math.hypot(gp.x - nd[0], gp.y - nd[1]);
              if (d < bestDist) { bestDist = d; bestNode = nd; }
            });
            if (bestNode && bestDist < 18) {
              const k = 1 - bestDist / 18;
              nodeRing.setAttribute("cx", bestNode[0]);
              nodeRing.setAttribute("cy", bestNode[1]);
              nodeRing.setAttribute("stroke", cur.color);
              nodeRing.setAttribute("r", (9.5 + 4.5 * k).toFixed(2));
              nodeRing.setAttribute("opacity", (0.85 * k).toFixed(2));
            } else {
              nodeRing.setAttribute("opacity", "0");
            }
          }
        }

        // 5. Landmark flare rings on Left Map at exact trigger windows
        if (recRing) {
          const on = clamped >= 0.16 && clamped <= 0.40;
          recRing.setAttribute("opacity", on ? (0.85 - 0.55 * pulseWave).toFixed(2) : "0");
          recRing.setAttribute("r", (7.5 + 6.0 * pulseWave).toFixed(2));
        }
        if (conRing) {
          const on = clamped >= 0.42 && clamped <= 0.62;
          conRing.setAttribute("opacity", on ? (0.85 - 0.55 * pulseWave).toFixed(2) : "0");
          conRing.setAttribute("r", (7.5 + 6.0 * pulseWave).toFixed(2));
        }
        if (goalRing) {
          const on = clamped >= 0.90;
          goalRing.setAttribute("opacity", on ? (0.9 - 0.45 * pulseWave).toFixed(2) : "0");
          goalRing.setAttribute("r", (8.5 + 6.5 * pulseWave).toFixed(2));
        }

        // 6. Sync status pill, buttons & progress scrubber
        if (scrubFill) { scrubFill.style.width = `${(clamped * 100).toFixed(2)}%`; scrubFill.style.background = cur.color; }
        if (scrubThumb) { scrubThumb.style.left = `${(clamped * 100).toFixed(2)}%`; scrubThumb.style.borderColor = cur.color; }
        if (scrub) scrub.setAttribute("aria-valuenow", String(Math.round(clamped * 100)));

        if (activeIdx !== lastPhaseIdx) {
          lastPhaseIdx = activeIdx;
          if (sdot) { sdot.style.background = cur.color; sdot.style.boxShadow = `0 0 0 3px ${cur.glow}`; }
          if (stxt) stxt.textContent = cur.label;
          jBtns.forEach((b, idx) => b.classList.toggle("active", idx === activeIdx));
        }
      }

      function tickF5(ts) {
        if (!inView || !playing) {
          lastTs = null;
          return;
        }
        if (lastTs === null) lastTs = ts;
        const dt = Math.min(64, ts - lastTs);
        lastTs = ts;
        progress = (progress + dt / CYCLE_MS) % 1.0;
        renderFrame(progress);
        requestAnimationFrame(tickF5);
      }

      function kickLoop() {
        if (inView && playing) {
          lastTs = null;
          requestAnimationFrame(tickF5);
        }
      }

      jBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.phase || "0");
          progress = PHASES[idx].t0 + 0.005;
          renderFrame(progress);
          if (!playing) {
            playing = true;
            if (toggleBtn) toggleBtn.textContent = "Pause";
          }
          kickLoop();
        });
      });

      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          playing = !playing;
          toggleBtn.textContent = playing ? "Pause" : "Play";
          kickLoop();
        });
      }
      if (replayBtn) {
        replayBtn.addEventListener("click", () => {
          progress = 0;
          playing = true;
          if (toggleBtn) toggleBtn.textContent = "Pause";
          renderFrame(0);
          kickLoop();
        });
      }

      if (scrub) {
        let dragging = false;
        const scrubTo = (clientX) => {
          const rect = scrub.getBoundingClientRect();
          progress = Math.max(0, Math.min(0.999, (clientX - rect.left) / Math.max(1, rect.width)));
          renderFrame(progress);
        };
        scrub.addEventListener("pointerdown", (ev) => {
          dragging = true;
          scrub.setPointerCapture(ev.pointerId);
          scrubTo(ev.clientX);
        });
        scrub.addEventListener("pointermove", (ev) => { if (dragging) scrubTo(ev.clientX); });
        scrub.addEventListener("pointerup", () => { dragging = false; });
        scrub.addEventListener("pointercancel", () => { dragging = false; });
      }

      renderFrame(0.0);
      if ("IntersectionObserver" in window) {
        const f5IO = new IntersectionObserver(
          (entries) => {
            entries.forEach((en) => {
              inView = en.isIntersecting;
              if (inView) kickLoop();
            });
          },
          { threshold: 0.05 }
        );
        f5IO.observe(f5Wrap);
      } else {
        inView = true;
        kickLoop();
      }
    }
  } catch (e) {
    console.error("fig5Live:", e);
  }

  /* ------------------------------------------------------------------------
     11. Floating Sidebar TOC + Reading Progress + Scroll-Spy Highlight
     ------------------------------------------------------------------------ */
  try {
    const sideToc = document.getElementById("side-toc");
    const sidePct = document.getElementById("side-toc-pct");
    const sideBar = document.getElementById("side-toc-bar");
    const readProg = document.getElementById("read-prog");
    const readProgFill = readProg ? readProg.querySelector("i") : null;
    const tldrEl = document.getElementById("tldr");

    const secIds = ["tldr", "method", "compilation", "instructions", "results", "efficiency", "real-world", "bibtex"];
    const secEls = secIds.map((id) => document.getElementById(id)).filter(Boolean);
    const sideLinks = sideToc ? Array.from(sideToc.querySelectorAll("a[data-sec]")) : [];
    const dropLinks = Array.from(document.querySelectorAll("#tocb-panel a[href^='#']"));
    const topNavLinks = Array.from(document.querySelectorAll("#topbar nav a[href^='#']"));

    let spyPending = false;
    function updateScrollSpy() {
      spyPending = false;
      if (!tldrEl) return;

      const tldrTopDoc = tldrEl.getBoundingClientRect().top + window.scrollY;
      const inArticle = window.scrollY >= tldrTopDoc - window.innerHeight * 0.42;

      if (sideToc) sideToc.classList.toggle("visible", inArticle);
      if (readProg) readProg.classList.toggle("visible", inArticle);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight - (tldrTopDoc - 68));
      const readRatio = Math.max(0, Math.min(1, (window.scrollY - (tldrTopDoc - 68)) / maxScroll));
      const pctInt = Math.round(readRatio * 100);
      if (sidePct) sidePct.textContent = `${pctInt}%`;
      if (sideBar) sideBar.style.width = `${(readRatio * 100).toFixed(1)}%`;
      if (readProgFill) readProgFill.style.width = `${(readRatio * 100).toFixed(1)}%`;

      // Determine active section by viewport anchor (140px from top)
      let activeId = secEls[0] ? secEls[0].id : "tldr";
      const anchor = 150;
      for (let i = 0; i < secEls.length; i++) {
        if (secEls[i].getBoundingClientRect().top <= anchor) {
          activeId = secEls[i].id;
        }
      }
      // If reached very bottom of page, highlight final BibTeX section
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 28) {
        activeId = "bibtex";
      }

      sideLinks.forEach((a) => a.classList.toggle("active", a.dataset.sec === activeId));
      dropLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${activeId}`));
      topNavLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${activeId}`));
    }

    const onSpyScroll = () => {
      if (!spyPending) {
        spyPending = true;
        requestAnimationFrame(updateScrollSpy);
      }
    };
    window.addEventListener("scroll", onSpyScroll, { passive: true });
    window.addEventListener("resize", onSpyScroll, { passive: true });
    updateScrollSpy();
  } catch (e) {
    console.error("scrollSpy:", e);
  }
})();
