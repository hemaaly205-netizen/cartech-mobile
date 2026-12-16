/* Lazy SheetJS 0.20.3 loader: fetched only when Excel import is used. */
window.__ctcLoadXlsx = async function () {
  if (window.XLSX && window.XLSX.version === '0.20.3') return window.XLSX;
  var url = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
  var text = null;
  try {
    var cache = await caches.open('ctc-xlsx-0.20.3');
    var hit = await cache.match(url);
    if (hit) { text = await hit.text(); }
    else {
      var res = await fetch(url);
      if (!res.ok) throw new Error('xlsx fetch');
      await cache.put(url, res.clone());
      text = await res.text();
    }
  } catch (e) {
    var res2 = await fetch(url);
    if (!res2.ok) throw new Error('xlsx fetch');
    text = await res2.text();
  }
  (0, eval)(text);
  if (!window.XLSX || window.XLSX.version !== '0.20.3') throw new Error('xlsx version');
  return window.XLSX;
};
