// Runs in <head>: marks that scripting works, so the phone menu may start folded and the slider
// controls may show. If the main module never runs (old browser, blocked file), the mark is taken
// back and the page falls back to its plain, fully visible layout.
(function () {
  var root = document.documentElement;
  // Tek sayfalık eski sürümün bölüm bağlantıları (/#hakkimizda gibi) yeni sayfalarına gider.
  var moved = {
    '#hakkimizda': '/kurumsal/#hakkimizda', '#misyon-vizyon': '/kurumsal/#misyon-vizyon',
    '#hizmetlerimiz': '/faaliyet-alanlarimiz/', '#hizmet-endustriyel': '/faaliyet-alanlarimiz/',
    '#hizmet-vrf': '/faaliyet-alanlarimiz/vrv-klima-sistemleri/', '#hizmet-klima': '/faaliyet-alanlarimiz/isitma-sogutma/',
    '#hizmet-mekanik': '/faaliyet-alanlarimiz/mekanik-tesisat/', '#hizmet-havalandirma': '/faaliyet-alanlarimiz/havalandirma/',
    '#referanslarimiz': '/referanslar/', '#hesaplama': '/hesaplama/', '#iletisim': '/iletisim/'
  };
  if ((location.pathname === '/' || location.pathname === '/index.html') && moved[location.hash]) {
    location.replace(moved[location.hash]);
    return;
  }
  root.classList.add('js');
  window.setTimeout(function () {
    if (!window.__hedefReady) root.classList.remove('js');
  }, 3000);
})();
