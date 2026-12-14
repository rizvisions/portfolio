(() => {
  "use strict";

  const STORAGE_KEY = "rizvisions-os-v10.6";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#039;",'"':"&quot;"}[char]));

  const os = $("#os");
  const desktop = $("#desktop");
  const windowsRoot = $("#windows");
  const windowTemplate = $("#window-template");
  const activeAppName = $("#activeAppName");
  const toast = $("#toast");
  const dock = $("#dock");
  const desktopPhotosRoot = $("#desktopPhotos");
  const selectionRectangle = $("#selectionRectangle");
  const contextMenu = $("#desktopContextMenu");
  const photoContextMenu = $("#photoContextMenu");
  const dockContextMenu = $("#dockContextMenu");
  const controlCenter = $("#controlCenterPanel");
  const controlCenterButton = $("#controlCenterButton");
  const notificationCenter = $("#notificationCenter");
  const clockButton = $("#clockButton");
  const spotlightButton = $("#spotlightButton");
  const spotlightBackdrop = $("#spotlightBackdrop");
  const spotlightInput = $("#spotlightInput");
  const spotlightResults = $("#spotlightResults");
  const volumeSlider = $("#volumeSlider");
  const ccFocus = $("#ccFocus");
  const focusIntro = $("#focusIntro");

  const CONTENT = window.RIZVISIONS_CONTENT || { mediaLoading: true, allMedia: [], desktopPhotos: [], photoLibrary: [], projectMedia: {}, currentCards: [] };
  CONTENT.projectMedia ||= {};
  const iconNodes = $$(".desktop-item");
  const defaultIcons = Object.fromEntries(iconNodes.map((node) => [node.dataset.id, {
    x: parseFloat(node.style.getPropertyValue("--x")),
    y: parseFloat(node.style.getPropertyValue("--y"))
  }]));
  const defaultPhotos = Object.fromEntries((CONTENT.desktopPhotos || []).map((photo, index) => [photo.id, {
    x: photo.x, y: photo.y, rotation: photo.rotation || 0, z: index + 1
  }]));
  const LEGACY_DEFAULT_NOTE = "Rizvisions is my permanent internet home.\n\nThings to add:\n• the real photo archive\n• Parker work\n• Blue Specs story\n• WAP / Whop era\n• more personal artifacts\n• an iOS version for mobile";
  const NOTES_PASSCODE = "2020";

  function createStarterNotes() {
    const timestamp = new Date().toISOString();
    return [
      {
        id:"rizvisions-todo",
        title:"Rizvisions to-do list",
        bodyHtml:'<h1>Rizvisions to-do list</h1><div class="notes-checklist-row checked" data-checklist><button type="button" data-check-toggle contenteditable="false" aria-pressed="true">✓</button><span>Build the desktop</span></div><div class="notes-checklist-row checked" data-checklist><button type="button" data-check-toggle contenteditable="false" aria-pressed="true">✓</button><span>Add the photo archive</span></div><div class="notes-checklist-row" data-checklist><button type="button" data-check-toggle contenteditable="false" aria-pressed="false"></button><span>Make every button do what it looks like it does</span></div><div class="notes-checklist-row" data-checklist><button type="button" data-check-toggle contenteditable="false" aria-pressed="false"></button><span>Build the mobile version</span></div>',
        createdAt:timestamp,
        updatedAt:timestamp,
        locked:false
      },
      {
        id:"photos-to-add",
        title:"Photos to add",
        bodyHtml:'<h1>Photos to add</h1><div class="notes-checklist-row" data-checklist><button type="button" data-check-toggle contenteditable="false" aria-pressed="false"></button><span>Chicago</span></div><div class="notes-checklist-row" data-checklist><button type="button" data-check-toggle contenteditable="false" aria-pressed="false"></button><span>Rome</span></div><div class="notes-checklist-row" data-checklist><button type="button" data-check-toggle contenteditable="false" aria-pressed="false"></button><span>New York</span></div><div class="notes-checklist-row" data-checklist><button type="button" data-check-toggle contenteditable="false" aria-pressed="false"></button><span>Everything still sitting on my camera roll</span></div>',
        createdAt:timestamp,
        updatedAt:timestamp,
        locked:false
      },
      {
        id:"internet-projects",
        title:"Internet projects",
        bodyHtml:"<h1>Internet projects</h1><div>Rizvisions</div><div>Blue Specs</div><div>Clip Curator</div><div>Whop / WAP</div><div>Windsurf</div><div>Parker</div>",
        createdAt:timestamp,
        updatedAt:timestamp,
        locked:false
      },
      {
        id:"do-not-open",
        title:"Do Not Open",
        bodyHtml:"<h1>You opened it.</h1><div>The password was 2020. Subtle.</div><div><br></div><div>There is no secret. I just wanted to see if you would try.</div>",
        createdAt:timestamp,
        updatedAt:timestamp,
        locked:true
      }
    ];
  }

  const DOCK_CATALOG = {
    finder: { label: "Finder", app: "work", icon: "assets/icons/macos/finder.png?v=106", fixed: true, running: true },
    work: { label: "Selected Work", app: "work", icon: "assets/icons/macos/folder.png?v=106" },
    photos: { label: "Photos", app: "photos", icon: "assets/icons/macos/photos.png?v=106" },
    about: { label: "About Riz", app: "about", icon: "assets/icons/macos/rizvisions.png?v=106" },
    settings: { label: "System Settings", app: "settings", icon: "assets/icons/macos/settings.png?v=106" },
    messages: { label: "Messages", app: "messages", icon: "assets/icons/macos/messages.png?v=106", badge: "1" },
    instagram: { label: "Instagram", app: "instagram", icon: "assets/icons/macos/instagram.png?v=106" },
    safari: { label: "Safari", app: "safari", icon: "assets/icons/macos/safari.png?v=106" },
    parker: { label: "Parker", app: "parker", icon: "assets/icons/macos/parker.png?v=106" },
    calendar: { label: "Calendar", app: "calendar", icon: "", calendar: true },
    notes: { label: "Notes", app: "notes", icon: "assets/icons/macos/notes.png?v=106" },
    terminal: { label: "Terminal", app: "terminal", icon: "assets/icons/macos/terminal.png?v=106" },
    spotify: { label: "Spotify", app: "spotify", icon: "assets/icons/macos/spotify.png?v=106" },
    trash: { label: "Trash", app: "trash", icon: "assets/icons/macos/trash.png?v=106", kind: "trash", fixed: true }
  };
  const DEFAULT_DOCK = ["finder", "photos", "about", "messages", "safari", "parker", "notes", "spotify", "trash"];

  const DEFAULT_STATE = {
    wallpaper: "grid",
    brightness: 100,
    volume: 54,
    sound: true,
    mediaMuted: true,
    mediaVolume: .55,
    focus: false,
    dockMagnification: true,
    dock: [...DEFAULT_DOCK],
    icons: clone(defaultIcons),
    photos: clone(defaultPhotos),
    windowPlacementVersion: 2,
    windows: {},
    noteDocuments: createStarterNotes(),
    selectedNoteId: "rizvisions-todo"
  };

  let state = loadState();
  let zCounter = 300;
  let photoZCounter = 80;
  let activeWindow = null;
  let selectedPhotoId = null;
  let contextPhotoId = null;
  let spotlightMatches = [];
  let spotlightIndex = 0;
  let toastTimer = null;
  let audioContext = null;

  const projectDefinitions = {
    parker: { title: "Parker", eyebrow: "CURRENTLY", color: "#7f78c5", description: "AI creative strategy for ecommerce teams. I work across GTM, demos, customers, pricing, product feedback, content, and whatever else needs doing.", facts: ["Sales + customer work", "GTM and pricing", "Product storytelling", "Parker Brain"] },
    bluespecs: { title: "Blue Specs", eyebrow: "2020", color: "#3688e8", description: "The ecommerce business I built at 18: blue-light glasses, influencer deals, paid ads, support tickets, SEO, and a crash course in doing everything yourself.", facts: ["$40K+ in six months", "60% margin", "244% ROAS", "50+ influencer contracts"] },
    whop: { title: "Whop / WAP", eyebrow: "CREATOR ECONOMY", color: "#ef4d5f", description: "Creator rewards, clip programs, and performance-based content systems. This was where internet distribution, operations, and incentives really clicked for me.", facts: ["$5.5K peak MRR", "$20K+ earned", "25K community", "$3K in 30 Days winner"] },
    windsurf: { title: "Windsurf", eyebrow: "CAMPAIGN", color: "#21a89b", description: "A creator campaign built around short-form distribution and rewards. The program generated millions of views while exposing exactly where open creator systems break.", facts: ["3.6M views", "$5.75 RPM", "$20K spend", "fraud controls + content rules"] },
    creator: { title: "Rizvisions", eyebrow: "CREATOR", color: "#242426", description: "Photography, video, short-form experiments, internet projects, and the visual identity I have carried since middle school.", facts: ["TikTok @riz.com", "Instagram @rizvisions", "30M+ lifetime views", "Chicago"] }
  };

  const appDefinitions = {
    work: { name: "Finder", title: "Selected Work", size: [1000, 650], min: [680, 440], render: renderFinder },
    about: { name: "About Riz", title: "About Riz", size: [880, 610], min: [620, 440], render: renderAbout },
    settings: { name: "System Settings", title: "System Settings", size: [850, 620], min: [650, 470], render: renderSettings },
    photos: { name: "Photos", title: "Photos", size: [1180, 740], min: [760, 520], render: renderPhotos },
    messages: { name: "Messages", title: "Messages", size: [920, 620], min: [700, 480], render: renderMessages },
    instagram: { name: "Instagram", title: "Instagram", size: [680, 580], min: [540, 440], render: renderInstagram },
    safari: { name: "Safari", title: "Rizvisions — Safari", size: [1050, 680], min: [720, 500], render: renderSafari },
    parker: { name: "Parker", title: "Parker", size: [1040, 680], min: [720, 500], render: renderParker },
    spotify: { name: "Spotify", title: "Spotify", size: [800, 650], min: [620, 470], render: renderSpotify },
    calendar: { name: "Calendar", title: "Calendar", size: [980, 680], min: [700, 500], render: renderCalendar },
    notes: { name: "Notes", title: "Notes", size: [1060, 680], min: [760, 500], render: renderNotes },
    terminal: { name: "Terminal", title: "riz — zsh", size: [780, 520], min: [580, 400], render: renderTerminal },
    trash: { name: "Finder", title: "Trash", size: [720, 500], min: [560, 400], render: renderTrash }
  };

  const appIconMap = Object.fromEntries(Object.entries(DOCK_CATALOG).map(([key, item]) => [item.app, item.icon || "assets/icons/macos/document.png?v=106"]));
  Object.assign(appIconMap, { work: "assets/icons/macos/finder.png?v=106", media: "assets/icons/macos/photos.png?v=106", calendar: "assets/icons/macos/document.png?v=106" });

  const spotlightItems = [
    ["About Riz", "Riz Zaheer · Chicago · internet home", "about bio riz zaheer", "about"],
    ["Selected Work", "Parker, Blue Specs, Whop, Windsurf", "finder work portfolio projects", "work"],
    ["Photos", "Photography and visual archive", "photos camera media gallery", "photos"],
    ["Parker", "AI creative strategy", "parker ecommerce ai work", "parker"],
    ["Safari", "Browse Rizvisions links", "web browser links", "safari"],
    ["Instagram", "Choose a profile", "social instagram", "instagram"],
    ["Spotify", "Rizvisions playlist", "music playlist", "spotify"],
    ["Calendar", "Today and the month at a glance", "calendar dates", "calendar"],
    ["Notes", "Rizvisions notes and scratchpad", "notes writing", "notes"],
    ["Terminal", "A tiny command line", "terminal zsh command", "terminal"],
    ["System Settings", "Appearance and desktop preferences", "settings appearance wallpaper", "settings"]
  ].map(([title, subtitle, keywords, app]) => ({ title, subtitle, keywords, icon: appIconMap[app], run: () => openApp(app) }));

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!parsed) return clone(DEFAULT_STATE);
      const windowPlacementVersion = Number(parsed.windowPlacementVersion) || 0;
      const storedNotes = Array.isArray(parsed.noteDocuments) && parsed.noteDocuments.length
        ? parsed.noteDocuments
        : clone(DEFAULT_STATE.noteDocuments);
      if (!Array.isArray(parsed.noteDocuments) && parsed.notes && parsed.notes !== LEGACY_DEFAULT_NOTE) {
        const timestamp = new Date().toISOString();
        storedNotes.unshift({
          id:`previous-note-${Date.now()}`,
          title:"Previous Note",
          bodyHtml:`<div>${escapeHtml(parsed.notes).replace(/\n/g,"<br>")}</div>`,
          createdAt:timestamp,
          updatedAt:timestamp,
          locked:false
        });
      }
      const selectedNoteId = storedNotes.some((note) => note.id === parsed.selectedNoteId)
        ? parsed.selectedNoteId
        : storedNotes[0].id;
      return {
        ...clone(DEFAULT_STATE), ...parsed,
        icons: { ...clone(defaultIcons), ...(parsed.icons || {}) },
        photos: { ...clone(defaultPhotos), ...(parsed.photos || {}) },
        widget: { ...(parsed.widget || {}) },
        windowPlacementVersion: 2,
        windows: windowPlacementVersion >= 2 ? (parsed.windows || {}) : {},
        dock: normalizeDock(parsed.dock || DEFAULT_DOCK),
        noteDocuments: storedNotes,
        selectedNoteId
      };
    } catch { return clone(DEFAULT_STATE); }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage can be blocked */ }
  }

  function normalizeDock(keys) {
    const middle = [];
    (Array.isArray(keys) ? keys : DEFAULT_DOCK).forEach((key) => {
      if (!DOCK_CATALOG[key] || key === "finder" || key === "trash" || middle.includes(key)) return;
      middle.push(key);
    });
    return ["finder", ...middle, "trash"];
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  }

  function playSound(kind = "select") {
    if (!state.sound || Number(state.volume) <= 0) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = kind === "open" ? 500 : kind === "close" ? 270 : 390;
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.004, Number(state.volume) / 100 * 0.025), audioContext.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.09);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(); oscillator.stop(audioContext.currentTime + 0.1);
    } catch { /* audio is decorative */ }
  }

  function setWallpaper(name, persist = true) {
    const allowed = ["grid", "dark", "maroon", "forest"];
    state.wallpaper = allowed.includes(name) ? name : "grid";
    os.dataset.wallpaper = state.wallpaper;
    $$('[data-check]').forEach((node) => { node.textContent = node.dataset.check === state.wallpaper ? "✓" : ""; });
    if (persist) saveState();
  }

  function cycleWallpaper() {
    const order = ["grid", "dark", "maroon", "forest"];
    setWallpaper(order[(order.indexOf(state.wallpaper) + 1) % order.length]);
    showToast(`${state.wallpaper[0].toUpperCase()}${state.wallpaper.slice(1)} appearance`);
  }

  function applyDisplayState() {
    if (volumeSlider) volumeSlider.value = String(Number(state.volume ?? 54));
    ccFocus?.classList.toggle("active", Boolean(state.focus));
    ccFocus?.setAttribute("aria-pressed",String(Boolean(state.focus)));
    const focusLabel = $("#ccFocusLabel"); if (focusLabel) focusLabel.textContent = state.focus ? "On" : "Off";
    os.classList.toggle("focus-mode", Boolean(state.focus));
  }

  function applyIconLayout() {
    iconNodes.forEach((node) => {
      const pos = state.icons[node.dataset.id] || defaultIcons[node.dataset.id];
      if (!pos) return;
      node.style.setProperty("--x", `${pos.x}%`);
      node.style.setProperty("--y", `${pos.y}%`);
      node.style.left = "var(--x)"; node.style.top = "var(--y)";
    });
  }

  function renderDesktopPhotos() {
    if (!desktopPhotosRoot) return;
    desktopPhotosRoot.innerHTML = "";
    (CONTENT.desktopPhotos || []).forEach((photo, index) => {
      const saved = state.photos[photo.id] || defaultPhotos[photo.id] || {};
      const mediaType = photo.type || mediaTypeFromSrc(photo.src);
      const aspect = Math.max(.55, Math.min(1.8, mediaAspectRatio(photo, mediaType)));
      const orientation = aspect > 1.12 ? "landscape" : aspect < .88 ? "portrait" : "square";
      const file = document.createElement("button");
      file.type = "button";
      file.className = "photo-file";
      file.dataset.photoId = photo.id;
      file.dataset.mediaType = mediaType;
      file.dataset.mediaOrientation = orientation;
      file.style.setProperty("--photo-x", `${saved.x ?? photo.x}%`);
      file.style.setProperty("--photo-y", `${saved.y ?? photo.y}%`);
      file.style.setProperty("--photo-rotation", `${saved.rotation ?? photo.rotation ?? 0}deg`);
      file.style.setProperty("--photo-aspect", "1");
      file.style.setProperty("--photo-width", `${photo.desktopWidth || 132}px`);
      file.style.left = "var(--photo-x)"; file.style.top = "var(--photo-y)";
      file.style.zIndex = String(saved.z || index + 1);
      const isVideo = mediaType === "video";
      const preview = isVideo
        ? (
            photo.poster
              ? `<img src="${escapeHtml(photo.poster)}" alt="${escapeHtml(photo.alt || "Rizvisions video")}" draggable="false">`
              : photo.src
                ? `<video src="${escapeHtml(photo.src)}" muted playsinline preload="metadata" aria-label="${escapeHtml(photo.alt || "Rizvisions video")}" draggable="false"></video>`
                : `<span class="desktop-video-placeholder" aria-hidden="true">▶</span>`
          ) + `<span class="desktop-video-badge">▶</span>`
        : `<img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt || "Rizvisions photo")}" draggable="false">`;
      file.innerHTML = `<span class="photo-paper ${photo.monochrome ? "monochrome" : ""}">${preview}</span><span class="photo-label">${escapeHtml(photo.displayName || photo.filename || photo.src.split("/").pop())}</span>`;
      file.addEventListener("pointerdown", (event) => beginDesktopObjectDrag(event, file));
      file.addEventListener("click", (event) => {
        event.stopPropagation();
        if(file._toggled){delete file._toggled;return}
        if (file._suppressClick) return;
        selectDesktopPhoto(file, event.shiftKey || event.metaKey || event.ctrlKey);
      });
      file.addEventListener("dblclick", (event) => { event.preventDefault(); openMediaFile(photo); });
      file.addEventListener("contextmenu", (event) => {
        event.preventDefault(); event.stopPropagation();
        selectDesktopPhoto(file, false); contextPhotoId = photo.id; closeMenus();
        positionPopover(photoContextMenu, event.clientX, event.clientY);
        photoContextMenu.classList.add("open");
      });
      desktopPhotosRoot.appendChild(file);
    });
    photoZCounter = Math.max(80, ...$$(".photo-file", desktopPhotosRoot).map((node) => Number(node.style.zIndex) || 0));
  }

  function applyPhotoLayout() {
    $$(".photo-file", desktopPhotosRoot).forEach((file) => {
      const id = file.dataset.photoId;
      const photo = (CONTENT.desktopPhotos || []).find((item) => item.id === id) || {};
      const saved = state.photos[id] || defaultPhotos[id] || {};
      file.style.setProperty("--photo-x", `${saved.x ?? photo.x}%`);
      file.style.setProperty("--photo-y", `${saved.y ?? photo.y}%`);
      file.style.setProperty("--photo-rotation", `${saved.rotation ?? photo.rotation ?? 0}deg`);
      file.style.left = "var(--photo-x)"; file.style.top = "var(--photo-y)";
      file.style.zIndex = String(saved.z || 1);
    });
  }

  function clearDesktopSelection() {
    iconNodes.forEach((node) => node.classList.remove("selected"));
    $$(".photo-file", desktopPhotosRoot).forEach((node) => node.classList.remove("selected"));
    selectedPhotoId = null;
  }

  function selectDesktopItem(node, additive = false) {
    if (!additive) clearDesktopSelection();
    node.classList.toggle("selected", additive ? !node.classList.contains("selected") : true);
    playSound("select");
  }

  function selectDesktopPhoto(node, additive = false) {
    if (!additive) clearDesktopSelection();
    node.classList.toggle("selected", additive ? !node.classList.contains("selected") : true);
    selectedPhotoId = node.classList.contains("selected") ? node.dataset.photoId : null;
    playSound("select");
  }

  function selectedDesktopObjects() {
    return [...iconNodes, ...$$(".photo-file", desktopPhotosRoot)].filter((node) => node.classList.contains("selected"));
  }

  function objectBox(node) {
    const desktopRect = desktop.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    return { left: rect.left - desktopRect.left, top: rect.top - desktopRect.top, width: rect.width, height: rect.height, centerX: rect.left - desktopRect.left + rect.width / 2, centerY: rect.top - desktopRect.top + rect.height / 2 };
  }

  function persistObjectPosition(node) {
    const x = parseFloat(node.style.left) / desktop.clientWidth * 100;
    const y = parseFloat(node.style.top) / desktop.clientHeight * 100;
    if (node.classList.contains("desktop-item")) {
      state.icons[node.dataset.id] = { x: +x.toFixed(3), y: +y.toFixed(3) };
      node.style.setProperty("--x", `${x}%`); node.style.setProperty("--y", `${y}%`);
      node.style.left = "var(--x)"; node.style.top = "var(--y)";
    } else {
      const id = node.dataset.photoId;
      const current = state.photos[id] || defaultPhotos[id] || {};
      state.photos[id] = { ...current, x: +x.toFixed(3), y: +y.toFixed(3), z: Number(node.style.zIndex) || current.z || 1 };
      node.style.setProperty("--photo-x", `${x}%`); node.style.setProperty("--photo-y", `${y}%`);
      node.style.left = "var(--photo-x)"; node.style.top = "var(--photo-y)";
    }
  }

  function beginDesktopObjectDrag(event, target) {
    if (event.button !== 0) return;
    event.preventDefault(); event.stopPropagation();
    const additive = event.shiftKey || event.metaKey || event.ctrlKey;
    if(additive){
      target._toggled=true;
      if(target.classList.contains('photo-file'))selectDesktopPhoto(target,true);else selectDesktopItem(target,true);
      return;
    }
    if (!target.classList.contains("selected")) {
      if (target.classList.contains("photo-file")) selectDesktopPhoto(target, additive);
      else selectDesktopItem(target, additive);
    }
    let group = selectedDesktopObjects(); if (!group.length) group = [target];
    const startX = event.clientX, startY = event.clientY;
    const starts = new Map(group.map((node) => [node, objectBox(node)]));
    let moved = false, lastX = startX, lastY = startY;
    group.filter((node) => node.classList.contains("photo-file")).forEach((node) => { node.style.zIndex = String(++photoZCounter); });
    document.body.classList.add("desktop-dragging");

    const move = (moveEvent) => {
      lastX = moveEvent.clientX; lastY = moveEvent.clientY;
      let dx = lastX - startX, dy = lastY - startY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      const liveDockRect = dock.getBoundingClientRect();
      const overDock = lastX >= liveDockRect.left - 20 && lastX <= liveDockRect.right + 20 && lastY >= liveDockRect.top - 35 && lastY <= liveDockRect.bottom + 20;
      dock.classList.toggle("drop-ready", Boolean(overDock && group.length === 1 && target.classList.contains("desktop-item") && target.dataset.dockKey));
      group.forEach((node) => {
        const start = starts.get(node);
        const halfW = start.width / 2, halfH = start.height / 2;
        const x = Math.min(desktop.clientWidth - halfW - 6, Math.max(halfW + 6, start.centerX + dx));
        const y = Math.min(desktop.clientHeight - halfH - 105, Math.max(halfH + 6, start.centerY + dy));
        node.classList.add("dragging"); node.style.left = `${x}px`; node.style.top = `${y}px`;
      });
    };

    const finish = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      document.body.classList.remove("desktop-dragging");
      dock.classList.remove("drop-ready");
      const dockRect = dock.getBoundingClientRect();
      const droppedOnDock = moved && lastX >= dockRect.left - 20 && lastX <= dockRect.right + 20 && lastY >= dockRect.top - 30 && lastY <= dockRect.bottom + 20;
      const singleDockKey = group.length === 1 && target.classList.contains("desktop-item") ? target.dataset.dockKey : null;
      group.forEach((node) => {
        node.classList.remove("dragging"); node._suppressClick = moved;
        setTimeout(() => { node._suppressClick = false; }, 0);
      });
      if (droppedOnDock && singleDockKey) {
        addAppToDock(singleDockKey, lastX);
        const original = state.icons[target.dataset.id] || defaultIcons[target.dataset.id];
        target.style.setProperty("--x", `${original.x}%`); target.style.setProperty("--y", `${original.y}%`);
        target.style.left = "var(--x)"; target.style.top = "var(--y)";
      } else if (moved) {
        group.forEach(persistObjectPosition); saveState();
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish, { once: true });
  }

  function beginMarqueeSelection(event) {
    if (event.button !== 0 || !(event.target === desktop || event.target.classList.contains("wallpaper"))) return;
    if (event.target.closest(".mac-window,.dock,.photo-file,.desktop-item,.menu-bar")) return;
    event.preventDefault(); closeMenus();
    const desktopRect = desktop.getBoundingClientRect();
    const startX = event.clientX - desktopRect.left, startY = event.clientY - desktopRect.top;
    const additive = event.shiftKey || event.metaKey || event.ctrlKey;
    const preserved = new Set(additive ? selectedDesktopObjects() : []);
    if (!additive) clearDesktopSelection();
    selectionRectangle.hidden = false;
    selectionRectangle.classList.add("active");
    const move = (moveEvent) => {
      const x = moveEvent.clientX - desktopRect.left, y = moveEvent.clientY - desktopRect.top;
      const left = Math.min(startX, x), top = Math.min(startY, y), width = Math.abs(x - startX), height = Math.abs(y - startY);
      Object.assign(selectionRectangle.style, { left:`${left}px`, top:`${top}px`, width:`${width}px`, height:`${height}px` });
      const box = { left, top, right:left+width, bottom:top+height };
      [...iconNodes, ...$$(".photo-file", desktopPhotosRoot)].forEach((node) => {
        const rect = objectBox(node); const hit = rect.left < box.right && rect.left + rect.width > box.left && rect.top < box.bottom && rect.top + rect.height > box.top;
        node.classList.toggle("selected", hit || preserved.has(node));
      });
    };
    const finish = () => {
      desktop._suppressClear=selectionRectangle.offsetWidth>4||selectionRectangle.offsetHeight>4;
      setTimeout(()=>desktop._suppressClear=false,0);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", finish);
      selectionRectangle.hidden = true;
      selectionRectangle.classList.remove("active");
      Object.assign(selectionRectangle.style, { width:"0", height:"0" });
      const selectedPhoto = $$(".photo-file.selected", desktopPhotosRoot)[0]; selectedPhotoId = selectedPhoto?.dataset.photoId || null;
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", finish, { once:true });
  }

  function defaultWindowRect(appId, width, height) {
    const area = mediaWorkArea();
    const availableWidth = area.right - area.left;
    const availableHeight = area.bottom - area.top;
    const w = Math.min(width, availableWidth);
    const h = Math.min(height, availableHeight);
    return {
      left: Math.round(area.left + (availableWidth - w) / 2),
      top: Math.round(area.top + (availableHeight - h) / 2),
      width:w,
      height:h
    };
  }

  function clampWindowRect(rect, definition = {}) {
    const area = mediaWorkArea();
    const availableWidth = area.right - area.left;
    const availableHeight = area.bottom - area.top;
    const minWidth = Math.min(definition.min?.[0] || 560, availableWidth);
    const minHeight = Math.min(definition.min?.[1] || 390, availableHeight);
    const requestedWidth = Number(rect.width) || minWidth;
    const requestedHeight = Number(rect.height) || minHeight;
    const width = Math.min(Math.max(minWidth, requestedWidth), availableWidth);
    const height = Math.min(Math.max(minHeight, requestedHeight), availableHeight);
    const requestedLeft = Number.isFinite(Number(rect.left)) ? Number(rect.left) : area.left;
    const requestedTop = Number.isFinite(Number(rect.top)) ? Number(rect.top) : area.top;
    return {
      width,
      height,
      left:Math.min(Math.max(area.left, requestedLeft), area.right - width),
      top:Math.min(Math.max(area.top, requestedTop), area.bottom - height)
    };
  }

  function clampDraggedWindowRect(rect) {
    const width = Number(rect.width) || 560;
    const height = Number(rect.height) || 390;
    const horizontalGrip = Math.min(96, width);
    const verticalGrip = Math.min(56, height);
    return {
      width,
      height,
      left:Math.min(Math.max(horizontalGrip-width, Number(rect.left) || 0), desktop.clientWidth-horizontalGrip),
      top:Math.min(Math.max(0, Number(rect.top) || 0), desktop.clientHeight-verticalGrip)
    };
  }

  function createWindow(appId, definition = appDefinitions[appId]) {
    if (!definition) return null;
    const fragment = windowTemplate.content.cloneNode(true);
    const win = $(".mac-window", fragment);
    win.dataset.appWindow = appId;win.dataset.space=String(space);
    win.dataset.appName = definition.name || definition.title;
    win.setAttribute("aria-label", definition.title);
    $(".window-title", win).textContent = definition.title;
    $(".window-body", win).innerHTML = definition.render();
    const saved = state.windows[appId];
    const initial = clampWindowRect((definition.lockAspect ? null : saved) || defaultWindowRect(appId, ...definition.size), definition);
    win._windowDefinition = definition;
    Object.assign(win.style, { left:`${initial.left}px`, top:`${initial.top}px`, width:`${initial.width}px`, height:`${initial.height}px`, zIndex:++zCounter });
    windowsRoot.appendChild(win); wireWindow(win, definition); wireAppSpecific(win, appId); focusWindow(win);
    return win;
  }

  function openApp(appId) {
    closeMenus();
    let win = windowsRoot.querySelector(`[data-app-window="${CSS.escape(appId)}"]`);
    if (!win) win = createWindow(appId);
    if (!win) return null;
    reveal(win); focusWindow(win); playSound("open"); renderDock(); bounceDock(appId);
    return win;
  }

  function openProject(projectId) {
    const project = projectDefinitions[projectId]; if (!project) return null;
    const appId = `project-${projectId}`;
    let win = windowsRoot.querySelector(`[data-app-window="${CSS.escape(appId)}"]`);
    if (!win) win = createWindow(appId, { name:"Finder", title:project.title, size:[980,650], min:[660,440], render:() => renderProject(project, projectId) });
    reveal(win); focusWindow(win); playSound("open");
    return win;
  }

  function mediaAspectRatio(media, type = media?.type || "image") {
    const width = Number(media?.width), height = Number(media?.height);
    if (width > 0 && height > 0) return width / height;
    if (Number(media?.aspectRatio) > 0) return Number(media.aspectRatio);
    return type === "video" ? 16 / 9 : 4 / 3;
  }

  function mediaWindowSize(media, type) {
    const ratio = Math.max(.28, Math.min(4, mediaAspectRatio(media, type)));
    const area = mediaWorkArea();
    const availableWidth = Math.max(240, area.right - area.left);
    const availableHeight = Math.max(280, area.bottom - area.top);
    let bodyWidth, bodyHeight;
    if (ratio < 1) {
      bodyHeight = Math.min(790, availableHeight);
      bodyWidth = bodyHeight * ratio;
    } else {
      bodyWidth = Math.min(1080, availableWidth);
      bodyHeight = bodyWidth / ratio;
      if (bodyHeight > availableHeight) { bodyHeight = availableHeight; bodyWidth = bodyHeight * ratio; }
    }
    return [Math.round(Math.min(availableWidth, bodyWidth)), Math.round(Math.min(availableHeight, bodyHeight))];
  }

  function mediaWorkArea() {
    const gap = 16;
    const dockWrap = dock.closest(".dock-wrap");
    const desktopRect = desktop.getBoundingClientRect();
    const dockRect = dockWrap?.getBoundingClientRect();
    const dockTop = dockRect?.height ? Math.floor(dockRect.top - desktopRect.top - gap) : desktop.clientHeight - 118;
    return {
      left: gap,
      top: gap,
      right: Math.max(gap + 240, desktop.clientWidth - gap),
      bottom: Math.max(gap + 280, Math.min(desktop.clientHeight - gap, dockTop))
    };
  }

  function fitMediaRectToWorkArea(ratio, preferred = {}, center = true) {
    const safeRatio = Math.max(.28, Math.min(4, Number(ratio) || 1));
    const area = mediaWorkArea();
    const maxWidth = area.right - area.left;
    const maxHeight = area.bottom - area.top;
    let width;
    let height;
    if (safeRatio < 1) {
      height = Math.min(maxHeight, Number(preferred.height) || Math.min(790, maxHeight));
      width = height * safeRatio;
    } else {
      width = Math.min(maxWidth, Number(preferred.width) || Math.min(1080, maxWidth));
      height = width / safeRatio;
    }
    if (width > maxWidth) { width = maxWidth; height = width / safeRatio; }
    if (height > maxHeight) { height = maxHeight; width = height * safeRatio; }
    const centeredLeft = area.left + (maxWidth - width) / 2;
    const centeredTop = area.top + (maxHeight - height) / 2;
    const requestedLeft = Number(preferred.left);
    const requestedTop = Number(preferred.top);
    const left = center || !Number.isFinite(requestedLeft)
      ? centeredLeft
      : Math.max(area.left, Math.min(area.right - width, requestedLeft));
    const top = center || !Number.isFinite(requestedTop)
      ? centeredTop
      : Math.max(area.top, Math.min(area.bottom - height, requestedTop));
    return { left:Math.round(left), top:Math.round(top), width:Math.round(width), height:Math.round(height) };
  }

  function applyMediaWindowRect(win, rect) {
    Object.assign(win.style, { left:`${rect.left}px`, top:`${rect.top}px`, width:`${rect.width}px`, height:`${rect.height}px` });
  }

  function syncMediaWindowToIntrinsic(win, media, type) {
    const element = type === "video" ? $("video", win) : $(".media-viewer > img", win);
    if (!element) return;
    const sync = () => {
      const width = type === "video" ? element.videoWidth : element.naturalWidth;
      const height = type === "video" ? element.videoHeight : element.naturalHeight;
      if (!(width > 0 && height > 0) || !win.isConnected) return;
      const ratio = Math.max(.28, Math.min(4, width / height));
      const current = { width:win.offsetWidth, height:win.offsetHeight };
      const minWidth = ratio < 1 ? Math.max(220, Math.round(380 * ratio)) : 420;
      win._mediaIntrinsicRatio = ratio;
      win._windowDefinition.lockAspect = ratio;
      win._windowDefinition.min = [minWidth, Math.round(minWidth / ratio)];
      win.style.setProperty("--media-aspect", String(ratio));
      const currentRatio = current.height > 0 ? current.width / current.height : 0;
      if (Math.abs(currentRatio - ratio) > .002) applyMediaWindowRect(win, fitMediaRectToWorkArea(ratio, current, true));
      saveWindowRect(win);
    };
    if ((type === "video" && element.readyState >= 1) || (type !== "video" && element.complete)) sync();
    else element.addEventListener(type === "video" ? "loadedmetadata" : "load", sync, { once:true });
  }

  function restoreMediaWindowAfterFullscreen(win) {
    if (!win._preFullscreenRect || !win.isConnected) return;
    const preferred = win._preFullscreenRect;
    const ratio = win._mediaIntrinsicRatio || Number(win._windowDefinition?.lockAspect) || preferred.width / preferred.height;
    const rect = fitMediaRectToWorkArea(ratio, preferred, false);
    win._preFullscreenRect = null;
    const restore = () => { if (win.isConnected && !document.fullscreenElement) applyMediaWindowRect(win, rect); };
    restore();
    requestAnimationFrame(() => requestAnimationFrame(restore));
    setTimeout(restore, 80);
  }

  function openMediaFile(media) {
    if (!media?.src) return null;
    const idBase = media.id || media.filename || media.src;
    const appId = `media-${safeId(idBase)}`;
    let win = windowsRoot.querySelector(`[data-app-window="${CSS.escape(appId)}"]`);
    if (!win) {
      const type = media.type || mediaTypeFromSrc(media.src);
      const ratio = Math.max(.28, Math.min(4, mediaAspectRatio(media, type)));
      const [width, height] = mediaWindowSize(media, type);
      const minWidth = ratio < 1 ? Math.max(240, Math.round(380 * ratio)) : 480;
      win = createWindow(appId, {
        name: type === "video" ? "Video" : "Preview",
        title: media.displayName || media.filename || media.src.split("/").pop() || "Media",
        size:[width,height], min:[minWidth, Math.round(minWidth / ratio)], lockAspect:ratio,
        render:() => renderMediaViewer(media, type)
      });
      win.classList.add("media-window", `media-window-${type}`);
      applyMediaWindowRect(win, fitMediaRectToWorkArea(ratio, { width, height }, true));
      wireMediaPlayback(win, media);
      syncMediaWindowToIntrinsic(win, media, type);
    }
    reveal(win); focusWindow(win); playSound("open");
    return win;
  }

  function focusWindow(win) {
    if (!win || win.hidden) return;
    activeWindow = win;
    $$(".mac-window", windowsRoot).forEach((node) => node.classList.toggle("inactive", node !== win));
    win.style.zIndex = String(++zCounter);
    activeAppName.textContent = win.dataset.appName || appDefinitions[win.dataset.appWindow]?.name || "Rizvisions";
    renderDock();
  }

  function saveWindowRect(win) {
    if (!win || win.hidden || win.classList.contains("maximized") || win.classList.contains("war-immersive")) return;
    const appId = win.dataset.appWindow;
    state.windows[appId] = { left:win.offsetLeft, top:win.offsetTop, width:win.offsetWidth, height:win.offsetHeight };
    saveState();
  }

  function closeWindow(win = activeWindow) {
    if (!win) return;
    if (win._fullscreenChangeHandler) document.removeEventListener("fullscreenchange", win._fullscreenChangeHandler);
    saveWindowRect(win); win._terminalDispose?.(); win.remove(); playSound("close");
    activeWindow = $$(".mac-window:not([hidden])", windowsRoot).sort((a,b) => Number(a.style.zIndex)-Number(b.style.zIndex)).pop() || null;
    if (activeWindow) focusWindow(activeWindow); else activeAppName.textContent = "Rizvisions";
    renderDock();
  }

  const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function dockFrame(win) {
    const id=win.dataset.appWindow;
    const icon=$$('.dock-item',dock).find(b=>b.dataset.app===id)||$('.dock-item[data-dock-key="finder"]',dock)||dock;
    const r=icon.getBoundingClientRect(), w=win.getBoundingClientRect();
    const dx=r.left+r.width/2-w.left-w.width/2,dy=r.top+r.height/2-w.top-w.height/2;
    return {transform:'translate('+dx+'px,'+dy+'px) scale('+Math.min(.25,48/w.width)+')',opacity:0};
  }
  function reveal(win){
    const wasHidden=win.hidden;
    win.dataset.space=String(space);delete win.dataset.parked;
    if(win._flight)win._flight.onfinish=null;
    win._flight?.cancel();win._flight=null;win.hidden=false;win.inert=false;
    if(wasHidden&&!quiet())win._flight=win.animate([dockFrame(win),{transform:'none',opacity:1}],{duration:290,easing:'cubic-bezier(.2,.8,.25,1)'});
  }
  function minimizeWindow(win = activeWindow) {
    if(!win||win.hidden||win.inert)return;
    win._terminalReturnDesktop?.();saveWindowRect(win);win._flight?.cancel();win.inert=true;
    const finish=()=>{
      if(!win.isConnected)return;
      win.hidden=true;win.inert=false;win._flight=null;
      activeWindow=visibleWindows()[0]||null;
      if(activeWindow)focusWindow(activeWindow);else activeAppName.textContent="Rizvisions";
      renderDock();
    };
    if(quiet())return finish();
    win._flight=win.animate([{transform:'none',opacity:1},dockFrame(win)],{duration:265,easing:'cubic-bezier(.4,0,.65,1)'});
    win._flight.onfinish=finish;
  }

  function zoomWindow(win = activeWindow) {
    if (!win) return;
    if (win.classList.contains("maximized")) {
      const previous = JSON.parse(win.dataset.previousRect || "{}");
      const restored = clampWindowRect(previous, win._windowDefinition || {});
      win.classList.remove("maximized"); Object.assign(win.style, { left:`${restored.left}px`, top:`${restored.top}px`, width:`${restored.width}px`, height:`${restored.height}px` });
    } else {
      const area = mediaWorkArea();
      win.dataset.previousRect = JSON.stringify({ left:win.offsetLeft, top:win.offsetTop, width:win.offsetWidth, height:win.offsetHeight });
      win.classList.add("maximized"); Object.assign(win.style, { left:`${area.left}px`, top:`${area.top}px`, width:`${area.right-area.left}px`, height:`${area.bottom-area.top}px` });
    }
    focusWindow(win);
  }

  function wireWindow(win, definition) {
    win.addEventListener('dblclick',event=>{
      if(definition.lockAspect||win.classList.contains('war-immersive')||event.target.closest('button,input,textarea,a,[contenteditable],[data-resize]'))return;
      if(event.clientY-win.getBoundingClientRect().top<=50)zoomWindow(win);
    });
    win.addEventListener("pointerdown", (event) => {
      focusWindow(win);
      if (event.defaultPrevented || win.classList.contains("maximized") || win.classList.contains("war-immersive")) return;
      const rect = win.getBoundingClientRect();
      const inTopBand = event.clientY >= rect.top && event.clientY <= rect.top + 56;
      const isControl = event.target.closest?.("button,input,textarea,a,iframe,[contenteditable='true']");
      if (inTopBand && !isControl) beginWindowDrag(event, win);
    });
    $$("[data-window-action]", win).forEach((button) => button.addEventListener("click", (event) => {
      event.stopPropagation(); const action = button.dataset.windowAction;
      if (action === "close") closeWindow(win);
      if (action === "minimize") minimizeWindow(win);
      if (action === "zoom") {
        if (win.classList.contains("media-window")) {
          const viewer = $(".media-viewer", win);
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch?.(() => {});
          } else if (viewer?.requestFullscreen) {
            win._preFullscreenRect = { left:win.offsetLeft, top:win.offsetTop, width:win.offsetWidth, height:win.offsetHeight };
            viewer.requestFullscreen().catch(() => { win._preFullscreenRect = null; });
          }
        } else zoomWindow(win);
      }
    }));
    if (definition.lockAspect && !win._fullscreenChangeHandler) {
      win._fullscreenChangeHandler = () => {
        if (document.fullscreenElement || !win._preFullscreenRect || !win.isConnected) return;
        restoreMediaWindowAfterFullscreen(win);
      };
      document.addEventListener("fullscreenchange", win._fullscreenChangeHandler);
    }
    $(".drag-handle", win).addEventListener("pointerdown", (event) => beginWindowDrag(event, win));
    $$(".finder-toolbar,.photos-topbar,.photos-viewer-toolbar,.chat-header,.safari-toolbar,.notes-browser-toolbar,.notes-editor-toolbar,.calendar-toolbar", win)
      .forEach((surface) => surface.addEventListener("pointerdown", (event) => beginWindowDrag(event, win)));
    $$("[data-resize]", win).forEach((handle) => handle.addEventListener("pointerdown", (event) => beginWindowResize(event, win, handle.dataset.resize, definition)));
  }

  function beginWindowDrag(event, win) {
    if (event.button !== 0 || event.target.closest?.("button,input,textarea,a,iframe,[contenteditable='true']") || win.classList.contains("maximized")) return;
    event.preventDefault(); focusWindow(win);
    const startX = event.clientX, startY = event.clientY, startLeft = win.offsetLeft, startTop = win.offsetTop;
    let side;
    const move = e=>{
      const r=clampDraggedWindowRect({left:startLeft+e.clientX-startX,top:startTop+e.clientY-startY,width:win.offsetWidth,height:win.offsetHeight});
      win.style.left=r.left+'px';win.style.top=r.top+'px';
      side=win._windowDefinition.lockAspect?'':e.clientX<12?'left':e.clientX>innerWidth-12?'right':e.clientY<8?'full':'';
      hint.hidden=!side;
      if(side)Object.assign(hint.style,tileRect(side));
    };
    const finish=e=>{
      for(const type of ['pointerup','pointercancel','blur'])window.removeEventListener(type,finish);
      window.removeEventListener('pointermove',move);hint.hidden=true;
      if(side&&e.type==='pointerup')tile(win,side);
      else saveWindowRect(win);
    };
    window.addEventListener('pointermove',move);
    for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,finish);
  }

  function beginWindowResize(event, win, direction, definition) {
    if (event.button !== 0 || win.classList.contains("maximized")) return;
    event.preventDefault(); event.stopPropagation(); focusWindow(win); document.body.classList.add("window-resizing");
    const start = { x:event.clientX, y:event.clientY, left:win.offsetLeft, top:win.offsetTop, width:win.offsetWidth, height:win.offsetHeight };
    const minW = definition.min?.[0] || 560, minH = definition.min?.[1] || 390;
    const move = (moveEvent) => {
      const dx = moveEvent.clientX-start.x, dy = moveEvent.clientY-start.y;
      let left=start.left, top=start.top, width=start.width, height=start.height;
      const ratio = Number(definition.lockAspect);
      if (ratio > 0) {
        const requestedWidth = direction.includes("e") ? start.width + dx
          : direction.includes("w") ? start.width - dx
          : (direction.includes("s") ? start.height + dy : start.height - dy) * ratio;
        const area = mediaWorkArea();
        const maxWidth = Math.min(area.right - area.left, (area.bottom - area.top) * ratio);
        const boundedMinWidth = Math.min(Math.max(minW, minH * ratio), maxWidth);
        width = Math.max(boundedMinWidth, Math.min(maxWidth, requestedWidth));
        height = width / ratio;
        if (direction.includes("w")) left = start.left + (start.width - width);
        if (direction.includes("n")) top = start.top + (start.height - height);
      } else {
        if (direction.includes("e")) width = Math.max(minW, start.width + dx);
        if (direction.includes("s")) height = Math.max(minH, start.height + dy);
        if (direction.includes("w")) { width=Math.max(minW,start.width-dx); left=start.left+(start.width-width); }
        if (direction.includes("n")) { height=Math.max(minH,start.height-dy); top=start.top+(start.height-height); }
      }
      const clamped = ratio > 0
        ? (() => {
          const area = mediaWorkArea();
          return { width, height, left:Math.min(Math.max(area.left, left), area.right-width), top:Math.min(Math.max(area.top, top), area.bottom-height) };
        })()
        : clampWindowRect({ left,top,width,height }, definition);
      Object.assign(win.style, { left:`${clamped.left}px`, top:`${clamped.top}px`, width:`${clamped.width}px`, height:`${clamped.height}px` });
    };
    const finish = () => { window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",finish); document.body.classList.remove("window-resizing"); saveWindowRect(win); };
    window.addEventListener("pointermove",move); window.addEventListener("pointerup",finish,{once:true});
  }

  function renderDock() {
    const oldRects = new Map($$(".dock-item[data-dock-key]", dock).map((node) => [node.dataset.dockKey, node.getBoundingClientRect()]));
    dock.innerHTML = "";
    const pinnedKeys = normalizeDock(state.dock);
    state.dock = pinnedKeys;

    // Any open standard app that is not pinned gets a temporary Dock icon.
    // It remains there while the window is open or minimized, and disappears on close.
    const openAppIds = [...new Set($$(".mac-window", windowsRoot).map((win) => win.dataset.appWindow))];
    const temporaryKeys = [];
    openAppIds.forEach((appId) => {
      const key = Object.keys(DOCK_CATALOG).find((catalogKey) => {
        const item = DOCK_CATALOG[catalogKey];
        return !["finder", "trash"].includes(catalogKey) && item.app === appId;
      });
      if (key && !pinnedKeys.includes(key) && !temporaryKeys.includes(key)) temporaryKeys.push(key);
    });

    const renderKeys = [...pinnedKeys.slice(0, -1), ...temporaryKeys, "trash"];
    renderKeys.forEach((key, index) => {
      if (key === "trash" && index > 0) { const sep = document.createElement("span"); sep.className="dock-separator"; dock.appendChild(sep); }
      const item = DOCK_CATALOG[key];
      const temporary = temporaryKeys.includes(key);
      const button = document.createElement("button");
      button.type="button";
      button.className=`dock-item ${item.kind === "trash" ? "trash-dock" : ""} ${temporary ? "temporary-app" : ""}`;
      button.dataset.dockKey=key; button.dataset.app=item.app; button.dataset.tooltip=item.label;
      const running = item.running || $$(".mac-window", windowsRoot).some((win) => {
        const id=win.dataset.appWindow; return id===item.app || (item.app==="work" && id.startsWith("project-"));
      });
      button.classList.toggle("running", running);
      if (item.calendar) {
        const now = new Date();
        button.classList.add("dock-calendar");
        button.innerHTML = `<span class="calendar-icon"><span class="calendar-weekday">${now.toLocaleDateString("en-US", { weekday:"short" }).toUpperCase()}</span><span class="calendar-day">${now.getDate()}</span></span><span class="running-dot"></span>`;
      } else {
        button.innerHTML = `<img src="${item.icon}" alt="">${item.badge ? `<span class="notification-badge dock-badge">${item.badge}</span>` : ""}<span class="running-dot"></span>`;
      }
      button.addEventListener("click", (event) => {
        event.stopPropagation();closeMenus();
        if (button._suppressClick) return;
        const existing = windowsRoot.querySelector(`[data-app-window="${CSS.escape(item.app)}"]`);
        if (existing?.hidden||existing?.inert) { reveal(existing); focusWindow(existing); playSound("open"); renderDock(); }
        else openApp(item.app);
      });
      if (!temporary) wireDockDrag(button, key);
      dock.appendChild(button);
    });
    updateClockAndCalendar();
    requestAnimationFrame(() => {
      $$(".dock-item[data-dock-key]", dock).forEach((node) => {
        const old = oldRects.get(node.dataset.dockKey); if (!old) return;
        const rect = node.getBoundingClientRect(); const dx=old.left-rect.left;
        if (Math.abs(dx)>1) { node.animate([{ transform:`translateX(${dx}px)` },{ transform:"translateX(0)" }],{duration:190,easing:"cubic-bezier(.2,.8,.2,1)"}); }
      });
    });
  }

  function addAppToDock(key, clientX) {
    if (!DOCK_CATALOG[key]) return;
    const without = state.dock.filter((item) => item !== key && item !== "trash" && item !== "finder");
    const dockItems = $$(".dock-item", dock).filter((node) => !["finder","trash"].includes(node.dataset.dockKey));
    let insertAt = without.length;
    dockItems.some((node, index) => { const rect=node.getBoundingClientRect(); if (clientX < rect.left + rect.width/2) { insertAt=index; return true; } return false; });
    without.splice(insertAt,0,key); state.dock=["finder",...without,"trash"]; saveState(); renderDock(); showToast(`${DOCK_CATALOG[key].label} added to Dock`);
  }

  function wireDockDrag(button, key) {
    button.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      const item = DOCK_CATALOG[key];
      const startX = event.clientX, startY = event.clientY;
      let moved = false, lastX = startX, lastY = startY;
      const move = (moveEvent) => {
        lastX = moveEvent.clientX; lastY = moveEvent.clientY;
        if (!moved && Math.hypot(lastX - startX, lastY - startY) < 5) return;
        moved = true; button.classList.add("dock-dragging");
        const candidates = $$(".dock-item[data-dock-key]", dock).filter((node) => node !== button && !["finder","trash"].includes(node.dataset.dockKey));
        const target = candidates.find((node) => lastX < node.getBoundingClientRect().left + node.offsetWidth / 2);
        const separator = $(".dock-separator", dock);
        if (!item.fixed) {
          if (target) dock.insertBefore(button, target);
          else dock.insertBefore(button, separator || null);
        }
      };
      const finish = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", finish);
        button.classList.remove("dock-dragging");
        if (!moved) return;
        button._suppressClick = true;
        setTimeout(() => { button._suppressClick = false; }, 90);
        const rect = dock.getBoundingClientRect();
        const outside = lastY < rect.top - 45 || lastY > rect.bottom + 45 || lastX < rect.left - 45 || lastX > rect.right + 45;
        if (outside && !item.fixed) {
          state.dock = state.dock.filter((dockKey) => dockKey !== key);
          showToast(`${item.label} removed from Dock`);
        } else {
          state.dock = normalizeDock($$(".dock-item[data-dock-key]", dock).map((node) => node.dataset.dockKey));
        }
        saveState(); renderDock();
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", finish, { once:true });
    });
  }

  function bounceDock(appId) {
    const item = dock.querySelector(`.dock-item[data-app="${CSS.escape(appId)}"]`); if (!item) return;
    item.classList.remove("bounce"); void item.offsetWidth; item.classList.add("bounce"); setTimeout(()=>item.classList.remove("bounce"),650);
  }

  function resetDock() { state.dock=[...DEFAULT_DOCK]; state.dockMagnification=true; saveState(); renderDock(); showToast("Dock restored"); }

  function resetLayout() {
    os.classList.add("layout-resetting");
    state.icons = clone(defaultIcons);
    state.photos = clone(defaultPhotos);
    state.windows = {};
    $$(".mac-window",windowsRoot).forEach((win)=>win.remove());
    activeWindow = null;
    activeAppName.textContent = "Rizvisions";
    requestAnimationFrame(() => {
      applyIconLayout(); applyPhotoLayout(); saveState(); renderDock();
      setTimeout(() => os.classList.remove("layout-resetting"), 760);
    });
    showToast("Desktop layout restored");
  }

  function fullReset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    state = clone(DEFAULT_STATE);
    setWallpaper(state.wallpaper,false);
    renderDesktopPhotos(); applyIconLayout(); applyDisplayState(); resetLayout(); renderDock(); saveState();
    showToast("Rizvisions reset");
    playFocusIntro();
  }

  function sortIcons() {
    const cols=[38,46,54,62]; const rows=[23.5,40.5,57.5];
    os.classList.add("layout-resetting");
    iconNodes.forEach((node,index)=>{state.icons[node.dataset.id]={x:cols[index%4],y:rows[Math.floor(index/4)]||57.5};});
    requestAnimationFrame(()=>{applyIconLayout();saveState();setTimeout(()=>os.classList.remove("layout-resetting"),700);});
    showToast("Icons sorted");
  }

  function closeMenus() {
    $$(".menu-popover.open,.context-menu.open").forEach((node)=>node.classList.remove("open"));
    $$(".menu-trigger.open").forEach((node)=>node.classList.remove("open"));
    controlCenter?.classList.remove("open");controlCenter?.setAttribute("aria-hidden","true");
    notificationCenter?.classList.remove("open");notificationCenter?.setAttribute("aria-hidden","true");
  }

  function toggleMenu(trigger) { const menu=$(`#${trigger.dataset.menu}`); const open=menu?.classList.contains("open"); closeMenus(); if(menu&&!open){menu.classList.add("open");trigger.classList.add("open");} }
  function positionPopover(node,x,y){node.style.left=`${Math.min(x,window.innerWidth-node.offsetWidth-12)}px`;node.style.top=`${Math.min(y,window.innerHeight-node.offsetHeight-12)}px`;}

  function openSpotlight(){closeMenus();spotlightBackdrop.classList.add("open");spotlightBackdrop.setAttribute("aria-hidden","false");spotlightInput.value="";renderSpotlightResults("");requestAnimationFrame(()=>spotlightInput.focus());}
  function closeSpotlight(){spotlightBackdrop.classList.remove("open");spotlightBackdrop.setAttribute("aria-hidden","true");spotlightInput.blur();}
  function renderSpotlightResults(query){const q=query.trim().toLowerCase();spotlightMatches=spotlightItems.filter((item)=>!q||`${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase().includes(q)).slice(0,9);spotlightIndex=Math.min(spotlightIndex,Math.max(0,spotlightMatches.length-1));spotlightResults.innerHTML=spotlightMatches.length?spotlightMatches.map((item,index)=>`<button class="spotlight-result ${index===spotlightIndex?"active":""}" data-spotlight-index="${index}"><img src="${item.icon}" alt=""><span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.subtitle)}</small></span><em>↵</em></button>`).join(""):`<div class="spotlight-empty">No results for “${escapeHtml(query)}”</div>`;$$('[data-spotlight-index]',spotlightResults).forEach((button)=>button.addEventListener("click",()=>runSpotlight(Number(button.dataset.spotlightIndex))));}
  function runSpotlight(index){const item=spotlightMatches[index];if(!item)return;closeSpotlight();item.run();}

  function renderMiniCalendar(date) {
    const root=$("#ncMiniGrid");if(!root)return;const year=date.getFullYear(),month=date.getMonth(),first=new Date(year,month,1),days=new Date(year,month+1,0).getDate();
    root.innerHTML=[...['S','M','T','W','T','F','S'].map((label)=>`<b>${label}</b>`),...Array(first.getDay()).fill("<span></span>"),...Array.from({length:days},(_,i)=>`<span class="${i+1===date.getDate()?"today":""}">${i+1}</span>`)].join("");
  }

  function updateClockAndCalendar(){
    const now=new Date();
    const chicagoDateTime=new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(now).replace(",","");
    $("#clock").textContent=chicagoDateTime;
    const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"numeric",minute:"2-digit"}).formatToParts(now);
    const get=(type,fallback)=>parts.find((part)=>part.type===type)?.value||fallback;
    const weekday=get("weekday","Thursday"), day=get("day","6"), month=get("month","August"), year=get("year","2026");
    if($("#ncWeekday")) $("#ncWeekday").textContent=weekday;
    if($("#ncDay")) $("#ncDay").textContent=day;
    if($("#ncMonth")) $("#ncMonth").textContent=`${month} ${year}`;
    if($("#ncLargeTime")) $("#ncLargeTime").textContent=new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",hour:"numeric",minute:"2-digit"}).format(now);
    if($("#ncGreeting")) $("#ncGreeting").textContent=greetingForNow();
    $$(".calendar-icon .calendar-weekday").forEach((node)=>node.textContent=now.toLocaleDateString("en-US",{weekday:"short"}).toUpperCase());
    $$(".calendar-icon .calendar-day").forEach((node)=>node.textContent=String(now.getDate()));
  }

  function weatherLabel(code){if(code===0)return{label:"Clear"};if([1,2].includes(code))return{label:"Mostly clear"};if(code===3)return{label:"Cloudy"};if([51,53,55,61,63,65,80,81,82].includes(code))return{label:"Rain"};if([71,73,75,85,86].includes(code))return{label:"Snow"};if([95,96,99].includes(code))return{label:"Storms"};return{label:"Chicago"};}
  function weatherGlyph(code){if(code===0)return"☀";if([1,2].includes(code))return"◐";if(code===3)return"☁";if([51,53,55,61,63,65,80,81,82].includes(code))return"☂";if([71,73,75,85,86].includes(code))return"❄";return"☁";}

  function wireAppSpecific(win, appId) {
    if (appId === "terminal") wireTerminal(win);
    if (appId === "messages") wireMessages(win);
    if (appId === "work") wireFinderApp(win);
    if (appId === "notes") wireNotesApp(win);
    if (appId === "photos") wirePhotosApp(win);
    if (appId.startsWith("project-")) {
      const projectId = appId.replace("project-", "");
      $$('[data-project-media-index]', win).forEach((button) => button.addEventListener("dblclick", () => {
        const media = (CONTENT.projectMedia?.[projectId] || [])[Number(button.dataset.projectMediaIndex)];
        if (media) openMediaFile(media);
      }));
    }
    if (appId === "settings") {
      $$('[data-settings-wallpaper]', win).forEach((button) => button.addEventListener("click", () => setWallpaper(button.dataset.settingsWallpaper)));
      $("[data-settings-reset]", win)?.addEventListener("click", resetLayout);
    }
  }

  function wireFinderApp(win) {
    $$('[data-finder-view]', win).forEach((button) => button.addEventListener("click", () => {
      const view = button.dataset.finderView || "recents";
      win.dataset.finderView = view;
      $(".window-body", win).innerHTML = renderFinder(view);
      wireAppSpecific(win, "work");
    }));
    $$('[data-finder-media-id]', win).forEach((button) => button.addEventListener("dblclick", () => {
      const media = (CONTENT.allMedia || []).find((item) => item.id === button.dataset.finderMediaId);
      if (media) openMediaFile(media);
    }));
  }

  function notePlainText(html) {
    const container = document.createElement("div");
    container.innerHTML = String(html || "");
    return (container.innerText || container.textContent || "").replace(/\s+/g," ").trim();
  }

  function noteTitleFromHtml(html) {
    const container = document.createElement("div");
    container.innerHTML = String(html || "");
    const firstBlock = container.querySelector("h1,h2,h3,div,p,pre,span")?.textContent?.trim();
    const firstLine = (container.innerText || container.textContent || "").split(/\r?\n/).find((line) => line.trim())?.trim();
    return (firstBlock || firstLine || "New Note").slice(0,80);
  }

  function noteDateLabel(note) {
    const date = new Date(note?.updatedAt || Date.now());
    const today = new Date();
    return date.toDateString() === today.toDateString()
      ? date.toLocaleTimeString([], { hour:"numeric", minute:"2-digit" })
      : date.toLocaleDateString([], { month:"numeric", day:"numeric", year:"2-digit" });
  }

  function activeNoteDocument() {
    return state.noteDocuments.find((note) => note.id === state.selectedNoteId) || state.noteDocuments[0] || null;
  }

  function refreshNotesWindow(win, { focusEditor = false } = {}) {
    $(".window-body", win).innerHTML = renderNotes();
    wireNotesApp(win);
    if (focusEditor) {
      requestAnimationFrame(() => {
        const editor = $("[data-note-editor]", win);
        if (!editor) return;
        editor.focus();
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(editor);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      });
    }
  }

  function wireNotesApp(win) {
    const shell = $(".notes-app", win);
    if (!shell) return;

    $$("[data-note-id]", shell).forEach((button) => button.addEventListener("click", () => {
      state.selectedNoteId = button.dataset.noteId;
      saveState();
      refreshNotesWindow(win);
    }));

    $("[data-notes-new]", shell)?.addEventListener("click", () => {
      const timestamp = new Date().toISOString();
      const note = {
        id:`note-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
        title:"New Note",
        bodyHtml:"<div><br></div>",
        createdAt:timestamp,
        updatedAt:timestamp,
        locked:false
      };
      state.noteDocuments.unshift(note);
      state.selectedNoteId = note.id;
      saveState();
      refreshNotesWindow(win, { focusEditor:true });
    });

    const editor = $("[data-note-editor]", shell);
    const syncEditor = () => {
      const note = activeNoteDocument();
      if (!editor || !note || note.locked) return;
      note.bodyHtml = editor.innerHTML;
      note.title = noteTitleFromHtml(note.bodyHtml);
      note.updatedAt = new Date().toISOString();
      saveState();
      const row = $(`[data-note-id="${CSS.escape(note.id)}"]`, shell);
      if (row) {
        $("strong", row).textContent = note.title;
        $("small", row).textContent = notePlainText(note.bodyHtml).replace(note.title,"").trim() || "No additional text";
        $("time", row).textContent = noteDateLabel(note);
      }
      const meta = $(".note-meta", shell);
      if (meta) meta.textContent = new Date(note.updatedAt).toLocaleString([], { month:"long", day:"numeric", year:"numeric", hour:"numeric", minute:"2-digit" });
    };

    if (editor) {
      editor.addEventListener("input", syncEditor);
      editor.addEventListener("paste", (event) => {
        event.preventDefault();
        document.execCommand("insertText", false, event.clipboardData?.getData("text/plain") || "");
      });
      editor.addEventListener("click", (event) => {
        const toggle = event.target.closest("[data-check-toggle]");
        if (!toggle) return;
        event.preventDefault();
        const row = toggle.closest("[data-checklist]");
        const checked = !row.classList.contains("checked");
        row.classList.toggle("checked",checked);
        toggle.textContent = checked ? "✓" : "";
        toggle.setAttribute("aria-pressed",String(checked));
        syncEditor();
      });
    }

    const formatMenu = $(".notes-format-menu", shell);
    const formatToggle = $("[data-notes-format-toggle]", shell);
    formatToggle?.addEventListener("click", () => {
      const open = formatMenu.hidden;
      formatMenu.hidden = !open;
      formatToggle.setAttribute("aria-expanded",String(open));
    });
    shell.addEventListener("click", (event) => {
      if (formatMenu && !formatMenu.hidden && !event.target.closest(".notes-format-control")) {
        formatMenu.hidden = true;
        formatToggle?.setAttribute("aria-expanded","false");
      }
    });
    $$("[data-note-format]", shell).forEach((button) => {
      button.addEventListener("pointerdown", (event) => event.preventDefault());
      button.addEventListener("click", () => {
        if (!editor) return;
        editor.focus();
        document.execCommand("formatBlock", false, button.dataset.noteFormat);
        formatMenu.hidden = true;
        formatToggle?.setAttribute("aria-expanded","false");
        syncEditor();
      });
    });

    const checklistButton = $("[data-notes-checklist]", shell);
    checklistButton?.addEventListener("pointerdown", (event) => event.preventDefault());
    checklistButton?.addEventListener("click", () => {
      if (!editor) return;
      editor.focus();
      document.execCommand("insertHTML", false, '<div class="notes-checklist-row" data-checklist><button type="button" data-check-toggle contenteditable="false" aria-pressed="false"></button><span>List item</span></div><div><br></div>');
      syncEditor();
    });

    const unlockForm = $("[data-note-unlock-form]", shell);
    const unlockNote = () => {
      const input = $("[data-note-passcode]", unlockForm);
      const error = $(".notes-lock-error", unlockForm);
      const digits = input.value.replace(/\D/g, "").slice(0, 4);
      input.value = digits;
      if (digits.length < 4) {
        error.textContent = "Enter all four digits.";
        return false;
      }
      if (digits !== NOTES_PASSCODE) {
        error.textContent = "That’s not it.";
        input.select();
        return false;
      }
      const note = activeNoteDocument();
      note.locked = false;
      note.updatedAt = new Date().toISOString();
      saveState();
      refreshNotesWindow(win, { focusEditor:true });
      return true;
    };
    unlockForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      unlockNote();
    });
    (unlockForm ? $("button[type=submit]", unlockForm) : null)?.addEventListener("click", (event) => {
      event.preventDefault();
      unlockNote();
    });
    const passcodeInput = unlockForm ? $("[data-note-passcode]", unlockForm) : null;
    passcodeInput?.addEventListener("input", () => {
      passcodeInput.value = passcodeInput.value.replace(/\D/g, "").slice(0, 4);
      const error = $(".notes-lock-error", unlockForm);
      if (error) error.textContent = "";
      if (passcodeInput.value.length === 4) unlockNote();
    });
  }

  function wireMediaThumbnails(root) {
    $$(".media-thumb-shell video", root).forEach((video) => {
      if (video.dataset.thumbnailWired === "true") return;
      video.dataset.thumbnailWired = "true";
      video.muted = true;
      video.defaultMuted = true;
      const primeFrame = () => {
        if (video.readyState < 2) return;
        video.pause();
        if (video.currentTime === 0 && Number.isFinite(video.duration) && video.duration > 0) {
          try { video.currentTime = Math.min(.08, video.duration / 10); } catch {}
        }
      };
      if (video.readyState >= 2) primeFrame();
      else video.addEventListener("loadeddata", primeFrame, { once:true });
      const tile = video.closest("button");
      tile?.addEventListener("pointerenter", () => video.play().catch(() => {}));
      tile?.addEventListener("pointerleave", () => video.pause());
    });
  }

  function wirePhotosApp(win) {
    const collection = win.dataset.photosCollection || "all";
    const viewMode = win.dataset.photosView || "all";
    const items = photosForCollection(collection);
    win._photosItems = items;
    $$('[data-photo-collection]', win).forEach((button) => button.addEventListener("click", () => {
      win.dataset.photosCollection = button.dataset.photoCollection;
      win.dataset.photosView = win.dataset.photosView || "all";
      $(".window-body", win).innerHTML = renderPhotos(win.dataset.photosCollection, win.dataset.photosView);
      wirePhotosApp(win);
    }));
    $$('[data-photo-view]', win).forEach((button) => button.addEventListener("click", () => {
      win.dataset.photosView = button.dataset.photoView || "all";
      $(".window-body", win).innerHTML = renderPhotos(win.dataset.photosCollection || "all", win.dataset.photosView);
      wirePhotosApp(win);
    }));
    $$('[data-media-id]', win).forEach((button) => button.addEventListener("click", () => {
      const index = items.findIndex((item) => item.id === button.dataset.mediaId);
      if (index >= 0) openPhotosGallery(win, index);
    }));
    $$('[data-featured-id]', win).forEach((button) => button.addEventListener("click", () => {
      const index = items.findIndex((item) => item.id === button.dataset.featuredId);
      if (index >= 0) openPhotosGallery(win, index);
    }));
    $(`[data-gallery-close]`, win)?.addEventListener("click", () => closePhotosGallery(win));
    $(`[data-gallery-prev]`, win)?.addEventListener("click", () => stepPhotosGallery(win, -1));
    $(`[data-gallery-next]`, win)?.addEventListener("click", () => stepPhotosGallery(win, 1));
    $(`[data-gallery-info]`, win)?.addEventListener("click", () => {
      const gallery = $(".photos-gallery", win);
      const panel = $(".photos-gallery-info", win);
      const button = $("[data-gallery-info]", win);
      if (panel) {
        const willOpen = panel.hidden;
        panel.hidden = !willOpen;
        gallery?.classList.toggle("info-open", willOpen);
        button?.setAttribute("aria-pressed", String(willOpen));
      }
    });
    $(`[data-info-close]`, win)?.addEventListener("click", () => {
      const panel = $(".photos-gallery-info", win);
      if (panel) panel.hidden = true;
      $(".photos-gallery", win)?.classList.remove("info-open");
      $("[data-gallery-info]", win)?.setAttribute("aria-pressed", "false");
    });
    $(".photos-gallery-filmstrip", win)?.addEventListener("click", (event) => {
      const thumb = event.target.closest("[data-gallery-thumb]");
      if (thumb) showPhotosGalleryItem(win, Number(thumb.dataset.galleryThumb));
    });
    if (!win._photosKeyHandler) {
      win._photosKeyHandler = (event) => {
        if ($(".photos-gallery", win)?.hidden) return;
        if (event.key === "ArrowLeft") { event.preventDefault(); stepPhotosGallery(win, -1); }
        if (event.key === "ArrowRight") { event.preventDefault(); stepPhotosGallery(win, 1); }
        if (event.key === "Escape") closePhotosGallery(win);
      };
      win.addEventListener("keydown", win._photosKeyHandler);
    }
    wireMediaThumbnails(win);
    wireMediaPlayback(win);
  }

  function openPhotosAtMedia(media) {
    const win = openApp("photos");
    if (!win) return;
    win.dataset.photosCollection = "all";
    win.dataset.photosView = "all";
    $(".window-body", win).innerHTML = renderPhotos("all", "all");
    wirePhotosApp(win);
    const index = (win._photosItems || []).findIndex((item) => item.id === media?.id);
    if (index < 0) { showToast("This file is not placed in Photos"); return; }
    openPhotosGallery(win, index);
  }

  function openPhotosGallery(win, index) {
    const items = win._photosItems || [];
    if (!items.length) return;
    win._galleryIndex = Math.max(0, Math.min(items.length - 1, index));
    const gallery = $(".photos-gallery", win);
    if (!gallery) return;
    gallery.hidden = false;
    const info = $(".photos-gallery-info", win);
    const infoButton = $("[data-gallery-info]", win);
    if (info) info.hidden = true;
    gallery.classList.remove("info-open");
    infoButton?.setAttribute("aria-pressed", "false");
    showPhotosGalleryItem(win, win._galleryIndex);
    gallery.focus({ preventScroll: true });
  }

  function closePhotosGallery(win) {
    const gallery = $(".photos-gallery", win);
    if (!gallery) return;
    gallery.hidden = true;
    const info = $(".photos-gallery-info", win); if (info) info.hidden = true;
    gallery.classList.remove("info-open");
    $("[data-gallery-info]", win)?.setAttribute("aria-pressed", "false");
    const video = gallery.querySelector("video");
    if (video) video.pause();
  }

  function stepPhotosGallery(win, delta) {
    const items = win._photosItems || [];
    if (!items.length) return;
    const next = ((Number(win._galleryIndex) || 0) + delta + items.length) % items.length;
    showPhotosGalleryItem(win, next);
  }

  function formatMediaBytes(bytes) {
    if (!Number.isFinite(Number(bytes)) || Number(bytes) <= 0) return "";
    const units = ["B","KB","MB","GB"];
    let value = Number(bytes), index = 0;
    while (value >= 1024 && index < units.length-1) { value /= 1024; index += 1; }
    return `${value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`;
  }

  function mediaLocation(media) {
    const metadata = media.metadata || {};
    const latitude = Number(metadata.latitude ?? metadata.lat);
    const longitude = Number(metadata.longitude ?? metadata.lng ?? metadata.lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    return { latitude, longitude, name:metadata.locationName || metadata.location || "" };
  }

  function mediaMapMarkup(media) {
    const location = mediaLocation(media);
    if (!location) return "";
    const { latitude, longitude, name } = location;
    const spread = .055;
    const bbox = [longitude-spread, latitude-spread, longitude+spread, latitude+spread].map((value) => value.toFixed(6)).join(",");
    const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${encodeURIComponent(`${latitude},${longitude}`)}`;
    const link = `https://www.openstreetmap.org/?mlat=${encodeURIComponent(latitude)}&mlon=${encodeURIComponent(longitude)}#map=12/${encodeURIComponent(latitude)}/${encodeURIComponent(longitude)}`;
    return `<section class="photos-info-location"><div><strong>${escapeHtml(name || "Location")}</strong><small>${latitude.toFixed(4)}, ${longitude.toFixed(4)}</small></div><iframe src="${escapeHtml(embed)}" title="Map showing where this media was captured" loading="lazy"></iframe><a href="${escapeHtml(link)}" target="_blank" rel="noopener">Open map ↗</a></section>`;
  }

  function mediaInfoMarkup(media) {
    const capture = new Date(media.capturedAt || media.createdAt || Date.now());
    const type = (media.type || mediaTypeFromSrc(media.src)) === "video" ? "Video" : "Photo";
    const orientation = media.width && media.height ? (media.width > media.height ? "Landscape" : media.width < media.height ? "Portrait" : "Square") : "—";
    const camera = [media.cameraMake, media.cameraModel].filter(Boolean).join(" ") || "—";
    const metadata = media.metadata || {};
    const aperture = Number(metadata.fNumber) > 0 ? `ƒ/${Number(metadata.fNumber).toFixed(1)}` : "—";
    const focalLength = Number(metadata.focalLength) > 0 ? `${Number(metadata.focalLength).toFixed(0)} mm` : "—";
    const exposure = metadata.exposureTime ? (Number(metadata.exposureTime) < 1 ? `1/${Math.round(1/Number(metadata.exposureTime))} sec` : `${metadata.exposureTime} sec`) : "—";
    const frameRate = Number(metadata.frameRate ?? metadata.fps) > 0 ? `${Number(metadata.frameRate ?? metadata.fps).toFixed(0)} FPS` : "—";
    const fileSize = formatMediaBytes(media.sizeBytes);
    const details = [
      ["Kind", type],
      ["Dimensions", media.width && media.height ? `${media.width} × ${media.height}` : "—"],
      ["Orientation", orientation],
      ["Lens", media.lensModel || "—"],
      ["Focal length", focalLength],
      ["Aperture", aperture],
      ["Exposure", exposure],
      ["ISO", metadata.iso || "—"],
      ...(type === "Video" ? [["Duration", media.duration ? formatMediaDuration(media.duration) : "—"]] : []),
      ...(type === "Video" ? [["Frame rate", frameRate],["Codec", metadata.codec || "—"]] : []),
      ["File size", fileSize || "—"],
      ["Collection", media.collection || "Library"],
      ["Format", media.mimeType ? media.mimeType.replace(/^.*\//, "").toUpperCase() : "—"]
    ].filter(([, value]) => value !== "—");
    return `<div class="photos-info-card"><header><strong>${escapeHtml(media.displayName || media.filename || "Untitled")}</strong><small>${escapeHtml(media.filename || "")}</small><time>${escapeHtml(capture.toLocaleString("en-US", { month:"long", day:"numeric", year:"numeric", hour:"numeric", minute:"2-digit" }))}</time>${media.caption ? `<p>${escapeHtml(media.caption)}</p>` : ""}</header>${camera !== "—" ? `<section class="photos-info-camera"><strong>${escapeHtml(camera)}</strong>${media.lensModel ? `<span>${escapeHtml(media.lensModel)}</span>` : ""}</section>` : ""}<dl>${details.map(([key,value])=>`<div><dt>${key}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>${mediaMapMarkup(media)}</div>`;
  }

  function showPhotosGalleryItem(win, index) {
    const items = win._photosItems || [];
    const media = items[index];
    if (!media) return;
    win._galleryIndex = index;
    const stage = $(".photos-gallery-media", win);
    const counter = $(".photos-gallery-counter", win);
    const filmstrip = $(".photos-gallery-filmstrip", win);
    const info = $(".photos-info-content", win);
    stage.innerHTML = renderGalleryMedia(media);
    $$(".photos-gallery-title", win).forEach((node) => { node.textContent = media.displayName || media.filename || "Untitled"; });
    $$(".photos-gallery-context", win).forEach((node) => { node.textContent = photoDateParts(media).day; });
    if (counter) counter.textContent = `${index + 1} of ${items.length}`;
    if (filmstrip) {
      filmstrip.innerHTML = items.map((item, itemIndex) => {
        const type = item.type || mediaTypeFromSrc(item.src);
        return `<button class="${itemIndex === index ? "active" : ""}" data-gallery-thumb="${itemIndex}" data-media-type="${escapeHtml(type)}" aria-current="${itemIndex === index ? "true" : "false"}" aria-label="Open ${escapeHtml(item.displayName || item.filename || `item ${itemIndex + 1}`)}">${renderMediaThumbnail(item)}</button>`;
      }).join("");
      filmstrip.querySelector(".active")?.scrollIntoView({ inline:"center", block:"nearest", behavior:"auto" });
      wireMediaThumbnails(filmstrip);
    }
    if (info) info.innerHTML = mediaInfoMarkup(media);
    wireMediaPlayback(stage, media);
  }

  function finderRecentItems() {
    const projectEntries = Object.entries(projectDefinitions).map(([id, project]) => ({
      kind: "project",
      id,
      label: project.title,
      color: project.color,
      timestamp: 0
    }));
    const mediaEntries = [...(CONTENT.allMedia || [])].map((media) => ({
      kind: "media",
      id: media.id,
      label: media.displayName || media.filename || "Untitled",
      media,
      timestamp: mediaTimestamp(media)
    })).sort((a, b) => b.timestamp - a.timestamp);
    return [...mediaEntries, ...projectEntries];
  }

  function renderFinder(view = "recents") {
    const isApps = view === "applications";
    const recents = finderRecentItems();
    const applications = [
      ["about","About Riz","assets/icons/macos/rizvisions.png?v=106"],
      ["work","Selected Work","assets/icons/macos/folder.png?v=106"],
      ["settings","System Settings","assets/icons/macos/settings.png?v=106"],
      ["messages","Messages","assets/icons/macos/messages.png?v=106"],
      ["photos","Photos","assets/icons/macos/photos.png?v=106"],
      ["instagram","Instagram","assets/icons/macos/instagram.png?v=106"],
      ["safari","Safari","assets/icons/macos/safari.png?v=106"],
      ["parker","Parker","assets/icons/macos/parker.png?v=106"],
      ["calendar","Calendar",null],
      ["notes","Notes","assets/icons/macos/notes.png?v=106"],
      ["terminal","Terminal","assets/icons/macos/terminal.png?v=106"],
      ["spotify","Spotify","assets/icons/macos/spotify.png?v=106"]
    ];
    const recentGrid = recents.map((entry, index) => {
      if (entry.kind === "project") return `<button class="file-item" data-project="${entry.id}"><span class="finder-folder"><img src="assets/icons/macos/folder.png?v=106" alt=""><i style="--tag:${entry.color}"></i></span><span class="file-name">${escapeHtml(entry.label)}</span></button>`;
      const media = entry.media;
      return `<button class="file-item finder-media-item" data-finder-media-id="${escapeHtml(media.id)}">${renderMediaThumbnail(media)}<span class="file-name">${escapeHtml(entry.label)}</span></button>`;
    }).join("");
    const appsGrid = applications.map(([app,label,icon]) => `<button class="file-item application-item" data-app="${app}">${app === "calendar" ? `<span class="calendar-icon finder-calendar"><span class="calendar-weekday">${new Date().toLocaleDateString("en-US",{weekday:"short"}).toUpperCase()}</span><span class="calendar-day">${new Date().getDate()}</span></span>` : `<img src="${icon}" alt="">`}<span class="file-name">${label}</span></button>`).join("");
    const itemCount = isApps ? applications.length : recents.length;
    return `<div class="finder-shell"><aside class="finder-sidebar"><div class="sidebar-section"><button class="sidebar-row ${!isApps ? "active" : ""}" data-finder-view="recents"><span class="sidebar-glyph finder-clock-glyph">◷</span>Recents</button><button class="sidebar-row ${isApps ? "active" : ""}" data-finder-view="applications"><span class="sidebar-glyph">A</span>Applications</button></div></aside><main class="finder-main"><div class="finder-toolbar"><button class="toolbar-button" aria-label="Back">‹</button><button class="toolbar-button" aria-label="Forward">›</button><strong class="finder-title-inline">${isApps ? "Applications" : "Recents"}</strong><span class="toolbar-spacer"></span><button class="toolbar-button" aria-label="Icon view">▦</button><input class="search-field" placeholder="Search"></div><div class="finder-content"><div class="finder-grid ${isApps ? "finder-applications-grid" : ""}">${isApps ? appsGrid : recentGrid}</div></div><div class="finder-statusbar">${itemCount} ${itemCount === 1 ? "item" : "items"} · Rizvisions</div></main></div>`;
  }

  function renderAbout(){return `<div class="about-app"><aside class="about-rail"><img class="about-eye" src="assets/icons/macos/rizvisions.png?v=106" alt=""><span>RIZVISIONS</span><nav><button class="active">Overview</button><button data-app="work">Work</button><button data-app="photos">Photos</button></nav></aside><main class="about-content"><header><span class="eyebrow">RIZ ZAHEER</span><h1>I build things on the internet and document the rest.</h1><p>Creator and operator in Chicago. I work at Parker, make photos and videos, and have used Rizvisions as a creative identity since middle school.</p></header><section class="about-stats"><div><small>Currently</small><strong>Parker</strong><button data-app="parker">Open app</button></div><div><small>Based</small><strong>Chicago</strong><span>Gold Coast / Oak Brook orbit</span></div><div><small>Internet</small><strong>30M+</strong><span>lifetime short-form views</span></div></section><section class="about-links"><button data-external="https://www.linkedin.com/in/riz-zaheer/">LinkedIn ↗</button><button data-app="instagram">Instagram</button><button data-external="https://x.com/rizvisions">X ↗</button><button data-app="spotify">Spotify</button></section><section class="about-now"><div><small>What this site is</small><p>A catch-all for work, personal stuff, photography, old businesses, current obsessions, and whatever else becomes part of my life.</p></div><div class="about-quote">“Permanent internet home” &gt; polished corporate portfolio.</div></section></main></div>`;}

  function renderSettings(){return `<div class="settings-shell"><aside class="settings-sidebar"><input class="settings-search" placeholder="Search"><div class="settings-profile-mini"><img src="assets/icons/macos/rizvisions.png?v=106" alt=""><span><strong>Rizvisions</strong><small>Desktop preferences</small></span></div><div class="settings-list"><div class="settings-row active"><span class="settings-row-icon">◐</span>Appearance</div><div class="settings-row"><span class="settings-row-icon">⌘</span>Desktop & Dock</div><div class="settings-row"><span class="settings-row-icon">♪</span>Sound</div><div class="settings-row"><span class="settings-row-icon">◉</span>About</div></div></aside><main class="settings-main"><h1>Appearance</h1><section class="settings-card"><h2>Wallpaper</h2><p>Choose the grid appearance used across the desktop and interface.</p><div class="settings-theme-grid">${[["grid","Light"],["dark","Dark"],["maroon","Maroon"],["forest","Forest"]].map(([id,label])=>`<button data-settings-wallpaper="${id}" class="theme-choice ${id}"><span></span><strong>${label}</strong></button>`).join("")}</div></section><section class="settings-card"><h2>Desktop & Dock</h2><div class="settings-info-row"><span><strong>Customize the Dock naturally</strong><small>Drag an app from the desktop onto the Dock. Drag Dock apps left or right to reorder, or drag one away to remove it.</small></span></div><button class="mac-button" data-settings-reset>Restore Desktop Layout</button></section><section class="settings-card"><h2>About this build</h2><div class="settings-info-row"><img src="assets/icons/macos/rizvisions.png?v=106" alt=""><span><strong>Rizvisions OS 10.10</strong><small>A personal website pretending to be a Mac.</small></span></div></section></main></div>`;}

  function renderVideoElement(media, { className = "", autoplay = false, muted = true } = {}) {
    const poster = media.poster ? ` poster="${escapeHtml(media.poster)}"` : "";
    return `<video class="${escapeHtml(className)}" ${autoplay ? "autoplay" : ""} ${muted ? "muted" : ""} loop playsinline preload="auto"${poster} src="${escapeHtml(media.src)}"></video>`;
  }

  function renderAppleVideoPlayer(media, { autoplay = true, compact = false } = {}) {
    const speaker = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10H4Z" fill="currentColor"/><path class="sound-wave" d="M16 9.2c1.1 1.5 1.1 4.1 0 5.6M18.7 7c2.3 2.8 2.3 7.2 0 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path class="video-muted-slash" d="M5.5 5.5 19 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    const back = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 6 4.8 12 11 18V6Zm8 0-6.2 6L19 18V6Z" fill="currentColor"/></svg>`;
    const forward = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 6 6.2 6L5 18V6Zm8 0 6.2 6L13 18V6Z" fill="currentColor"/></svg>`;
    const playPause = `<span class="video-icon-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z" fill="currentColor"/></svg></span><span class="video-icon-pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7V5Zm6 0h4v14h-4V5Z" fill="currentColor"/></svg></span>`;
    return `<div class="apple-video-player ${compact ? "compact" : ""}">${renderVideoElement(media,{className:"apple-video-element",autoplay,muted:true})}<div class="apple-video-controls"><div class="video-control-primary"><button type="button" data-video-mute data-muted="true" aria-label="Unmute">${speaker}</button><input class="video-volume" data-video-volume type="range" min="0" max="1" step="0.01" value="0.55" aria-label="Volume"><span class="video-control-spacer"></span><button type="button" data-video-skip="-10" aria-label="Back 10 seconds">${back}</button><button type="button" class="video-play" data-video-play data-state="play" aria-label="Play or pause">${playPause}</button><button type="button" data-video-skip="10" aria-label="Forward 10 seconds">${forward}</button><span class="video-control-spacer"></span></div><div class="video-control-timeline"><time data-video-time>0:00</time><input data-video-progress type="range" min="0" max="1000" value="0" aria-label="Video progress"><time data-video-duration>0:00</time></div></div></div>`;
  }

  function renderMediaThumbnail(media) {
    if ((media.type || mediaTypeFromSrc(media.src)) === "video") {
      return media.poster
        ? `<span class="media-thumb-shell"><img src="${escapeHtml(media.poster)}" alt=""><i>▶</i></span>`
        : `<span class="media-thumb-shell">${renderVideoElement(media, { muted: true })}<i>▶</i></span>`;
    }
    return `<img src="${escapeHtml(media.src || "")}" alt="${escapeHtml(media.alt || "")}" draggable="false">`;
  }

  function renderGalleryMedia(media) {
    const type = media.type || mediaTypeFromSrc(media.src);
    return type === "video"
      ? renderAppleVideoPlayer(media, { autoplay:true, compact:true })
      : `<img src="${escapeHtml(media.src)}" alt="${escapeHtml(media.alt || "")}">`;
  }

  function photosForCollection(collection = "all") {
    const photos = [...(CONTENT.photoLibrary || [])].sort((a,b) => mediaTimestamp(b) - mediaTimestamp(a));
    if (collection === "all") return photos;
    if (collection === "photos") return photos.filter((item) => item.type !== "video");
    if (collection === "videos") return photos.filter((item) => item.type === "video");
    const name = collection.startsWith("collection:") ? collection.slice(11) : collection;
    return photos.filter((item) => (item.collection || "Library") === name);
  }

  function photoDateParts(media) {
    const date = new Date(media?.capturedAt || media?.createdAt || Date.now());
    return {
      year: String(date.getFullYear()),
      month: date.toLocaleDateString("en-US", { month:"long", year:"numeric" }),
      day: date.toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric", year:"numeric" }),
      short: date.toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" })
    };
  }

  function renderPhotoTiles(items, indexOffset = 0) {
    return `<div class="photos-natural-grid">${items.map((media, index) => {
      const type = media.type || mediaTypeFromSrc(media.src);
      const title = media.displayName || media.filename || "Untitled";
      return `<button class="photo-natural-tile" data-media-id="${escapeHtml(media.id)}" data-media-index="${index + indexOffset}" data-media-type="${escapeHtml(type)}" aria-label="Open ${escapeHtml(title)}">${renderMediaThumbnail(media)}${type === "video" ? `<i class="video-duration">▶ ${media.duration ? formatMediaDuration(media.duration) : "video"}</i>` : ""}</button>`;
    }).join("")}</div>`;
  }

  function renderChronology(items, viewMode) {
    if (viewMode === "all") return renderPhotoTiles(items);
    const keyFor = (item) => viewMode === "years" ? photoDateParts(item).year : photoDateParts(item).month;
    const groups = [];
    items.forEach((item) => {
      const key = keyFor(item);
      let group = groups.find((entry) => entry.key === key);
      if (!group) { group = { key, items: [] }; groups.push(group); }
      group.items.push(item);
    });
    let offset = 0;
    return groups.map((group) => {
      const html = `<section class="photos-date-group"><header><strong>${escapeHtml(group.key)}</strong><small>${group.items.length} ${group.items.length === 1 ? "item" : "items"}</small></header>${renderPhotoTiles(group.items, offset)}</section>`;
      offset += group.items.length;
      return html;
    }).join("");
  }

  function renderPhotos(activeCollection = "all", viewMode = "all") {
    const allPhotos = [...(CONTENT.photoLibrary || [])].sort((a,b) => mediaTimestamp(b) - mediaTimestamp(a));
    const rawCollections = [...new Set(allPhotos.map((item) => item.collection).filter((name) => name && name.toLowerCase() !== "library"))];
    const photos = photosForCollection(activeCollection);
    const featured = activeCollection === "all" ? photos.filter((item) => item.isFeatured) : [];
    const loading = Boolean(CONTENT.mediaLoading);
    const collectionButtons = rawCollections.map((collection) => `<button data-photo-collection="collection:${escapeHtml(collection)}" class="${activeCollection === `collection:${collection}` ? "active" : ""}"><span>▣</span>${escapeHtml(collection)}</button>`).join("");
    const title = activeCollection === "all" ? "All Photos" : activeCollection === "photos" ? "Photos" : activeCollection === "videos" ? "Videos" : activeCollection.replace(/^collection:/, "");

    let body = "";
    if (loading) {
      body = `<div class="photos-loading"><i></i><i></i><i></i><i></i><span>Loading your library…</span></div>`;
    } else if (!photos.length) {
      body = `<div class="photos-empty"><img src="assets/icons/macos/photos.png?v=106" alt=""><h2>${allPhotos.length ? "No items here yet" : "Your library is empty"}</h2><p>${allPhotos.length ? "Choose another view from the sidebar." : "Upload photos or videos at rizvisions.com/admin."}</p></div>`;
    } else {
      const featuredBlock = featured.length ? `<section class="photos-featured-strip"><header><strong>Featured</strong><small>${featured.length}</small></header><div class="photos-featured-track">${featured.map((media) => `<button class="photos-featured-card" data-featured-id="${escapeHtml(media.id)}" style="--media-ratio:${mediaAspectRatio(media, media.type)}">${renderMediaThumbnail(media)}<span>${escapeHtml(media.displayName || media.filename || "Untitled")}</span></button>`).join("")}</div></section>` : "";
      body = `${featuredBlock}<section class="photos-library-feed">${renderChronology(photos, viewMode)}</section>`;
    }

    return `<div class="photos-app"><aside class="photos-nav"><div class="photos-nav-title"><img src="assets/icons/macos/photos.png?v=106" alt=""><strong>Photos</strong></div><div class="sidebar-title">Library</div><button data-photo-collection="all" class="${activeCollection === "all" ? "active" : ""}"><span>▦</span>All Photos</button><button data-photo-collection="photos" class="${activeCollection === "photos" ? "active" : ""}"><span>▧</span>Photos</button><button data-photo-collection="videos" class="${activeCollection === "videos" ? "active" : ""}"><span>▶</span>Videos</button>${collectionButtons ? `<div class="sidebar-title collections-label">Collections</div>${collectionButtons}` : ""}</aside><main class="photos-library"><div class="photos-topbar"><div><h1>${escapeHtml(title)}</h1><small>${photos.length} ${photos.length === 1 ? "item" : "items"}${photos.length ? ` · newest first` : ""}</small></div><div class="photos-segmented" aria-label="Group photos by"><button data-photo-view="years" class="${viewMode === "years" ? "active" : ""}">Years</button><button data-photo-view="months" class="${viewMode === "months" ? "active" : ""}">Months</button><button data-photo-view="all" class="${viewMode === "all" ? "active" : ""}">All Photos</button></div></div><div class="photos-scroll-content">${body}</div><section class="photos-gallery" tabindex="-1" hidden><header class="photos-viewer-toolbar"><button data-gallery-close class="photos-viewer-back" aria-label="Back to library">‹</button><div class="photos-viewer-copy"><strong class="photos-gallery-title"></strong><span><small class="photos-gallery-context"></small><small class="photos-gallery-counter"></small></span></div><button data-gallery-info aria-label="Show information" aria-pressed="false">i</button></header><div class="photos-gallery-stage"><button class="gallery-arrow gallery-prev" data-gallery-prev aria-label="Previous item">‹</button><div class="photos-gallery-media"></div><button class="gallery-arrow gallery-next" data-gallery-next aria-label="Next item">›</button></div><footer><div class="photos-gallery-filmstrip"></div></footer><aside class="photos-gallery-info" role="complementary" aria-label="Media information" hidden><header class="photos-info-windowbar"><strong>Info</strong><button type="button" data-info-close aria-label="Close information">×</button></header><div class="photos-info-content"></div></aside></section></main></div>`;
  }

  function mediaTimestamp(media) {
    const value = media?.capturedAt || media?.createdAt || media?.created_at || media?.date;
    const time = value ? new Date(value).getTime() : 0;
    return Number.isFinite(time) ? time : 0;
  }

  function formatMediaDuration(seconds) {
    if (!Number.isFinite(Number(seconds))) return "";
    const total = Math.round(Number(seconds));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  }

  function renderMessages(){return `<div class="messages-shell">
    <aside class="conversation-list">
      <div class="messages-sidebar-title"><strong>Messages</strong><button type="button" data-message-compose aria-label="New message">✎</button></div>
      <label class="message-search-wrap"><span aria-hidden="true">⌕</span><input class="message-search" placeholder="Search" aria-label="Search conversations"></label>
      <div class="conversation-scroll">
        <button type="button" class="conversation active" data-message-thread="riz"><span class="avatar">R</span><span><strong>Riz</strong><small>Welcome to Rizvisions.</small></span><time>now</time></button>
        <button type="button" class="conversation" data-message-thread="parker"><span class="avatar parker-avatar">P</span><span><strong>Parker</strong><small>That wasn’t a no.</small></span><time>1:04 AM</time></button>
      </div>
    </aside>
    <main class="chat-pane">
      <header class="chat-header"><span class="avatar" data-chat-avatar>R</span><strong data-chat-name>Riz</strong><small>iMessage</small></header>
      <div class="chat-body" data-chat-body></div>
      <form class="chat-input" data-message-form>
        <div class="message-field"><input data-message-input autocomplete="off" placeholder="iMessage" aria-label="iMessage"><button type="submit" aria-label="Send message">↑</button></div>
      </form>
    </main>
  </div>`;}

  function renderInstagram(){
    const accounts=[
      {handle:"@rizvisions",description:"Photography, creative work, and life",initials:"RV",url:"https://www.instagram.com/rizvisions/"},
      {handle:"@rizgoestomarket",description:"AI, GTM, Parker, and work-brain content",initials:"GT",url:"https://www.instagram.com/rizgoestomarket/"},
      {handle:"@rizzaheer",description:"Personal — friends and family",initials:"RZ",url:"https://www.instagram.com/rizzaheer/"}
    ];
    return `<div class="instagram-shell"><div class="instagram-heading"><img src="assets/icons/macos/instagram.png?v=106" alt="Instagram"><h2>Choose an Instagram</h2><p>Different accounts for different parts of my life.</p></div><div class="account-list">${accounts.map((account)=>`<button type="button" class="account-row" data-external="${account.url}"><span class="account-avatar">${account.initials}</span><span><strong>${account.handle}</strong><small>${account.description}</small></span><span class="chevron">›</span></button>`).join("")}</div></div>`;
  }

  function renderSafari(){return `<div class="safari-shell"><div class="safari-toolbar"><button>‹</button><button>›</button><button>▣</button><div class="safari-address"><span>🔒</span> rizvisions.com</div><button>↗</button><button>＋</button></div><div class="safari-page"><div class="safari-start"><img src="assets/icons/macos/rizvisions.png?v=106" alt=""><h1>Start Page</h1><div class="safari-favorites">${[["Parker","assets/icons/macos/parker.png?v=106","https://heyparker.ai/"],["LinkedIn","assets/icons/linkedin.svg?v=1104","https://www.linkedin.com/in/riz-zaheer/"],["Instagram","assets/icons/macos/instagram.png?v=106","https://www.instagram.com/rizvisions/"],["Spotify","assets/icons/macos/spotify.png?v=106","https://open.spotify.com/user/riz002"],["X","assets/icons/x.svg?v=1104","https://x.com/rizvisions"]].map(([label,icon,href])=>`<button data-external="${href}"><span><img src="${icon}" alt=""></span><strong>${label}</strong></button>`).join("")}</div><section class="safari-reading"><div><span>READING LIST</span><strong>The internet home of Riz Zaheer</strong><p>Work, photos, projects, notes, music, and the weird archive still to come.</p></div><button data-app="about">Open About Riz</button></section></div></div></div>`;}

  function renderParker(){return `<div class="parker-app"><header class="parker-hero"><img src="assets/icons/macos/parker.png?v=106" alt="Parker"><div><span>CURRENTLY</span><h1>Parker</h1><p>AI creative strategy for ecommerce teams — and the place where most of my work brain lives right now.</p><button class="mac-button primary" data-external="https://heyparker.ai/">Visit heyparker.ai ↗</button></div></header><section class="parker-command"><span>Ask Parker</span><strong>“Cross-reference our reviews with our ad account and find creative angles we haven't tested.”</strong><button data-external="https://heyparker.ai/">→</button></section><section class="parker-grid"><article><span>01</span><h3>Creative intelligence</h3><p>Connect ad performance, customer language, competitors, content, and brand context.</p></article><article><span>02</span><h3>What I do</h3><p>Sales, demos, onboarding, support, customer research, GTM experiments, pricing, and product feedback.</p></article><article><span>03</span><h3>Parker Brain</h3><p>A context layer designed to make AI useful for marketers instead of generic.</p></article></section><footer><button data-project="parker">View my Parker story</button><button data-external="https://heyparker.ai/">Open website ↗</button></footer></div>`;}


  function renderSpotify(){return `<div class="spotify-only"><iframe data-testid="embed-iframe" src="https://open.spotify.com/embed/playlist/76WzEHradeFZfSUMLsxH7I?utm_source=generator&si=565dc6edf9be49a1" width="100%" height="100%" frameborder="0" allowfullscreen allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Rizvisions Spotify playlist"></iframe></div>`;}

  function renderCalendar(){
    const now = new Date();
    const year = now.getFullYear(), month = now.getMonth();
    const monthName = now.toLocaleDateString("en-US", { month:"long", year:"numeric" });
    const first = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();
    const previousCount = new Date(year, month, 0).getDate();
    const cells = [];
    for (let i = first - 1; i >= 0; i -= 1) cells.push(`<span class="calendar-cell outside">${previousCount - i}</span>`);
    for (let day = 1; day <= count; day += 1) cells.push(`<span class="calendar-cell ${day === now.getDate() ? "today" : ""}">${day}</span>`);
    let nextDay = 1; while (cells.length < 42) cells.push(`<span class="calendar-cell outside">${nextDay++}</span>`);
    return `<div class="calendar-app"><aside class="calendar-sidebar"><div class="calendar-mini-title"><strong>${monthName}</strong></div><div class="calendar-list-title">On My Mac</div><label class="calendar-list-row"><i class="calendar-dot personal"></i><span>Personal</span></label><label class="calendar-list-row"><i class="calendar-dot work"></i><span>Work</span></label><label class="calendar-list-row"><i class="calendar-dot rizvisions"></i><span>Rizvisions</span></label></aside><main class="calendar-main"><div class="calendar-toolbar"><button class="calendar-today-button">Today</button><div class="calendar-toolbar-spacer"></div><button>‹</button><button>›</button><strong>${monthName}</strong><div class="calendar-toolbar-spacer"></div><button class="active">Month</button></div><div class="calendar-weekdays">${["SUN","MON","TUE","WED","THU","FRI","SAT"].map(day=>`<b>${day}</b>`).join("")}</div><div class="calendar-month-grid">${cells.join("")}</div></main></div>`;
  }

  function renderNotes(){
    const notes = state.noteDocuments || [];
    const active = activeNoteDocument();
    const lockIcon = (className) => `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" fill="none"><rect x="5" y="10" width="14" height="10" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    const noteRows = notes.map((note) => {
      const preview = note.locked ? "This note is locked" : notePlainText(note.bodyHtml).replace(note.title,"").trim() || "No additional text";
      return `<button type="button" data-note-id="${escapeHtml(note.id)}" class="${note.id === active?.id ? "active" : ""}" aria-current="${note.id === active?.id ? "true" : "false"}"><strong>${escapeHtml(note.title || "New Note")}${note.locked ? lockIcon("notes-lock-mark") : ""}</strong><time>${escapeHtml(noteDateLabel(note))}</time><small>${escapeHtml(preview)}</small></button>`;
    }).join("");
    const editorBody = !active ? '<div class="notes-empty-editor">Create a note to start writing.</div>'
      : active.locked
        ? `<div class="notes-editor-toolbar notes-editor-toolbar-locked" aria-hidden="true"></div><div class="notes-locked-editor"><div class="notes-lock-card">${lockIcon("notes-lock-icon")}<h2>${escapeHtml(active.title)}</h2><p>Enter the four-digit passcode.</p><form data-note-unlock-form><input data-note-passcode inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="Four-digit passcode" placeholder="••••"><button type="submit">Unlock</button><small class="notes-lock-hint">Hint: the year Blue Specs started.</small><strong class="notes-lock-error" role="status"></strong></form></div></div>`
        : `<div class="notes-editor-toolbar"><div class="notes-format-control"><button type="button" data-notes-format-toggle aria-label="Text style" aria-expanded="false">Aa</button><div class="notes-format-menu" hidden><button type="button" data-note-format="h1">Title</button><button type="button" data-note-format="h2">Heading</button><button type="button" data-note-format="div">Body</button><button type="button" data-note-format="pre">Monospaced</button></div></div><button type="button" data-notes-checklist aria-label="Make a checklist">☑</button><span></span></div><div class="notes-scroll"><div class="note-meta">${new Date(active.updatedAt).toLocaleString([], { month:"long", day:"numeric", year:"numeric", hour:"numeric", minute:"2-digit" })}</div><div class="note-editor-content" data-note-editor contenteditable="true" role="textbox" aria-multiline="true" aria-label="Note">${active.bodyHtml}</div></div>`;
    return `<div class="notes-app"><aside class="notes-folders"><div class="notes-sidebar-top" aria-hidden="true"></div><div class="notes-sidebar-label">On My Mac</div><div class="notes-group"><button type="button" class="active"><span class="notes-folder-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M3.5 7.5h6l1.7 2H20.5v9.2a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8V7.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M3.5 7.5V5.3c0-1 .8-1.8 1.8-1.8h4.1l1.8 2h7.5c1 0 1.8.8 1.8 1.8v2.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></span><strong>Notes</strong><em>${notes.length}</em></button></div></aside><section class="notes-browser"><header class="notes-browser-toolbar"><div><strong>Notes</strong><small>${notes.length} ${notes.length === 1 ? "note" : "notes"}</small></div><div class="notes-toolbar-actions"><button type="button" class="notes-compose" data-notes-new aria-label="New note">✎</button></div></header><div class="notes-note-list">${noteRows}</div></section><main class="note-editor apple-note-editor">${editorBody}</main></div>`;
  }
  function terminalWordmark(){
    const glyphs={R:["11110","10001","10001","11110","10100","10010","10001"],I:["11111","00100","00100","00100","00100","00100","11111"],Z:["11111","00001","00010","00100","01000","10000","11111"],V:["10001","10001","10001","10001","10001","01010","00100"],S:["11111","10000","10000","11111","00001","00001","11111"],O:["01110","10001","10001","10001","10001","10001","01110"],N:["10001","11001","11001","10101","10011","10011","10001"]};
    const face=Array.from({length:7},(_,row)=>[..."RIZVISIONS"].map(letter=>[...glyphs[letter][row]].map(cell=>cell==="1"?"██":"  ").join("")).join(" ")).join("\n");
    return `<span class="terminal-wordmark-shadow" aria-hidden="true">${face}</span><span class="terminal-wordmark-face">${face}</span>`;
  }

  function renderTerminal(){return `<div class="terminal-shell">
    <div class="terminal-scroll">
      <div class="terminal-welcome"><pre class="terminal-wordmark" aria-label="Rizvisions">${terminalWordmark()}</pre>
      <div class="terminal-intro"><strong>Rizvisions Terminal 10.10</strong><span>Local portfolio archive · ${window.RizvisionsTerminal.topics.length} topics indexed</span><span>Type naturally. Use <b>help</b> for the text bank, or ↑ / ↓ for command history.</span></div>
      <pre class="terminal-suggestions">Try: “what does Riz do?” / “tell me about Parker”
     “shall we play a game?”</pre></div>
      <div class="terminal-link-status" hidden>WOPR // RIZVISIONS CONNECTION <span>ONLINE</span></div>
      <section class="terminal-war-panel" hidden aria-label="Territory campaign"></section>
      <div class="terminal-history" role="log" aria-live="polite"></div>
    </div>
    <form class="terminal-input-row" data-terminal-form><span class="terminal-prompt">riz@rizvisions ~ %</span><input class="terminal-input" autocomplete="off" spellcheck="false" placeholder="type a question or command" aria-label="Terminal input"></form>
  </div>`;}
  function renderTrash(){return `<div class="empty-state"><div><img src="assets/icons/macos/trash.png?v=106" alt="Trash"><h2>Trash is Empty</h2><p>Old domains, failed ideas, embarrassing drafts, and abandoned businesses will eventually live here.</p></div></div>`;}

  function renderProject(project, projectId) {
    const media = CONTENT.projectMedia?.[projectId] || [];
    return `<div class="project-environment"><header class="project-folder-header" style="--project:${project.color}"><div><span>${project.eyebrow}</span><h1>${project.title}</h1><p>${project.description}</p></div><div class="project-facts">${project.facts.map((fact) => `<div>${fact}</div>`).join("")}</div></header><section class="project-assets"><div class="project-assets-heading"><strong>Project Files</strong><small>${media.length} ${media.length === 1 ? "item" : "items"}</small></div>${media.length ? `<div class="project-file-grid">${media.map((item, index) => `<button class="project-media-file" data-project-media-index="${index}" style="--media-ratio:${mediaAspectRatio(item, item.type)}">${renderMediaThumbnail(item)}<span>${escapeHtml(item.displayName || item.filename || "Untitled")}</span></button>`).join("")}</div>` : `<div class="project-empty"><img src="assets/icons/macos/folder.png?v=106" alt=""><strong>This folder is ready for artifacts.</strong><p>Place photos and videos here from Rizvisions Admin.</p></div>`}</section></div>`;
  }

  function renderMediaViewer(media, type) {
    const body = type === "video"
      ? renderAppleVideoPlayer(media, { autoplay:true, compact:false })
      : `<img src="${escapeHtml(media.src)}" alt="${escapeHtml(media.alt || "")}">`;
    return `<div class="media-viewer ${type}">${body}<div class="media-playback-error" hidden><strong>This video could not play in this browser.</strong><span>Try an H.264 MP4 export if this file uses an unsupported codec.</span></div></div>`;
  }

  function wireAppleVideoPlayer(player) {
    const video = $("video", player); if (!video) return;
    if (player.dataset.playbackWired === "true") return;
    player.dataset.playbackWired = "true";
    const play = $("[data-video-play]", player);
    const mute = $("[data-video-mute]", player);
    const volume = $("[data-video-volume]", player);
    const progress = $("[data-video-progress]", player);
    const current = $("[data-video-time]", player);
    const duration = $("[data-video-duration]", player);
    let hideTimer = null;
    const fmt = (seconds) => formatMediaDuration(Number.isFinite(seconds) ? seconds : 0) || "0:00";
    const update = () => {
      if (play) play.dataset.state = video.paused ? "play" : "pause";
      if (mute) {
        const isMuted = video.muted || video.volume === 0;
        mute.dataset.muted = isMuted ? "true" : "false";
        mute.setAttribute("aria-label", isMuted ? "Unmute" : "Mute");
      }
      if (current) current.textContent = fmt(video.currentTime);
      if (duration) duration.textContent = fmt(video.duration);
      if (progress && Number.isFinite(video.duration) && video.duration > 0) progress.value = String(Math.round((video.currentTime / video.duration) * 1000));
    };
    const reveal = () => {
      player.classList.add("controls-visible");
      clearTimeout(hideTimer);
      if (!video.paused) hideTimer = setTimeout(() => player.classList.remove("controls-visible"), 1500);
    };
    const storedVolume = Math.max(0, Math.min(1, Number(state.mediaVolume ?? .55)));
    video.loop = true;
    video.defaultMuted = Boolean(state.mediaMuted);
    video.volume = storedVolume;
    video.muted = Boolean(state.mediaMuted) || storedVolume === 0;
    if (volume) volume.value = String(storedVolume);
    video.play().catch(() => update());
    ["loadedmetadata","timeupdate","play","pause","volumechange","ended"].forEach((event) => video.addEventListener(event, update));
    play?.addEventListener("click", (event) => { event.stopPropagation(); if (video.paused) video.play().catch(()=>{}); else video.pause(); reveal(); });
    const applyAudioPreference = () => {
      $$(".apple-video-element").forEach((otherVideo) => {
        otherVideo.volume = Math.max(0, Math.min(1, Number(state.mediaVolume ?? .55)));
        otherVideo.muted = Boolean(state.mediaMuted) || otherVideo.volume === 0;
      });
    };
    mute?.addEventListener("click", (event) => {
      event.stopPropagation();
      const isMuted = video.muted || video.volume === 0;
      if (isMuted && Number(state.mediaVolume) === 0) state.mediaVolume = .55;
      state.mediaMuted = !isMuted;
      saveState(); applyAudioPreference(); reveal(); update();
    });
    volume?.addEventListener("input", (event) => {
      state.mediaVolume = Math.max(0, Math.min(1, Number(event.target.value)));
      state.mediaMuted = state.mediaVolume === 0;
      saveState(); applyAudioPreference(); reveal(); update();
    });
    progress?.addEventListener("input", (event) => { if (Number.isFinite(video.duration)) video.currentTime = (Number(event.target.value) / 1000) * video.duration; reveal(); });
    $$('[data-video-skip]', player).forEach((button) => button.addEventListener("click", (event) => { event.stopPropagation(); video.currentTime = Math.max(0, Math.min(video.duration || Infinity, video.currentTime + Number(button.dataset.videoSkip))); reveal(); }));
    player.addEventListener("pointermove", reveal);
    player.addEventListener("pointerenter", reveal);
    player.addEventListener("pointerleave", () => { if (!video.paused) player.classList.remove("controls-visible"); });
    player.addEventListener("click", (event) => { if (event.target.closest(".apple-video-controls")) return; if (video.paused) video.play().catch(()=>{}); else video.pause(); reveal(); });
    reveal(); update();
  }

  function wireMediaPlayback(root, media = null) {
    $$(".apple-video-player", root).forEach(wireAppleVideoPlayer);
    $$(".media-viewer video, .photos-gallery-media video", root).forEach((video) => {
      video.addEventListener("error", () => {
        const errorPanel = video.closest(".media-viewer")?.querySelector(".media-playback-error");
        if (errorPanel) errorPanel.hidden = false;
      });
      video.addEventListener("click", (event) => event.stopPropagation());
    });
  }

  function wireTerminal(win){
    const input=$(".terminal-input",win),history=$(".terminal-history",win),scroll=$(".terminal-scroll",win),form=$("[data-terminal-form]",win),shell=$(".terminal-shell",win),prompt=$(".terminal-prompt",win),warPanel=$(".terminal-war-panel",win);
    const session=window.RizvisionsTerminal.createSession();
    const commands=[];let cursor=0,draft="",animation=0,warState=null,selectedRegion=null,preWarRect=null,editor=null,playing=false,playbackToken=0,playbackTimer=null,finalWar=null,lastResolution=null,lastPlan=null,playbackReturnState=null,currentFrame=null,soundEnabled=true,audio=null,helpOpen=false,musicEnabled=false,musicPlayer=null,movementSource=null,bonusGroup=null,deploymentPulse=null,musicVolume=.65,victoryDismissed=false,victoryPlayed=false;
    let playbackFrames=[],playbackIndex=0,playbackStage="result",paused=false,playbackSpeed=2400,roundSummary=null;
    let consoleHeight=160,consoleHidden=false;
    const getAudio=()=>{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return null;audio ||= new Audio();if(audio.state==="suspended")audio.resume().catch(()=>{});return audio;};
    const synthNote=(frequency,duration,gainValue,type="sine")=>{
      const ctx=getAudio();if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter(),now=ctx.currentTime;
      o.type=type;o.frequency.setValueAtTime(frequency,now);filter.type="lowpass";filter.frequency.value=1000;
      g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(gainValue,now+.04);g.gain.exponentialRampToValueAtTime(.0001,now+duration);
      o.connect(filter);filter.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+duration+.02);o.onended=()=>{o.disconnect();filter.disconnect();g.disconnect();};
    };
    const tone=type=>{if(!soundEnabled)return;try{const frequencies={queue:620,deploy:330,move:440,attack:170,capture:760,shield:520,strike:90,intercept:900,lock:260,cooldown:570,cancel:140};synthNote(frequencies[type]||400,type==="strike"?.7:.2,.035,type==="strike"?"sawtooth":"sine");}catch{/* Sound is optional. */}};
    const stopMusic=()=>{musicPlayer?.pause();};
    const startMusic=()=>{
      if(!musicEnabled||session.mode!=="war"||!win.classList.contains("war-immersive"))return;
      musicPlayer ||= new Audio("assets/music/wopr-night-watch.mp3?v=1112");
      musicPlayer.loop=true;musicPlayer.volume=musicVolume;
      musicPlayer.play().catch(()=>{musicEnabled=false;renderWar(warState);append("assistant","Music could not start. Click Music to retry.");});
    };
    const append=(role,text)=>{
      const entry=document.createElement("div");entry.className=`terminal-entry ${role}`;
      const label=document.createElement("span");label.textContent=role==="user"?"❯":"●";
      const copy=document.createElement("p");copy.textContent=text;entry.append(label,copy);history.append(entry);if(session.mode==="war")history.scrollTop=history.scrollHeight;else scroll.scrollTop=scroll.scrollHeight;return copy;
    };
    const stopPlayback=()=>{playbackToken++;clearTimeout(playbackTimer);playing=false;paused=false;input.disabled=false;currentFrame=null;shell.classList.remove("war-launch-active");};
    win._terminalDispose=()=>{stopPlayback();document.removeEventListener("keydown",immersiveEscape,true);stopMusic();if(musicPlayer)musicPlayer.src="";audio?.close().catch(()=>{});};
    const expand=()=>{win.classList.add("war-immersive","war-session-window");focusWindow(win);startMusic();};
    const returnDesktop=()=>{win.classList.remove("war-immersive");stopMusic();input.focus();};
    win._terminalReturnDesktop=returnDesktop;
    const faction=who=>({human:"YOU",computer:"WOPR",neutral:"NEUTRAL"}[who]);
    const orderText=o=>o.type==="deploy"?`Deploy ${o.to} +${o.count}`:o.type==="strike"?`Launch → ${o.to}`:o.type==="shield"?`Shield ${o.to}`:`${o.type==="move"?"Transfer":"Attack"} ${o.from} → ${o.to} · ${o.count}`;
    const preview=()=>{
      if(!editor||!warState)return "Select a territory to plan an order.";
      const source=warState.regions.find(r=>r.id===editor.from),target=warState.regions.find(r=>r.id===editor.to),count=Number(editor.count);
      if(editor.type==="deploy")return `${warState.reserves} reinforcements remain. Deploy now updates this region immediately. Attacks and transfers still wait for Commit.`;
      if(editor.type==="strike")return `1 of ${warState.arsenal.human} missiles · 1 action. Target army halved; no capture. DEFCON ${warState.defcon} → ${Math.max(1,warState.defcon-1)}. ${warState.defcon<=2?"THIS LAUNCH ENDS IN MUTUAL DESTRUCTION.":"Another launch from WOPR can lower it further. Interception still escalates."}`;
      if(editor.type==="shield")return "Uses 1 action. Blocks 1 missile at this territory this round. Shields activate before launches.";
      if(!source||!target)return "Choose a connected target.";
      if(!Number.isInteger(count)||count<1||count>source.available)return `Choose 1–${source.available} troops. One stays behind; troops already assigned cannot move again.`;
      const left=source.armies-source.assigned-count;
      if(editor.type==="move")return `${source.available} available · ${left} left defending ${source.id}. Arrivals defend immediately but move next round.`;
      const remaining=Math.max(0,count-Math.round(target.armies*.7)),defenders=Math.max(0,target.armies-Math.round(count*.6)),capture=defenders===0&&remaining>0;
      return `${source.available} available · ${left} left defending ${source.id}. Estimate: ${capture?`capture with ${remaining} survivors`:`repelled; ${remaining} return, ${Math.max(1,defenders)} defend`}. Based on current board; earlier orders can change this.`;
    };
    const editorMarkup=()=>{
      if(!editor){
        const r=warState.regions.find(r=>r.id===selectedRegion);
        if(r?.owner==="human"&&!warState.reserves){const neighbors=r.neighbors.map(id=>warState.regions.find(t=>t.id===id)),hostile=neighbors.some(t=>t.owner!=="human");return `<div class="war-order-editor"><strong>From ${escapeHtml(r.name)}</strong><button type="button" data-war-map-target>${movementSource?"Cancel destination pick":"Pick destination on map"}</button><p>${r.available} available to send; one guard stays. ${hostile?"Choose a destination below, or use Pick destination on map.":"Your neighbors are friendly. Transfer troops toward the frontier; arrivals can attack next round."}</p><div class="war-neighbor-choices">${neighbors.map(t=>`<button type="button" data-war-target="${t.id}" ${r.available?"":"disabled"}>${t.owner==="human"?"Transfer":"Attack"} → ${escapeHtml(t.name)}</button>`).join("")}</div></div>`;}
        return `<div class="war-order-editor"><strong>${warState.reserves?"1 · Reinforce your regions":"2 · Choose a source"}</strong><p>${warState.reserves?"Click a green region. Choose a troop count and Deploy now. The number on the map changes immediately.":"Click any region to inspect it. Select one of yours to see its destinations. Attacks and transfers stay queued until Commit."}</p></div>`;
      }
      const max=editor.type==="deploy"?warState.reserves:warState.regions.find(r=>r.id===editor.from)?.available||0;
      return `<div class="war-order-editor"><strong>${escapeHtml(orderText(editor))}</strong>${["deploy","attack","move"].includes(editor.type)?`<label class="war-amount-label">Troops <input data-war-amount type="number" min="1" max="${max}" value="${editor.count}" aria-label="Troops to send"><button type="button" data-war-max>Max</button></label>`:""}<p data-war-preview>${escapeHtml(preview())}</p><button type="button" data-war-queue>${editor.type==="deploy"?"Deploy now":editor.type==="strike"?"Arm & queue launch":"Queue order"}</button><button type="button" class="war-subtle" data-war-cancel-editor>Cancel</button></div>`;
    };
    const eventMarkup=()=>{
      const f=currentFrame;if(!f)return "";const before=playbackStage==="before",names={lock:"PLANS LOCKED",deploy:"REINFORCEMENTS",shield:"SHIELD ACTIVE",move:"TRANSFER",capture:before?"ATTACK IN MOTION":"TERRITORY CAPTURED",attack:before?"ATTACK IN MOTION":"ATTACK REPELLED",strike:before?"MISSILE IN FLIGHT":"MISSILE IMPACT",intercept:before?"MISSILE IN FLIGHT":"MISSILE INTERCEPTED",cancel:"ORDER CANCELLED",cooldown:"TENSION EASES"};
      const regionName=id=>f.war.regions.find(r=>r.id===id)?.name||id;
      const copy=before?(f.type==="strike"||f.type==="intercept"?`Launch from ${regionName(f.from)} toward ${regionName(f.to)}. Shields are checked on impact.`:`${faction(f.who)} sends ${f.detail.sent} troops from ${regionName(f.from)} to ${regionName(f.to)}. Watch the highlighted route.`):f.text;
      return `<section class="war-event-card ${f.who||""} ${["strike","intercept"].includes(f.type)?"nuclear":""}" aria-label="Current action"><small>EVENT ${playbackIndex+1} OF ${playbackFrames.length} · ${before?"MOVING":"RESULT"}</small><h3>${f.who?faction(f.who)+" · ":""}${names[f.type]||"ACTION"}</h3><p>${escapeHtml(copy)}</p>${!before&&f.detail.attackersLost!==undefined?`<div class="war-battle-math"><span>Sent <b>${f.detail.sent}</b></span><span>Attacker losses <b>${f.detail.attackersLost}</b></span><span>Defender losses <b>${f.detail.defendersLost}</b></span></div>`:""}<div class="war-region-changes">${f.changes.map(c=>`<div><strong>${escapeHtml(c.name)}</strong><b>${c.armiesBefore}${before?" before":` → ${c.armiesAfter}`}</b><small>${faction(c.ownerBefore)}${!before&&c.ownerBefore!==c.ownerAfter?` → ${faction(c.ownerAfter)}`:""}</small></div>`).join("")}</div>${f.detail.defconBefore!==undefined?`<p class="war-defcon-change">DEFCON ${f.detail.defconBefore}${before?" before launch":` → ${f.detail.defconAfter}`}</p>`:""}</section>`;
    };
    const summaryMarkup=()=>roundSummary?`<section class="war-round-summary"><strong>ROUND ${roundSummary.round} COMPLETE</strong><p>${escapeHtml(roundSummary.text)}</p><button type="button" data-war-replay>Review this round</button></section>`:"";
    const renderWar=(snapshot)=>{
      warState=snapshot;if(!snapshot){warPanel.hidden=true;return;}warPanel.hidden=false;
      const selected=snapshot.regions.find(r=>r.id===selectedRegion),regionBy=id=>snapshot.regions.find(r=>r.id===id),active=currentFrame;
      const paths=snapshot.regions.flatMap(r=>r.neighbors.filter(n=>r.id<n&&!(r.id==="AL"&&n==="SI")).map(n=>{const t=regionBy(n),connected=selected&&(r.id===selected.id||n===selected.id);return `<line class="${connected?"connected":""}" x1="${r.x}" y1="${r.y}" x2="${t.x}" y2="${t.y}"/>`;})).join("");
      const al=regionBy("AL"),si=regionBy("SI");
      const wrapRoute=`<g class="war-wrap-route ${selected&&["AL","SI"].includes(selected.id)?"connected":""}" aria-label="Alaska connects to Siberia across the map edge"><path d="M${al.x} ${al.y} Q45 70 2 ${al.y} M1098 ${si.y} Q980 45 ${si.x} ${si.y}"/><text x="9" y="${al.y-25}">← SI</text><text x="1020" y="${si.y-25}">AL →</text></g>`;
      const arrow=(o,cls)=>{const a=regionBy(o.from),b=regionBy(o.to);if(!a||!b)return "";const wrap=[o.from,o.to].sort().join("-")==="AL-SI",d=wrap?(o.from==="AL"?`M${al.x} ${al.y} Q45 70 2 ${al.y} M1098 ${si.y} Q980 45 ${si.x} ${si.y}`:`M${si.x} ${si.y} Q980 45 1098 ${si.y} M2 ${al.y} Q45 70 ${al.x} ${al.y}`):`M${a.x} ${a.y} Q${(a.x+b.x)/2} ${Math.min(a.y,b.y)-35} ${b.x} ${b.y}`;return `<path class="war-order-path ${cls}" d="${d}" marker-end="url(#war-arrow)"/>`;};
      const plannedArrows=!playing?snapshot.queue.filter(o=>o.from).map(o=>arrow(o,"planned")).join(""):"";
      const editorArrow=!playing&&editor?.from?arrow(editor,"preview"):"";
      const activeArrow=active?.from?arrow(active,`${active.who} live ${["strike","intercept"].includes(active.type)?"missile":""}`):"";
      const regions=snapshot.regions.map(r=>`<g class="war-region ${r.owner} ${r.id===selectedRegion?"selected":""} ${editor?.to===r.id?"destination":""} ${selected?.neighbors.includes(r.id)?"adjacent":""} ${active?.to===r.id?"war-impact":""}" data-war-region="${r.id}" data-war-region-group="${r.group}" role="button" tabindex="${playing?-1:0}" aria-label="${r.name}, ${faction(r.owner)}, ${r.armies} armies"><title>${r.name} / ${faction(r.owner)} / ${r.armies} armies</title><path class="war-land" d="${r.path}" fill-rule="evenodd"/><rect class="war-region-badge" x="${r.x-23}" y="${r.y-23}" width="46" height="47" rx="3"/><text class="war-code" x="${r.x}" y="${r.y-7}">${r.id}${r.id==="US"||r.id==="CH"?" *":""}</text><text class="war-armies" x="${r.x}" y="${r.y+15}">${r.armies}</text>${snapshot.queue.some(o=>o.type==="shield"&&o.to===r.id)?`<text class="war-queued-marker" x="${r.x+29}" y="${r.y-12}">S</text>`:snapshot.queue.some(o=>o.type==="strike"&&o.to===r.id)?`<text class="war-queued-marker missile" x="${r.x+29}" y="${r.y-12}">!</text>`:""}${r.deployed&&!playing?`<text class="war-planned-count" x="${r.x}" y="${r.y+32}">+${r.deployed} deployed</text>`:""}</g>`).join("");
      const deltaFrames=playing&&playbackStage==="result"&&active?active.changes:deploymentPulse?[{id:deploymentPulse.id,armiesBefore:0,armiesAfter:deploymentPulse.count}]:[];
      const deltaMarkup=deltaFrames.map(c=>{const r=regionBy(c.id),delta=c.armiesAfter-c.armiesBefore;let line=(delta>0?"+":"")+delta+" troops",second="";
        if(active&&["capture","attack"].includes(active.type)){if(c.id===active.to){line=`−${active.detail.defendersLost} defenders`;second=active.type==="capture"?`${r.armies} occupy`:`${r.armies} remain`;}else{line=`${active.detail.sent} sent`;second=`−${active.detail.attackersLost} lost`;}}
        else if(active?.type==="move")line=(delta>0?"+":"−")+Math.abs(delta)+(delta>0?" arrived":" sent");
        return `<g class="war-troop-delta ${delta<0?"loss":"gain"}" data-war-delta="${r.id}" transform="translate(${Math.max(75,Math.min(1025,r.x))},${Math.max(38,r.y-44)})"><rect x="-77" y="-28" width="154" height="${second?54:32}" rx="2"/><text y="-7">${escapeHtml(line)}</text>${second?`<text y="13">${escapeHtml(second)}</text>`:""}</g>`;}).join("");
      const launch=snapshot.queue.find(o=>o.type==="strike"),shield=snapshot.queue.find(o=>o.type==="shield"),noSlots=snapshot.queue.length>=4;
      const incomeBreakdown=`3 base + ${Math.floor(snapshot.human.regions/3)} territory + ${snapshot.bonusGroups.filter(g=>g.held===g.total).reduce((sum,g)=>sum+g.value,0)} bonus${snapshot.difficulty==="easy"?" + 2 easy mode":""} = ${snapshot.human.income}/turn`;
      const bonusButtons=snapshot.bonusGroups.map(g=>`<button type="button" class="${g.held===g.total?"earned":""}" data-war-bonus="${g.name}" title="${g.held}/${g.total} controlled; +${g.value} armies each turn when complete">${g.name} <b>+${g.value}</b> <span>${g.held}/${g.total}</span></button>`).join("");
      const selectedBonus=snapshot.bonusGroups.find(g=>g.name===bonusGroup),bonusDetail=selectedBonus?`<section class="war-bonus-detail"><strong>${selectedBonus.name} · +${selectedBonus.value}/turn</strong><p>${selectedBonus.held}/${selectedBonus.total} controlled. ${selectedBonus.missing.length?"Still needed: "+selectedBonus.missing.map(id=>regionBy(id).name).join(", "):"Bonus active; armies arrive at the start of your next turn."}</p><button type="button" data-war-close-bonus>Close bonus details</button></section>`:"";
      const status=snapshot.outcome?({victory:"CAMPAIGN WON",defeat:"WOPR WINS",mutual:"MUTUAL DESTRUCTION",stalemate:"STALEMATE"}[snapshot.outcome]):playing?`RESOLVING: ${faction(active?.who)||"BOTH SIDES"}`:snapshot.reserves?`PLANNING · ${snapshot.reserves} TO DEPLOY`:`PLANNING · ${snapshot.queue.length}/4 ACTIONS QUEUED`;
      const plan=playing&&lastPlan?lastPlan:snapshot;
      const orders=plan.queue.map((o,i)=>`<li><span>${i+1}. ${escapeHtml(orderText(o))}${o.type==="shield"?" · BEFORE ACTIONS":""}</span><div><button type="button" data-war-command="up ${i+1}" aria-label="Move order ${i+1} up" ${i===0?"disabled":""}>↑</button><button type="button" data-war-command="down ${i+1}" aria-label="Move order ${i+1} down" ${i===plan.queue.length-1?"disabled":""}>↓</button><button type="button" data-war-command="remove ${i+1}" aria-label="Remove order ${i+1}">×</button></div></li>`).join("");
      const hint=selected?`${selected.name} / ${faction(selected.owner)} / ${selected.armies} total${selected.owner==="human"&&!playing?` / ${selected.assigned} assigned / ${selected.available} available`:""}`:"Click a green territory. Bright routes and destination buttons show where its troops can go.";
      warPanel.innerHTML=`<header class="war-heading"><div><strong>GLOBAL THERMONUCLEAR WAR</strong><span>ROUND ${snapshot.round} · DEFCON ${snapshot.defcon} · ${snapshot.difficulty.toUpperCase()}</span></div><nav><button type="button" data-war-view>${win.classList.contains("war-immersive")?"Return to desktop · Esc":"Expand game"}</button><button type="button" data-war-sound aria-pressed="${soundEnabled}">SFX ${soundEnabled?"on":"off"}</button><button type="button" data-war-music title="Night Watch · original 2:59 synth score" aria-pressed="${musicEnabled}">Music ${musicEnabled?"on":"off"}</button><label class="war-music-volume">Volume <input type="range" min="10" max="100" value="${Math.round(musicVolume*100)}" data-war-volume aria-label="Music volume"></label><button type="button" data-war-leave>Leave game</button><button type="button" data-war-command="rules">Rules</button></nav></header><ol class="war-steps"><li class="${!playing&&snapshot.reserves?"active":""}"><b>1 · Reinforce</b><span>Deployments happen instantly</span></li><li class="${!playing&&!snapshot.reserves?"active":""}"><b>2 · Plan actions</b><span>Attacks, transfers & launches queue</span></li><li class="${playing?"active":""}"><b>3 · Commit & watch</b><span>Both sides resolve together</span></li></ol><div class="war-score"><span class="war-human">YOU ${snapshot.human.regions}/${snapshot.regions.length} · +${snapshot.human.income}/TURN · ${snapshot.arsenal.human} MISSILES</span><strong>${status}</strong><span class="war-computer">WOPR ${snapshot.computer.regions}/${snapshot.regions.length} · +${snapshot.computer.income}/TURN · ${snapshot.arsenal.computer} MISSILES</span></div><div class="war-workspace"><div class="war-map-area"><div class="war-legend"><span class="human">● YOU</span><span class="computer">● WOPR</span><span class="neutral">● NEUTRAL</span><span>${faction(snapshot.first)} acts first in action 1</span></div><svg class="war-world" viewBox="0 0 1100 560" role="group" aria-label="World territory map"><defs><pattern id="war-grid" width="55" height="56" patternUnits="userSpaceOnUse"><path d="M55 0H0V56" fill="none" stroke="#244435" stroke-width=".6"/></pattern><marker id="war-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs><rect width="1100" height="560" fill="url(#war-grid)"/><ellipse cx="550" cy="280" rx="530" ry="263" class="war-grid-globe"/><g class="war-routes">${paths}</g>${wrapRoute}${regions}${plannedArrows}${editorArrow}${activeArrow}${active?.type==="shield"?`<circle class="war-shield-ring" cx="${regionBy(active.to).x}" cy="${regionBy(active.to).y}" r="47"/>`:""}${deltaMarkup}${snapshot.outcome==="mutual"?'<text class="war-end-overlay" x="550" y="285">NO WINNER</text>':""}</svg><p class="war-map-objective">Win: capture China (CH) or control ${snapshot.victoryTarget} of ${snapshot.regions.length} regions. Alaska ↔ Siberia crosses the map edges.</p></div><aside class="war-plan"><div class="war-bonuses" aria-label="Continent bonuses">${bonusButtons}</div>${bonusDetail}${selected&&!playing?`<div class="war-selected">${escapeHtml(hint)}<button type="button" data-war-deselect>Clear selection</button></div>`:""}<div class="war-phase-copy" role="status">${playing?`${paused?"PAUSED":"WATCHING"} · Event ${playbackIndex+1}/${playbackFrames.length}`:snapshot.outcome?"Campaign complete.":movementSource?`Choose a connected destination from ${regionBy(movementSource).name}. Click the source again to cancel.`:snapshot.reserves?`${snapshot.reserves} reinforcements left. Click a green territory to deploy now.`:"All troops deployed. Choose a source, queue actions, then Commit when you are happy with the plan."}</div>${playing?`<div class="war-playback-controls"><button type="button" data-war-pause>${paused?"Resume":"Pause"}</button><button type="button" data-war-next>${playbackStage==="before"?"Show result":"Next event"}</button><label>Speed <select data-war-speed aria-label="Playback speed"><option value="4000" ${playbackSpeed===4000?"selected":""}>Slow</option><option value="2400" ${playbackSpeed===2400?"selected":""}>Normal</option><option value="1000" ${playbackSpeed===1000?"selected":""}>Fast</option></select></label><button type="button" data-war-skip>Skip to summary</button></div>${eventMarkup()}`:snapshot.outcome?'<button type="button" data-war-command="restart">New campaign</button>':editorMarkup()}${selected&&!playing?`<div class="war-territory-actions">${selected.owner==="human"?`<button type="button" data-war-editor="deploy" ${snapshot.reserves?"":"disabled"}>Deploy here</button><button type="button" data-war-shield="${selected.id}" ${shield||noSlots?"disabled":""}>${shield?`Shield queued ${shield.to===selected.id?"here":"at "+shield.to}`:"Queue shield here"}</button>`:selected.owner==="computer"?`<p class="war-launch-preview">Launch: ${selected.armies} → ${Math.max(1,Math.ceil(selected.armies/2))} troops · DEFCON ${snapshot.defcon} → ${Math.max(1,snapshot.defcon-1)}. ${snapshot.defcon<=2?"Both sides will lose.":"May be intercepted."}</p><button type="button" data-war-launch="${selected.id}" ${launch||noSlots||!snapshot.arsenal.human?"disabled":""}>${launch?`Launch queued ${launch.to===selected.id?"here":"at "+launch.to}`:!snapshot.arsenal.human?"No missiles left":"Queue launch here"}</button>`:""}<button type="button" data-war-command="inspect ${selected.id}">Inspect</button></div>`:""}${!playing?summaryMarkup():""}<div class="war-deployments"><strong>Deployments · ${plan.budget-plan.reserves}/${plan.budget}</strong>${plan.deployments.map((d,i)=>`<div>${escapeHtml(orderText(d))}<button type="button" data-war-command="undeploy ${i+1}" aria-label="Remove deployment ${i+1}">×</button></div>`).join("")}</div><div class="war-phase-rule">First: deployments & shields. Then: attacks, transfers and launches in listed order, interleaved with WOPR.</div><strong>Action queue · ${plan.queue.length}/4${playing?" · locked":""}</strong><ol class="war-order-list">${orders||'<li class="war-empty">No actions queued.</li>'}</ol>${!playing&&!snapshot.outcome?`<button type="button" class="war-commit" data-war-command="commit" ${snapshot.reserves?"disabled":""}>Commit turn${snapshot.queue.length===4?" · Ready":""}</button><button type="button" class="war-subtle" data-war-command="reset orders">Reset plan & deployment</button><small>Commit fewer than 4 actions if you prefer. Each army moves once. A quiet round eases DEFCON by 1.</small>`:""}<small class="war-income">Income: ${incomeBreakdown}</small><small>Shield = one missile interception, this round only. It does not protect against troop attacks.</small><small>Everything is available by mouse. The event log and command console below are optional.</small></aside></div>`;
      if(snapshot.outcome==="victory"&&!playing&&!victoryDismissed){
        const wonHQ=snapshot.regions.find(r=>r.id==="CH").owner==="human";
        const result=document.createElement("section");result.className="war-victory";result.setAttribute("role","dialog");result.setAttribute("aria-label","Campaign victory");result.setAttribute("aria-modal","true");
        result.innerHTML=`<div class="war-victory-card"><small>WOPR // SECURE CHANNEL // FINAL REPORT</small><pre class="war-end-wordmark" aria-hidden="true">┌────────────────────────────────────────┐
│        C A M P A I G N   W O N          │
└────────────────────────────────────────┘</pre><h2>CAMPAIGN WON</h2><p class="war-end-objective">${wonHQ?"OBJECTIVE ACHIEVED: WOPR headquarters captured.":`OBJECTIVE ACHIEVED: ${snapshot.human.regions} of ${snapshot.regions.length} territories secured.`}</p><dl class="war-victory-report"><div><dt>Rounds fought</dt><dd>${snapshot.round}</dd></div><div><dt>Territories held</dt><dd>${snapshot.human.regions}/${snapshot.regions.length}</dd></div><div><dt>Territories captured</dt><dd>${snapshot.stats.captures}</dd></div><div><dt>Your troop losses</dt><dd>${snapshot.stats.troopsLost}</dd></div><div><dt>Missiles launched</dt><dd>${snapshot.stats.launches}</dd></div><div><dt>Final DEFCON</dt><dd>${snapshot.defcon}</dd></div></dl><p class="war-victory-transmission">WOPR &gt; ${snapshot.stats.launches===0?"Conventional victory. No nuclear launches required.":"Hostilities ended. Escalation contained."}<br>Connection remains open. Awaiting your instruction<span class="war-end-cursor">_</span></p><button type="button" data-war-command="restart">New campaign</button><button type="button" data-war-victory-close>Inspect final map</button></div>`;
        warPanel.append(result);
        if(!victoryPlayed){victoryPlayed=true;if(soundEnabled){[392,494,587,784].forEach((hz,i)=>setTimeout(()=>{if(win.isConnected)synthNote(hz,.8,.065);},i*170));}}
      }
      if(helpOpen){const help=document.createElement("section");help.className="war-help";help.setAttribute("aria-label","Campaign rules");help.innerHTML='<button type="button" data-war-close-help>Close rules</button><pre>'+escapeHtml(window.RizvisionsWar.rules)+'</pre>';warPanel.append(help);}
      if(playing)warPanel.querySelectorAll("[data-war-command]").forEach(b=>b.disabled=true);
      shell.classList.toggle("war-launch-active",playing&&["strike","intercept"].includes(active?.type));
    };
    warPanel.addEventListener("input",event=>{if(event.target.matches("[data-war-volume]"))musicVolume=Number(event.target.value)/100;if(musicPlayer)musicPlayer.volume=musicVolume;});
    const updatePreview=()=>{const title=$(".war-order-editor > strong",warPanel);if(title&&editor)title.textContent=orderText(editor);const p=$("[data-war-preview]",warPanel);if(p)p.textContent=preview();const button=$("[data-war-queue]",warPanel);if(button&&editor&&["deploy","attack","move"].includes(editor.type)){const max=editor.type==="deploy"?warState.reserves:warState.regions.find(r=>r.id===editor.from)?.available||0;button.disabled=!Number.isInteger(Number(editor.count))||Number(editor.count)<1||Number(editor.count)>max;}};
    const prepareMovement=(from,to)=>{const source=warState.regions.find(r=>r.id===from),target=warState.regions.find(r=>r.id===to);if(!source||!target||source.owner!=="human"||!source.neighbors.includes(to)||source.available<1)return;selectedRegion=from;editor={type:target.owner==="human"?"move":"attack",from,to,count:target.owner==="human"?1:Math.min(source.available,Math.max(1,Math.ceil((target.armies-.49)/.6)))};renderWar(warState);updatePreview();};
    const selectRegion=id=>{
      if(!warState||playing||warState.outcome)return;deploymentPulse=null;
      const r=warState.regions.find(r=>r.id===id);
      if(movementSource){if(id===movementSource){movementSource=null;editor=null;renderWar(warState);return;}const source=warState.regions.find(r=>r.id===movementSource);if(source.neighbors.includes(id)){const from=movementSource;movementSource=null;prepareMovement(from,id);return;}movementSource=null;}
      if(selectedRegion===id){selectedRegion=null;editor=null;}else{selectedRegion=id;editor=warState.reserves>0&&r.owner==="human"?{type:"deploy",to:id,count:1}:null;}
      renderWar(warState);updatePreview();
    };
    const hoverTarget=id=>{
      warPanel.querySelectorAll(".war-region.hover-target").forEach(el=>el.classList.remove("hover-target"));
      warPanel.querySelector(".war-hover-route")?.remove();
      if(!id||playing)return;
      const destination=warPanel.querySelector(`[data-war-region="${id}"]`);destination?.classList.add("hover-target");
      const from=warState.regions.find(r=>r.id===selectedRegion),to=warState.regions.find(r=>r.id===id);
      if(from&&to&&from.neighbors.includes(id)){const line=document.createElementNS("http://www.w3.org/2000/svg","path");line.classList.add("war-order-path","preview","war-hover-route");line.setAttribute("d",`M${from.x} ${from.y} Q${(from.x+to.x)/2} ${Math.min(from.y,to.y)-35} ${to.x} ${to.y}`);warPanel.querySelector(".war-world").append(line);}
    };
    warPanel.addEventListener("pointerover",event=>{const button=event.target.closest("[data-war-target]");if(button)hoverTarget(button.dataset.warTarget);const bonus=event.target.closest("[data-war-bonus]");if(bonus)warPanel.querySelectorAll(`[data-war-region-group="${bonus.dataset.warBonus}"]`).forEach(el=>el.classList.add("bonus-highlight"));});
    warPanel.addEventListener("pointerout",event=>{const button=event.target.closest("[data-war-target]");if(button&&!button.contains(event.relatedTarget))hoverTarget(null);const bonus=event.target.closest("[data-war-bonus]");if(bonus&&!bonus.contains(event.relatedTarget))warPanel.querySelectorAll(".bonus-highlight").forEach(el=>el.classList.remove("bonus-highlight"));});
    warPanel.addEventListener("focusin",event=>{if(event.target.dataset.warTarget)hoverTarget(event.target.dataset.warTarget);});
    warPanel.addEventListener("focusout",event=>{if(event.target.dataset.warTarget)hoverTarget(null);});
    const consoleBar=document.createElement("div");consoleBar.className="war-console-toolbar";consoleBar.hidden=true;
    consoleBar.innerHTML='<div class="war-console-grip" role="separator" aria-orientation="horizontal" aria-label="Resize event log" tabindex="0"></div><strong>Event log · commands optional</strong><label>Height <input type="range" min="96" max="300" step="8" value="160" data-war-log-height aria-label="Event log height"></label><button type="button" data-war-console-toggle>Hide console</button>';
    history.before(consoleBar);
    const syncConsole=()=>{const active=session.mode==="war";consoleBar.hidden=!active;shell.classList.toggle("console-hidden",active&&consoleHidden);shell.style.setProperty("--war-log-height",consoleHeight+"px");consoleBar.querySelector("[data-war-console-toggle]").textContent=consoleHidden?"Show console":"Hide console";consoleBar.querySelector("[data-war-log-height]").value=consoleHeight;};
    consoleBar.querySelector("[data-war-log-height]").addEventListener("input",event=>{consoleHeight=Number(event.target.value);syncConsole();});
    consoleBar.querySelector("[data-war-console-toggle]").addEventListener("click",()=>{consoleHidden=!consoleHidden;syncConsole();});
    const grip=consoleBar.querySelector(".war-console-grip");let consoleDrag=null;
    grip.addEventListener("pointerdown",event=>{event.preventDefault();event.stopPropagation();consoleDrag={y:event.clientY,height:consoleHeight};grip.setPointerCapture(event.pointerId);});
    grip.addEventListener("pointermove",event=>{if(!consoleDrag)return;consoleHeight=Math.max(96,Math.min(300,consoleDrag.height+consoleDrag.y-event.clientY));syncConsole();});
    grip.addEventListener("pointerup",()=>{consoleDrag=null;});grip.addEventListener("pointercancel",()=>{consoleDrag=null;});
    grip.addEventListener("keydown",event=>{if(!["ArrowUp","ArrowDown"].includes(event.key))return;event.preventDefault();consoleHeight=Math.max(96,Math.min(300,consoleHeight+(event.key==="ArrowUp"?16:-16)));syncConsole();});
    const syncMode=()=>{
      const isWar=session.mode==="war";
      if(isWar&&!preWarRect){preWarRect={left:win.offsetLeft,top:win.offsetTop,width:win.offsetWidth,height:win.offsetHeight};const area=mediaWorkArea(),r=defaultWindowRect("terminal",Math.min(1100,area.right-area.left),Math.min(760,area.bottom-area.top));Object.assign(win.style,{left:`${r.left}px`,top:`${r.top}px`,width:`${r.width}px`,height:`${r.height}px`});expand();}
      else if(!isWar&&preWarRect){stopPlayback();win.classList.remove("war-immersive");Object.assign(win.style,{left:`${preWarRect.left}px`,top:`${preWarRect.top}px`,width:`${preWarRect.width}px`,height:`${preWarRect.height}px`});preWarRect=null;editor=null;selectedRegion=null;lastResolution=null;roundSummary=null;helpOpen=false;stopMusic();renderWar(null);}
      syncConsole();shell.classList.toggle("war-mode",isWar);const active=session.mode!=="normal";shell.classList.toggle("wopr-active",active);win.classList.toggle("wopr-window",active);$(".terminal-welcome",win).hidden=active;$(".terminal-link-status",win).hidden=!active;prompt.textContent=isWar?"COMMAND >":active?"WOPR >":"riz@rizvisions ~ %";input.placeholder=isWar?"queue orders · commit · rules · exit":active?"enter a move or command · exit to disconnect":"type a question or command";
    };
    const finishResolution=()=>{
      const final=playbackReturnState;stopPlayback();renderWar(final);append("assistant",final.events.at(-1)||"Round complete.");
      if(!consoleHidden)input.focus();
    };
    const schedulePlayback=()=>{
      clearTimeout(playbackTimer);if(!playing||paused)return;const token=playbackToken,f=currentFrame;
      const motion=f?.from&&["move","attack","capture","strike","intercept"].includes(f.type);
      const delay=playbackSpeed*(motion?(playbackStage==="before"?.42:.58):1)*(["strike","intercept"].includes(f?.type)?1.6:1);
      playbackTimer=setTimeout(()=>{if(token===playbackToken&&win.isConnected)advancePlayback();},delay);
    };
    const showPlayback=()=>{
      if(playbackIndex>=playbackFrames.length){finishResolution();return;}
      currentFrame=playbackFrames[playbackIndex];renderWar(playbackStage==="before"?currentFrame.beforeWar:currentFrame.war);
      if(playbackStage==="result"){tone(currentFrame.type);append("assistant",currentFrame.text);}else if(["strike","intercept"].includes(currentFrame.type))tone("strike");
      schedulePlayback();
    };
    const advancePlayback=()=>{
      if(playbackStage==="before")playbackStage="result";else{playbackIndex++;const f=playbackFrames[playbackIndex];playbackStage=f?.from&&["move","attack","capture","strike","intercept"].includes(f.type)?"before":"result";}
      showPlayback();
    };
    const playResolution=(frames,final,replay=false)=>{
      stopPlayback();playing=true;input.disabled=true;editor=null;playbackReturnState=final;playbackFrames=frames;playbackIndex=0;playbackStage="result";
      if(!replay){const gains=who=>frames.flatMap(f=>f.changes.filter(c=>c.ownerBefore!==who&&c.ownerAfter===who).map(c=>c.name));const you=gains("human"),wopr=gains("computer"),cancelled=frames.filter(f=>f.type==="cancel").length;roundSummary={round:frames[0].war.round,text:`YOU captured ${you.length?you.join(", "):"no regions"}. WOPR captured ${wopr.length?wopr.join(", "):"no regions"}. ${cancelled?`${cancelled} orders cancelled; see the log. `:""}DEFCON ${frames[0].war.defcon} → ${final.defcon}. ${final.outcome?"Campaign finished.":`Next: deploy ${final.reserves} reinforcements.`}`};}
      showPlayback();
    };
    const runCommand=query=>{
      const command=query.trim();if(!command||playing)return;
      if(/^(restart|again|new game|war(?: easy| hard)?)$/i.test(command)){victoryDismissed=false;victoryPlayed=false;}
      input.value="";commands.push(command);cursor=commands.length;draft="";animation++;
      if(window.RizvisionsTerminal.normalize(command)==="history"){append("user",command);append("assistant",commands.map((item,i)=>`${i+1}  ${item}`).join("\n"));return;}
      if(session.mode==="war"&&/^(rules|help|how to play)$/.test(command.toLowerCase()))helpOpen=true;
      if(/^(restart|again|new game)$/.test(command.toLowerCase())){lastResolution=null;finalWar=null;roundSummary=null;helpOpen=false;selectedRegion=null;}
      const pendingPlan=warState;deploymentPulse=null;movementSource=null;const response=session.handle(command);if(/^(deploy|reinforce|place) /i.test(command)&&response.war?.reserves<pendingPlan?.reserves){const last=response.war.deployments.at(-1);deploymentPulse={id:last.to,count:last.count};}if(response.resolution?.length)lastPlan=pendingPlan;syncMode();
      if(response.war){editor=null;if(!response.resolution?.length)renderWar(response.war);}
      if(response.clear){history.replaceChildren();return;}
      if(command.toLowerCase().startsWith("war")&&response.war)history.replaceChildren();append("user",command);const output=response.resolution?.length?null:append("assistant",response.text);
      while(history.children.length>160)history.firstElementChild.remove();
      if(response.resolution?.length){lastResolution=response.resolution;finalWar=response.war;playResolution(lastResolution,finalWar);}else if(response.war)tone(/^(deploy|reinforce|place) /i.test(command)?"deploy":"queue");
      if(response.openApp)openApp(response.openApp);
      if(response.observe){const token=animation,frames=session.observe();let frame=0;const advance=()=>{if(!win.isConnected||animation!==token)return;output.textContent=response.text+"\n"+frames[frame++];scroll.scrollTop=scroll.scrollHeight;if(frame<frames.length)setTimeout(advance,430);};setTimeout(advance,250);}
    };
    warPanel.addEventListener("change",event=>{if(event.target.matches("[data-war-speed]")){playbackSpeed=Number(event.target.value);schedulePlayback();}});
    warPanel.addEventListener("input",event=>{if(event.target.matches("[data-war-amount]")&&editor){editor.count=Number(event.target.value);updatePreview();}});
    warPanel.addEventListener("click",event=>{
      const target=event.target.closest("button,[data-war-region]");if(!target){if(event.target.closest(".war-world")&&!playing){selectedRegion=null;movementSource=null;editor=null;deploymentPulse=null;renderWar(warState);}return;}
      if(target.matches("[data-war-close-help]")){helpOpen=false;renderWar(warState);return;}
      if(target.matches("[data-war-view]")){win.classList.contains("war-immersive")?returnDesktop():expand();renderWar(warState);return;}
      if(target.matches("[data-war-sound]")){soundEnabled=!soundEnabled;if(soundEnabled)tone("queue");renderWar(warState);return;}
      if(target.matches("[data-war-victory-close]")){victoryDismissed=true;renderWar(warState);return;}
      if(target.matches("[data-war-music]")){musicEnabled=!musicEnabled;musicEnabled?startMusic():stopMusic();renderWar(warState);return;}
      if(target.matches("[data-war-leave]")){stopPlayback();runCommand("exit");return;}
      if(target.matches("[data-war-pause]")){paused=!paused;paused?clearTimeout(playbackTimer):schedulePlayback();renderWar(warState);return;}
      if(target.matches("[data-war-next]")){paused=true;clearTimeout(playbackTimer);advancePlayback();return;}
      if(target.matches("[data-war-skip]")){for(let i=playbackIndex+(playbackStage==="result"?1:0);i<playbackFrames.length;i++)append("assistant",playbackFrames[i].text);finishResolution();return;}
      if(playing)return;
      if(target.matches("[data-war-deselect]")){selectedRegion=null;movementSource=null;editor=null;deploymentPulse=null;renderWar(warState);return;}
      if(target.matches("[data-war-map-target]")){movementSource=movementSource?null:selectedRegion;editor=null;renderWar(warState);return;}
      if(target.dataset.warLaunch){const id=target.dataset.warLaunch;runCommand(`strike ${id}`);if(warState.pendingStrike===id)runCommand("confirm strike");return;}
      if(target.dataset.warShield){runCommand(`shield ${target.dataset.warShield}`);return;}
      if(target.dataset.warBonus){bonusGroup=bonusGroup===target.dataset.warBonus?null:target.dataset.warBonus;renderWar(warState);return;}
      if(target.matches("[data-war-close-bonus]")){bonusGroup=null;renderWar(warState);return;}
      if(target.dataset.warTarget){prepareMovement(selectedRegion,target.dataset.warTarget);return;}
      if(target.dataset.warRegion){selectRegion(target.dataset.warRegion);return;}
      if(target.dataset.warCommand){runCommand(target.dataset.warCommand);return;}
      if(target.matches("[data-war-replay]")){playResolution(lastResolution,warState,true);return;}
      if(target.matches("[data-war-max]")&&editor){editor.count=editor.type==="deploy"?warState.reserves:warState.regions.find(r=>r.id===editor.from).available;$("[data-war-amount]",warPanel).value=editor.count;updatePreview();return;}
      if(target.dataset.warEditor){editor={type:target.dataset.warEditor,to:selectedRegion,count:1};renderWar(warState);updatePreview();return;}
      if(target.matches("[data-war-cancel-editor]")){editor=null;movementSource=null;renderWar(warState);return;}
      if(target.matches("[data-war-queue]")&&editor){const o={...editor};if(o.type==="strike"){runCommand(`strike ${o.to}`);if(warState.pendingStrike)runCommand("confirm strike");}else runCommand(o.type==="shield"?`shield ${o.to}`:o.type==="deploy"?`deploy ${o.to} ${o.count}`:`${o.type} ${o.from} ${o.to} ${o.count}`);}
    });
    warPanel.addEventListener("keydown",event=>{const r=event.target.closest("[data-war-region]");if(r&&(event.key==="Enter"||event.key===" ")){event.preventDefault();selectRegion(r.dataset.warRegion);}});
    form.addEventListener("submit",event=>{event.preventDefault();runCommand(input.value);});
    win.addEventListener("keydown",event=>{if(event.key!=="Escape")return;if(session.mode==="war"){event.preventDefault();event.stopPropagation();if(helpOpen){helpOpen=false;renderWar(warState);return;}if(win.classList.contains("war-immersive")){returnDesktop();renderWar(warState);}else if(editor){editor=null;renderWar(warState);}}else if(session.mode!=="normal"){event.preventDefault();event.stopPropagation();runCommand("exit");}});
    const immersiveEscape=event=>{
      if(event.key!=="Escape"||!win.classList.contains("war-immersive"))return;
      event.preventDefault();event.stopPropagation();
      if(helpOpen)helpOpen=false;else returnDesktop();
      renderWar(warState);
    };
    document.addEventListener("keydown",immersiveEscape,true);
    input.addEventListener("keydown",event=>{
      if(event.key==="ArrowUp"||event.key==="ArrowDown"){event.preventDefault();if(cursor===commands.length)draft=input.value;cursor=Math.max(0,Math.min(commands.length,cursor+(event.key==="ArrowUp"?-1:1)));input.value=cursor===commands.length?draft:commands[cursor]||"";input.setSelectionRange(input.value.length,input.value.length);}
      if(event.key==="Tab"){event.preventDefault();const prefix=input.value.toLowerCase();if(!prefix)return;const matches=window.RizvisionsTerminal.completions.filter(item=>item.startsWith(prefix));if(matches.length===1)input.value=matches[0];else if(matches.length>1)append("assistant",matches.join("   "));}
    });
    requestAnimationFrame(()=>input.focus());
  }

  function wireMessages(win){
    const threads={
      studio:{name:"Rizvisions Studio",avatar:"RV",messages:[{side:"in",text:"Which shots made the cut?"},{side:"out",text:"Check the Desktop collection in Photos."}]},
      riz:{name:"Riz",avatar:"R",messages:[{side:"in",text:"Hey — welcome to Rizvisions."},{side:"out",text:"What’s the best way to reach you?"},{side:"in",text:"LinkedIn for work. Instagram for everything else."}]},
      parker:{name:"Parker",avatar:"P",messages:[{side:"in",text:"Back to work?"},{side:"out",text:"I’m literally inside a portfolio website."},{side:"in",text:"That wasn’t a no."}]}
    };
    let active="riz";
    const body=$("[data-chat-body]",win),name=$("[data-chat-name]",win),avatar=$("[data-chat-avatar]",win),input=$("[data-message-input]",win);
    const renderThread=()=>{const thread=threads[active];name.textContent=thread.name;avatar.textContent=thread.avatar;avatar.classList.toggle("parker-avatar",active==="parker");body.replaceChildren();thread.messages.forEach((message)=>{const bubble=document.createElement("div");bubble.className=`bubble ${message.side}`;bubble.textContent=message.text;body.append(bubble);});if(active==="riz"){const links=document.createElement("div");links.className="message-contact-links";links.innerHTML='<button type="button" data-external="https://www.linkedin.com/in/riz-zaheer/">LinkedIn</button><button type="button" data-app="instagram">Instagram</button>';body.append(links);}body.scrollTop=body.scrollHeight;};
    $$('[data-message-thread]',win).forEach((button)=>button.addEventListener("click",()=>{active=button.dataset.messageThread;$$('[data-message-thread]',win).forEach((item)=>item.classList.toggle("active",item===button));renderThread();}));
    $("[data-message-compose]",win)?.addEventListener("click",()=>{active="riz";$$('[data-message-thread]',win).forEach((item)=>item.classList.toggle("active",item.dataset.messageThread==="riz"));renderThread();input.focus();});
    $(".message-search",win)?.addEventListener("input",(event)=>{const query=event.target.value.trim().toLowerCase();$$('[data-message-thread]',win).forEach((button)=>{button.hidden=query&&!button.textContent.toLowerCase().includes(query);});});
    $("[data-message-form]",win).addEventListener("submit",(event)=>{event.preventDefault();const text=input.value.trim();if(!text)return;const threadId=active;threads[threadId].messages.push({side:"out",text});input.value="";renderThread();setTimeout(()=>{threads[threadId].messages.push({side:"in",text:threadId==="riz"?"Message received. This demo doesn’t send anything off your device.":"Noted. Now back to work."});if(active===threadId)renderThread();},480);});
    input.addEventListener("keydown",(event)=>{if(event.key!=="Enter"||event.shiftKey)return;event.preventDefault();event.currentTarget.closest("form")?.requestSubmit();});
    renderThread();
  }

  async function discoverMediaLibrary() {
    const config = window.RIZVISIONS_SUPABASE;
    if (!config || !window.supabase?.createClient) {
      CONTENT.mediaError = true;
      CONTENT.mediaLoading = false;
      refreshMediaSurfaces();
      return;
    }
    try {
      const publicClient = window.supabase.createClient(config.url, config.publishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
      });
      const mediaResult = await publicClient
        .from("media_items")
        .select("id,storage_path,poster_path,filename,display_name,media_type,mime_type,size_bytes,width,height,duration_seconds,caption,alt_text,sort_order,created_at,captured_at,camera_make,camera_model,lens_model,metadata")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      if (mediaResult.error) throw mediaResult.error;

      const placementResult = await publicClient
        .from("media_placements")
        .select("id,media_id,surface,container,sort_order,is_featured,desktop_x,desktop_y,desktop_rotation,metadata")
        .order("sort_order", { ascending: true });
      if (placementResult.error) throw placementResult.error;

      const placementsByMedia = new Map();
      (placementResult.data || []).forEach((entry) => {
        const list = placementsByMedia.get(entry.media_id) || [];
        list.push(entry);
        placementsByMedia.set(entry.media_id, list);
      });

      const getUrl = (path) => path ? publicClient.storage.from(config.bucket).getPublicUrl(path).data.publicUrl : "";
      const allMedia = (Array.isArray(mediaResult.data) ? mediaResult.data : []).map((row, index) => {
        const placements = placementsByMedia.get(row.id) || [];
        return {
          id: row.id,
          type: row.media_type,
          mimeType: row.mime_type,
          src: getUrl(row.storage_path),
          poster: getUrl(row.poster_path),
          storagePath: row.storage_path,
          displayName: row.display_name || row.filename,
          filename: row.filename,
          mimeType: row.mime_type || "",
          sizeBytes: Number(row.size_bytes) || null,
          alt: row.alt_text || row.display_name || row.caption || row.filename,
          caption: row.caption || "",
          width: Number(row.width) || null,
          height: Number(row.height) || null,
          duration: Number(row.duration_seconds) || null,
          aspectRatio: Number(row.width) > 0 && Number(row.height) > 0 ? Number(row.width) / Number(row.height) : null,
          sortOrder: Number(row.sort_order) || index,
          createdAt: row.created_at,
          capturedAt: row.captured_at || row.created_at,
          cameraMake: row.camera_make || row.metadata?.cameraMake || "",
          cameraModel: row.camera_model || row.metadata?.cameraModel || "",
          lensModel: row.lens_model || row.metadata?.lensModel || "",
          metadata: row.metadata || {},
          date: new Date(row.captured_at || row.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
          placements
        };
      });

      CONTENT.allMedia = allMedia;
      CONTENT.photoLibrary = allMedia.flatMap((item) => item.placements.filter((entry) => entry.surface === "photos").map((entry) => ({
        ...item,
        collection: entry.container || "Library",
        isFeatured: Boolean(entry.is_featured),
        placementSortOrder: Number(entry.sort_order) || item.sortOrder
      }))).sort((a, b) => mediaTimestamp(b) - mediaTimestamp(a));

      CONTENT.projectMedia = {};
      allMedia.forEach((item) => {
        item.placements.filter((entry) => entry.surface === "selected_work").forEach((entry) => {
          const projectId = entry.container || "creator";
          (CONTENT.projectMedia[projectId] ||= []).push({ ...item, placementSortOrder: Number(entry.sort_order) || item.sortOrder });
        });
      });
      Object.values(CONTENT.projectMedia).forEach((items) => items.sort((a, b) => a.placementSortOrder - b.placementSortOrder || a.sortOrder - b.sortOrder));

      const defaults = [
        {x:78.2,y:28.0,rotation:-8},{x:85.0,y:25.8,rotation:8},{x:79.5,y:48.0,rotation:7},
        {x:86.3,y:49.0,rotation:-6},{x:80.8,y:67.0,rotation:-4},{x:88.0,y:67.5,rotation:6},
        {x:73.5,y:65.0,rotation:5},{x:91.0,y:33.0,rotation:-5}
      ];
      CONTENT.desktopPhotos = allMedia.flatMap((item) => item.placements.filter((entry) => entry.surface === "desktop").map((entry) => ({
        ...item,
        x: entry.desktop_x == null ? null : Number(entry.desktop_x),
        y: entry.desktop_y == null ? null : Number(entry.desktop_y),
        rotation: Number(entry.desktop_rotation) || 0,
        placementSortOrder: Number(entry.sort_order) || item.sortOrder
      }))).sort((a, b) => a.placementSortOrder - b.placementSortOrder || a.sortOrder - b.sortOrder).slice(0, 10).map((item, index) => ({
        ...item,
        x: item.x ?? defaults[index % defaults.length].x,
        y: item.y ?? defaults[index % defaults.length].y,
        rotation: item.rotation || defaults[index % defaults.length].rotation,
        desktopWidth: 132,
        monochrome: false
      }));

      /* Reconcile persisted positions with the live placement list. Removed placements cannot ghost on refresh. */
      const liveDesktopIds = new Set(CONTENT.desktopPhotos.map((item) => item.id));
      Object.keys(state.photos || {}).forEach((id) => { if (!liveDesktopIds.has(id)) delete state.photos[id]; });
      CONTENT.desktopPhotos.forEach((item, index) => {
        defaultPhotos[item.id] = { x:item.x, y:item.y, rotation:item.rotation || 0, z:index + 1 };
        state.photos[item.id] ||= clone(defaultPhotos[item.id]);
      });
      saveState();
    } catch (error) {
      CONTENT.mediaError = true;
      CONTENT.allMedia = [];
      CONTENT.photoLibrary = [];
      CONTENT.desktopPhotos = [];
      CONTENT.projectMedia = {};
      console.info("Rizvisions media could not load.", error);
    } finally {
      CONTENT.mediaLoading = false;
      refreshMediaSurfaces();
    }
  }

  function refreshMediaSurfaces() {
    if (mobile) return;
    renderDesktopPhotos();
    const photosWindow = windowsRoot.querySelector('[data-app-window="photos"]');
    if (photosWindow) {
      const collection = photosWindow.dataset.photosCollection || "all";
      const viewMode = photosWindow.dataset.photosView || "all";
      $(".window-body", photosWindow).innerHTML = renderPhotos(collection, viewMode);
      wirePhotosApp(photosWindow);
    }
    const finderWindow = windowsRoot.querySelector('[data-app-window="work"]');
    if (finderWindow) {
      const view = finderWindow.dataset.finderView || "recents";
      $(".window-body", finderWindow).innerHTML = renderFinder(view);
      wireFinderApp(finderWindow);
    }
    $$('[data-app-window^="project-"]', windowsRoot).forEach((projectWindow) => {
      const projectId = projectWindow.dataset.appWindow.replace("project-", "");
      const project = projectDefinitions[projectId];
      if (!project) return;
      $(".window-body", projectWindow).innerHTML = renderProject(project, projectId);
      wireAppSpecific(projectWindow, `project-${projectId}`);
    });
  }

  function mediaTypeFromSrc(src=""){return /\.(mp4|mov|m4v|webm|ogg)$/i.test(src)?"video":"image";}
  function safeId(value){return String(value).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"file";}
  function hashString(value){let hash=0;for(const char of String(value))hash=((hash<<5)-hash)+char.charCodeAt(0);return hash|0;}

  function handleAction(action){
    if(action==='overview')overview();
    if(action==='tile-left'||action==='tile-right')tile(activeWindow,action.slice(5));
    if(action==='open-icon'&&menuIcon)openApp(menuIcon.dataset.app);
    if(action==='pin-icon'&&menuIcon)addAppToDock(menuIcon.dataset.dockKey,innerWidth);
    if(action==="open-about")openApp("about");
    if(action==="open-settings")openApp("settings");
    if(action==="reset-layout")resetLayout();
    if(action==="reset-os")fullReset();
    if(action==="close-active")closeWindow();
    if(action==="minimize-active")minimizeWindow();
    if(action==="zoom-active")zoomWindow();
    if(action==="bring-all-front")$$(".mac-window:not([hidden])",windowsRoot).forEach(focusWindow);
    if(action==="open-spotlight")openSpotlight();
    if(action==="cycle-wallpaper")cycleWallpaper();
    if(action==="sort-icons")sortIcons();
    if(action==="desktop-info")showToast("Rizvisions Desktop · Version 10.10");
    if(action==="quick-look-photo"){const photo=(CONTENT.desktopPhotos||[]).find((item)=>item.id===(contextPhotoId||selectedPhotoId));if(photo)openMediaFile(photo);}
    if(action==="view-photo-library"){const photo=(CONTENT.desktopPhotos||[]).find((item)=>item.id===(contextPhotoId||selectedPhotoId));if(photo)openPhotosAtMedia(photo);}
    if(action==="bring-photo-front"){const file=desktopPhotosRoot.querySelector(`[data-photo-id="${CSS.escape(contextPhotoId||"")}"]`);if(file){file.style.zIndex=String(++photoZCounter);persistObjectPosition(file);saveState();}}
    if(action==="reset-photo-position"){if(contextPhotoId&&defaultPhotos[contextPhotoId]){state.photos[contextPhotoId]=clone(defaultPhotos[contextPhotoId]);applyPhotoLayout();saveState();showToast("Desktop position reset");}}
    if(action==="dock-reset")resetDock();
    if(action==="dock-magnification"){clearWave();state.dockMagnification=!state.dockMagnification;dock.classList.toggle("no-magnify",!state.dockMagnification);saveState();showToast(state.dockMagnification?"Dock magnification on":"Dock magnification off");}
    if(action==="media-help")window.open("/admin", "_blank", "noopener");
    if(action==="show-shortcuts")showToast("⌘Space Spotlight · ⌘N Finder · ⌘M Minimize · ⌘W Close");
  }

  const hint=document.createElement('div');
  let menuIcon,overviewPanel,space=1;
  function visibleWindows(){
    return $$('.mac-window:not([hidden])',windowsRoot).filter(w=>!w.inert).sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex));
  }
  function tileRect(side){
    const a=mediaWorkArea(),width=(a.right-a.left-(side==='full'?0:8))/(side==='full'?1:2);
    return {top:a.top+'px',left:(side==='right'?a.right-width:a.left)+'px',width:width+'px',height:a.bottom-a.top+'px'};
  }
  function tile(win,side){
    if(!win||win._windowDefinition.lockAspect||win.classList.contains('war-immersive'))return;
    if(side==='full'){if(!win.classList.contains('maximized'))zoomWindow(win);return}
    win.classList.remove('maximized');Object.assign(win.style,tileRect(side));
    saveWindowRect(win);focusWindow(win);
  }
  function switchSpace(next){
    space=next;
    for(const w of $$('.mac-window',windowsRoot)){
      if(!w.hidden&&Number(w.dataset.space)!==space){w.hidden=true;w.dataset.parked='1'}
      else if(w.dataset.parked&&Number(w.dataset.space)===space){delete w.dataset.parked;w.hidden=false}
    }
    activeWindow=visibleWindows()[0]||null;
    if(activeWindow)focusWindow(activeWindow);else activeAppName.textContent='Rizvisions';
  }
  function exitOverview(){
    if(!overviewPanel)return;
    overviewPanel.remove();overviewPanel=null;
    for(const w of $$('.survey',windowsRoot)){w.classList.remove('survey');w.style.removeProperty('--survey')}
  }
  function overview(){
    if(overviewPanel)return exitOverview();
    if(document.fullscreenElement||$('.war-immersive'))return;
    closeMenus();closeSpotlight();
    const list=visibleWindows(),cols=Math.min(list.length,Math.ceil(Math.sqrt(list.length*innerWidth/innerHeight)))||1;
    const rows=Math.ceil(list.length/cols)||1,cw=innerWidth/cols,ch=(innerHeight-165)/rows;
    const panel=overviewPanel=document.createElement('div');
    panel.id='overview';panel.setAttribute('aria-label','Window overview');
    panel.onclick=e=>{if(e.target===panel)exitOverview()};
    const spaces=document.createElement('nav');panel.append(spaces);
    for(const i of [1,2]){
      const b=document.createElement('button');b.textContent='Desktop '+i;b.setAttribute('aria-pressed',String(space===i));
      b.onclick=()=>{exitOverview();switchSpace(i)};spaces.append(b);
    }
    list.forEach((w,i)=>{
      const s=Math.min(.94,(cw-44)/w.offsetWidth,(ch-62)/w.offsetHeight);
      const count=Math.min(cols,list.length-Math.floor(i/cols)*cols);
      const x=innerWidth/2+(i%cols-(count-1)/2)*cw,y=80+ch*(Math.floor(i/cols)+.5);
      const dx=x-w.offsetLeft-w.offsetWidth/2,dy=y-desktop.getBoundingClientRect().top-w.offsetTop-w.offsetHeight/2;
      w.style.setProperty('--survey','translate('+dx+'px,'+dy+'px) scale('+s+')');w.classList.add('survey');
      const hit=document.createElement('button');hit.className='surveyHit';
      Object.assign(hit.style,{left:x+'px',top:y+'px',width:w.offsetWidth*s+'px',height:w.offsetHeight*s+'px'});
      const label=document.createElement('span');label.textContent=w.getAttribute('aria-label');hit.append(label);
      hit.onclick=()=>{exitOverview();focusWindow(w)};panel.append(hit);
    });
    os.append(panel);panel.querySelector('button').focus();
  }
  function clearWave(){for(const item of $$('.dock-item',dock))item.style.removeProperty('--wave')}
  function wireShell(){
    hint.id='snapHint';hint.hidden=true;desktop.append(hint);
    dock.addEventListener('pointermove',e=>{
      if(!state.dockMagnification||quiet()||e.buttons)return;
      const x=e.clientX-dock.getBoundingClientRect().left;
      for(const b of $$('.dock-item',dock)){
        const dist=x-b.offsetLeft-b.offsetWidth/2;
        const f=Math.exp(-dist*dist/5200);
        b.style.setProperty('--wave','translate('+(-dist*f*.46)+'px,'+(-5*f)+'px) scale('+(1+.37*f)+')');
      }
    });
    for(const event of ['pointerleave','pointerdown'])dock.addEventListener(event,clearWave);
    const light=$('#screenLight');
    light.value=state.brightness;
    const update=()=>os.style.setProperty('--dim',String(1-light.value/100));
    update();light.oninput=()=>{state.brightness=Number(light.value);update();saveState()};
    const icons=$('#iconActions');
    for(const node of iconNodes)node.addEventListener('contextmenu',e=>{
      e.preventDefault();e.stopPropagation();closeMenus();menuIcon=node;selectDesktopItem(node);
      icons.classList.add('open');positionPopover(icons,e.clientX,e.clientY);
    });
    window.addEventListener('resize',exitOverview);
    document.addEventListener('keydown',e=>{
      if(e.target.closest('input,textarea,[contenteditable]')||$('.war-immersive')||document.fullscreenElement)return;
      if(e.key==='Escape'&&overviewPanel){e.preventDefault();exitOverview();return}
      if(e.key==='F3'||(e.ctrlKey&&e.key==='ArrowUp')){e.preventDefault();overview();return}
      if(overviewPanel)return;
      if(e.altKey&&e.shiftKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();tile(activeWindow,e.key==='ArrowLeft'?'left':'right');return;
      }
      if((e.metaKey||e.ctrlKey)&&e.code==='Backquote'){
        e.preventDefault();const list=visibleWindows();if(list.length>1)focusWindow(list.at(-1));
      }
      if(e.altKey&&e.key==='F4'){e.preventDefault();closeWindow()}
      if((e.ctrlKey||e.metaKey)&&e.key==='a'&&!activeWindow){e.preventDefault();[...iconNodes,...$$('.photo-file',desktopPhotosRoot)].forEach(n=>n.classList.add('selected'))}
    });
  }
  function bindEvents(){
    wireShell();
    $$(".menu-trigger").forEach((trigger)=>trigger.addEventListener("click",(event)=>{event.stopPropagation();toggleMenu(trigger);}));
    controlCenterButton?.addEventListener("click",(event)=>{event.stopPropagation();const open=controlCenter.classList.contains("open");closeMenus();controlCenter.classList.toggle("open",!open);controlCenter.setAttribute("aria-hidden",String(open));});
    clockButton?.addEventListener("click",(event)=>{event.stopPropagation();const open=notificationCenter.classList.contains("open");closeMenus();notificationCenter.classList.toggle("open",!open);notificationCenter.setAttribute("aria-hidden",String(open));});
    spotlightButton?.addEventListener("click",(event)=>{event.stopPropagation();openSpotlight();});
    spotlightInput?.addEventListener("input",()=>renderSpotlightResults(spotlightInput.value));
    spotlightInput?.addEventListener("keydown",(event)=>{if(event.key==="Escape")closeSpotlight();if(event.key==="ArrowDown"){event.preventDefault();spotlightIndex=Math.min(spotlightMatches.length-1,spotlightIndex+1);renderSpotlightResults(spotlightInput.value);}if(event.key==="ArrowUp"){event.preventDefault();spotlightIndex=Math.max(0,spotlightIndex-1);renderSpotlightResults(spotlightInput.value);}if(event.key==="Enter"){event.preventDefault();runSpotlight(spotlightIndex);}});
    spotlightBackdrop?.addEventListener("click",(event)=>{if(event.target===spotlightBackdrop)closeSpotlight();});
    ccFocus?.addEventListener("click",()=>{state.focus=!state.focus;saveState();applyDisplayState();});
    volumeSlider?.addEventListener("input",()=>{state.volume=Number(volumeSlider.value);state.sound=state.volume>0;applyDisplayState();saveState();});
    desktop.addEventListener("pointerdown",beginMarqueeSelection);
    desktop.addEventListener("contextmenu",(event)=>{if(event.target.closest(".mac-window,.dock,.desktop-item,.photo-file,.menu-bar"))return;event.preventDefault();closeMenus();positionPopover(contextMenu,event.clientX,event.clientY);contextMenu.classList.add("open");});
    dock.addEventListener("contextmenu",(event)=>{event.preventDefault();event.stopPropagation();closeMenus();positionPopover(dockContextMenu,event.clientX,event.clientY);dockContextMenu.classList.add("open");});
    iconNodes.forEach((item)=>{item.addEventListener("pointerdown",(event)=>beginDesktopObjectDrag(event,item));item.addEventListener("click",(event)=>{event.stopPropagation();if(item._toggled){delete item._toggled;return}if(item._suppressClick)return;selectDesktopItem(item,event.shiftKey||event.metaKey||event.ctrlKey);});item.addEventListener("dblclick",()=>openApp(item.dataset.app));});
    document.addEventListener("click",(event)=>{
      const project=event.target.closest("[data-project]");if(project){event.preventDefault();openProject(project.dataset.project);return;}
      const external=event.target.closest("[data-external]");if(external){event.preventDefault();window.open(external.dataset.external,"_blank","noopener");return;}
      const app=event.target.closest("[data-app]");if(app&&!app.classList.contains("desktop-item")){event.preventDefault();openApp(app.dataset.app);return;}
      const action=event.target.closest("[data-action]");if(action){event.preventDefault();handleAction(action.dataset.action);closeMenus();return;}
      const wallpaper=event.target.closest("button[data-wallpaper]");if(wallpaper){event.preventDefault();setWallpaper(wallpaper.dataset.wallpaper);closeMenus();return;}
      if(!event.target.closest(".menu-bar,.menu-popover,.context-menu,.control-center-panel,.notification-center,.spotlight-panel"))closeMenus();
      if((event.target===desktop||event.target.classList.contains("wallpaper"))&&!desktop._suppressClear)clearDesktopSelection();
    });
    document.addEventListener("keydown",(event)=>{
      const typing=event.target instanceof Element&&event.target.matches("input,textarea,[contenteditable=true]");
      if(event.key==="Escape"){closeMenus();closeSpotlight();return;}
      if(event.key===" "&&selectedPhotoId&&!typing){event.preventDefault();const photo=(CONTENT.desktopPhotos||[]).find((item)=>item.id===selectedPhotoId);if(photo)openMediaFile(photo);return;}
      if(!(event.metaKey||event.ctrlKey))return;
      if(event.code==="Space"){event.preventDefault();openSpotlight();return;}
      if(event.key.toLowerCase()==="n"&&!event.shiftKey){event.preventDefault();openApp("work");}
      if(event.key.toLowerCase()==="n"&&event.shiftKey){event.preventDefault();openApp("notes");}
      if(event.key.toLowerCase()==="w"){event.preventDefault();closeWindow();}
      if(event.key.toLowerCase()==="m"){event.preventDefault();minimizeWindow();}
    });
    window.addEventListener("resize",()=>{$$(".mac-window",windowsRoot).forEach((win)=>{if(win.hidden||win.classList.contains("maximized"))return;const def=appDefinitions[win.dataset.appWindow]||{min:[500,350]};const rect=clampWindowRect({left:win.offsetLeft,top:win.offsetTop,width:win.offsetWidth,height:win.offsetHeight},def);Object.assign(win.style,{left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`});});});
    os.addEventListener("dragstart",(event)=>event.preventDefault(),true);
  }

  function greetingForNow() {
    const hour = new Date().getHours();
    if (hour < 5) return "Go to sleep.";
    if (hour < 12) return "Good morning.";
    if (hour < 18) return "Good afternoon.";
    return "Good night.";
  }

  let focusIntroTimer = null;
  function playFocusIntro() {
    if (!focusIntro) { document.body.classList.add("desktop-ready"); return; }
    const params = new URLSearchParams(location.search);
    if (params.get("intro") === "skip" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clearTimeout(focusIntroTimer);
      focusIntro.hidden = true;
      document.body.classList.remove("focus-pending");
      document.body.classList.add("desktop-ready");
      return;
    }
    clearTimeout(focusIntroTimer);
    focusIntro.hidden = false;
    focusIntro.classList.remove("leaving");
    document.body.classList.remove("desktop-ready");
    document.body.classList.add("focus-pending");
    void focusIntro.offsetWidth;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      document.body.classList.remove("focus-pending");
      document.body.classList.add("desktop-ready");
      focusIntro.classList.add("leaving");
    }));
    focusIntroTimer = setTimeout(()=>{ focusIntro.hidden = true; }, 1050);
  }

  function init(){
    setWallpaper(state.wallpaper,false);renderDesktopPhotos();applyIconLayout();applyDisplayState();renderDock();updateClockAndCalendar();bindEvents();playFocusIntro();discoverMediaLibrary();
    dock.classList.toggle("no-magnify",!state.dockMagnification);
    setInterval(updateClockAndCalendar,30000);
  }

  const phone = matchMedia("(max-width: 760px), (max-height: 520px) and (pointer: coarse)");
  const mobile = phone.matches || location.search === "?phone";
  if (location.search !== "?phone") phone.addEventListener("change", () => location.reload());
  if (mobile) {
    window.startPocket({CONTENT, state, setWallpaper, discoverMediaLibrary, photosForCollection,
      projectDefinitions, DOCK_CATALOG, renderNotes, wireNotesApp, renderMessages, wireMessages,
      renderInstagram, renderSpotify, renderSafari, escapeHtml});
  } else init();
})();
