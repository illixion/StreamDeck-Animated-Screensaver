(() => {
  const MODELS = {
    standard: {
      cols: 5,
      rows: 3,
      templateId: "91EBCF7F-C727-43EF-BE2F-58EE5B617867",
      label: "Standard (5×3)",
    },
    xl: {
      cols: 8,
      rows: 4,
      templateId: "91EBCF7F-C727-43EF-BE2F-58EE5B617868",
      label: "XL (8×4)",
    },
  };

  const PROFILE_DIR_ID = "CS3KF237953I337M0QTB32DD3KZ";
  const PAGE_ID = "67074788-6749-4721-8cf6-06bab189ad1d";
  const FFMPEG_CORE_BASE = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
  const FFMPEG_CORE_MT_BASE = "https://unpkg.com/@ffmpeg/core-mt@0.12.6/dist/umd";

  // DOM references
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const dropzonePrompt = document.getElementById("dropzone-prompt");
  const previewWrapper = document.getElementById("preview-wrapper");
  const videoPreview = document.getElementById("video-preview");
  const imagePreview = document.getElementById("image-preview");
  const gridOverlay = document.getElementById("grid-overlay");
  const fileNameEl = document.getElementById("file-name");
  const fileDimsEl = document.getElementById("file-dims");
  const changeFileBtn = document.getElementById("change-file-btn");
  const profileNameInput = document.getElementById("profile-name");
  const modelButtons = document.querySelectorAll("[data-model]");
  const outputModeButtons = document.querySelectorAll("[data-output-mode]");
  const alterPanel = document.getElementById("alter-panel");
  const alterDropzone = document.getElementById("alter-dropzone");
  const alterFileInput = document.getElementById("alter-file-input");
  const alterSelectors = document.getElementById("alter-selectors");
  const alterProfileSelect = document.getElementById("alter-profile-select");
  const alterPageSelect = document.getElementById("alter-page-select");
  const alterOverlayIconsCheckbox = document.getElementById("alter-overlay-icons");
  const alterStatus = document.getElementById("alter-status");
  const controlsGrid = document.querySelector(".controls-grid");
  const profileNameField = document.getElementById("profile-name-field");
  const returnSection = document.getElementById("return-section");
  const targetModeButtons = document.querySelectorAll("[data-target-mode]");
  const nextProfileTip = document.getElementById("next-profile-tip");
  const targetProfilePanel = document.getElementById("target-profile-panel");
  const targetDropzone = document.getElementById("target-dropzone");
  const targetFileInput = document.getElementById("target-file-input");
  const targetPickerRow = document.getElementById("target-picker-row");
  const targetProfileSelect = document.getElementById("target-profile-select");
  const targetStatus = document.getElementById("target-status");
  const targetUuidInput = document.getElementById("target-uuid-input");
  const targetPageInput = document.getElementById("target-page-input");
  const gapInput = document.getElementById("gap-input");
  const gapValue = document.getElementById("gap-value");
  const zoomInput = document.getElementById("zoom-input");
  const zoomValue = document.getElementById("zoom-value");
  const fitModeSelect = document.getElementById("fit-mode-select");
  const resetCropBtn = document.getElementById("reset-crop-btn");
  const deckChassis = document.getElementById("deck-chassis");
  const deckPreviewSection = document.getElementById("deck-preview-section");
  const deckGrid = document.getElementById("deck-grid");
  const keyEditorTitle = document.getElementById("key-editor-title");
  const keyEditorSubtitle = document.getElementById("key-editor-subtitle");
  const keyEditorControls = document.getElementById("key-editor-controls");
  const keyEditorStates = document.getElementById("key-editor-states");
  const keyIconInput = document.getElementById("key-icon-input");
  const keyUploadIconBtn = document.getElementById("key-upload-icon-btn");
  const keyRestoreIconBtn = document.getElementById("key-restore-icon-btn");
  const keyRemoveIconBtn = document.getElementById("key-remove-icon-btn");
  const playPauseBtn = document.getElementById("play-pause-btn");
  const fpsInput = document.getElementById("fps-input");
  const fpsValue = document.getElementById("fps-value");
  const qualityInput = document.getElementById("quality-input");
  const qualityValue = document.getElementById("quality-value");
  const generateBtn = document.getElementById("generate-btn");
  const statusArea = document.getElementById("status-area");
  const statusText = document.getElementById("status-text");
  const statusPct = document.getElementById("status-pct");
  const progressBar = document.getElementById("progress-bar");
  const ffmpegLog = document.getElementById("ffmpeg-log");
  const errorBox = document.getElementById("error-box");
  const resultCard = document.getElementById("result-card");
  const downloadBtn = document.getElementById("download-btn");
  const downloadBtnLabel = document.getElementById("download-btn-label");

  const STORAGE_KEY = "sd-screensaver-target-profile";
  let selectedFile = null;
  let isImageFile = false;
  let videoWidth = 0;
  let videoHeight = 0;
  let userPaused = false;
  let trimStart = 0;
  let trimEnd = 0;
  let videoDuration = 0;
  const $ = (id) => document.getElementById(id);
  const trimSection = $("trim-section");
  let videoObjectUrl = null;
  let previewObjectUrl = null;
  let selectedModel = "standard";
  let outputMode = "new"; // "new" | "alter"
  let alterArchiveFile = null;
  let alterProfiles = [];
  const META_DIR = "_sd_screensaver";
  let selectedAlterProfile = null;
  let selectedAlterPage = null;
  let alterOverlayMap = new Map();
  let alterOverlayUrls = [];
  let customKeyOverlays = new Map();
  let selectedKeyCoord = null;
  let selectedKeyStateIdx = 0;
  let targetMode = "next";
  let discoveredProfiles = [];
  let deckKeyCanvases = [];
  let previewRafId = null;
  let fitMode = "fill"; // "fill" (aspect-preserving cover) | "stretch"
  let cropZoom = 1;
  let panX = 0; // -1 to 1 normalized within available pan room
  let panY = 0; // -1 to 1 normalized within available pan room
  let isDraggingDeck = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartPanX = 0;
  let dragStartPanY = 0;
  let ffmpeg = null;
  let isBusy = false;
  let generatedBlob = null;
  let generatedFileName = "screensaver.streamDeckProfile";
  let tileObjectUrls = [];

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  function showError(message) {
    console.error("[StreamDeck Screensaver]", message);
    statusArea.classList.add("hidden");
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
  }

  window.addEventListener("error", (e) => {
    if (e && e.message) showError(`Unexpected error: ${e.message}`);
  });

  window.addEventListener("unhandledrejection", (e) => {
    const reason = e && e.reason;
    const msg = reason && reason.message ? reason.message : String(reason || "Unknown error");
    showError(`Unexpected error: ${msg}`);
    isBusy = false;
    updateGenerateButtonState();
  });

  function clearError() {
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
  }

  function setStatus(text, pct) {
    statusArea.classList.remove("hidden");
    statusText.textContent = text;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    statusPct.textContent = `${clamped}%`;
    progressBar.style.width = `${clamped}%`;
  }

  function appendLog(line) {
    ffmpegLog.textContent += `${line}\n`;
    ffmpegLog.scrollTop = ffmpegLog.scrollHeight;
  }

  function clearTileUrls() {
    for (const url of tileObjectUrls) {
      URL.revokeObjectURL(url);
    }
    tileObjectUrls = [];
  }

  function getActivePreviewEl() {
    return isImageFile ? imagePreview : videoPreview;
  }

  function getCropViewport() {
    const { cols, rows } = MODELS[selectedModel];
    let baseW = videoWidth;
    let baseH = videoHeight;

    if (fitMode === "fill") {
      // Match the physical Stream Deck aspect ratio (cols : rows) with cover semantics
      const deckAspect = cols / rows;
      const srcAspect = videoWidth / videoHeight;
      if (srcAspect > deckAspect) {
        baseW = videoHeight * deckAspect;
        baseH = videoHeight;
      } else {
        baseW = videoWidth;
        baseH = videoWidth / deckAspect;
      }
    }

    const viewW = baseW / cropZoom;
    const viewH = baseH / cropZoom;
    const maxPanX = (videoWidth - viewW) / 2;
    const maxPanY = (videoHeight - viewH) / 2;
    const clampedPanX = Math.max(-1, Math.min(1, panX));
    const clampedPanY = Math.max(-1, Math.min(1, panY));
    const viewX = maxPanX * (1 + clampedPanX);
    const viewY = maxPanY * (1 + clampedPanY);
    return { viewX, viewY, viewW, viewH };
  }

  function drawGridOverlay() {
    if (!videoWidth || !videoHeight) return;
    const rect = getActivePreviewEl().getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (gridOverlay.width !== w || gridOverlay.height !== h) {
      gridOverlay.width = w;
      gridOverlay.height = h;
    }

    const ctx = gridOverlay.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    const { cols, rows } = MODELS[selectedModel];
    const gapFraction = Number(gapInput.value) / 100;
    const { viewX, viewY, viewW, viewH } = getCropViewport();
    const scaleX = w / videoWidth;
    const scaleY = h / videoHeight;
    const cellW = (viewW / cols) * scaleX;
    const cellH = (viewH / rows) * scaleY;
    const offsetX = viewX * scaleX;
    const offsetY = viewY * scaleY;
    const skipW = cellW * gapFraction;
    const skipH = cellH * gapFraction;

    // Darken bezel margins and cropped-out area outside each key
    ctx.fillStyle = "rgba(12, 14, 20, 0.58)";
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = offsetX + i * cellW + skipW;
        const y = offsetY + j * cellH + skipH;
        const cw = cellW - 2 * skipW;
        const ch = cellH - 2 * skipH;
        ctx.rect(x, y, cw, ch);
      }
    }
    ctx.fill("evenodd");

    // Outline each key crop box
    ctx.strokeStyle = "rgba(108, 140, 255, 0.9)";
    ctx.lineWidth = Math.max(1, 1.5 * dpr);
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = offsetX + i * cellW + skipW;
        const y = offsetY + j * cellH + skipH;
        const cw = cellW - 2 * skipW;
        const ch = cellH - 2 * skipH;
        ctx.strokeRect(x, y, cw, ch);
      }
    }
  }

  function updateDeckGridGap() {
    const { cols } = MODELS[selectedModel];
    // Physical Stream Deck key spacing is fixed hardware (12.5% per side = 25% bezel gap).
    // Adjusting the crop margin slider changes only the image crop, never the hardware layout.
    const physicalGapPerSide = 0.125;
    const gapRatio = (2 * physicalGapPerSide) / (1 - 2 * physicalGapPerSide);
    const totalUnits = cols + (cols - 1) * gapRatio;
    const gapPct = totalUnits > 0 ? (gapRatio / totalUnits) * 100 : 0;
    const gridWidth = deckGrid.clientWidth || 660;
    const gapPx = (gapPct / 100) * gridWidth;
    deckGrid.style.columnGap = `${gapPx}px`;
    deckGrid.style.rowGap = `${gapPx}px`;
  }

  function rebuildDeckPreviewGrid() {
    const { cols, rows } = MODELS[selectedModel];
    deckGrid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    deckGrid.innerHTML = "";
    deckKeyCanvases = [];

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const keyEl = document.createElement("div");
        keyEl.className = "deck-key";
        keyEl.dataset.col = String(i);
        keyEl.dataset.row = String(j);
        keyEl.addEventListener("dragenter", (e) => {
          if (e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes("Files")) {
            e.preventDefault();
            e.stopPropagation();
            keyEl.classList.add("is-drop-target");
          }
        });
        keyEl.addEventListener("dragover", (e) => {
          if (e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes("Files")) {
            e.preventDefault();
            e.stopPropagation();
            keyEl.classList.add("is-drop-target");
          }
        });
        keyEl.addEventListener("dragleave", () => {
          keyEl.classList.remove("is-drop-target");
        });
        keyEl.addEventListener("drop", (e) => {
          keyEl.classList.remove("is-drop-target");
          const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (!file) return;
          e.preventDefault();
          e.stopPropagation();
          if (isStreamDeckArchiveFile(file)) {
            if (outputMode === "alter") handleAlterArchive(file);
            return;
          }
          if (!isImageUpload(file) && !file.name.toLowerCase().endsWith(".svg")) {
            showError("Drop an image file (PNG, SVG, WebP, JPG, GIF) to attach it as a key icon.");
            return;
          }
          const sameKey = selectedKeyCoord && selectedKeyCoord.i === i && selectedKeyCoord.j === j;
          const targetState = sameKey ? selectedKeyStateIdx : 0;
          selectDeckKey(i, j, targetState);
          attachCustomIconFile(i, j, targetState, file);
        });
        const canvas = document.createElement("canvas");
        canvas.width = 144;
        canvas.height = 144;
        keyEl.appendChild(canvas);
        deckGrid.appendChild(keyEl);
        deckKeyCanvases.push({ i, j, keyEl, canvas, ctx: canvas.getContext("2d") });
      }
    }
    updateDeckGridGap();
    syncDeckKeyStates();
    updateKeyEditorUI();
  }

  function renderDeckPreviewFrame() {
    if (!videoWidth || !videoHeight) return;
    const sourceEl = getActivePreviewEl();
    if (!isImageFile && videoPreview.readyState < 2) return;
    if (isImageFile && !imagePreview.complete) return;
    const { cols, rows } = MODELS[selectedModel];
    const gapFraction = Number(gapInput.value) / 100;
    const { viewX, viewY, viewW, viewH } = getCropViewport();
    const cellWidth = viewW / cols;
    const cellHeight = viewH / rows;
    const skipWidth = cellWidth * gapFraction;
    const skipHeight = cellHeight * gapFraction;
    const cropWidth = Math.max(2, cellWidth - 2 * skipWidth);
    const cropHeight = Math.max(2, cellHeight - 2 * skipHeight);

    for (const { i, j, canvas, ctx } of deckKeyCanvases) {
      const sx = viewX + i * cellWidth + skipWidth;
      const sy = viewY + j * cellHeight + skipHeight;
      // In "fill" mode, the viewport already matches the deck aspect ratio so every cell is square.
      // In "stretch" mode, intentionally fill the full square key.
      ctx.drawImage(sourceEl, sx, sy, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);

      const overlay = getPreviewOverlay(i, j);
      if (overlay && overlay.img) {
        ctx.drawImage(overlay.img, 0, 0, canvas.width, canvas.height);
      }
    }
  }

  function startDeckPreviewLoop() {
    if (previewRafId !== null) cancelAnimationFrame(previewRafId);
    const tick = () => {
      if (!isImageFile && videoDuration > 0 && !videoPreview.paused && !videoPreview.ended &&
          (videoPreview.currentTime >= trimEnd || videoPreview.currentTime < trimStart - 0.05)) {
        videoPreview.currentTime = trimStart;
      }
      if (!isImageFile && !userPaused && videoPreview.paused && videoPreview.readyState >= 2) {
        videoPreview.currentTime = trimStart;
        videoPreview.play().catch(() => {});
      }
      renderDeckPreviewFrame();
      previewRafId = requestAnimationFrame(tick);
    };
    previewRafId = requestAnimationFrame(tick);
  }

  function stripExtension(name) {
    const idx = name.lastIndexOf(".");
    return idx > 0 ? name.slice(0, idx) : name;
  }

  function getRawExtension(name) {
    const idx = name.lastIndexOf(".");
    return idx > 0 ? name.slice(idx + 1) : "";
  }

  function getExtension(name) {
    return getRawExtension(name).toLowerCase() || "mp4";
  }

  function sanitizeFilename(name) {
    return name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim() || "screensaver";
  }

  const VIDEO_MIME_BY_EXT = {
    mp4: "video/mp4",
    m4v: "video/mp4",
    webm: "video/webm",
    mov: "video/quicktime",
    ogv: "video/ogg",
    ogg: "video/ogg",
    mkv: "video/x-matroska",
    avi: "video/x-msvideo",
  };

  function getEffectiveMimeType(file) {
    if (file.type) return file.type;
    const ext = getExtension(file.name);
    return VIDEO_MIME_BY_EXT[ext] || "";
  }

  function createTypedObjectUrl(file) {
    if (file.type) return URL.createObjectURL(file);
    const inferred = getEffectiveMimeType(file);
    if (inferred) return URL.createObjectURL(new Blob([file], { type: inferred }));
    return URL.createObjectURL(file);
  }

  function isStreamDeckArchiveFile(file) {
    const ext = getRawExtension(file.name).toLowerCase();
    return ext === "streamdeckprofile" || ext === "streamdeckprofilesbackup";
  }

  function isImageUpload(file) {
    if (file.type && file.type.startsWith("image/")) return true;
    const ext = getExtension(file.name);
    return ["gif", "png", "jpg", "jpeg", "webp", "bmp"].includes(ext);
  }

  // ---- Video preview loading, with ffmpeg.wasm fallback -------------------

  function browserMayPlay(file) {
    const type = getEffectiveMimeType(file);
    if (type && !videoPreview.canPlayType(type)) return false;
    return true;
  }

  // Safari can report metadata for WebM yet render only black frames.
  function frameLooksBlack() {
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 16;
      const cx = c.getContext("2d", { willReadFrequently: true });
      cx.drawImage(videoPreview, 0, 0, 16, 16);
      const d = cx.getImageData(0, 0, 16, 16).data;
      for (let k = 0; k < d.length; k += 4) {
        if (d[k] > 8 || d[k + 1] > 8 || d[k + 2] > 8) return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function waitForMediaEvent(el, eventName, timeoutMs, settleMs = 0) {
    return new Promise((res) => {
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        el.removeEventListener(eventName, onEvent);
        if (settleMs > 0) setTimeout(res, settleMs);
        else res();
      };
      const onEvent = () => finish();
      const timer = setTimeout(finish, timeoutMs);
      el.addEventListener(eventName, onEvent, { once: true });
    });
  }

  async function anyFrameVisible() {
    const dur = Number.isFinite(videoPreview.duration) ? videoPreview.duration : 0;
    if (!dur) return false;
    for (const f of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85]) {
      const targetTime = dur * f;
      if (Math.abs(videoPreview.currentTime - targetTime) > 0.01) {
        const wait = waitForMediaEvent(videoPreview, "seeked", 1000, 80);
        videoPreview.currentTime = targetTime;
        await wait;
      }
      if (!frameLooksBlack()) return true;
    }
    return false;
  }

  function lastLogLine() {
    const lines = ffmpegLog.textContent.trim().split("\n").filter(Boolean);
    return lines.length ? lines[lines.length - 1] : "";
  }

  function resetFFmpegIfAborted(detail) {
    if (!ffmpeg) return;
    if (!detail || /aborted|out of memory|unreachable/i.test(detail)) {
      try {
        if (typeof ffmpeg.terminate === "function") ffmpeg.terminate();
      } catch {
        // Ignore terminate errors
      }
      ffmpeg = null;
    }
  }

  // Re-encode to H.264 MP4 with ffmpeg.wasm so any browser can preview it.
  async function transcodeForPreview(file, token) {
    const ff = await ensureFFmpeg();
    const { fetchFile } = window.FFmpegUtil;
    const inName = `preview_in.${getExtension(file.name) || "bin"}`;
    const outName = "preview_out.mp4";
    await ff.writeFile(inName, await fetchFile(file));
    setStatus("Your browser can't play this video; converting a preview with ffmpeg…", 5);
    const onProgress = ({ progress }) => {
      if (progress >= 0 && progress <= 1) setStatus("Converting preview with ffmpeg…", 5 + progress * 90);
    };
    ff.on("progress", onProgress);
    try {
      const rc = await ff.exec([
        "-i", inName, "-an", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "28",
        "-pix_fmt", "yuv420p", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-movflags", "+faststart", "-y", outName,
      ]);
      if (rc !== 0) {
        const detail = lastLogLine();
        resetFFmpegIfAborted(detail);
        throw new Error(`ffmpeg preview transcode exited with code ${rc}${detail ? `: ${detail}` : ""}`);
      }
      const data = await ff.readFile(outName);
      if (token !== previewToken) return null;
      return URL.createObjectURL(new Blob([data], { type: "video/mp4" }));
    } catch (err) {
      resetFFmpegIfAborted(err && err.message ? err.message : "");
      throw err;
    } finally {
      ff.off("progress", onProgress);
      await ff.deleteFile(inName).catch(() => {});
      await ff.deleteFile(outName).catch(() => {});
    }
  }

  let previewToken = 0;

  function resetVideoElement() {
    videoPreview.onloadedmetadata = null;
    videoPreview.onloadeddata = null;
    videoPreview.onerror = null;
    videoPreview.pause();
    videoPreview.removeAttribute("src");
    videoPreview.load();
  }

  async function fallbackVideoPreview(file) {
    const token = ++previewToken;
    resetVideoElement();
    fileDimsEl.textContent = "Converting preview with ffmpeg…";
    try {
      const url = await transcodeForPreview(file, token);
      if (!url) return;
      loadVideoPreview(file, url, true);
    } catch (err) {
      console.error(err);
      fileDimsEl.textContent = "Preview unavailable";
      showError(`Could not decode this video, even with ffmpeg: ${err && err.message ? err.message : err}`);
    }
  }

  function loadVideoPreview(file, url, isFallback) {
    const token = isFallback ? previewToken : ++previewToken;
    if (isFallback) {
      if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = url;
    } else if (!browserMayPlay(file)) {
      fallbackVideoPreview(file);
      return;
    }

    resetVideoElement();
    videoPreview.preload = "auto";

    let handled = false;
    const timeoutMs = isFallback ? 12000 : 3000;
    const loadTimeout = setTimeout(() => {
      if (token !== previewToken || handled) return;
      handled = true;
      if (!isFallback) return fallbackVideoPreview(file);
      fileDimsEl.textContent = "Preview timed out";
      showError("Timed out waiting for the browser to decode this video.");
    }, timeoutMs);

    videoPreview.onloadedmetadata = () => {
      if (token !== previewToken) return;
      videoWidth = videoPreview.videoWidth;
      videoHeight = videoPreview.videoHeight;
      if (!videoWidth || !videoHeight) {
        handled = true;
        clearTimeout(loadTimeout);
        if (!isFallback) return fallbackVideoPreview(file);
        fileDimsEl.textContent = "Could not read video dimensions";
        showError("This file does not appear to be a readable video.");
        return;
      }
      fileDimsEl.textContent = `${videoWidth} × ${videoHeight} px`;
    };

    videoPreview.onloadeddata = () => {
      if (token !== previewToken || handled) return;
      handled = true;
      clearTimeout(loadTimeout);
      if (!isFallback) {
        // Wait for a decoded frame, then check it isn't all black.
        // Safari may never fire the frame callback, so also use a timeout.
        let done = false;
        const check = () => {
          if (done || token !== previewToken) return;
          done = true;
          videoPreview.pause();
          if (!frameLooksBlack()) return startPreview();
          // Black first frame may just be a fade-in: sample later positions
          // and only fall back if every sample is black.
          anyFrameVisible()
            .then((visible) => {
              if (token !== previewToken) return;
              if (visible) startPreview();
              else fallbackVideoPreview(file);
            })
            .catch((err) => {
              if (token !== previewToken) return;
              console.error(err);
              fallbackVideoPreview(file);
            });
        };
        videoPreview.muted = true;
        videoPreview.play().catch(() => {});
        if (videoPreview.requestVideoFrameCallback) {
          videoPreview.requestVideoFrameCallback(check);
        }
        setTimeout(check, 1500);
      } else {
        startPreview();
      }
    };

    videoPreview.onerror = () => {
      if (token !== previewToken || handled) return;
      handled = true;
      clearTimeout(loadTimeout);
      if (!isFallback) return fallbackVideoPreview(file);
      fileDimsEl.textContent = "Preview unavailable";
      showError("Your browser could not decode this video format to preview it.");
    };

    videoPreview.src = url;
  }

  function startPreview() {
    updateGenerateButtonState();
    statusArea.classList.add("hidden");
    deckPreviewSection.classList.remove("hidden");
    rebuildDeckPreviewGrid();
    drawGridOverlay();
    renderDeckPreviewFrame();
    userPaused = false;
    videoPreview.playbackRate = playbackSpeed;
    initTrim();
    videoPreview.currentTime = trimStart;
    videoPreview.play().catch(() => {});
    playPauseBtn.textContent = "Pause";
    startDeckPreviewLoop();
  }

  function handleFile(file) {
    if (!file) return;
    if (isStreamDeckArchiveFile(file)) {
      if (outputMode === "alter") {
        handleAlterArchive(file);
      } else {
        showError(
          `"${file.name}" is a Stream Deck archive. Switch Output Mode to "Alter existing profile / backup" to edit it, or drop a video/image here.`
        );
      }
      return;
    }
    clearError();
    resultCard.classList.add("hidden");
    generateBtn.classList.remove("is-secondary");
    selectedFile = file;
    // GIFs are treated as video so they can be trimmed (previewed via ffmpeg).
    isImageFile = isImageUpload(file) && !isGifFile(file);
    trimSection.classList.add("hidden");

    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    videoObjectUrl = createTypedObjectUrl(file);

    fileNameEl.textContent = file.name;
    fileDimsEl.textContent = "Loading metadata…";
    profileNameInput.value = stripExtension(file.name);

    dropzonePrompt.classList.add("hidden");
    previewWrapper.classList.remove("hidden");
    dropzone.classList.add("has-file");
    updateGenerateButtonState();

    if (isImageFile) {
      videoPreview.pause();
      videoPreview.removeAttribute("src");
      videoPreview.classList.add("hidden");
      imagePreview.classList.remove("hidden");
      playPauseBtn.classList.add("hidden");

      imagePreview.onload = () => {
        videoWidth = imagePreview.naturalWidth;
        videoHeight = imagePreview.naturalHeight;
        if (!videoWidth || !videoHeight) {
          fileDimsEl.textContent = "Could not read image dimensions";
          showError("This file does not appear to be a readable image in your browser.");
          return;
        }
        fileDimsEl.textContent = `${videoWidth} × ${videoHeight} px`;
        updateGenerateButtonState();
        deckPreviewSection.classList.remove("hidden");
        rebuildDeckPreviewGrid();
        drawGridOverlay();
        renderDeckPreviewFrame();
        startDeckPreviewLoop();
      };

      imagePreview.onerror = () => {
        fileDimsEl.textContent = "Preview unavailable";
        showError("Your browser could not decode this image format to preview it.");
      };

      imagePreview.src = videoObjectUrl;
    } else {
      imagePreview.removeAttribute("src");
      imagePreview.classList.add("hidden");
      videoPreview.classList.remove("hidden");
      playPauseBtn.classList.remove("hidden");

      loadVideoPreview(file, videoObjectUrl, false);
    }
  }

  function buildRootManifest(profileName) {
    return JSON.stringify(
      {
        Device: {
          Model: "20GBA9901",
          UUID: "",
        },
        Name: profileName,
        Pages: {
          Current: PAGE_ID,
          Pages: [PAGE_ID],
        },
        Version: "2.0",
      },
      null,
      4
    );
  }

  function buildPageManifest(cols, rows, targetProfileUUID, targetPageIndex) {
    const actions = {};
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        actions[`${i},${j}`] = {
          ActionID: uuid(),
          LinkedTitle: true,
          Name: "Switch Profile",
          Settings: {
            DeviceUUID: "",
            PageIndex: targetPageIndex,
            ProfileUUID: targetProfileUUID,
          },
          State: 0,
          States: [
            {
              Image: `Images/segment_${i}_${j}.webp`,
            },
          ],
          UUID: "com.elgato.streamdeck.profile.rotate",
        };
      }
    }

    return JSON.stringify(
      {
        Controllers: [
          {
            Actions: actions,
            Type: "Keypad",
          },
        ],
        Icon: "",
        Name: "",
      },
      null,
      2
    );
  }

  async function ensureFFmpeg() {
    if (ffmpeg) return ffmpeg;
    if (!window.FFmpegWASM || !window.FFmpegUtil) {
      throw new Error("ffmpeg.wasm failed to load. Check your network connection or ad blocker.");
    }

    setStatus("Loading ffmpeg.wasm (~30 MB, cached after first use)…", 2);
    const { FFmpeg } = window.FFmpegWASM;
    const { toBlobURL } = window.FFmpegUtil;

    const instance = new FFmpeg();
    instance.on("log", ({ message }) => appendLog(message));

    const useMT = Boolean(window.crossOriginIsolated);
    const base = useMT ? FFMPEG_CORE_MT_BASE : FFMPEG_CORE_BASE;
    const coreURL = await toBlobURL(`${base}/ffmpeg-core.js`, "text/javascript");
    const wasmURL = await toBlobURL(`${base}/ffmpeg-core.wasm`, "application/wasm");
    const loadConfig = { coreURL, wasmURL };
    if (useMT) {
      loadConfig.workerURL = await toBlobURL(`${base}/ffmpeg-core.worker.js`, "text/javascript");
    }

    await instance.load(loadConfig);
    ffmpeg = instance;
    return ffmpeg;
  }

  function saveTargetProfile(profileUUID, label, pageIndex) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profileUUID, label: label || "", pageIndex })
      );
    } catch {
      // Ignore storage quota/privacy errors
    }
  }

  function loadSavedTargetProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && saved.profileUUID) {
        targetUuidInput.value = saved.profileUUID;
        targetPageInput.value = Number.isFinite(saved.pageIndex) ? saved.pageIndex : 1;
        const labelText = saved.label ? `${saved.label} (${saved.profileUUID})` : saved.profileUUID;
        targetStatus.textContent = `Remembered: ${labelText}`;
        targetStatus.classList.remove("hidden");
      }
    } catch {
      // Ignore malformed storage
    }
  }

  function applySelectedProfile(profile) {
    if (!profile) return;
    targetUuidInput.value = profile.id;
    targetStatus.textContent = `Selected: ${profile.name} (${profile.id})`;
    targetStatus.classList.remove("hidden");
    saveTargetProfile(profile.id, profile.name, Number(targetPageInput.value) || 1);
  }

  async function handleTargetArchive(file) {
    if (!file) return;
    clearError();
    targetPickerRow.classList.add("hidden");
    targetStatus.classList.add("hidden");
    discoveredProfiles = [];

    try {
      const zip = await JSZip.loadAsync(file);
      const manifestRegex = /(?:^|\/)([0-9A-Fa-f-]{8,})\.sdProfile\/manifest\.json$/;
      const found = [];

      const entries = Object.keys(zip.files).filter((path) => manifestRegex.test(path));
      for (const path of entries) {
        const match = path.match(manifestRegex);
        if (!match) continue;
        const rawId = match[1].toLowerCase();
        if (found.some((p) => p.id === rawId)) continue;

        let name = rawId;
        try {
          const text = await zip.files[path].async("string");
          const parsed = JSON.parse(text);
          if (parsed && typeof parsed.Name === "string" && parsed.Name.trim()) {
            name = parsed.Name.trim();
          }
        } catch {
          // Keep UUID as fallback display name
        }

        found.push({ id: rawId, name });
      }

      if (found.length === 0) {
        showError(
          "No .sdProfile folders were found inside that file. Export a profile or backup from Elgato Stream Deck."
        );
        return;
      }

      // Sort with "Default Profile" first, then alphabetically
      found.sort((a, b) => {
        const aDef = a.name.toLowerCase() === "default profile" ? 0 : 1;
        const bDef = b.name.toLowerCase() === "default profile" ? 0 : 1;
        return aDef - bDef || a.name.localeCompare(b.name);
      });

      discoveredProfiles = found;

      if (found.length === 1) {
        applySelectedProfile(found[0]);
      } else {
        targetProfileSelect.innerHTML = "";
        for (const profile of found) {
          const opt = document.createElement("option");
          opt.value = profile.id;
          opt.textContent = `${profile.name} (${profile.id.slice(0, 8)}…)`;
          targetProfileSelect.appendChild(opt);
        }
        targetPickerRow.classList.remove("hidden");
        applySelectedProfile(found[0]);
      }
    } catch (err) {
      showError(`Could not read Stream Deck archive: ${err && err.message ? err.message : String(err)}`);
    }
  }

  function isGifFile(file) {
    return getExtension(file.name) === "gif" || file.type === "image/gif";
  }

  function isTrimmed() {
    return videoDuration > 0 && (trimStart > 0.005 || trimEnd < videoDuration - 0.005);
  }

  let playbackSpeed = 1;
  const timeline = $("timeline");
  const strip = $("timeline-strip");
  const MIN_LEN = 0.1;
  let thumbToken = 0;

  const pct = (t) => (videoDuration ? (t / videoDuration) * 100 : 0);

  function updateTrimUI() {
    const win = $("timeline-window");
    win.style.left = `${pct(trimStart)}%`;
    win.style.width = `${pct(trimEnd) - pct(trimStart)}%`;
    $("tl-dim-l").style.width = `${pct(trimStart)}%`;
    $("tl-dim-r").style.width = `${100 - pct(trimEnd)}%`;
    syncLoopMode();
    $("trim-readout").textContent =
      `${trimStart.toFixed(2)}s – ${trimEnd.toFixed(2)}s (${(trimEnd - trimStart).toFixed(2)}s)`;
  }

  function updatePlayhead() {
    const t = Math.min(Math.max(videoPreview.currentTime, 0), videoDuration || 0);
    $("timeline-playhead").style.left = `${pct(t)}%`;
    requestAnimationFrame(updatePlayhead);
  }

  async function buildThumbnails() {
    const token = ++thumbToken;
    strip.innerHTML = "";
    const w = timeline.clientWidth || 600;
    const h = timeline.clientHeight || 56;
    const count = Math.max(1, Math.ceil(w / (h * 0.9)));
    const vid = document.createElement("video");
    vid.muted = true;
    vid.preload = "auto";
    vid.playsInline = true;
    // Safari only decodes frames for elements that are in the DOM, so attach
    // it (invisibly) and nudge it with a play/pause before seeking.
    vid.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none";
    document.body.appendChild(vid);
    try {
      vid.src = videoPreview.currentSrc || videoPreview.src;
      await Promise.race([
        waitForMediaEvent(vid, "loadeddata", 5000),
        waitForMediaEvent(vid, "error", 5000),
      ]);
      try { await vid.play(); } catch (e) {}
      vid.pause();
      for (let k = 0; k < count && token === thumbToken; k++) {
        const c = document.createElement("canvas");
        c.width = 96;
        c.height = Math.round(96 * (videoHeight / videoWidth)) || 54;
        c.className = "timeline-thumb";
        strip.appendChild(c);
        const waitSeek = waitForMediaEvent(vid, "seeked", 1000, 60);
        vid.currentTime = ((k + 0.5) / count) * videoDuration;
        await waitSeek;
        try { c.getContext("2d").drawImage(vid, 0, 0, c.width, c.height); } catch (e) {}
      }
    } finally {
      vid.removeAttribute("src");
      vid.load();
      vid.remove();
    }
  }

  function initTrim() {
    videoDuration = Number.isFinite(videoPreview.duration) ? videoPreview.duration : 0;
    if (!videoDuration) return;
    trimStart = 0;
    trimEnd = videoDuration;
    if (pendingMetaRestore) {
      if (Number.isFinite(pendingMetaRestore.trimStart)) {
        trimStart = Math.max(0, Math.min(videoDuration - MIN_LEN, pendingMetaRestore.trimStart));
      }
      if (Number.isFinite(pendingMetaRestore.trimEnd)) {
        trimEnd = Math.max(trimStart + MIN_LEN, Math.min(videoDuration, pendingMetaRestore.trimEnd));
      }
      pendingMetaRestore = null;
    }
    trimSection.classList.remove("hidden");
    updateTrimUI();
    buildThumbnails();
  }

  function timeFromEvent(e) {
    const r = timeline.getBoundingClientRect();
    return Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) * videoDuration;
  }

  function startDrag(kind, e) {
    e.preventDefault();
    e.stopPropagation();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    const grabOffset = kind === "window" ? timeFromEvent(e) - trimStart : 0;
    const len = trimEnd - trimStart;
    const move = (ev) => {
      const t = timeFromEvent(ev);
      if (kind === "start") trimStart = Math.min(Math.max(t, 0), trimEnd - MIN_LEN);
      else if (kind === "end") trimEnd = Math.max(Math.min(t, videoDuration), trimStart + MIN_LEN);
      else {
        trimStart = Math.min(Math.max(t - grabOffset, 0), videoDuration - len);
        trimEnd = trimStart + len;
      }
      updateTrimUI();
      videoPreview.currentTime = kind === "end" ? Math.max(trimStart, trimEnd - 0.05) : trimStart;
    };
    const up = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  }

  $("tl-handle-start").addEventListener("pointerdown", (e) => startDrag("start", e));
  $("tl-handle-end").addEventListener("pointerdown", (e) => startDrag("end", e));
  $("timeline-window").addEventListener("pointerdown", (e) => startDrag("window", e));
  timeline.addEventListener("pointerdown", (e) => {
    if (!videoDuration) return;
    videoPreview.currentTime = Math.min(Math.max(timeFromEvent(e), trimStart), trimEnd);
  });
  window.addEventListener("resize", () => { if (videoDuration) buildThumbnails(); });
  requestAnimationFrame(updatePlayhead);

  $("speed-input").addEventListener("input", (e) => {
    playbackSpeed = Number(e.target.value) || 1;
    $("speed-value").textContent = playbackSpeed.toFixed(2);
    videoPreview.playbackRate = playbackSpeed;
  });

  // Seamless looping: use the native loop when the whole clip loops, and
  // otherwise jump back just before the last frame of the range is passed,
  // using per-frame timestamps instead of coarse animation-frame polling.
  function syncLoopMode() {
    videoPreview.loop = !isTrimmed();
  }

  function watchFrames() {
    if (!videoPreview.requestVideoFrameCallback) return;
    const onFrame = (_now, meta) => {
      if (!isImageFile && videoDuration > 0 && !userPaused && isTrimmed()) {
        const frame = 1 / 30;
        if (meta.mediaTime + frame / Math.max(playbackSpeed, 0.01) >= trimEnd - 0.001 ||
            meta.mediaTime < trimStart - 0.05) {
          videoPreview.currentTime = trimStart;
        }
      }
      videoPreview.requestVideoFrameCallback(onFrame);
    };
    videoPreview.requestVideoFrameCallback(onFrame);
  }
  watchFrames();

  function isStaticImageFile(file) {
    const ext = getExtension(file.name);
    if (ext === "gif" || file.type === "image/gif") return false;
    return isImageUpload(file);
  }

  function renderCanvasToWebpBlob(sourceEl, sx, sy, sw, sh, quality, overlayImg = null) {
    return new Promise((resolve, reject) => {
      const targetW = 144;
      const targetH = fitMode === "stretch" ? 144 : Math.max(1, Math.round((sh / sw) * targetW));
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(sourceEl, sx, sy, sw, sh, 0, 0, targetW, targetH);
      if (overlayImg) {
        ctx.drawImage(overlayImg, 0, 0, targetW, targetH);
      }
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Canvas failed to encode WebP image."));
        },
        "image/webp",
        Math.max(0.1, Math.min(1, quality / 100))
      );
    });
  }

  function inferModelFromDeviceId(deviceModel) {
    if (!deviceModel || typeof deviceModel !== "string") return null;
    const upper = deviceModel.toUpperCase();
    if (upper.startsWith("20GAT")) return "xl";
    if (upper.startsWith("20GBA") || upper.startsWith("20GAA")) return "standard";
    return null;
  }

  function setSelectedModel(modelKey) {
    if (!MODELS[modelKey]) return;
    selectedModel = modelKey;
    modelButtons.forEach((b) => b.classList.toggle("active", b.dataset.model === modelKey));
    drawGridOverlay();
    if (videoWidth && videoHeight) {
      rebuildDeckPreviewGrid();
      renderDeckPreviewFrame();
    }
    if (outputMode === "alter") {
      updateAlterStatus();
    }
    updateGenerateButtonState();
  }

  function getOccupiedCoordsInGrid() {
    if (!selectedAlterPage) return [];
    const { cols, rows } = MODELS[selectedModel];
    return selectedAlterPage.occupiedKeys.filter(
      (k) => k.col >= 0 && k.col < cols && k.row >= 0 && k.row < rows
    );
  }

  function getActiveOccupiedKeySet() {
    if (outputMode !== "alter" || !selectedAlterPage) return null;
    const set = new Set();
    for (const k of getOccupiedCoordsInGrid()) {
      set.add(`${k.col},${k.row}`);
    }
    return set;
  }

  function syncDeckKeyStates() {
    const activeSet = getActiveOccupiedKeySet();
    for (const { i, j, keyEl } of deckKeyCanvases) {
      if (!keyEl) continue;
      keyEl.classList.toggle("is-empty-key", activeSet !== null && !activeSet.has(`${i},${j}`));
    }
  }

  function updateGenerateButtonState(isRegenerate = false) {
    const hasMedia = Boolean(
      selectedFile && (videoWidth || (isImageFile && imagePreview.naturalWidth))
    );
    if (outputMode === "alter") {
      const hasTarget = Boolean(
        alterArchiveFile && selectedAlterPage && getOccupiedCoordsInGrid().length > 0
      );
      generateBtn.disabled = isBusy || !hasMedia || !hasTarget;
      generateBtn.textContent = isRegenerate
        ? "Regenerate updated archive"
        : "Update profile / backup";
    } else {
      generateBtn.disabled = isBusy || !hasMedia;
      generateBtn.textContent = isRegenerate
        ? "Regenerate .streamDeckProfile"
        : "Generate .streamDeckProfile";
    }
  }

  function updateAlterStatus() {
    if (!selectedAlterProfile || !selectedAlterPage) {
      alterStatus.classList.add("hidden");
      return;
    }
    const inGrid = getOccupiedCoordsInGrid();
    const totalOnPage = selectedAlterPage.occupiedKeys.length;
    if (inGrid.length === 0) {
      alterStatus.textContent = `Loaded "${selectedAlterProfile.name}" · ${selectedAlterPage.label} has no Keypad buttons in ${MODELS[selectedModel].label} to update.`;
    } else {
      const summary = inGrid
        .slice(0, 6)
        .map((k) => `${k.col},${k.row} ${k.name}${k.stateCount > 1 ? ` (${k.stateCount} states)` : ""}`)
        .join(", ");
      const more = inGrid.length > 6 ? `, +${inGrid.length - 6} more` : "";
      const skippedNote =
        totalOnPage > inGrid.length ? ` (${totalOnPage - inGrid.length} outside grid)` : "";
      alterStatus.textContent = `Ready: "${selectedAlterProfile.name}" · ${selectedAlterPage.label} · ${inGrid.length} button${inGrid.length === 1 ? "" : "s"} (${summary}${more})${skippedNote}`;
    }
    alterStatus.classList.remove("hidden");
  }

  function populateAlterPages(profile) {
    selectedAlterProfile = profile;
    alterPageSelect.innerHTML = "";
    if (!profile || profile.pages.length === 0) {
      selectedAlterPage = null;
      updateAlterStatus();
      syncDeckKeyStates();
      updateGenerateButtonState();
      return;
    }

    for (const page of profile.pages) {
      const opt = document.createElement("option");
      opt.value = page.id;
      const count = page.occupiedKeys.length;
      opt.textContent = `${page.label} (${count} button${count === 1 ? "" : "s"})`;
      alterPageSelect.appendChild(opt);
    }

    const preferred =
      profile.pages.find((p) => p.occupiedKeys.length > 0) || profile.pages[0];
    alterPageSelect.value = preferred.id;
    selectedAlterPage = preferred;

    const inferred = inferModelFromDeviceId(profile.deviceModel);
    if (inferred && inferred !== selectedModel) {
      setSelectedModel(inferred);
    } else {
      updateAlterStatus();
      syncDeckKeyStates();
      updateGenerateButtonState();
    }
    loadOverlaysForSelectedPage();
  }

  function clearAlterOverlays() {
    for (const url of alterOverlayUrls) {
      URL.revokeObjectURL(url);
    }
    alterOverlayUrls = [];
    alterOverlayMap = new Map();
  }

  function loadImageFromBlob(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Could not decode icon image."));
      };
      img.src = url;
    });
  }

  function findZipEntryCaseInsensitive(zip, targetPath) {
    if (zip.files[targetPath]) return zip.files[targetPath];
    const lower = targetPath.toLowerCase();
    for (const key of Object.keys(zip.files)) {
      if (key.toLowerCase() === lower && !zip.files[key].dir) return zip.files[key];
    }
    return null;
  }

  function getEffectiveOverlay(i, j, stateIdx = 0) {
    const key = `${i},${j}`;
    const customList = customKeyOverlays.get(key);
    const customEntry = customList && customList[stateIdx] ? customList[stateIdx] : null;
    if (customEntry && customEntry.removed) return null;
    if (customEntry && customEntry.custom) return customEntry.custom;
    if (outputMode === "alter" && alterOverlayIconsCheckbox && alterOverlayIconsCheckbox.checked) {
      const orig = alterOverlayMap.get(key);
      if (orig && orig.stateOverlays && orig.stateOverlays[stateIdx]) {
        return orig.stateOverlays[stateIdx];
      }
    }
    return null;
  }

  function getPreviewOverlay(i, j) {
    let stateIdx = 0;
    if (selectedKeyCoord && selectedKeyCoord.i === i && selectedKeyCoord.j === j) {
      stateIdx = selectedKeyStateIdx;
    } else if (outputMode === "alter") {
      const orig = alterOverlayMap.get(`${i},${j}`);
      if (orig && Number.isInteger(orig.activeState)) stateIdx = orig.activeState;
    }
    return getEffectiveOverlay(i, j, stateIdx);
  }

  function getKeyMetaForEditor(i, j) {
    if (outputMode === "alter" && selectedAlterPage) {
      const found = selectedAlterPage.occupiedKeys.find((k) => k.col === i && k.row === j);
      if (found) return found;
    }
    return null;
  }

  function selectDeckKey(i, j, stateIdx = 0) {
    selectedKeyCoord = { i, j };
    const meta = getKeyMetaForEditor(i, j);
    const maxStates = meta && meta.stateCount > 0 ? meta.stateCount : 1;
    selectedKeyStateIdx = Math.max(0, Math.min(stateIdx, maxStates - 1));
    for (const item of deckKeyCanvases) {
      item.keyEl.classList.toggle("is-selected", item.i === i && item.j === j);
    }
    updateKeyEditorUI();
    renderDeckPreviewFrame();
  }

  function updateKeyEditorUI() {
    if (!selectedKeyCoord) {
      keyEditorTitle.textContent = "Click a key to attach or edit its icon";
      keyEditorSubtitle.textContent = "You can also drag & drop an image directly onto any key.";
      keyEditorControls.classList.add("hidden");
      return;
    }
    const { i, j } = selectedKeyCoord;
    const meta = getKeyMetaForEditor(i, j);
    const stateCount = meta && meta.stateCount > 0 ? meta.stateCount : 1;
    const key = `${i},${j}`;

    if (outputMode === "alter" && !meta) {
      keyEditorTitle.textContent = `Key (${i},${j}) · Empty slot`;
      keyEditorSubtitle.textContent = "Empty keys are left unchanged in Alter mode. Select a highlighted button.";
      keyEditorControls.classList.add("hidden");
      return;
    }

    keyEditorTitle.textContent = meta ? `Key (${i},${j}) · ${meta.name}` : `Key (${i},${j})`;
    const customList = customKeyOverlays.get(key);
    const customEntry = customList && customList[selectedKeyStateIdx] ? customList[selectedKeyStateIdx] : null;
    const origEntry =
      outputMode === "alter" ? alterOverlayMap.get(key)?.stateOverlays?.[selectedKeyStateIdx] : null;

    if (customEntry && customEntry.removed) {
      keyEditorSubtitle.textContent = "Icon removed (tile only).";
    } else if (customEntry && customEntry.custom) {
      keyEditorSubtitle.textContent = `Custom icon: ${customEntry.custom.filenameHint || "uploaded"}`;
    } else if (origEntry) {
      keyEditorSubtitle.textContent =
        alterOverlayIconsCheckbox && alterOverlayIconsCheckbox.checked
          ? "Using original profile icon with drop shadow."
          : "Original icon hidden (overlay toggle is off).";
    } else {
      keyEditorSubtitle.textContent = "No icon attached — showing tile only.";
    }

    keyEditorControls.classList.remove("hidden");

    if (stateCount > 1) {
      keyEditorStates.innerHTML = "";
      for (let s = 0; s < stateCount; s++) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = `key-state-pill${s === selectedKeyStateIdx ? " active" : ""}`;
        pill.textContent = `State ${s + 1}`;
        pill.addEventListener("click", () => selectDeckKey(i, j, s));
        keyEditorStates.appendChild(pill);
      }
      keyEditorStates.classList.remove("hidden");
    } else {
      keyEditorStates.classList.add("hidden");
    }

    const hasCustomOrRemoved = Boolean(customEntry && (customEntry.custom || customEntry.removed));
    const hasEffective = Boolean(getEffectiveOverlay(i, j, selectedKeyStateIdx));
    keyRestoreIconBtn.classList.toggle("hidden", !(hasCustomOrRemoved && origEntry));
    keyRemoveIconBtn.classList.toggle("hidden", !hasEffective);
  }

  async function attachCustomIconFile(i, j, stateIdx, file) {
    if (!file) return;
    clearError();
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const overlay = await prepareOverlayFromBytes(bytes, file.name, true);
      if (!overlay) {
        showError(`Could not decode "${file.name}" as an icon image.`);
        return;
      }
      const key = `${i},${j}`;
      const list = customKeyOverlays.get(key) || [];
      list[stateIdx] = { custom: overlay, removed: false };
      customKeyOverlays.set(key, list);
      updateKeyEditorUI();
      renderDeckPreviewFrame();
    } catch (err) {
      showError(`Failed to load icon: ${err && err.message ? err.message : String(err)}`);
    }
  }

  async function prepareOverlayFromBytes(bytes, filenameHint, forceKeepOpaque = false) {
    try {
      const mime = filenameHint && filenameHint.toLowerCase().endsWith(".svg")
        ? "image/svg+xml"
        : undefined;
      const { img, url } = await loadImageFromBlob(
        mime ? new Blob([bytes], { type: mime }) : new Blob([bytes])
      );
      alterOverlayUrls.push(url);

      const pw = Math.max(1, Math.min(144, img.naturalWidth || 72));
      const ph = Math.max(1, Math.min(144, img.naturalHeight || 72));
      const probe = document.createElement("canvas");
      probe.width = pw;
      probe.height = ph;
      const pCtx = probe.getContext("2d", { willReadFrequently: true });
      pCtx.drawImage(img, 0, 0, pw, ph);
      const imgData = pCtx.getImageData(0, 0, pw, ph);
      const data = imgData.data;

      let hasTransparency = false;
      let blackPixels = 0;
      const totalPixels = pw * ph;
      for (let idx = 0; idx < data.length; idx += 4) {
        if (data[idx + 3] < 250) {
          hasTransparency = true;
          break;
        }
        if (Math.max(data[idx], data[idx + 1], data[idx + 2]) <= 15) {
          blackPixels++;
        }
      }

      let sourceForShadow = img;
      if (!hasTransparency) {
        const isPng = Boolean(filenameHint && filenameHint.toLowerCase().endsWith(".png"));
        const cornerIndices = [
          0,
          (pw - 1) * 4,
          (ph - 1) * pw * 4,
          (ph * pw - 1) * 4,
        ];
        const allCornersBlack = cornerIndices.every(
          (c) => Math.max(data[c], data[c + 1], data[c + 2]) <= 15
        );
        if (isPng && allCornersBlack && blackPixels / totalPixels >= 0.4) {
          // Stream Deck icon library PNGs are white/colored glyphs on solid black; key black to alpha.
          for (let idx = 0; idx < data.length; idx += 4) {
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const maxRgb = Math.max(r, g, b);
            if (maxRgb <= 8) {
              data[idx + 3] = 0;
            } else {
              data[idx] = Math.min(255, Math.round((r * 255) / maxRgb));
              data[idx + 1] = Math.min(255, Math.round((g * 255) / maxRgb));
              data[idx + 2] = Math.min(255, Math.round((b * 255) / maxRgb));
              data[idx + 3] = maxRgb;
            }
          }
          pCtx.putImageData(imgData, 0, 0);
          sourceForShadow = probe;
        } else if (!forceKeepOpaque) {
          return null;
        }
      }

      const outCanvas = document.createElement("canvas");
      outCanvas.width = 144;
      outCanvas.height = 144;
      const oCtx = outCanvas.getContext("2d");
      oCtx.shadowColor = "rgba(0, 0, 0, 0.85)";
      oCtx.shadowBlur = 10;
      oCtx.shadowOffsetX = 0;
      oCtx.shadowOffsetY = 2;
      oCtx.drawImage(sourceForShadow, 0, 0, 144, 144);

      const pngBlob = await new Promise((res) => outCanvas.toBlob(res, "image/png"));
      if (!pngBlob) return null;
      const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
      const previewLoaded = await loadImageFromBlob(pngBlob);
      alterOverlayUrls.push(previewLoaded.url);
      return { rawBytes: bytes, filenameHint: filenameHint || "icon.png", img: previewLoaded.img, pngBytes };
    } catch {
      return null;
    }
  }

  async function prepareOverlayIcon(zip, pageDir, relPath) {
    if (!relPath) return null;
    const entry = findZipEntryCaseInsensitive(zip, `${pageDir}/${relPath}`);
    if (!entry) return null;
    const bytes = await entry.async("uint8array");
    return prepareOverlayFromBytes(bytes, relPath, false);
  }

  let pendingMetaRestore = null;

  async function loadOverlaysForSelectedPage() {
    clearAlterOverlays();
    if (!alterArchiveFile || !selectedAlterPage) return;
    const pageSnapshot = selectedAlterPage;
    try {
      const zip = await JSZip.loadAsync(alterArchiveFile);
      const cache = new Map();
      const nextMap = new Map();

      for (const k of pageSnapshot.occupiedKeys) {
        const stateOverlays = [];
        for (const relPath of k.stateImages) {
          if (!relPath) {
            stateOverlays.push(null);
            continue;
          }
          if (!cache.has(relPath)) {
            cache.set(relPath, await prepareOverlayIcon(zip, pageSnapshot.dir, relPath));
          }
          stateOverlays.push(cache.get(relPath));
        }
        const activeIdx =
          k.activeState >= 0 && k.activeState < stateOverlays.length ? k.activeState : 0;
        if (stateOverlays.some(Boolean)) {
          nextMap.set(`${k.col},${k.row}`, {
            activeState: activeIdx,
            stateOverlays,
          });
        }
      }

      if (selectedAlterPage === pageSnapshot) {
        alterOverlayMap = nextMap;
        updateKeyEditorUI();
        renderDeckPreviewFrame();
      }
    } catch {
      // Ignore preview overlay errors
    }
  }

  async function restoreMetaFromArchive(zip) {
    const metaEntry = zip.files[`${META_DIR}/meta.json`];
    if (!metaEntry) return;
    try {
      const meta = JSON.parse(await metaEntry.async("string"));
      if (!meta || typeof meta !== "object") return;

      if (meta.model && MODELS[meta.model]) {
        setSelectedModel(meta.model);
      }
      if (meta.fitMode === "fill" || meta.fitMode === "stretch") {
        fitMode = meta.fitMode;
        fitModeSelect.value = fitMode;
      }
      if (Number.isFinite(meta.cropZoom)) {
        cropZoom = Math.max(1, Math.min(4, meta.cropZoom));
        zoomInput.value = String(cropZoom);
        zoomValue.textContent = `${cropZoom.toFixed(1)}×`;
      }
      if (Number.isFinite(meta.panX)) panX = Math.max(-1, Math.min(1, meta.panX));
      if (Number.isFinite(meta.panY)) panY = Math.max(-1, Math.min(1, meta.panY));
      if (Number.isFinite(meta.gapPct)) {
        gapInput.value = String(meta.gapPct);
        gapValue.textContent = `${gapInput.value}%`;
      }
      if (Number.isFinite(meta.fps)) {
        fpsInput.value = String(meta.fps);
        fpsValue.textContent = fpsInput.value;
      }
      if (Number.isFinite(meta.quality)) {
        qualityInput.value = String(meta.quality);
        qualityValue.textContent = qualityInput.value;
      }
      if (Number.isFinite(meta.playbackSpeed)) {
        playbackSpeed = meta.playbackSpeed;
        $("speed-input").value = String(playbackSpeed);
        $("speed-value").textContent = playbackSpeed.toFixed(2);
      }
      if (typeof meta.overlayIcons === "boolean" && alterOverlayIconsCheckbox) {
        alterOverlayIconsCheckbox.checked = meta.overlayIcons;
      }

      if (meta.targetProfileId) {
        const pMatch = alterProfiles.find((p) => p.id === meta.targetProfileId);
        if (pMatch) {
          alterProfileSelect.value = pMatch.id;
          populateAlterPages(pMatch);
          if (meta.targetPageId) {
            const pgMatch = pMatch.pages.find((pg) => pg.id === meta.targetPageId);
            if (pgMatch) {
              alterPageSelect.value = pgMatch.id;
              selectedAlterPage = pgMatch;
              updateAlterStatus();
              syncDeckKeyStates();
              updateGenerateButtonState();
            }
          }
        }
      }

      // Restore original icons & custom overlays saved in _sd_screensaver
      if (meta.originals && typeof meta.originals === "object") {
        const restoredOrigMap = new Map(alterOverlayMap);
        for (const [coordKey, arr] of Object.entries(meta.originals)) {
          if (!Array.isArray(arr)) continue;
          const stateOverlays = [];
          for (const item of arr) {
            if (!item || !item.path || !zip.files[item.path]) {
              stateOverlays.push(null);
              continue;
            }
            const bytes = await zip.files[item.path].async("uint8array");
            stateOverlays.push(await prepareOverlayFromBytes(bytes, item.filenameHint || item.path, false));
          }
          if (stateOverlays.some(Boolean)) {
            const existing = restoredOrigMap.get(coordKey);
            restoredOrigMap.set(coordKey, {
              activeState: existing ? existing.activeState : 0,
              stateOverlays,
            });
          }
        }
        alterOverlayMap = restoredOrigMap;
      }

      customKeyOverlays = new Map();
      if (meta.customOverlays && typeof meta.customOverlays === "object") {
        for (const [coordKey, arr] of Object.entries(meta.customOverlays)) {
          if (!Array.isArray(arr)) continue;
          const list = [];
          for (const item of arr) {
            if (!item) {
              list.push(null);
              continue;
            }
            let customObj = null;
            if (item.path && zip.files[item.path]) {
              const bytes = await zip.files[item.path].async("uint8array");
              customObj = await prepareOverlayFromBytes(bytes, item.filenameHint || "icon.png", true);
            }
            list.push({ custom: customObj, removed: Boolean(item.removed) });
          }
          if (list.length > 0) customKeyOverlays.set(coordKey, list);
        }
      }

      if (meta.sourceMedia && meta.sourceMedia.path && zip.files[meta.sourceMedia.path]) {
        const srcBytes = await zip.files[meta.sourceMedia.path].async("uint8array");
        const srcName = meta.sourceMedia.filename || "source.mp4";
        pendingMetaRestore = {
          trimStart: Number.isFinite(meta.trimStart) ? meta.trimStart : null,
          trimEnd: Number.isFinite(meta.trimEnd) ? meta.trimEnd : null,
        };
        const srcFile = new File([srcBytes], srcName);
        handleFile(srcFile);
      } else {
        drawGridOverlay();
        renderDeckPreviewFrame();
      }
      updateKeyEditorUI();
    } catch {
      // Ignore malformed metadata
    }
  }

  async function handleAlterArchive(file) {
    if (!file) return;
    clearError();
    alterSelectors.classList.add("hidden");
    alterStatus.classList.add("hidden");
    alterProfiles = [];
    selectedAlterProfile = null;
    selectedAlterPage = null;

    try {
      const zip = await JSZip.loadAsync(file);
      const manifestRegex = /^(.+?\.sdProfile)\/manifest\.json$/i;
      const allPaths = Object.keys(zip.files).filter((p) => !zip.files[p].dir);
      const profileManifestPaths = allPaths.filter((p) => manifestRegex.test(p));

      const profiles = [];
      for (const manifestPath of profileManifestPaths) {
        const m = manifestPath.match(manifestRegex);
        if (!m) continue;
        const sdProfileDir = m[1];
        const idMatch = sdProfileDir.match(/([^/]+)\.sdProfile$/i);
        const id = (idMatch ? idMatch[1] : sdProfileDir).toLowerCase();

        let rootManifest = {};
        try {
          rootManifest = JSON.parse(await zip.files[manifestPath].async("string")) || {};
        } catch {
          rootManifest = {};
        }

        const name =
          typeof rootManifest.Name === "string" && rootManifest.Name.trim()
            ? rootManifest.Name.trim()
            : id;
        const deviceModel =
          rootManifest.Device && typeof rootManifest.Device.Model === "string"
            ? rootManifest.Device.Model
            : "";

        const prefixLower = `${sdProfileDir}/Profiles/`.toLowerCase();
        const pageDirByIdLower = new Map();
        for (const p of allPaths) {
          if (!p.toLowerCase().startsWith(prefixLower)) continue;
          const rest = p.slice(prefixLower.length);
          const parts = rest.split("/");
          if (parts.length === 2 && parts[1].toLowerCase() === "manifest.json") {
            pageDirByIdLower.set(parts[0].toLowerCase(), `${sdProfileDir}/Profiles/${parts[0]}`);
          }
        }

        const orderedPageIds = [];
        const pageLabels = new Map();
        const pagesArr =
          rootManifest.Pages && Array.isArray(rootManifest.Pages.Pages)
            ? rootManifest.Pages.Pages
            : [];
        pagesArr.forEach((pid, idx) => {
          const lower = String(pid).toLowerCase();
          if (pageDirByIdLower.has(lower) && !pageLabels.has(lower)) {
            orderedPageIds.push(lower);
            pageLabels.set(lower, `Page ${idx + 1}`);
          }
        });
        const defaultId =
          rootManifest.Pages && typeof rootManifest.Pages.Default === "string"
            ? rootManifest.Pages.Default.toLowerCase()
            : "";
        if (defaultId && pageDirByIdLower.has(defaultId) && !pageLabels.has(defaultId)) {
          orderedPageIds.push(defaultId);
          pageLabels.set(defaultId, "Default Page");
        }
        for (const lower of pageDirByIdLower.keys()) {
          if (!pageLabels.has(lower)) {
            orderedPageIds.push(lower);
            pageLabels.set(lower, `Page (${lower.slice(0, 8)}…)`);
          }
        }

        const pages = [];
        for (const pid of orderedPageIds) {
          const dir = pageDirByIdLower.get(pid);
          const pageManifestPath = `${dir}/manifest.json`;
          let occupiedKeys = [];
          try {
            const pageJson = JSON.parse(await zip.files[pageManifestPath].async("string"));
            const controllers = Array.isArray(pageJson.Controllers) ? pageJson.Controllers : [];
            const keypad = controllers.find(
              (c) => c && typeof c.Type === "string" && c.Type.toLowerCase() === "keypad"
            );
            const actions = keypad && keypad.Actions && typeof keypad.Actions === "object" ? keypad.Actions : {};
            for (const [coordKey, action] of Object.entries(actions)) {
              const coordMatch = coordKey.match(/^(\d+),(\d+)$/);
              if (!coordMatch || !action) continue;
              occupiedKeys.push({
                key: coordKey,
                col: Number(coordMatch[1]),
                row: Number(coordMatch[2]),
                name: action.Name || action.UUID || "Button",
                stateCount: Array.isArray(action.States) ? action.States.length : 0,
                activeState: Number.isInteger(action.State) ? action.State : 0,
                stateImages: Array.isArray(action.States)
                  ? action.States.map((s) => (s && typeof s.Image === "string" ? s.Image : null))
                  : [],
              });
            }
            occupiedKeys.sort((a, b) => a.row - b.row || a.col - b.col);
          } catch {
            occupiedKeys = [];
          }
          pages.push({
            id: pid,
            label: pageLabels.get(pid) || pid,
            dir,
            manifestPath: pageManifestPath,
            occupiedKeys,
          });
        }

        profiles.push({ id, name, deviceModel, sdProfileDir, pages });
      }

      if (profiles.length === 0) {
        showError(
          "No .sdProfile folders were found inside that file. Export a profile or backup from Elgato Stream Deck."
        );
        return;
      }

      profiles.sort((a, b) => {
        const aDef = a.name.toLowerCase() === "default profile" ? 0 : 1;
        const bDef = b.name.toLowerCase() === "default profile" ? 0 : 1;
        return aDef - bDef || a.name.localeCompare(b.name);
      });

      alterArchiveFile = file;
      alterProfiles = profiles;
      customKeyOverlays = new Map();
      selectedKeyCoord = null;
      selectedKeyStateIdx = 0;
      alterProfileSelect.innerHTML = "";
      for (const profile of profiles) {
        const opt = document.createElement("option");
        opt.value = profile.id;
        opt.textContent = `${profile.name} (${profile.pages.length} page${profile.pages.length === 1 ? "" : "s"})`;
        alterProfileSelect.appendChild(opt);
      }

      alterSelectors.classList.remove("hidden");
      populateAlterPages(profiles[0]);
      const zipForMeta = await JSZip.loadAsync(file);
      await restoreMetaFromArchive(zipForMeta);
    } catch (err) {
      showError(
        `Could not read Stream Deck archive: ${err && err.message ? err.message : String(err)}`
      );
    }
  }

  function collectReferencedImagesInPageManifest(pageManifest) {
    const refs = new Set();
    if (pageManifest && typeof pageManifest.Icon === "string" && pageManifest.Icon) {
      refs.add(pageManifest.Icon);
    }
    const controllers = Array.isArray(pageManifest && pageManifest.Controllers)
      ? pageManifest.Controllers
      : [];
    for (const ctrl of controllers) {
      if (!ctrl || !ctrl.Actions || typeof ctrl.Actions !== "object") continue;
      for (const action of Object.values(ctrl.Actions)) {
        if (!action || !Array.isArray(action.States)) continue;
        for (const state of action.States) {
          if (state && typeof state.Image === "string" && state.Image) {
            refs.add(state.Image);
          }
        }
      }
    }
    return refs;
  }

  async function encodeTilesForCoords(tasks, imagesDir, zip) {
    const { cols, rows } = MODELS[selectedModel];
    const gapFraction = Number(gapInput.value) / 100;
    const fps = Number(fpsInput.value);
    const quality = Number(qualityInput.value);

    const { viewX, viewY, viewW, viewH } = getCropViewport();
    const cellWidth = Math.floor(viewW / cols);
    const cellHeight = Math.floor(viewH / rows);
    const skipWidth = Math.floor(cellWidth * gapFraction);
    const skipHeight = Math.floor(cellHeight * gapFraction);
    const cropWidth = Math.max(2, cellWidth - 2 * skipWidth);
    const cropHeight = Math.max(2, cellHeight - 2 * skipHeight);

    const totalKeys = tasks.length;
    const ext = getExtension(selectedFile.name);
    const inputName = `input.${ext}`;

    if (isStaticImageFile(selectedFile)) {
      let completed = 0;
      for (const { i, j, outputName, overlayPngBytes } of tasks) {
        const x = Math.round(viewX + i * cellWidth + skipWidth);
        const y = Math.round(viewY + j * cellHeight + skipHeight);

        const pct = 5 + (completed / totalKeys) * 88;
        setStatus(`Rendering key ${completed + 1} of ${totalKeys} (${i},${j})…`, pct);

        let overlayImg = null;
        if (overlayPngBytes) {
          const loaded = await loadImageFromBlob(new Blob([overlayPngBytes], { type: "image/png" }));
          overlayImg = loaded.img;
          tileObjectUrls.push(loaded.url);
        }

        const blob = await renderCanvasToWebpBlob(
          imagePreview,
          x,
          y,
          cropWidth,
          cropHeight,
          quality,
          overlayImg
        );
        zip.file(`${imagesDir}/${outputName}`, blob);
        tileObjectUrls.push(URL.createObjectURL(blob));
        completed++;
      }
      return;
    }

    const ff = await ensureFFmpeg();
    const { fetchFile } = window.FFmpegUtil;

    setStatus("Loading video into memory…", 5);
    await ff.writeFile(inputName, await fetchFile(selectedFile));

    try {
      let completed = 0;
      const speedFilter = playbackSpeed !== 1 ? `,setpts=PTS/${playbackSpeed}` : "";
      for (const { i, j, outputName, overlayPngBytes } of tasks) {
        const x = Math.round(viewX + i * cellWidth + skipWidth);
        const y = Math.round(viewY + j * cellHeight + skipHeight);

        const pct = 8 + (completed / totalKeys) * 86;
        setStatus(`Encoding key ${completed + 1} of ${totalKeys} (${i},${j})…`, pct);

        const trimArgs = isTrimmed()
          ? ["-ss", trimStart.toFixed(3), "-t", (trimEnd - trimStart).toFixed(3)]
          : [];
        const baseFilter = `crop=${cropWidth}:${cropHeight}:${x}:${y},scale=144:-1:flags=lanczos${speedFilter},fps=fps=${fps}`;
        const overlayName = overlayPngBytes ? "overlay_tmp.png" : null;
        if (overlayName) {
          await ff.writeFile(overlayName, overlayPngBytes);
        }

        const ffArgs = overlayName
          ? [
              ...trimArgs,
              "-i",
              inputName,
              "-i",
              overlayName,
              "-filter_complex",
              `[0:v]${baseFilter}[bg];[bg][1:v]overlay=(W-w)/2:(H-h)/2:format=auto`,
              "-q:v",
              String(quality),
              "-loop",
              "0",
              "-y",
              outputName,
            ]
          : [
              ...trimArgs,
              "-i",
              inputName,
              "-vf",
              baseFilter,
              "-q:v",
              String(quality),
              "-loop",
              "0",
              "-y",
              outputName,
            ];

        const rc = await ff.exec(ffArgs);
        if (overlayName) {
          await ff.deleteFile(overlayName).catch(() => {});
        }
        if (rc !== 0) {
          const detail = lastLogLine();
          resetFFmpegIfAborted(detail);
          throw new Error(
            `ffmpeg failed on key (${i},${j}) with exit code ${rc}${detail ? `: ${detail}` : ""}`
          );
        }

        const data = await ff.readFile(outputName);
        zip.file(`${imagesDir}/${outputName}`, data);
        await ff.deleteFile(outputName);

        tileObjectUrls.push(URL.createObjectURL(new Blob([data.buffer], { type: "image/webp" })));
        completed++;
      }
    } finally {
      await ff.deleteFile(inputName).catch(() => {});
    }
  }

  async function writeMetaToArchive(zip) {
    // Remove any previous _sd_screensaver files so stale assets don't linger
    for (const key of Object.keys(zip.files)) {
      if (key.startsWith(`${META_DIR}/`)) {
        zip.remove(key);
      }
    }

    const srcExt = getRawExtension(selectedFile.name) || getExtension(selectedFile.name) || "mp4";
    const sourcePath = `${META_DIR}/source.${srcExt}`;
    zip.file(sourcePath, await selectedFile.arrayBuffer());

    const originalsMeta = {};
    for (const [coordKey, info] of alterOverlayMap.entries()) {
      if (!info || !Array.isArray(info.stateOverlays)) continue;
      const arr = [];
      for (let sIdx = 0; sIdx < info.stateOverlays.length; sIdx++) {
        const ov = info.stateOverlays[sIdx];
        if (!ov || !ov.rawBytes) {
          arr.push(null);
          continue;
        }
        const ext = getRawExtension(ov.filenameHint || "icon.png") || "png";
        const path = `${META_DIR}/originals/${coordKey.replace(",", "_")}_s${sIdx}.${ext}`;
        zip.file(path, ov.rawBytes);
        arr.push({ path, filenameHint: ov.filenameHint || `icon.${ext}` });
      }
      if (arr.some(Boolean)) originalsMeta[coordKey] = arr;
    }

    const customMeta = {};
    for (const [coordKey, list] of customKeyOverlays.entries()) {
      if (!Array.isArray(list)) continue;
      const arr = [];
      for (let sIdx = 0; sIdx < list.length; sIdx++) {
        const item = list[sIdx];
        if (!item || (!item.custom && !item.removed)) {
          arr.push(null);
          continue;
        }
        let path = null;
        let filenameHint = null;
        if (item.custom && item.custom.rawBytes) {
          const ext = getRawExtension(item.custom.filenameHint || "icon.png") || "png";
          path = `${META_DIR}/overlays/${coordKey.replace(",", "_")}_s${sIdx}.${ext}`;
          filenameHint = item.custom.filenameHint || `icon.${ext}`;
          zip.file(path, item.custom.rawBytes);
        }
        arr.push({ path, filenameHint, removed: Boolean(item.removed) });
      }
      if (arr.some(Boolean)) customMeta[coordKey] = arr;
    }

    const meta = {
      version: 1,
      model: selectedModel,
      outputMode,
      targetProfileId: selectedAlterProfile ? selectedAlterProfile.id : null,
      targetPageId: selectedAlterPage ? selectedAlterPage.id : null,
      fitMode,
      cropZoom,
      panX,
      panY,
      gapPct: Number(gapInput.value),
      fps: Number(fpsInput.value),
      quality: Number(qualityInput.value),
      playbackSpeed,
      trimStart: isTrimmed() ? trimStart : null,
      trimEnd: isTrimmed() ? trimEnd : null,
      overlayIcons: Boolean(alterOverlayIconsCheckbox && alterOverlayIconsCheckbox.checked),
      sourceMedia: { filename: selectedFile.name, path: sourcePath },
      originals: originalsMeta,
      customOverlays: customMeta,
    };
    zip.file(`${META_DIR}/meta.json`, JSON.stringify(meta, null, 2));
  }

  async function generateProfile() {
    if (!selectedFile || isBusy) return;
    if (outputMode === "alter" && (!alterArchiveFile || !selectedAlterPage)) return;
    isBusy = true;
    clearError();
    clearTileUrls();
    resultCard.classList.add("hidden");
    generateBtn.classList.remove("is-secondary");
    ffmpegLog.textContent = "";
    updateGenerateButtonState();

    const { cols, rows } = MODELS[selectedModel];

    try {
      let zip;
      let outFileName;

      if (outputMode === "alter") {
        setStatus("Opening Stream Deck archive…", 2);
        zip = await JSZip.loadAsync(alterArchiveFile);
        const page = selectedAlterPage;
        const pageManifestText = await zip.files[page.manifestPath].async("string");
        const pageManifest = JSON.parse(pageManifestText);
        const controllers = Array.isArray(pageManifest.Controllers) ? pageManifest.Controllers : [];
        const keypad = controllers.find(
          (c) => c && typeof c.Type === "string" && c.Type.toLowerCase() === "keypad"
        );
        const actions = keypad && keypad.Actions ? keypad.Actions : {};

        const coords = getOccupiedCoordsInGrid().map((k) => ({ i: k.col, j: k.row }));
        if (coords.length === 0) {
          throw new Error("No Keypad buttons found on the selected page within the current grid.");
        }

        const tasks = [];
        const stateImageAssignments = [];

        for (const { i, j } of coords) {
          const action = actions[`${i},${j}`];
          if (!action) continue;
          const states = Array.isArray(action.States) && action.States.length > 0 ? action.States : null;

          if (!states) {
            const ov = getEffectiveOverlay(i, j, 0);
            const outputName = `segment_${i}_${j}.webp`;
            tasks.push({ i, j, outputName, overlayPngBytes: ov ? ov.pngBytes : null });
            stateImageAssignments.push({ action, stateIndex: -1, relPath: `Images/${outputName}` });
            continue;
          }

          // Deduplicate identical overlays across states of the same key
          const seenForKey = new Map();
          for (let sIdx = 0; sIdx < states.length; sIdx++) {
            const state = states[sIdx];
            if (!state || typeof state !== "object") continue;
            const stateOverlay = getEffectiveOverlay(i, j, sIdx);
            const dedupeKey = stateOverlay
              ? `${stateOverlay.filenameHint}:${stateOverlay.pngBytes.byteLength}`
              : "__plain__";
            let outputName = seenForKey.get(dedupeKey);
            if (!outputName) {
              const suffix = seenForKey.size === 0 ? "" : `_s${sIdx}`;
              outputName = `segment_${i}_${j}${suffix}.webp`;
              seenForKey.set(dedupeKey, outputName);
              tasks.push({
                i,
                j,
                outputName,
                overlayPngBytes: stateOverlay ? stateOverlay.pngBytes : null,
              });
            }
            stateImageAssignments.push({ action, stateIndex: sIdx, relPath: `Images/${outputName}` });
          }
        }

        const imagesDir = `${page.dir}/Images`;
        await encodeTilesForCoords(tasks, imagesDir, zip);

        const removedCandidates = new Set();
        for (const { action, stateIndex, relPath } of stateImageAssignments) {
          if (stateIndex < 0) {
            action.States = [{ Image: relPath }];
            continue;
          }
          const state = action.States[stateIndex];
          if (typeof state.Image === "string" && state.Image && state.Image !== relPath) {
            removedCandidates.add(state.Image);
          }
          state.Image = relPath;
        }

        const stillReferenced = collectReferencedImagesInPageManifest(pageManifest);
        for (const oldRelPath of removedCandidates) {
          if (!stillReferenced.has(oldRelPath)) {
            zip.remove(`${page.dir}/${oldRelPath}`);
          }
        }

        zip.file(page.manifestPath, JSON.stringify(pageManifest, null, 2));
        const origExt = getRawExtension(alterArchiveFile.name) || "streamDeckProfile";
        outFileName = `${sanitizeFilename(stripExtension(alterArchiveFile.name))} (tiled).${origExt}`;
      } else {
        const profileFolderId = uuid().toUpperCase();
        const targetProfileUUID =
          targetMode === "specific" ? targetUuidInput.value.trim().toLowerCase() : "";
        const targetPageIndex =
          targetMode === "specific" ? Math.max(0, Number(targetPageInput.value) || 0) : 1;

        if (targetMode === "specific" && targetProfileUUID) {
          const selectedObj = discoveredProfiles.find((p) => p.id === targetProfileUUID);
          saveTargetProfile(targetProfileUUID, selectedObj ? selectedObj.name : "", targetPageIndex);
        }

        const profileName = sanitizeFilename(
          profileNameInput.value || stripExtension(selectedFile.name)
        );
        zip = new JSZip();
        const sdProfileRoot = `${profileFolderId}.sdProfile`;
        const profileDir = `${sdProfileRoot}/Profiles/${PROFILE_DIR_ID}`;
        const imagesDir = `${profileDir}/Images`;

        zip.file(`${sdProfileRoot}/manifest.json`, buildRootManifest(profileName));
        zip.file(
          `${profileDir}/manifest.json`,
          buildPageManifest(cols, rows, targetProfileUUID, targetPageIndex)
        );

        const tasks = [];
        for (let i = 0; i < cols; i++) {
          for (let j = 0; j < rows; j++) {
            const ov = getEffectiveOverlay(i, j, 0);
            tasks.push({
              i,
              j,
              outputName: `segment_${i}_${j}.webp`,
              overlayPngBytes: ov ? ov.pngBytes : null,
            });
          }
        }
        await encodeTilesForCoords(tasks, imagesDir, zip);
        outFileName = `${profileName}.streamDeckProfile`;
      }

      setStatus("Saving editor metadata…", 94);
      await writeMetaToArchive(zip);
      setStatus("Packaging archive…", 96);
      generatedBlob = await zip.generateAsync({ type: "blob" });
      generatedFileName = outFileName;
      downloadBtnLabel.textContent = `Download .${getRawExtension(outFileName) || "streamDeckProfile"}`;

      setStatus(
        `Done! Created ${generatedFileName} (${(generatedBlob.size / 1024 / 1024).toFixed(2)} MB)`,
        100
      );
      resultCard.classList.remove("hidden");
      generateBtn.classList.add("is-secondary");
      updateGenerateButtonState(true);
    } catch (err) {
      console.error(err);
      showError(`Conversion failed: ${err && err.message ? err.message : String(err)}`);
    } finally {
      isBusy = false;
      updateGenerateButtonState(Boolean(generatedBlob));
    }
  }

  function triggerDownload() {
    if (!generatedBlob) return;
    const url = URL.createObjectURL(generatedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = generatedFileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Event listeners
  dropzone.addEventListener("click", (e) => {
    if (e.target === changeFileBtn || !dropzone.classList.contains("has-file")) {
      fileInput.click();
    }
  });

  dropzone.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !dropzone.classList.contains("has-file")) {
      e.preventDefault();
      fileInput.click();
    }
  });

  changeFileBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    fileInput.value = "";
    fileInput.click();
  });

  fileInput.addEventListener("change", () => {
    if (fileInput.files && fileInput.files[0]) {
      handleFile(fileInput.files[0]);
    }
  });

  ["dragenter", "dragover"].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
    });
  });

  dropzone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  outputModeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      outputModeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      outputMode = btn.dataset.outputMode;
      const isAlter = outputMode === "alter";
      alterPanel.classList.toggle("hidden", !isAlter);
      profileNameField.classList.toggle("hidden", isAlter);
      controlsGrid.classList.toggle("single-col", isAlter);
      returnSection.classList.toggle("hidden", isAlter);
      syncDeckKeyStates();
      updateGenerateButtonState();
    });
  });

  alterDropzone.addEventListener("click", () => alterFileInput.click());
  alterDropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      alterFileInput.click();
    }
  });
  alterFileInput.addEventListener("change", () => {
    if (alterFileInput.files && alterFileInput.files[0]) {
      handleAlterArchive(alterFileInput.files[0]);
      alterFileInput.value = "";
    }
  });
  ["dragenter", "dragover"].forEach((evt) => {
    alterDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      alterDropzone.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    alterDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      alterDropzone.classList.remove("dragover");
    });
  });
  alterDropzone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleAlterArchive(file);
  });

  alterProfileSelect.addEventListener("change", () => {
    const chosen = alterProfiles.find((p) => p.id === alterProfileSelect.value);
    if (chosen) populateAlterPages(chosen);
  });

  alterPageSelect.addEventListener("change", () => {
    if (!selectedAlterProfile) return;
    const chosen = selectedAlterProfile.pages.find((p) => p.id === alterPageSelect.value);
    if (chosen) {
      selectedAlterPage = chosen;
      updateAlterStatus();
      syncDeckKeyStates();
      updateGenerateButtonState();
      loadOverlaysForSelectedPage();
    }
  });

  if (alterOverlayIconsCheckbox) {
    alterOverlayIconsCheckbox.addEventListener("change", () => {
      updateKeyEditorUI();
      renderDeckPreviewFrame();
    });
  }

  keyUploadIconBtn.addEventListener("click", () => {
    if (!selectedKeyCoord) return;
    keyIconInput.click();
  });

  keyIconInput.addEventListener("change", () => {
    if (!selectedKeyCoord || !keyIconInput.files || !keyIconInput.files[0]) return;
    attachCustomIconFile(selectedKeyCoord.i, selectedKeyCoord.j, selectedKeyStateIdx, keyIconInput.files[0]);
    keyIconInput.value = "";
  });

  keyRestoreIconBtn.addEventListener("click", () => {
    if (!selectedKeyCoord) return;
    const key = `${selectedKeyCoord.i},${selectedKeyCoord.j}`;
    const list = customKeyOverlays.get(key);
    if (list && list[selectedKeyStateIdx]) {
      list[selectedKeyStateIdx] = null;
      if (list.every((x) => !x)) customKeyOverlays.delete(key);
    }
    updateKeyEditorUI();
    renderDeckPreviewFrame();
  });

  keyRemoveIconBtn.addEventListener("click", () => {
    if (!selectedKeyCoord) return;
    const key = `${selectedKeyCoord.i},${selectedKeyCoord.j}`;
    const list = customKeyOverlays.get(key) || [];
    list[selectedKeyStateIdx] = { custom: null, removed: true };
    customKeyOverlays.set(key, list);
    updateKeyEditorUI();
    renderDeckPreviewFrame();
  });

  modelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setSelectedModel(btn.dataset.model);
    });
  });

  targetModeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      targetModeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      targetMode = btn.dataset.targetMode;
      nextProfileTip.classList.toggle("hidden", targetMode !== "next");
      targetProfilePanel.classList.toggle("hidden", targetMode !== "specific");
    });
  });

  targetDropzone.addEventListener("click", () => targetFileInput.click());
  targetDropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      targetFileInput.click();
    }
  });
  targetFileInput.addEventListener("change", () => {
    if (targetFileInput.files && targetFileInput.files[0]) {
      handleTargetArchive(targetFileInput.files[0]);
    }
  });
  ["dragenter", "dragover"].forEach((evt) => {
    targetDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      targetDropzone.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    targetDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      targetDropzone.classList.remove("dragover");
    });
  });
  targetDropzone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleTargetArchive(file);
  });

  targetProfileSelect.addEventListener("change", () => {
    const chosen = discoveredProfiles.find((p) => p.id === targetProfileSelect.value);
    if (chosen) applySelectedProfile(chosen);
  });

  targetUuidInput.addEventListener("change", () => {
    const val = targetUuidInput.value.trim().toLowerCase();
    if (val) saveTargetProfile(val, "", Number(targetPageInput.value) || 1);
  });

  targetPageInput.addEventListener("change", () => {
    const val = targetUuidInput.value.trim().toLowerCase();
    if (val) saveTargetProfile(val, "", Number(targetPageInput.value) || 1);
  });

  loadSavedTargetProfile();

  fitModeSelect.addEventListener("change", () => {
    fitMode = fitModeSelect.value;
    drawGridOverlay();
    renderDeckPreviewFrame();
  });

  zoomInput.addEventListener("input", () => {
    cropZoom = Number(zoomInput.value);
    zoomValue.textContent = `${cropZoom.toFixed(1)}×`;
    drawGridOverlay();
    renderDeckPreviewFrame();
  });

  resetCropBtn.addEventListener("click", () => {
    cropZoom = 1;
    panX = 0;
    panY = 0;
    zoomInput.value = "1";
    zoomValue.textContent = "1.0×";
    drawGridOverlay();
    renderDeckPreviewFrame();
  });

  let dragStartKeyEl = null;

  deckChassis.addEventListener("pointerdown", (e) => {
    if (!videoWidth || !videoHeight) return;
    isDraggingDeck = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartPanX = panX;
    dragStartPanY = panY;
    dragStartKeyEl = e.target && e.target.closest ? e.target.closest(".deck-key") : null;
    deckChassis.classList.add("dragging");
    deckChassis.setPointerCapture(e.pointerId);
  });

  deckChassis.addEventListener("pointermove", (e) => {
    if (!isDraggingDeck) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    const w = deckGrid.clientWidth || 660;
    const h = deckGrid.clientHeight || 396;
    const { viewW, viewH } = getCropViewport();
    const canPanX = videoWidth - viewW > 1;
    const canPanY = videoHeight - viewH > 1;
    if (canPanX) {
      const sensX = (2 * viewW) / Math.max(1, videoWidth - viewW);
      panX = Math.max(-1, Math.min(1, dragStartPanX - (dx / w) * sensX));
    }
    if (canPanY) {
      const sensY = (2 * viewH) / Math.max(1, videoHeight - viewH);
      panY = Math.max(-1, Math.min(1, dragStartPanY - (dy / h) * sensY));
    }
    drawGridOverlay();
    renderDeckPreviewFrame();
  });

  const endDeckDrag = (e) => {
    if (!isDraggingDeck) return;
    isDraggingDeck = false;
    deckChassis.classList.remove("dragging");
    if (e && deckChassis.hasPointerCapture(e.pointerId)) {
      deckChassis.releasePointerCapture(e.pointerId);
    }
    if (e && dragStartKeyEl && dragStartKeyEl.dataset.col !== undefined) {
      const dist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
      if (dist < 5) {
        selectDeckKey(Number(dragStartKeyEl.dataset.col), Number(dragStartKeyEl.dataset.row), 0);
      }
    }
    dragStartKeyEl = null;
  };
  deckChassis.addEventListener("pointerup", endDeckDrag);
  deckChassis.addEventListener("pointercancel", endDeckDrag);

  deckChassis.addEventListener(
    "wheel",
    (e) => {
      if (!videoWidth || !videoHeight) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      cropZoom = Math.max(1, Math.min(4, Math.round((cropZoom + delta) * 20) / 20));
      zoomInput.value = String(cropZoom);
      zoomValue.textContent = `${cropZoom.toFixed(1)}×`;
      drawGridOverlay();
      renderDeckPreviewFrame();
    },
    { passive: false }
  );

  gapInput.addEventListener("input", () => {
    gapValue.textContent = `${gapInput.value}%`;
    drawGridOverlay();
    renderDeckPreviewFrame();
  });

  // Always loop like the real device: when playback ends (Safari's WebM
  // never loops on its own), restart at the start of the loop range.
  videoPreview.addEventListener("ended", () => {
    if (userPaused) return;
    videoPreview.currentTime = trimStart;
    videoPreview.play().catch(() => {});
  });

  playPauseBtn.addEventListener("click", () => {
    userPaused = !videoPreview.paused;
    if (videoPreview.paused) {
      videoPreview.play().catch(() => {});
      playPauseBtn.textContent = "Pause";
    } else {
      videoPreview.pause();
      playPauseBtn.textContent = "Play";
    }
  });

  fpsInput.addEventListener("input", () => {
    fpsValue.textContent = fpsInput.value;
  });

  qualityInput.addEventListener("input", () => {
    qualityValue.textContent = qualityInput.value;
  });

  window.addEventListener("resize", () => {
    drawGridOverlay();
    updateDeckGridGap();
  });
  generateBtn.addEventListener("click", generateProfile);
  downloadBtn.addEventListener("click", triggerDownload);
})();
