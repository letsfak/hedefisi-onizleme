// Runs in <head>: marks that scripting works, so the phone menu may start folded and the slider
// controls may show. If the main module never runs (old browser, blocked file), the mark is taken
// back and the page falls back to its plain, fully visible layout.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  window.setTimeout(function () {
    if (!window.__hedefReady) root.classList.remove('js');
  }, 3000);
})();
