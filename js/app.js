(() => {
  "use strict";

  const data = window.BIRTHDAY_DATA;
  if (!data) return;

  const pages = Array.from(document.querySelectorAll(".page"));
  const totalPages = pages.length;
  let currentPage = 0;
  let isTransitioning = false;

  // DOM References
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const navDots = document.getElementById("navDots");
  const pageBadge = document.getElementById("pageBadge");
  const envelopeBtn = document.getElementById("envelopeBtn");
  const envelopeVisual = document.getElementById("envelopeVisual");
  const audioToggle = document.getElementById("audioToggle");
  const audioLabel = document.getElementById("audioLabel");
  const vinylStage = document.getElementById("vinylStage");

  // =========================================================================
  // 0. AUTOMATIC .HEIC / .HEIF SUPPORT (LAZY-LOADED DECODER)
  // =========================================================================
  const heicCache = new Map();
  let heicLibPromise = null;

  function loadHeicDecoder() {
    if (window.heic2any) return Promise.resolve(window.heic2any);
    if (heicLibPromise) return heicLibPromise;

    heicLibPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js";
      script.onload = () => resolve(window.heic2any);
      script.onerror = () => reject(new Error("Failed to load HEIC decoder"));
      document.head.appendChild(script);
    });
    return heicLibPromise;
  }

  function resolveImageSrc(src, applyFn) {
    if (!src) return;
    if (!/\.(heic|heif)(\?.*)?$/i.test(src)) {
      applyFn(src);
      return;
    }

    if (heicCache.has(src)) {
      const cached = heicCache.get(src);
      if (typeof cached === "string") applyFn(cached);
      else cached.then(applyFn).catch(() => {});
      return;
    }

    const conversionPromise = (async () => {
      const [heic2any, response] = await Promise.all([loadHeicDecoder(), fetch(src)]);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const converted = await heic2any({ blob, toType: "image/jpeg", quality: 0.88 });
      const finalBlob = Array.isArray(converted) ? converted[0] : converted;
      const objectUrl = URL.createObjectURL(finalBlob);
      heicCache.set(src, objectUrl);
      return objectUrl;
    })();

    heicCache.set(src, conversionPromise);
    conversionPromise.then(applyFn).catch((err) => {
      console.warn("HEIC decode failed for:", src, err);
    });
  }

  function setImgSrc(imgEl, src) {
    imgEl.decoding = "async";
    resolveImageSrc(src, (resolvedUrl) => {
      imgEl.src = resolvedUrl;
    });
  }

  // =========================================================================
  // 1. HYDRATE CONTENT FROM BIRTHDAY_DATA
  // =========================================================================
  function hydrateContent() {
    // Page 1
    document.getElementById("coverTop").textContent = data.cover.topScript;
    document.getElementById("coverBottom").textContent = data.cover.bottomScript;
    document.getElementById("coverPrompt").textContent = data.cover.prompt;
    const coverImg = document.getElementById("coverPolaroidImg");
    setImgSrc(coverImg, data.cover.polaroidPhoto);
    coverImg.alt = data.cover.polaroidAlt;

    // Page 2
    document.getElementById("letterHeading").textContent = data.letter.heading;
    const letterBody = document.getElementById("letterBody");
    letterBody.innerHTML = "";
    data.letter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });
    const pbImg = document.getElementById("photoboothImg");
    setImgSrc(pbImg, data.letter.photoboothImage);
    pbImg.alt = data.letter.photoboothAlt;
    document.getElementById("chatCaption").textContent = data.letter.chatCaption;

    // Page 3
    document.getElementById("musicScript").textContent = data.music.scriptTitle;
    document.getElementById("musicSerif").textContent = data.music.serifTitle;
    setImgSrc(document.getElementById("musicBgImg"), data.music.backgroundPhoto);

    const trackList = document.getElementById("trackList");
    trackList.innerHTML = "";
    data.music.tracks.forEach((track, idx) => {
      const card = document.createElement("div");
      card.className = `track-card track-card--${track.theme} anim-enter`;
      card.style.setProperty("--delay", `${0.2 + idx * 0.14}s`);
      card.dataset.trackId = track.id;

      const cover = document.createElement("img");
      cover.className = "track-cover";
      setImgSrc(cover, track.cover);
      cover.alt = track.title;

      const meta = document.createElement("div");
      meta.className = "track-meta";
      const title = document.createElement("div");
      title.className = "track-title";
      title.textContent = track.title;
      const artist = document.createElement("div");
      artist.className = "track-artist";
      artist.textContent = `${track.artist} · ${track.duration}`;
      meta.append(title, artist);

      const eq = document.createElement("div");
      eq.className = "eq-bars";
      eq.setAttribute("aria-hidden", "true");
      eq.innerHTML = "<span></span><span></span><span></span>";

      const playBtn = document.createElement("button");
      playBtn.className = "track-play-btn";
      playBtn.type = "button";
      playBtn.setAttribute("aria-label", `Play ${track.title}`);
      playBtn.innerHTML = getPlayIcon();
      playBtn.addEventListener("click", () => toggleTrack(track.id));

      card.append(cover, meta, eq, playBtn);
      trackList.appendChild(card);
    });

    // Page 4
    document.getElementById("reasonsLine1").textContent = data.reasons.titleLine1;
    document.getElementById("reasonsLine2").textContent = data.reasons.titleLine2;
    const reasonsGrid = document.getElementById("reasonsGrid");
    reasonsGrid.innerHTML = "";
    data.reasons.items.forEach((item, idx) => {
      const card = document.createElement("figure");
      card.className = "reason-card anim-enter";
      card.style.setProperty("--delay", `${0.18 + idx * 0.1}s`);

      const photoWrap = document.createElement("div");
      photoWrap.className = "reason-photo-wrap idle-float-slow";
      photoWrap.style.setProperty("--tilt", item.tilt);
      photoWrap.style.animationDelay = `${idx * 0.65}s`;

      const img = document.createElement("img");
      setImgSrc(img, item.photo);
      img.alt = item.caption;
      photoWrap.appendChild(img);

      const cap = document.createElement("figcaption");
      cap.className = "reason-caption";
      cap.textContent = `${item.number} ${item.caption}`;

      card.append(photoWrap, cap);
      reasonsGrid.appendChild(card);
    });

    // Page 5: Birthday Video (YouTube or Local MP4)
    document.getElementById("videoScript").textContent = data.video.scriptTitle;
    document.getElementById("videoSerif").textContent = data.video.serifTitle;
    document.getElementById("videoCaption").textContent = data.video.caption;
    document.getElementById("videoFooter").textContent = data.video.footer;

    const ytFrame = document.getElementById("youtubePlayer");
    const videoEl = document.getElementById("birthdayVideo");
    const videoSource = document.getElementById("birthdayVideoSource");
    const videoFallback = document.getElementById("videoFallback");
    const videoYtLink = document.getElementById("videoYtLink");

    const ytIdMatch = (data.video.youtubeUrl || "").match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/
    );

    if (ytIdMatch) {
      const originParam = window.location.origin.startsWith("http")
        ? `&origin=${encodeURIComponent(window.location.origin)}`
        : "";
      ytFrame.src = `https://www.youtube.com/embed/${ytIdMatch[1]}?rel=0&playsinline=1&enablejsapi=1${originParam}`;
      ytFrame.hidden = false;
      videoEl.hidden = true;
      videoFallback.hidden = true;
      if (videoYtLink) {
        videoYtLink.href = `https://youtu.be/${ytIdMatch[1]}`;
        videoYtLink.hidden = false;
      }
    } else if (data.video.videoSrc) {
      ytFrame.hidden = true;
      videoEl.hidden = false;
      resolveImageSrc(data.video.poster, (resolvedUrl) => {
        videoEl.poster = resolvedUrl;
      });
      videoSource.src = data.video.videoSrc;
      videoEl.load();

      videoEl.addEventListener("error", () => {
        videoFallback.hidden = false;
      });
      videoSource.addEventListener("error", () => {
        videoFallback.hidden = false;
      });
      videoEl.addEventListener("loadeddata", () => {
        videoFallback.hidden = true;
      });
      videoEl.addEventListener("play", () => {
        if (activeTrackId) stopMusic();
      });
    } else {
      ytFrame.hidden = true;
      videoEl.hidden = true;
      videoFallback.hidden = false;
    }

    // Page 6
    setImgSrc(document.getElementById("finaleBgImg"), data.finale.backgroundPhoto);
    document.getElementById("finaleLine1").textContent = data.finale.questionLine1;
    document.getElementById("finaleLine2").textContent = data.finale.questionLine2;
    document.getElementById("btnYes").textContent = data.finale.yesLabel;
    document.getElementById("btnAlt").textContent = data.finale.altLabel;
    document.getElementById("celebrationTitle").textContent = data.finale.celebrationTitle;
    document.getElementById("celebrationMsg").textContent = data.finale.celebrationMessage;
  }

  // =========================================================================
  // 2. AMBIENT PARTICLES & PAGE 4 TWINKLING STARS
  // =========================================================================
  function createAmbientDecorations() {
    const ambientLayer = document.getElementById("ambientLayer");
    const particleCount = window.innerWidth <= 640 ? 7 : 14;
    for (let i = 0; i < particleCount; i += 1) {
      const p = document.createElement("span");
      p.className = "ambient-particle";
      const size = 4 + Math.random() * 7;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${Math.random() * 100}%`;
      p.style.top = `${30 + Math.random() * 70}%`;
      p.style.setProperty("--dur", `${9 + Math.random() * 9}s`);
      p.style.setProperty("--pdelay", `${Math.random() * 8}s`);
      ambientLayer.appendChild(p);
    }

    const starsField = document.getElementById("starsField");
    const starPositions = [
      [12, 18, 22], [28, 12, 32], [47, 15, 18], [68, 14, 28], [86, 20, 20],
      [26, 48, 26], [73, 45, 30], [16, 76, 20], [50, 84, 34], [84, 78, 24]
    ];
    starPositions.forEach(([x, y, size], idx) => {
      const s = document.createElement("span");
      s.className = "star-item";
      s.style.left = `${x}%`;
      s.style.top = `${y}%`;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.setProperty("--sdur", `${3.2 + (idx % 4) * 0.9}s`);
      s.style.setProperty("--sdelay", `${idx * 0.35}s`);
      s.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 1.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7-5.4-4.7 7.1-.6z"/>
        </svg>
      `;
      starsField.appendChild(s);
    });
  }

  // =========================================================================
  // 3. PAGE NAVIGATION & TRANSITIONS
  // =========================================================================
  function buildNavDots() {
    navDots.innerHTML = "";
    for (let i = 0; i < totalPages; i += 1) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `nav-dot${i === 0 ? " is-active" : ""}`;
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `Go to page ${i + 1}`);
      dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
      dot.addEventListener("click", () => goToPage(i));
      navDots.appendChild(dot);
    }
  }

  function updateNavUI() {
    pageBadge.textContent = `${currentPage + 1} / ${totalPages}`;
    prevBtn.disabled = currentPage === 0;
    nextBtn.disabled = currentPage === totalPages - 1;

    Array.from(navDots.children).forEach((dot, idx) => {
      const active = idx === currentPage;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function goToPage(targetIndex) {
    if (isTransitioning || targetIndex === currentPage || targetIndex < 0 || targetIndex >= totalPages) {
      return;
    }
    isTransitioning = true;
    const directionClass = targetIndex > currentPage ? "is-exiting-next" : "is-exiting-prev";
    const oldPage = pages[currentPage];
    const newPage = pages[targetIndex];

    oldPage.classList.remove("is-active");
    oldPage.classList.add(directionClass);

    newPage.classList.remove("is-exiting-next", "is-exiting-prev");
    // Force reflow so staggered entrance replays cleanly
    void newPage.offsetWidth;
    newPage.classList.add("is-active");

    currentPage = targetIndex;
    updateNavUI();

    const videoEl = document.getElementById("birthdayVideo");
    const ytFrame = document.getElementById("youtubePlayer");
    if (currentPage !== 4) {
      if (videoEl && !videoEl.paused) {
        videoEl.pause();
      }
      if (ytFrame && !ytFrame.hidden && ytFrame.contentWindow) {
        ytFrame.contentWindow.postMessage(
          '{"event":"command","func":"pauseVideo","args":""}',
          "*"
        );
      }
    }

    window.setTimeout(() => {
      oldPage.classList.remove(directionClass);
      isTransitioning = false;
    }, 680);
  }

  // Envelope click -> animate open -> go to Page 2
  envelopeBtn.addEventListener("click", () => {
    if (envelopeVisual.classList.contains("is-opening")) return;
    envelopeVisual.classList.add("is-opening");
    window.setTimeout(() => {
      goToPage(1);
      window.setTimeout(() => {
        envelopeVisual.classList.remove("is-opening");
      }, 600);
    }, 650);
  });

  prevBtn.addEventListener("click", () => goToPage(currentPage - 1));
  nextBtn.addEventListener("click", () => goToPage(currentPage + 1));

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") goToPage(currentPage + 1);
    if (e.key === "ArrowLeft") goToPage(currentPage - 1);
  });

  // Touch swipe navigation for Mobile / iPhone
  let touchStartX = 0;
  let touchStartY = 0;
  const bookStage = document.getElementById("bookStage");

  bookStage.addEventListener("touchstart", (e) => {
    const touch = e.changedTouches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  }, { passive: true });

  bookStage.addEventListener("touchend", (e) => {
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) goToPage(currentPage + 1);
      else goToPage(currentPage - 1);
    }
  }, { passive: true });

  // =========================================================================
  // 4. WEB AUDIO GENTLE BIRTHDAY MELODY SYNTHESIZER
  // =========================================================================
  let audioCtx = null;
  let htmlAudio = null;
  let activeTrackId = null;
  let melodyTimer = null;

  // Notes in Hz: Happy Birthday melody
  const BIRTHDAY_MELODY = [
    [261.63, 0.35], [261.63, 0.25], [293.66, 0.55], [261.63, 0.55], [349.23, 0.55], [329.63, 0.9],
    [261.63, 0.35], [261.63, 0.25], [293.66, 0.55], [261.63, 0.55], [392.00, 0.55], [349.23, 0.9],
    [261.63, 0.35], [261.63, 0.25], [523.25, 0.55], [440.00, 0.55], [349.23, 0.55], [329.63, 0.55], [293.66, 0.85],
    [466.16, 0.35], [466.16, 0.25], [440.00, 0.55], [349.23, 0.55], [392.00, 0.55], [349.23, 1.0]
  ];

  // Warm Acoustic Chord Arpeggio for Track 2
  const WARM_MELODY = [
    [261.63, 0.45], [329.63, 0.45], [392.00, 0.45], [493.88, 0.7],
    [220.00, 0.45], [261.63, 0.45], [329.63, 0.45], [392.00, 0.7],
    [174.61, 0.45], [220.00, 0.45], [261.63, 0.45], [349.23, 0.7],
    [196.00, 0.45], [246.94, 0.45], [293.66, 0.45], [392.00, 0.8]
  ];

  function getPlayIcon() {
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
  }

  function getPauseIcon() {
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
  }

  function playNote(freq, duration) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function startMelodyLoop(trackId) {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const sequence = trackId === "track-2" ? WARM_MELODY : BIRTHDAY_MELODY;
    let step = 0;

    function tick() {
      if (activeTrackId !== trackId) return;
      const [freq, dur] = sequence[step];
      playNote(freq, dur);
      step = (step + 1) % sequence.length;
      melodyTimer = window.setTimeout(tick, dur * 1000);
    }

    tick();
  }

  function stopMusic() {
    activeTrackId = null;
    if (melodyTimer) {
      window.clearTimeout(melodyTimer);
      melodyTimer = null;
    }
    if (htmlAudio) {
      htmlAudio.pause();
      htmlAudio.currentTime = 0;
      htmlAudio = null;
    }
    syncMusicUI();
  }

  function toggleTrack(trackId) {
    if (activeTrackId === trackId) {
      stopMusic();
      return;
    }
    stopMusic();
    activeTrackId = trackId;
    syncMusicUI();

    const track = data.music.tracks.find((t) => t.id === trackId);
    if (track && track.audioSrc) {
      htmlAudio = new Audio(track.audioSrc);
      htmlAudio.loop = true;
      htmlAudio.play().catch(() => {
        // Fallback to built-in melody if custom audio fails to load
        htmlAudio = null;
        startMelodyLoop(trackId);
      });
    } else {
      startMelodyLoop(trackId);
    }
  }

  function syncMusicUI() {
    const isPlaying = Boolean(activeTrackId);
    audioToggle.classList.toggle("is-playing", isPlaying);
    audioToggle.setAttribute("aria-pressed", isPlaying ? "true" : "false");
    audioLabel.textContent = isPlaying ? "Music On" : "Music Off";
    vinylStage.classList.toggle("is-fast", isPlaying);

    document.querySelectorAll(".track-card").forEach((card) => {
      const playingThis = card.dataset.trackId === activeTrackId;
      card.classList.toggle("is-playing", playingThis);
      const btn = card.querySelector(".track-play-btn");
      btn.innerHTML = playingThis ? getPauseIcon() : getPlayIcon();
    });
  }

  audioToggle.addEventListener("click", () => {
    if (activeTrackId) {
      stopMusic();
    } else {
      toggleTrack(data.music.tracks[0].id);
    }
  });

  // =========================================================================
  // 5. PAGE 6 FINALE & CONFETTI CELEBRATION
  // =========================================================================
  const btnYes = document.getElementById("btnYes");
  const btnAlt = document.getElementById("btnAlt");
  const finaleReaction = document.getElementById("finaleReaction");
  const finalePromptBox = document.getElementById("finalePromptBox");
  const celebrationCard = document.getElementById("celebrationCard");
  const replayBtn = document.getElementById("replayBtn");

  const altMessages = [
    "Close your eyes, make your sweetest wish...",
    "Candle blown. Now click the cream button.",
    "One more wish? Now tap 'yes, make a wish!'."
  ];
  let altClickCount = 0;

  btnAlt.addEventListener("click", () => {
    finaleReaction.textContent = altMessages[altClickCount % altMessages.length];
    altClickCount += 1;
  });

  btnYes.addEventListener("click", () => {
    finalePromptBox.style.display = "none";
    celebrationCard.hidden = false;
    launchConfetti();
    if (!activeTrackId) {
      toggleTrack(data.music.tracks[0].id);
    }
  });

  replayBtn.addEventListener("click", () => {
    celebrationCard.hidden = true;
    finalePromptBox.style.display = "flex";
    finaleReaction.textContent = "";
    altClickCount = 0;
    goToPage(0);
  });

  function launchConfetti() {
    const canvas = document.getElementById("confettiCanvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#F6EFE6", "#8D1922", "#E6B8A2", "#D4AF37", "#C87E84"];
    const pieces = Array.from({ length: 110 }, () => ({
      x: canvas.width * 0.5 + (Math.random() - 0.5) * 180,
      y: canvas.height * 0.55,
      vx: (Math.random() - 0.5) * 11,
      vy: -6 - Math.random() * 9,
      size: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22
    }));

    let frame = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24; // gravity
        p.vx *= 0.99;
        p.rot += p.vrot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      frame += 1;
      if (frame < 160) {
        requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(draw);
  }

  // =========================================================================
  // INIT
  // =========================================================================
  hydrateContent();
  createAmbientDecorations();
  buildNavDots();
  updateNavUI();
})();
