/* ==========================================================================
   LUXURY WEDDING INVITATION — INTERACTIVE SCRIPT
   Pure Vanilla JavaScript (ES6+, IntersectionObserver, Canvas, Web Audio)
   ========================================================================== */

(() => {
  "use strict";

  /* ========================================================================
     1. CUSTOMIZABLE WEDDING CONFIGURATION
     Update these values to personalize the entire invitation effortlessly.
     ======================================================================== */
  const WEDDING_CONFIG = {
    brideFirst: "Elena",
    brideFull: "Elena Vance",
    groomFirst: "Julian",
    groomFull: "Julian Laurent",
    initials: "E & J",
    monogram: "E&J",
    weddingDateISO: "2027-06-19T16:30:00",
    dateFull: "June 19, 2027",
    dateShort: "June 19, 2027",
    dayOfWeek: "Saturday",
    ceremonyTime: "4:30 PM",
    venueName: "Villa Aurelia Estate",
    venueAddressLines: ["480 Cypress Ridge Road", "Napa Valley, CA 94558"],
    venueCity: "Napa Valley, California",
    googleMapsUrl: "https://maps.google.com/?q=Napa+Valley+California",
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     2. APPLY CONFIGURATION TO DOM PLACEHOLDERS
     ======================================================================== */
  function applyWeddingConfig() {
    document.querySelectorAll("[data-config]").forEach((el) => {
      const key = el.getAttribute("data-config");
      if (key === "venueAddress" && Array.isArray(WEDDING_CONFIG.venueAddressLines)) {
        el.innerHTML = WEDDING_CONFIG.venueAddressLines.join("<br />");
      } else if (Object.prototype.hasOwnProperty.call(WEDDING_CONFIG, key)) {
        el.textContent = WEDDING_CONFIG[key];
      }
    });

    const locationBtn = document.getElementById("view-location-btn");
    if (locationBtn && WEDDING_CONFIG.googleMapsUrl) {
      locationBtn.href = WEDDING_CONFIG.googleMapsUrl;
    }
  }

  /* ========================================================================
     3. GOLDEN PARTICLE ENGINE (CANVAS SPARKLES & AMBIENT DUST)
     ======================================================================== */
  class ParticleEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.particles = [];
      this.ambientTarget = prefersReducedMotion ? 0 : 28;
      this.rafId = null;
      this.width = 0;
      this.height = 0;

      if (this.ctx) {
        this.resize();
        window.addEventListener("resize", () => this.resize());
        this.seedAmbient();
        this.start();
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    createAmbientParticle() {
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.15 - Math.random() * 0.35,
        radius: 1 + Math.random() * 2.1,
        alpha: 0.15 + Math.random() * 0.45,
        twinkleSpeed: 0.015 + Math.random() * 0.025,
        phase: Math.random() * Math.PI * 2,
        isBurst: false,
      };
    }

    seedAmbient() {
      for (let i = 0; i < this.ambientTarget; i += 1) {
        this.particles.push(this.createAmbientParticle());
      }
    }

    setAmbientDensity(count) {
      this.ambientTarget = prefersReducedMotion ? 0 : count;
    }

    /**
     * Emits a golden sparkle burst around (originX, originY).
     * Used when cracking the wax seal, raising the invitation card, and submitting RSVP.
     */
    burst(originX, originY, count = 42, upwardBias = 0) {
      if (!this.ctx || prefersReducedMotion) return;

      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 4.6;
        this.particles.push({
          x: originX + (Math.random() - 0.5) * 14,
          y: originY + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - upwardBias,
          gravity: 0.045,
          drag: 0.975,
          radius: 1.4 + Math.random() * 2.8,
          alpha: 0.95,
          decay: 0.012 + Math.random() * 0.014,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.12,
          isBurst: true,
        });
      }
    }

    start() {
      if (this.rafId) return;
      const tick = () => {
        this.updateAndDraw();
        this.rafId = window.requestAnimationFrame(tick);
      };
      this.rafId = window.requestAnimationFrame(tick);
    }

    updateAndDraw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Maintain target ambient dust count smoothly
      const ambientCount = this.particles.filter((p) => !p.isBurst).length;
      if (ambientCount < this.ambientTarget && Math.random() < 0.25) {
        this.particles.push(this.createAmbientParticle());
      }

      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.phase += p.twinkleSpeed;

        if (p.isBurst) {
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;

          if (p.alpha <= 0.02) {
            this.particles.splice(i, 1);
            continue;
          }
        } else {
          p.x += p.vx + Math.sin(p.phase) * 0.12;
          p.y += p.vy;

          if (p.y < -10) {
            if (ambientCount > this.ambientTarget) {
              this.particles.splice(i, 1);
              continue;
            }
            p.y = this.height + 10;
            p.x = Math.random() * this.width;
          }
          if (p.x < -10) p.x = this.width + 10;
          if (p.x > this.width + 10) p.x = -10;
        }

        const glowAlpha = Math.max(0, Math.min(1, p.alpha * (0.72 + 0.28 * Math.sin(p.phase))));
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.4);
        gradient.addColorStop(0, `rgba(255, 248, 222, ${glowAlpha})`);
        gradient.addColorStop(0.45, `rgba(218, 178, 102, ${glowAlpha * 0.85})`);
        gradient.addColorStop(1, "rgba(197, 160, 89, 0)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* ========================================================================
     4. 3D ENVELOPE OPENING CHOREOGRAPHY
     ======================================================================== */
  function initEnvelopeExperience(particles) {
    const stage = document.getElementById("envelope-stage");
    const flap = document.getElementById("envelope-flap");
    const card = document.getElementById("envelope-card");
    const waxSeal = document.getElementById("wax-seal");
    const textTrigger = document.getElementById("open-text-trigger");
    const mainSite = document.getElementById("main-invitation");
    const siteHeader = document.getElementById("site-header");
    const replayButtons = [
      document.getElementById("replay-envelope-btn"),
      document.getElementById("closing-replay-btn"),
    ].filter(Boolean);

    let isAnimating = false;
    let sequenceTimers = [];

    const clearSequenceTimers = () => {
      sequenceTimers.forEach((id) => window.clearTimeout(id));
      sequenceTimers = [];
    };

    const scheduleStep = (fn, delay) => {
      const id = window.setTimeout(fn, delay);
      sequenceTimers.push(id);
    };

    const finishTransitionToSite = () => {
      document.body.classList.remove("is-locked");
      mainSite.classList.add("is-revealed");
      mainSite.setAttribute("aria-hidden", "false");
      siteHeader.classList.add("is-visible");
      stage.classList.add("is-dismissed");
      particles.setAmbientDensity(12);
      isAnimating = false;
    };

    const openEnvelope = () => {
      if (isAnimating) return;
      isAnimating = true;
      clearSequenceTimers();

      // Respect prefers-reduced-motion with a crisp, gentle cross-fade
      if (prefersReducedMotion) {
        waxSeal.classList.add("is-broken");
        stage.classList.add("is-opening");
        finishTransitionToSite();
        return;
      }

      const sealRect = waxSeal.getBoundingClientRect();
      const sealX = sealRect.left + sealRect.width / 2;
      const sealY = sealRect.top + sealRect.height / 2;

      // Phase 1: Tactile wax seal press
      waxSeal.classList.add("is-pressed");

      // Phase 2: Wax seal hairline fracture + golden sparkle burst
      scheduleStep(() => {
        waxSeal.classList.add("is-cracked");
        particles.burst(sealX, sealY, 48, 0.8);
      }, 170);

      // Phase 3: Wax seal disappears & 3D flap begins rotating open
      scheduleStep(() => {
        waxSeal.classList.remove("is-pressed");
        waxSeal.classList.add("is-broken");
        stage.classList.add("is-opening");
        flap.classList.add("is-open");
      }, 360);

      // Phase 4: Once flap passes 90deg, move its z-layer behind the card
      scheduleStep(() => {
        flap.classList.add("is-behind");
      }, 780);

      // Phase 5: Invitation card smoothly rises out of the envelope pocket
      scheduleStep(() => {
        card.classList.add("is-rising");
        const cardRect = card.getBoundingClientRect();
        particles.burst(
          cardRect.left + cardRect.width / 2,
          cardRect.top + cardRect.height * 0.35,
          30,
          1.4
        );
      }, 860);

      // Phase 6: Card springs forward into focus while envelope body glides away
      scheduleStep(() => {
        card.classList.add("is-popped");
        stage.classList.add("is-body-receding");
      }, 1450);

      // Phase 7: Card expands seamlessly into the main wedding invitation hero
      scheduleStep(() => {
        card.classList.add("is-expanding");
        mainSite.classList.add("is-revealed");
        mainSite.setAttribute("aria-hidden", "false");
      }, 2150);

      scheduleStep(() => {
        finishTransitionToSite();
      }, 2650);
    };

    const resetEnvelope = () => {
      if (isAnimating) return;
      clearSequenceTimers();

      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });

      scheduleStep(() => {
        stage.classList.remove("is-dismissed", "is-opening", "is-body-receding");
        flap.classList.remove("is-open", "is-behind");
        card.classList.remove("is-rising", "is-popped", "is-expanding");
        waxSeal.classList.remove("is-pressed", "is-cracked", "is-broken");
        siteHeader.classList.remove("is-visible");
        mainSite.classList.remove("is-revealed");
        mainSite.setAttribute("aria-hidden", "true");
        document.body.classList.add("is-locked");
        particles.setAmbientDensity(28);
        waxSeal.focus({ preventScroll: true });
      }, window.scrollY > 40 ? 450 : 50);
    };

    waxSeal.addEventListener("click", openEnvelope);
    textTrigger.addEventListener("click", openEnvelope);

    replayButtons.forEach((btn) => {
      btn.addEventListener("click", resetEnvelope);
    });
  }

  /* ========================================================================
     5. SCROLL-TRIGGERED REVEALS, TIMELINE PROGRESS & PARALLAX
     ======================================================================== */
  function initScrollAnimations() {
    const revealEls = document.querySelectorAll(".reveal, .reveal-image");

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.14,
          rootMargin: "0px 0px -45px 0px",
        }
      );

      revealEls.forEach((el) => observer.observe(el));
    }

    // Timeline vertical gold progress fill & lightweight hero parallax
    const timeline = document.getElementById("timeline");
    const timelineProgress = document.getElementById("timeline-progress");
    const parallaxEls = document.querySelectorAll("[data-parallax]");

    let ticking = false;

    const updateScrollEffects = () => {
      ticking = false;

      if (timeline && timelineProgress) {
        const rect = timeline.getBoundingClientRect();
        const viewportCenter = window.innerHeight * 0.62;
        const rawProgress = (viewportCenter - rect.top) / rect.height;
        const clamped = Math.max(0, Math.min(1, rawProgress));
        timelineProgress.style.height = `${(clamped * 100).toFixed(1)}%`;
      }

      if (!prefersReducedMotion && parallaxEls.length > 0) {
        const scrollY = window.scrollY;
        if (scrollY < window.innerHeight * 1.4) {
          parallaxEls.forEach((el) => {
            const speed = parseFloat(el.getAttribute("data-parallax")) || 0;
            const offset = scrollY * speed;
            el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
          });
        }
      }
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateScrollEffects);
        }
      },
      { passive: true }
    );

    updateScrollEffects();
  }

  /* ========================================================================
     6. LIVE WEDDING COUNTDOWN TIMER
     ======================================================================== */
  function initCountdown() {
    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minutesEl = document.getElementById("cd-minutes");
    const secondsEl = document.getElementById("cd-seconds");
    const statusEl = document.getElementById("countdown-status");

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    const targetTime = new Date(WEDDING_CONFIG.weddingDateISO).getTime();

    const updateDigit = (el, newText) => {
      if (el.textContent !== newText) {
        el.textContent = newText;
        if (!prefersReducedMotion) {
          el.classList.remove("is-ticking");
          // Force reflow so the subtle flip animation replays cleanly on changed digits
          void el.offsetWidth;
          el.classList.add("is-ticking");
        }
      }
    };

    const tickCountdown = () => {
      const now = Date.now();
      const diff = targetTime - now;

      if (Number.isNaN(targetTime) || diff <= 0) {
        updateDigit(daysEl, "000");
        updateDigit(hoursEl, "00");
        updateDigit(minutesEl, "00");
        updateDigit(secondsEl, "00");
        if (statusEl) {
          statusEl.textContent = "The Wedding Day Has Arrived — Forever Begins Today";
        }
        return false;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      updateDigit(daysEl, String(days).padStart(3, "0"));
      updateDigit(hoursEl, String(hours).padStart(2, "0"));
      updateDigit(minutesEl, String(minutes).padStart(2, "0"));
      updateDigit(secondsEl, String(seconds).padStart(2, "0"));
      return true;
    };

    if (tickCountdown()) {
      window.setInterval(tickCountdown, 1000);
    }
  }

  /* ========================================================================
     7. WEDDING GALLERY LIGHTBOX
     ======================================================================== */
  function initLightbox() {
    const triggers = Array.from(document.querySelectorAll(".gallery-trigger"));
    const lightbox = document.getElementById("lightbox");
    const backdrop = document.getElementById("lightbox-backdrop");
    const imgEl = document.getElementById("lightbox-img");
    const captionEl = document.getElementById("lightbox-caption");
    const counterEl = document.getElementById("lightbox-counter");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");

    if (!lightbox || triggers.length === 0) return;

    const items = triggers.map((btn) => {
      const img = btn.querySelector("img");
      const cap = btn.querySelector(".gallery-caption");
      return {
        src: img ? img.src : "",
        alt: img ? img.alt : "",
        caption: cap ? cap.textContent.trim() : "",
      };
    });

    let currentIndex = 0;
    let lastFocusedEl = null;
    let touchStartX = 0;

    const renderSlide = (index) => {
      currentIndex = (index + items.length) % items.length;
      const item = items[currentIndex];
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      captionEl.textContent = item.caption;
      counterEl.textContent = `${currentIndex + 1} / ${items.length}`;
    };

    const openLightbox = (index) => {
      lastFocusedEl = document.activeElement;
      renderSlide(index);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    };

    const closeLightbox = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    };

    triggers.forEach((btn, idx) => {
      btn.addEventListener("click", () => openLightbox(idx));
    });

    closeBtn.addEventListener("click", closeLightbox);
    backdrop.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", () => renderSlide(currentIndex - 1));
    nextBtn.addEventListener("click", () => renderSlide(currentIndex + 1));

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") renderSlide(currentIndex - 1);
      if (e.key === "ArrowRight") renderSlide(currentIndex + 1);
    });

    // Touch swipe navigation on mobile
    lightbox.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );

    lightbox.addEventListener(
      "touchend",
      (e) => {
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 45) {
          renderSlide(deltaX > 0 ? currentIndex - 1 : currentIndex + 1);
        }
      },
      { passive: true }
    );
  }

  /* ========================================================================
     8. INTERACTIVE RSVP FORM & VALIDATION
     ======================================================================== */
  function initRsvpForm(particles) {
    const form = document.getElementById("rsvp-form");
    const nameInput = document.getElementById("guest-name");
    const errorName = document.getElementById("error-name");
    const guestCountGroup = document.getElementById("guest-count-group");
    const guestCountInput = document.getElementById("guest-count");
    const decBtn = document.getElementById("guests-dec");
    const incBtn = document.getElementById("guests-inc");
    const messageInput = document.getElementById("guest-message");
    const attendanceRadios = document.querySelectorAll('input[name="attendance"]');

    const confirmationBox = document.getElementById("rsvp-confirmation");
    const confirmTitle = document.getElementById("confirm-title");
    const confirmSummary = document.getElementById("confirm-summary");
    const confirmQuote = document.getElementById("confirm-quote");
    const editBtn = document.getElementById("rsvp-edit-btn");

    if (!form) return;

    const syncStepperState = () => {
      const attendance = form.querySelector('input[name="attendance"]:checked')?.value || "accept";
      const isDeclining = attendance === "decline";
      guestCountGroup.classList.toggle("is-disabled", isDeclining);
      decBtn.disabled = isDeclining || Number(guestCountInput.value) <= 1;
      incBtn.disabled = isDeclining || Number(guestCountInput.value) >= 6;
    };

    attendanceRadios.forEach((radio) => {
      radio.addEventListener("change", syncStepperState);
    });

    decBtn.addEventListener("click", () => {
      const val = Math.max(1, Number(guestCountInput.value) - 1);
      guestCountInput.value = String(val);
      syncStepperState();
    });

    incBtn.addEventListener("click", () => {
      const val = Math.min(6, Number(guestCountInput.value) + 1);
      guestCountInput.value = String(val);
      syncStepperState();
    });

    nameInput.addEventListener("input", () => {
      if (nameInput.value.trim().length >= 2) {
        nameInput.classList.remove("has-error");
        errorName.textContent = "";
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const guestName = nameInput.value.trim();
      const attendance = form.querySelector('input[name="attendance"]:checked')?.value || "accept";
      const guestCount = attendance === "accept" ? Number(guestCountInput.value) : 0;
      const guestNote = messageInput.value.trim();

      if (guestName.length < 2) {
        nameInput.classList.add("has-error");
        errorName.textContent = "Please enter your full name so we may reserve your seat.";
        nameInput.focus();
        return;
      }

      nameInput.classList.remove("has-error");
      errorName.textContent = "";

      if (attendance === "accept") {
        confirmTitle.textContent = `We Cannot Wait to Celebrate With You, ${guestName}`;
        const seatLabel = guestCount === 1 ? "1 guest" : `${guestCount} guests`;
        confirmSummary.textContent =
          `Your attendance for ${seatLabel} on ${WEDDING_CONFIG.dateFull} at ${WEDDING_CONFIG.venueName} has been joyfully recorded.`;
      } else {
        confirmTitle.textContent = `You Will Be Warmly Missed, ${guestName}`;
        confirmSummary.textContent =
          `Thank you for letting us know. We will hold you close in heart as we celebrate on ${WEDDING_CONFIG.dateFull}.`;
      }

      if (guestNote) {
        confirmQuote.textContent = `"${guestNote}"`;
        confirmQuote.hidden = false;
      } else {
        confirmQuote.hidden = true;
      }

      form.hidden = true;
      confirmationBox.hidden = false;

      const boxRect = confirmationBox.getBoundingClientRect();
      particles.burst(boxRect.left + boxRect.width / 2, boxRect.top + 80, 34, 1.0);
    });

    editBtn.addEventListener("click", () => {
      confirmationBox.hidden = true;
      form.hidden = false;
      syncStepperState();
      nameInput.focus();
    });

    syncStepperState();
  }

  /* ========================================================================
     9. BACKGROUND MUSIC CONTROLLER (LOCAL FILE + SOFT AMBIENT FALLBACK)
     ======================================================================== */
  function initAudioController() {
    const audioEl = document.getElementById("bg-music");
    const toggleBtn = document.getElementById("music-toggle-btn");
    const labelEl = toggleBtn ? toggleBtn.querySelector(".music-label") : null;

    if (!toggleBtn) return;

    let isPlaying = false;
    let usingSynthFallback = false;
    let audioCtx = null;
    let synthTimer = null;
    let masterGain = null;

    // Gentle romantic Web Audio API harp/pad chord progression when no local MP3 is supplied yet
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0],  // G6
    ];
    let chordIndex = 0;

    const playArpeggioBar = () => {
      if (!audioCtx || !isPlaying) return;
      const notes = chords[chordIndex % chords.length];
      chordIndex += 1;

      notes.forEach((freq, idx) => {
        const startAt = audioCtx.currentTime + idx * 0.36;
        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startAt);

        noteGain.gain.setValueAtTime(0.0001, startAt);
        noteGain.gain.exponentialRampToValueAtTime(0.08, startAt + 0.18);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.6);

        osc.connect(noteGain);
        noteGain.connect(masterGain);

        osc.start(startAt);
        osc.stop(startAt + 2.7);
      });
    };

    const startSynthFallback = () => {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;

      if (!audioCtx) {
        audioCtx = new AudioContextClass();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.35;
        masterGain.connect(audioCtx.destination);
      }

      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }

      usingSynthFallback = true;
      playArpeggioBar();
      synthTimer = window.setInterval(playArpeggioBar, 2400);
      return true;
    };

    const stopSynthFallback = () => {
      if (synthTimer) {
        window.clearInterval(synthTimer);
        synthTimer = null;
      }
      if (audioCtx && audioCtx.state === "running") {
        audioCtx.suspend();
      }
    };

    const setPlayingUI = (playing) => {
      isPlaying = playing;
      toggleBtn.classList.toggle("is-playing", playing);
      toggleBtn.setAttribute("aria-pressed", String(playing));
      toggleBtn.setAttribute(
        "aria-label",
        playing ? "Pause romantic background music" : "Play romantic background music"
      );
      if (labelEl) {
        labelEl.textContent = playing ? "Playing" : "Music";
      }
    };

    toggleBtn.addEventListener("click", async () => {
      if (isPlaying) {
        if (usingSynthFallback) {
          stopSynthFallback();
        } else if (audioEl) {
          audioEl.pause();
        }
        setPlayingUI(false);
        return;
      }

      // Try local audio file first; fall back cleanly if user hasn't added an MP3 yet
      if (audioEl && !usingSynthFallback) {
        try {
          audioEl.volume = 0.45;
          await audioEl.play();
          setPlayingUI(true);
          return;
        } catch {
          // Local audio file missing or unsupported — seamlessly engage ambient synth
        }
      }

      if (startSynthFallback()) {
        setPlayingUI(true);
      }
    });
  }

  /* ========================================================================
     10. INITIALIZE APPLICATION
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    applyWeddingConfig();
    const particleCanvas = document.getElementById("particle-canvas");
    const particles = new ParticleEngine(particleCanvas);

    initEnvelopeExperience(particles);
    initScrollAnimations();
    initCountdown();
    initLightbox();
    initRsvpForm(particles);
    initAudioController();
  });
})();
