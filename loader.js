'use strict';

(function () {
  window.EVENTS = window.EVENTS || [];

  const DEFAULT_FILES = [
    'events/2025.js',
    'events/2026.js',
    'events/2027.js',
  ];

  const loadedFiles = [];

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"], script[src="./${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === 'true') return resolve(src);
        existing.addEventListener('load', () => resolve(src), { once: true });
        existing.addEventListener('error', () => reject(new Error(`404 / erreur : ${src}`)), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.dataset.loaded = 'false';

      script.addEventListener('load', () => {
        script.dataset.loaded = 'true';
        if (!loadedFiles.includes(src)) loadedFiles.push(src);
        resolve(src);
      }, { once: true });

      script.addEventListener('error', () => {
        reject(new Error(`404 / erreur : ${src}`));
      }, { once: true });

      (document.head || document.documentElement).appendChild(script);
    });
  }

  async function loadEventFiles(files = DEFAULT_FILES) {
    for (const file of files) {
      try {
        await loadScript(file);
      } catch (err) {
        console.warn('[OniLoader]', err.message);
      }
    }
    return loadedFiles;
  }

  const readyPromise = loadEventFiles(DEFAULT_FILES).then(() => {
    document.dispatchEvent(
      new CustomEvent('onirlcs:events-ready', {
        detail: { events: window.EVENTS, files: loadedFiles },
      })
    );
    return window.EVENTS;
  });

  window.OniLoader = {
    files: DEFAULT_FILES,
    loaded: loadedFiles,
    ready: readyPromise,
    loadScript,
    loadEventFiles,
    init: async function (files = DEFAULT_FILES) {
      await loadEventFiles(files);
      document.dispatchEvent(
        new CustomEvent('onirlcs:events-ready', {
          detail: { events: window.EVENTS, files: loadedFiles },
        })
      );
      return window.EVENTS;
    },
  };
})();