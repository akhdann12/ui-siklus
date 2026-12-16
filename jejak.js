/* Tombol "Kembali" balik ke halaman yang benar-benar baru dibuka sebelumnya (bukan tujuan tetap).
   Dipasang di Beranda, Tanaman Saya, Keuangan, Kebun, Kalkulator, Guide, dan Detail Tanaman.
   Kalau belum ada riwayat (mis. halaman dibuka langsung), tombol memakai tujuan bawaan di href-nya. */
(function () {
  var K = 'siklus-jejak', f = function (u) { return u.split('?')[0]; },
      p = location.pathname.split('/').pop() + location.search, j = [];
  try { j = JSON.parse(sessionStorage.getItem(K)) || []; } catch (e) {}
  var i = j.indexOf(p);
  if (i >= 0) j = j.slice(0, i + 1); else j.push(p);
  var simpan = function () { try { sessionStorage.setItem(K, JSON.stringify(j.slice(-40))); } catch (e) {} };
  simpan();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[aria-label="Kembali"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    for (var n = j.length - 2; n >= 0; n--) {
      if (f(j[n]) !== f(p)) { e.preventDefault(); j = j.slice(0, n + 1); simpan(); location.href = j[n]; return; }
    }
  });
})();
