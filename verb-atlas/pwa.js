(() => {
  "use strict";

  let dialogTrigger;

  const style = document.createElement("style");
  style.textContent = `
    .va-install {
      box-sizing: border-box; width: min(28rem, calc(100% - 2rem)); max-height: calc(100dvh - 2rem);
      padding: clamp(1.35rem, 4vw, 2rem); border: 1px solid #575043; border-radius: 1.25rem;
      background: #22221f; color: #f7f1e5; box-shadow: 0 1rem 6rem #0009;
      font: 1rem/1.5 system-ui, sans-serif; overflow: auto;
    }
    :root:has(.va-install[open]) {overflow: hidden; overscroll-behavior: none}
    .va-install::backdrop {background: #080907c9}
    .va-install [hidden] {display: none !important}
    .va-install h2 {margin: 0; padding-right: 2.8rem; font: 600 1.6rem/1.15 Georgia, serif; color: #faf5eb}
    .va-install p {margin: 1.25rem 0; color: #d4cfc3; line-height: 1.5}
    .va-install .va-install-state {border-left: 2px solid #edb664; padding: .2rem 0 .2rem 1rem}
    .va-install button {cursor: pointer; font: inherit}
    .va-install button:focus-visible {outline: 2px solid #f9c47f; outline-offset: 3px}
    .va-install .va-close {position: absolute; right: 1rem; top: .85rem; font-size: 1.7rem; color: #f8f2e7;
      border: 0; border-radius: .5rem; width: 2.75rem; height: 2.75rem; padding: 0; background: transparent}
    .va-install .va-install-action {border: 0; border-radius: .65rem; background: #edb664; color: #241c12;
      padding: .75rem 1.25rem; font-weight: 650; min-height: 2.75rem}
    @media (max-height: 26rem) and (min-width: 32rem) {
      .va-install {width: min(38rem, calc(100% - 2rem)); padding: 1rem 1.3rem}
      .va-install h2 {font-size: 1.4rem}
      .va-install p {margin: .65rem 0; line-height: 1.35}
      .va-install .va-close {top: .4rem; right: .7rem}
    }
  `;
  document.head.append(style);

  const dialog = document.createElement("dialog");
  dialog.className = "va-install";
  dialog.setAttribute("aria-labelledby", "va-install-title");
  dialog.innerHTML = `
    <h2 id="va-install-title">Verb Atlas на экране «Домой»</h2>
    <button class="va-close" type="button" aria-label="Закрыть">×</button>
    <p class="va-install-state" role="status" aria-live="polite"></p>
    <p class="va-install-guide"></p>
    <button class="va-install-action va-native" type="button" hidden>Установить приложение</button>
    <button class="va-install-action va-retry" type="button" hidden>Повторить загрузку</button>
  `;
  document.body.append(dialog);
  const status = dialog.querySelector(".va-install-state");
  const guide = dialog.querySelector(".va-install-guide");
  const native = dialog.querySelector(".va-native");
  const retry = dialog.querySelector(".va-retry");
  const close = dialog.querySelector(".va-close");
  let promptEvent;
  let installed = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;

  function installationGuide() {
    native.hidden = !promptEvent || installed;
    if (installed) return "Verb Atlas установлен. Открывайте тренажёр с домашнего экрана.";
    if (promptEvent) return "После установки тренажёр можно открывать по значку на вашем устройстве.";
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
      return "Откройте эту страницу в Safari. Нажмите «Поделиться», выберите «На экран “Домой”», затем «Добавить».";
    }
    if (/Android/i.test(ua)) {
      return "В Chrome откройте меню ⋮ и выберите «Установить приложение» или «Добавить на главный экран».";
    }
    if (/Macintosh/i.test(ua) && /Safari/i.test(ua) && !/Chrome|Chromium/i.test(ua)) {
      return "Чтобы добавить приложение в Dock, откройте меню «Файл» в Safari и выберите «Добавить в Dock».";
    }
    return "В Chrome или Edge найдите значок установки в адресной строке или команду установки в меню браузера.";
  }

  function showDialog(trigger) {
    if (!dialog.open) dialogTrigger = trigger || document.activeElement;
    guide.textContent = installationGuide();
    if (!dialog.open) dialog.showModal();
  }
  function onHash() {
    if (location.hash === "#install") showDialog();
  }
  function removeInstallHash() {
    if (location.hash === "#install") history.replaceState(history.state, "", location.pathname + location.search);
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("#install, a[href='#install']");
    if (!link) return;
    event.preventDefault();
    showDialog(link);
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    removeInstallHash();
    if (dialogTrigger?.isConnected && dialogTrigger !== document.body) {
      dialogTrigger.focus({preventScroll: true});
    } else {
      document.querySelector("main button, header a")?.focus({preventScroll: true});
    }
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  window.addEventListener("hashchange", onHash);
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    promptEvent = event;
    guide.textContent = installationGuide();
  });
  native.addEventListener("click", async () => {
    if (!promptEvent) return;
    const event = promptEvent;
    promptEvent = null;
    try {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === "accepted") installed = true;
    } catch {
      // The native prompt can expire when a tab returns from the background.
    }
    guide.textContent = installationGuide();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    promptEvent = null;
    guide.textContent = installationGuide();
  });

  const ready = "Готово к работе без сети. Все карточки, упражнения и записи Ryan сохранены на этом устройстве.";
  const pending = "Загружаем карточки и озвучку. Оставьте приложение открытым до сообщения о готовности.";
  function setStatus(value, canRetry = false) {
    status.textContent = value;
    retry.hidden = !canRetry;
  }
  async function prepareOffline() {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) {
      setStatus("Для загрузки офлайн-версии откройте приложение по ссылке HTTPS в Safari, Chrome или Edge.");
      return;
    }
    setStatus(pending);
    try {
      const registration = await navigator.serviceWorker.register("./sw.js", {updateViaCache: "none"});
      if (registration.active && navigator.onLine) {
        // Navigation may come entirely from the offline cache.
        registration.update().catch(() => {});
      }
      // A broader worker may already control the tab. Track this registration
      // directly so the install status belongs to the app's own offline cache.
      const listeners = new AbortController();
      const options = {signal: listeners.signal};
      const watched = new WeakSet();
      const sync = event => {
        const workers = [registration.installing, registration.waiting, registration.active]
          .filter(Boolean);
        if (registration.active?.state === "activated") {
          setStatus(ready);
          listeners.abort();
          return;
        }
        if (event?.target?.state === "redundant" && workers.every(worker => worker.state === "redundant")) {
          setStatus("Загрузка прервалась. Проверьте подключение и свободное место на устройстве.", true);
          listeners.abort();
          return;
        }
        for (const worker of workers) {
          if (!watched.has(worker)) {
            watched.add(worker);
            worker.addEventListener("statechange", sync, options);
          }
        }
      };
      registration.addEventListener("updatefound", sync, options);
      navigator.serviceWorker.addEventListener("controllerchange", sync, options);
      sync();
      if (!registration.active && !registration.installing && !registration.waiting) {
        try {
          await registration.update();
          sync();
        } catch (error) {
          listeners.abort();
          throw error;
        }
      }
    } catch {
      setStatus("Не удалось сохранить приложение для работы без сети. Проверьте подключение и повторите загрузку.", true);
    }
  }
  retry.addEventListener("click", prepareOffline);
  prepareOffline();
  onHash();
})();
