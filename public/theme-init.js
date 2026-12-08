// Applies the saved theme before first paint to avoid a light/dark flash.
// Kept as a same-origin file (not inline) so the Content-Security-Policy can
// use script-src 'self' without 'unsafe-inline'. Reads only the theme key.
(function () {
  try {
    var saved = localStorage.getItem('infraforge.theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {
    // Storage may be unavailable (privacy mode); fall back to light theme.
  }
})();
