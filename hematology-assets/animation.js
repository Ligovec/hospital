(() => {
  const decks = [...document.querySelectorAll(".hematology-deck")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const themeToggle = document.querySelector("#hematology-theme");
  const themeKey = "hematology-theme";

  function refreshTheme() {
    const dark = root.dataset.theme === "dark" || (!root.dataset.theme && systemTheme.matches);
    themeToggle.textContent = dark ? "Светлая тема" : "Тёмная тема";
    themeToggle.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
  }

  try {
    const theme = localStorage.getItem(themeKey);
    if (theme === "light" || theme === "dark") root.dataset.theme = theme;
  } catch {
    // File previews can deny local storage.
  }
  refreshTheme();
  themeToggle.addEventListener("click", () => {
    const dark = root.dataset.theme === "dark" || (!root.dataset.theme && systemTheme.matches);
    root.dataset.theme = dark ? "light" : "dark";
    try {
      localStorage.setItem(themeKey, root.dataset.theme);
    } catch {
      // The selected theme still applies until the page closes.
    }
    refreshTheme();
  });
  systemTheme.addEventListener("change", refreshTheme);

  const dialog = document.querySelector("#hematology-enlarged");
  const enlargedContent = dialog.querySelector(".rx-enlarged-content");
  let enlarged = null;
  const controllers = new Map();

  dialog.querySelector(".rx-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target.closest('a[href^="#"]')) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (!enlarged) return;
    const { placeholder, deck, button } = enlarged;
    placeholder.replaceWith(deck);
    enlarged = null;
    controllers.forEach((controller) => controller.sync());
    button.focus({ preventScroll: true });
  });

  function enlarge(deck, button) {
    if (enlarged || dialog.open) return;
    const placeholder = document.createComment("illustration location");
    deck.before(placeholder);
    enlarged = { placeholder, deck, button };
    enlargedContent.append(deck);
    dialog.showModal();
    controllers.forEach((controller) => controller.sync());
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      controllers.get(entry.target).setVisible(entry.isIntersecting);
    }
  }, { rootMargin: "32px" });

  function mount(deck) {
    const scenes = [...deck.querySelectorAll(":scope > .hm-scene")].map((element) => ({
      element,
      frames: [...element.querySelectorAll(".hm-frame")],
      stages: [...element.querySelectorAll(".hm-stage")],
      captions: [...element.querySelectorAll(".hm-caption")],
    }));
    const tabs = [...deck.querySelectorAll(".hm-tab")];
    const play = deck.querySelector(".rx-play");
    const enlargeButton = deck.querySelector(".rx-enlarge");
    let scene = 0;
    let phase = 0;
    let playing = !reducedMotion.matches;
    let visible = false;

    function frame() {
      const current = scenes[scene];
      current.frames.forEach((element, index) => {
        element.classList.toggle("hm-shown", index === phase);
        element.style.display = index === phase ? "" : "none";
      });
      current.stages.forEach((button, index) => button.setAttribute("aria-pressed", String(index === phase)));
      current.captions.forEach((caption, index) => { caption.hidden = index !== phase; });
      current.element.dataset.phase = String(phase);
    }

    function sync() {
      const active = playing && visible && !document.hidden && (!enlarged || enlarged.deck === deck);
      deck.dataset.playing = String(active);
      play.textContent = playing ? "Пауза" : "Продолжить";
      play.setAttribute("aria-label", playing ? "Приостановить анимацию" : "Продолжить анимацию");
    }

    function showScene(next) {
      scene = next;
      phase = 0;
      scenes.forEach(({ element }, index) => { element.hidden = index !== scene; });
      tabs.forEach((button, index) => button.setAttribute("aria-pressed", String(index === scene)));
      frame();
      sync();
    }

    tabs.forEach((button, index) => button.addEventListener("click", () => showScene(index)));
    scenes.forEach(({ stages }, index) => stages.forEach((button, stage) => {
      button.addEventListener("click", () => {
        if (scene !== index) return;
        phase = stage;
        frame();
      });
    }));
    enlargeButton.addEventListener("click", () => enlarge(deck, enlargeButton));
    play.addEventListener("click", () => {
      playing = !playing;
      sync();
    });

    deck.dataset.enhanced = "";
    showScene(0);
    return {
      sync,
      setVisible(value) {
        visible = value;
        sync();
      },
      reduceMotion() {
        if (reducedMotion.matches) {
          playing = false;
          sync();
        }
      },
    };
  }

  for (const deck of decks) {
    controllers.set(deck, mount(deck));
    observer.observe(deck);
  }
  document.addEventListener("visibilitychange", () => controllers.forEach((controller) => controller.sync()));
  reducedMotion.addEventListener("change", () => controllers.forEach((controller) => controller.reduceMotion()));

  function updateContents() {
    for (const link of document.querySelectorAll(".lesson-toc a[href^='#']")) {
      if (link.hash === location.hash) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }
  updateContents();
  addEventListener("hashchange", updateContents);
})();
