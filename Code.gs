/**
 * HITUNG CEPAT RUBEFA - Code.gs (versi 2: login siswa, guru, superadmin)
 * Tempel seluruh isi file ini ke Code.gs, lalu jalankan fungsi setup() satu kali.
 * Lupa password superadmin? Jalankan resetSuperadmin().
 */
var SH = { SOAL: 'SOAL', HASIL: 'HASIL', AKUN: 'AKUN', PROGRES: 'PROGRES', CATATAN: 'CATATAN' };

/* Skrip dari menu Ekstensi memakai Google Sheets-nya sendiri.
   Skrip yang dibuat dari script.google.com memakai Google Sheets yang dibuat oleh setup(). */
function buku_(buat) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;
  var prop = PropertiesService.getScriptProperties(), id = prop.getProperty('ID_SHEET');
  if (id) return SpreadsheetApp.openById(id);
  if (!buat) throw new Error('Database belum dibuat. Jalankan setup() dulu.');
  ss = SpreadsheetApp.create('Hitung Cepat RUBEFA');
  prop.setProperty('ID_SHEET', ss.getId());
  return ss;
}

function setup() {
  var ss = buku_(true);
  Logger.log('Database: ' + ss.getUrl());
  ss.setSpreadsheetTimeZone('Asia/Jakarta');
  lembar_(ss, SH.SOAL, ['Level', 'No', 'Soal', 'Jawaban', 'Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D', 'Waktu (detik)', 'ID (jangan diubah)', 'Paket']);
  lembar_(ss, SH.HASIL, ['Waktu', 'Nama', 'Level', 'Mode', 'Benar', 'Jumlah Soal', 'Skor', 'Lama (detik)', 'ID Akun', 'Rincian']);
  lembar_(ss, SH.AKUN, ['ID', 'Username', 'Nama', 'Peran', 'Kelas', 'Kunci (jangan diubah)', 'Aktif', 'Dibuat', 'Level', 'WA Orang Tua']);
  lembar_(ss, SH.CATATAN, ['Bulan', 'ID Akun', 'Nama', 'Catatan Guru', 'Ditulis oleh']);
  lembar_(ss, SH.PROGRES, ['ID Akun', 'Nama', 'Level', 'Paket 1', 'Paket 2', 'Paket 3', 'Paket 4', 'Paket 5', 'Paket 6', 'Paket 7', 'Paket 8', 'Paket 9', 'Paket 10', 'Ujian Level']);
  var db = penyimpanan_(), l = db.akun(true);
  db.segarkan();
  if (l.some(function (a) { return a.peran === 'superadmin'; })) { Logger.log('SELESAI. Akun superadmin sudah ada.'); return; }
  var p = db.sandiBaru(false);
  l.push({ id: db.idBaru(), u: 'superadmin', nama: 'Superadmin RUBEFA', peran: 'superadmin', kelas: '', h: db.acakSandi(p), aktif: true, dibuat: new Date().toISOString() });
  db.tulisAkun(l);
  Logger.log('SELESAI. Username: superadmin   Password: ' + p + '   (catat, lalu ganti di menu Profil)');
}

function resetSuperadmin() {
  var db = penyimpanan_(), l = db.akun(true), a = l.filter(function (x) { return x.peran === 'superadmin'; })[0];
  if (!a) { setup(); return; }
  var p = db.sandiBaru(false);
  a.h = db.acakSandi(p); a.aktif = true; db.tulisAkun(l); db.simpan('GAGAL_' + a.u, 0, 60);
  Logger.log('Username: ' + a.u + '   Password baru: ' + p);
}

function lembar_(ss, nama, judul) {
  var s = ss.getSheetByName(nama) || ss.insertSheet(nama);
  s.getRange(1, 1, 1, judul.length).setValues([judul]).setFontWeight('bold').setBackground('#2f7d32').setFontColor('#ffffff');
  s.setFrozenRows(1);
  return s;
}

function doGet() {
  /* getRawContent: isi file apa adanya. Gambar disisipkan tepat sebelum aplikasi. */
  var mentah = function (n) { return HtmlService.createTemplateFromFile(n).getRawContent(); };
  var isi = mentah('Index'), gambar = '', titik = '<main id="app">';
  try { gambar = mentah('Gambar'); } catch (e) { Logger.log('File Gambar belum dibuat.'); }
  return HtmlService.createHtmlOutput(isi.replace(titik, function () { return gambar + titik; }))
    .setTitle('Hitung Cepat RUBEFA')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* Dipakai jika tampilan dipasang di luar Apps Script (mis. Vercel) */
function doPost(e) {
  var b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) {}
  return ContentService.createTextOutput(api(b.aksi, b.data)).setMimeType(ContentService.MimeType.JSON);
}

function api(aksi, data) {
  try {
    var inti = buatInti(penyimpanan_());
    if (!Object.prototype.hasOwnProperty.call(inti, aksi)) throw new Error('Perintah tidak dikenal.');
    return JSON.stringify({ ok: true, data: inti[aksi](data || {}) });
  } catch (err) {
    return JSON.stringify({ ok: false, pesan: err.message });
  }
}

function penyimpanan_() {
  var ss = buku_(), c = CacheService.getScriptCache(), prop = PropertiesService.getScriptProperties();
  function sheet(n) { var s = ss.getSheetByName(n); if (!s) throw new Error('Sheet ' + n + ' belum ada. Jalankan setup() dulu.'); return s; }
  function ambil(k) { var v = c.get(k); return v ? JSON.parse(v) : null; }
  function simpan(k, v, dtk) { c.put(k, JSON.stringify(v), dtk || 21600); }
  function coba(k, v, dtk) { try { simpan(k, v, dtk); } catch (x) { c.remove(k); } } /* cache maks 100 KB per kunci */
  function idBaru() { return Utilities.getUuid().replace(/-/g, '').slice(0, 12); }
  function rahasia() {
    var r = prop.getProperty('RAHASIA');
    if (!r) { r = Utilities.getUuid() + Utilities.getUuid(); prop.setProperty('RAHASIA', r); }
    return r;
  }
  function b64(x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ''); }
  function hash(p, garam) {
    var h = garam + '|' + p;
    for (var i = 0; i < 200; i++) h = b64(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, garam + h, Utilities.Charset.UTF_8));
    return h;
  }
  function tulis(s, rows, kolom) {
    var lama = s.getLastRow();
    if (rows.length) s.getRange(2, 1, rows.length, kolom).setNumberFormat('@').setValues(rows);
    if (lama > rows.length + 1) s.getRange(rows.length + 2, 1, lama - rows.length - 1, kolom).clearContent();
    SpreadsheetApp.flush();
  }
  function semuaSoal() {
    var s = sheet(SH.SOAL), n = s.getLastRow(), o = {}, kosong = [];
    LEVELS.forEach(function (l) { o[l] = []; });
    if (n > 1) s.getRange(2, 1, n - 1, 11).getDisplayValues().forEach(function (r, k) {
      if (!o[r[0]] || !r[2] || !r[3]) return;
      var p = r.slice(4, 8).filter(function (x) { return x !== ''; }), id = r[9];
      if (!id) { id = idBaru(); kosong.push([k + 2, id]); }
      /* baris lama tanpa nomor paket: 10 baris pertama = Paket 1, dan seterusnya */
      var no = o[r[0]].length, pk = r[10] === '' ? (no < 100 ? Math.floor(no / 10) + 1 : 0) : r[10] === 'Ujian' ? UJIAN : Number(r[10]) || 0;
      o[r[0]].push({ i: id, k: pk, s: r[2], j: r[3], p: p.length > 1 ? p : null, w: Number(r[8]) || 20 });
    });
    if (kosong.length > 20) {
      var kol = s.getRange(2, 10, n - 1, 1).getDisplayValues();
      kosong.forEach(function (x) { kol[x[0] - 2][0] = x[1]; });
      s.getRange(2, 10, n - 1, 1).setNumberFormat('@').setValues(kol);
    } else kosong.forEach(function (x) { s.getRange(x[0], 10, 1, 1).setNumberFormat('@').setValues([[x[1]]]); });
    return o;
  }
  function kasih(o) {
    var jml = {}, isi = {};
    LEVELS.forEach(function (l) { jml[l] = soalLatihan(o[l]).length; isi[l] = isiPaket(o[l]); coba('B' + l, o[l], 300); });
    simpan('JML', jml, 300); simpan('ISI', isi, 300);
    return jml;
  }
  function bacaHasil(a, z) {
    if (z < 2) return [];
    var rinci = function (x) { try { return JSON.parse(x) || {}; } catch (e) { return {}; } };
    return sheet(SH.HASIL).getRange(a, 1, z - a + 1, 10).getValues().reverse().map(function (r) {
      return { waktu: r[0] instanceof Date ? r[0].toISOString() : '', nama: String(r[1]), level: String(r[2]).replace('Level ', '').replace('2 Plus', '2P'), mode: String(r[3]), benar: r[4], jumlah: r[5], skor: r[6], detik: r[7], id: String(r[8] || ''), rinci: rinci(r[9]) };
    });
  }
  function segarkan() { var o = semuaSoal(); return { o: o, jml: kasih(o) }; }
  return {
    ambil: ambil, simpan: simpan, idBaru: idBaru, semuaSoal: semuaSoal, segarkan: segarkan,
    ambilBanyak: function (ks) { if (!ks.length) return []; var m = c.getAll(ks); return ks.map(function (k) { return m[k] ? JSON.parse(m[k]) : null; }); },
    kunci: function (fn) {
      var l = LockService.getScriptLock();
      if (!l.tryLock(15000)) throw new Error('Server sedang ramai. Coba sekali lagi.');
      try { return fn(); } finally { l.releaseLock(); }
    },
    url: function () { return ScriptApp.getService().getUrl(); },
    tanggal: function (t) { return new Date(t.getTime() + 7 * 36e5).toISOString().slice(0, 10); },
    tanda: function (t) { return b64(Utilities.computeHmacSha256Signature(t, rahasia())); },
    acakSandi: function (p) { var g = idBaru(); return g + '$' + hash(p, g); },
    cocok: function (p, h) { var g = String(h).split('$'); return g.length === 2 && hash(p, g[0]) === g[1]; },
    sandiBaru: function (angka) {
      var h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()), a = angka ? '0123456789' : 'abcdefghjkmnpqrstuvwxyz23456789', o = '';
      for (var i = 0; i < (angka ? 6 : 10); i++) o += a[(h[i] + 256) % a.length];
      return o;
    },
    akun: function (segar) {
      var l = segar ? null : ambil('AKUN');
      if (l) return l;
      var s = sheet(SH.AKUN), n = s.getLastRow();
      l = n < 2 ? [] : s.getRange(2, 1, n - 1, 10).getDisplayValues().filter(function (r) { return r[0]; }).map(function (r) {
        return { id: r[0], u: r[1].trim().toLowerCase(), nama: r[2], peran: r[3], kelas: r[4], h: r[5], aktif: r[6] === 'YA', dibuat: r[7], lv: LEVELS.indexOf(r[8]) < 0 ? '' : r[8], wa: r[9] };
      });
      coba('AKUN', l, 300);
      return l;
    },
    tulisAkun: function (l) {
      tulis(sheet(SH.AKUN), l.map(function (a) { return [a.id, a.u, a.nama, a.peran, a.kelas, a.h, a.aktif ? 'YA' : 'TIDAK', a.dibuat || '', a.lv || '', a.wa || '']; }), 10);
      coba('AKUN', l, 300);
    },
    bank: function (l) { return ambil('B' + l) || segarkan().o[l]; },
    isiPaket: function () { return ambil('ISI') || (segarkan(), ambil('ISI')); },
    setelan: function () { var s = prop.getProperty('SETELAN'); return s ? JSON.parse(s) : { lulus: 80, ujian: 80, nUjian: 20 }; },
    simpanSetelan: function (s) { prop.setProperty('SETELAN', JSON.stringify(s)); },
    progres: function (segar) {
      var l = segar ? null : ambil('PROGRES');
      if (l) return l;
      var s = sheet(SH.PROGRES), n = s.getLastRow(), v = function (x) { return x === '' ? null : Number(x) || 0; };
      l = n < 2 ? [] : s.getRange(2, 1, n - 1, 14).getValues().map(function (r) {
        return { id: String(r[0]), nama: String(r[1]), level: String(r[2]).replace('Level ', '').replace('2 Plus', '2P'), p: r.slice(3, 13).map(v), u: v(r[13]) };
      });
      coba('PROGRES', l, 300);
      return l;
    },
    tulisProgres: function (l, i) {
      var x = l[i], v = function (y) { return y === null ? '' : y; }, s = sheet(SH.PROGRES);
      s.getRange(i + 2, 1, 1, 3).setNumberFormat('@');
      s.getRange(i + 2, 1, 1, 14).setValues([[x.id, x.nama, 'Level ' + (x.level === '2P' ? '2 Plus' : x.level)].concat(x.p.map(v), [v(x.u)])]);
      SpreadsheetApp.flush();
      coba('PROGRES', l, 300);
    },
    jumlahSoal: function () { return ambil('JML') || segarkan().jml; },
    tulisSoal: function (o) {
      var rows = [];
      LEVELS.forEach(function (l) {
        o[l].forEach(function (q, n) { var p = q.p || []; rows.push([l, String(n + 1), q.s, q.j, p[0] || '', p[1] || '', p[2] || '', p[3] || '', String(q.w), q.i, q.k === UJIAN ? 'Ujian' : String(q.k || 0)]); });
      });
      tulis(sheet(SH.SOAL), rows, 11);
      kasih(o);
    },
    catatHasil: function (h) {
      sheet(SH.HASIL).appendRow([new Date(h.waktu), h.nama, 'Level ' + (h.level === '2P' ? '2 Plus' : h.level), h.mode, h.benar, h.jumlah, h.skor, h.detik, "'" + h.id, JSON.stringify(h.rinci)]);
    },
    /* 5.000 hasil terbaru, dari yang paling baru */
    daftarHasil: function () {
      var n = sheet(SH.HASIL).getLastRow();
      return bacaHasil(Math.max(2, n - 4999), n);
    },
    /* hanya baris pada rentang waktu itu yang dibaca, jadi tetap cepat walau data sudah banyak */
    hasilAntara: function (t0, t1) {
      var s = sheet(SH.HASIL), n = s.getLastRow(), a = 0, z = 0;
      if (n < 2) return [];
      s.getRange(2, 1, n - 1, 1).getValues().forEach(function (r, i) {
        var t = r[0] instanceof Date ? r[0].getTime() : 0;
        if (t >= t0 && t < t1) { a = a || i + 2; z = i + 2; }
      });
      return a ? bacaHasil(a, z).filter(function (x) { var t = new Date(x.waktu).getTime(); return t >= t0 && t < t1; }) : [];
    },
    catatan: function () {
      var s = sheet(SH.CATATAN), n = s.getLastRow(), o = {};
      if (n > 1) s.getRange(2, 1, n - 1, 5).getDisplayValues().forEach(function (r) { o[r[0] + '|' + r[1]] = { isi: r[3], oleh: r[4] }; });
      return o;
    },
    simpanCatatan: function (bulan, id, nama, c) {
      var s = sheet(SH.CATATAN), n = s.getLastRow(), k = n + 1;
      if (n > 1) s.getRange(2, 1, n - 1, 2).getDisplayValues().forEach(function (r, i) { if (r[0] === bulan && r[1] === id) k = i + 2; });
      s.getRange(k, 1, 1, 5).setNumberFormat('@').setValues([[bulan, id, nama, c.isi, c.oleh]]);
      SpreadsheetApp.flush();
    }
  };
}

/* ===== INTI APLIKASI (aturan main, skor, ruang live) ===== */
var LEVELS = ['1', '2', '2P', '3', '4', '5', '6', '7', '8', '9', '10'];

function normJawab(v) {
  var t = String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, '').replace(/−/g, '-');
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
  if (/^-?\d+,\d+$/.test(t)) t = t.replace(',', '.');
  if (/^-?\d+(\.\d+)?$/.test(t)) t = String(Number(t));
  return t;
}

function bersihNama(v, maks) {
  return String(v == null ? '' : v).replace(/[<>]/g, '').replace(/^[\s=+\-@]+/, '').replace(/\s+/g, ' ').trim().slice(0, maks || 24);
}

function acak(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = a[i];
    a[i] = a[j]; a[j] = t;
  }
  return a;
}

/* Jenis hitungan untuk analisis nilai */
function jenisHitung(s) {
  s = String(s);
  if (!/\d\s*[+\-−–×x*÷:\/]\s*\d/.test(s)) return '';
  var o = [/\+/, /[\-−–]/, /[×x*]/, /[÷:\/]/].map(function (r) { return r.test(s); }), n = o.filter(Boolean).length;
  return n > 1 ? 'campuran' : ['tambah', 'kurang', 'kali', 'bagi'][o.indexOf(true)];
}
/* Skor per soal benar: 600 + bonus kecepatan sampai 400 */
function hitungSkor(soal, jawab) {
  var h = { skor: 0, benar: 0, jumlah: soal.length, ms: 0, rinci: {} };
  soal.forEach(function (q, n) {
    var k = jenisHitung(q.s), a = normJawab(((jawab || [])[n] || {}).a);
    if (!k) return;
    var r = h.rinci[k] = h.rinci[k] || [0, 0]; r[1]++;
    if (a !== '' && a === normJawab(q.j)) r[0]++;
  });
  (jawab || []).slice(0, soal.length).forEach(function (x, n) {
    var q = soal[n], batas = q.w * 1000;
    var ms = Math.min(batas, Math.max(300, Number(x.ms) || batas));
    h.ms += ms;
    if (normJawab(x.a) !== '' && normJawab(x.a) === normJawab(q.j)) {
      h.benar++;
      h.skor += 600 + Math.round(400 * (1 - ms / batas));
    }
  });
  return h;
}

/* Yang dikirim ke siswa hanya soal dan waktu. Kunci jawaban baru dikirim di review, setelah selesai.
   Jawaban angka selalu diketik; pilihan hanya dipakai untuk jawaban yang bukan angka. */
function tampilkan(soal) {
  return soal.map(function (q) {
    var angka = /^-?\d+(\.\d+)?$/.test(normJawab(q.j));
    return { s: q.s, w: q.w, t: angka ? 'angka' : 'teks', p: angka ? null : q.p };
  });
}
function buatReview(soal, jawab) {
  return soal.map(function (q, n) {
    var a = String((jawab[n] || {}).a || '').slice(0, 100);
    return { s: q.s, a: a, j: q.j, ok: normJawab(a) !== '' && normJawab(a) === normJawab(q.j) };
  });
}
/* Untuk 10 soal: benar semua = 5, salah 1-2 = 4, salah 3-4 = 3, salah 5-6 = 2, salah 7-9 = 1 */
function bintang(nilai) { return nilai >= 100 ? 5 : nilai >= 80 ? 4 : nilai >= 60 ? 3 : nilai >= 40 ? 2 : nilai > 0 ? 1 : 0; }
/* Soal ujian level disimpan terpisah dari paket latihan, dengan nomor paket 11 */
var UJIAN = 11;
function soalLatihan(qs) { return qs.filter(function (q) { return q.k !== UJIAN; }); }
/* Banyaknya soal di paket 1-10, lalu soal ujian di urutan ke-11 */
function isiPaket(qs) { var n = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; qs.forEach(function (q) { if (q.k) n[q.k - 1]++; }); return n; }

function buatInti(db) {
  var STAF = ['guru', 'superadmin'], SEMUA = ['siswa', 'guru', 'superadmin'];
  function gagal(m) { throw new Error(m); }
  function cekLevel(l) { if (LEVELS.indexOf(String(l)) < 0) gagal('Level tidak dikenal.'); return String(l); }
  function waktuSoal(w) { return Math.min(300, Math.max(3, Math.round(Number(w)) || 20)); }

  /* ---------- akun dan sesi ---------- */
  function tanda(a, exp) { return db.tanda(a.id + '|' + exp + '|' + a.h); }
  function buatToken(a) { var exp = Date.now() + 7 * 864e5; return a.id + '.' + exp + '.' + tanda(a, exp); }
  function siapa(d, peran) {
    var t = String(d.token || '').split('.'), a = null;
    if (t.length === 3 && Number(t[1]) > Date.now()) a = db.akun().filter(function (x) { return x.id === t[0]; })[0];
    if (!a || !a.aktif || tanda(a, t[1]) !== t[2]) gagal('SESI: Silakan masuk lagi.');
    if (peran.indexOf(a.peran) < 0) gagal('Akun ini tidak punya izin untuk itu.');
    return a;
  }
  function umum(a) { return { id: a.id, u: a.u, nama: a.nama, peran: a.peran, kelas: a.kelas, lv: a.lv || '', aktif: a.aktif }; }
  /* Siswa boleh membuka levelnya dan level di bawahnya */
  function bolehLevel(a, l) { return !!a.lv && LEVELS.indexOf(l) <= LEVELS.indexOf(a.lv); }
  function cekSandi(p) { if (String(p || '').length < 6) gagal('Password minimal 6 karakter.'); return String(p); }
  function rapikanAkun(b, daftar, lama) {
    var nama = bersihNama(b.nama, 40), peran = b.peran || 'siswa', u = String(b.u || '').trim().toLowerCase();
    if (!nama) gagal('Nama belum diisi.');
    if (SEMUA.indexOf(peran) < 0) gagal('Peran tidak dikenal.');
    function dipakai(x) { return daftar.some(function (a) { return a.u === x && a !== lama; }); }
    if (!u) {
      var dasar = (nama.toLowerCase().split(' ')[0].replace(/[^a-z0-9]/g, '') || 'siswa').slice(0, 12);
      do { u = dasar + Math.floor(100 + Math.random() * 900); } while (dipakai(u));
    }
    if (!/^[a-z0-9._]{3,30}$/.test(u)) gagal('Username ' + u + ' tidak bisa dipakai. Gunakan 3-30 huruf kecil, angka, titik, atau garis bawah.');
    if (dipakai(u)) gagal('Username ' + u + ' sudah dipakai.');
    var lv = peran === 'siswa' && b.lv ? cekLevel(b.lv) : '';
    return { nama: nama, peran: peran, u: u, kelas: bersihNama(b.kelas, 30), lv: lv, wa: peran === 'siswa' ? nomorWa(b.wa) : '' };
  }
  function nomorWa(v) {
    var t = String(v || '').replace(/\D/g, '');
    if (!t) return '';
    if (t[0] === '0') t = '62' + t.slice(1); else if (t[0] === '8') t = '62' + t;
    if (!/^[1-9]\d{8,14}$/.test(t)) gagal('Nomor WhatsApp ' + v + ' tidak benar.');
    return t;
  }
  function cariAkun(daftar, id) { var a = daftar.filter(function (x) { return x.id === id; })[0]; if (!a) gagal('Akun tidak ditemukan.'); return a; }
  function jagaSuper(daftar) { if (!daftar.some(function (a) { return a.peran === 'superadmin' && a.aktif; })) gagal('Harus ada minimal satu superadmin yang aktif.'); }

  /* ---------- ruang ---------- */
  function ruang(k) {
    var r = db.ambil('R' + String(k || '').replace(/\D/g, ''));
    if (!r) gagal('Kode tidak ditemukan. Tanyakan kode terbaru kepada guru.');
    return r;
  }
  function kunciPemain(r, id) { return 'P' + r.kode + '_' + id; }
  function simpanRuang(r) { db.simpan('R' + r.kode, r, 21600); }
  function pilihSoal(level, n) {
    var bank = soalLatihan(db.bank(level));
    if (!bank.length) gagal('Soal untuk level ini belum diisi.');
    return acak(bank).slice(0, Math.min(50, Math.max(1, Number(n) || 10)));
  }
  function papan(r) {
    return db.ambilBanyak(r.pemain.map(function (id) { return kunciPemain(r, id); })).filter(Boolean).map(function (p) {
      return { id: p.id, nama: p.nama, skor: p.skor, benar: p.benar, ke: p.jawab.length, ms: p.ms, usai: p.usai };
    }).sort(function (a, b) { return b.skor - a.skor || a.ms - b.ms; });
  }
  function catat(mode, id, nama, level, h) {
    db.catatHasil({ waktu: new Date().toISOString(), id: id, nama: nama, level: level, mode: mode, benar: h.benar, jumlah: h.jumlah, skor: h.skor, detik: Math.round(h.ms / 1000), rinci: h.rinci || {} });
  }

  /* ---------- kemajuan siswa ---------- */
  function progresSiswa(id, level, semua) {
    var x = semua.filter(function (p) { return p.id === id && p.level === level; })[0];
    return x || { p: [null, null, null, null, null, null, null, null, null, null], u: null };
  }
  function status(x, isi) {
    var s = db.setelan(), n = x.p.filter(function (v) { return v !== null && v >= s.lulus; }).length;
    return { paket: x.p.map(function (v, i) { return { n: isi[i], nilai: v, bt: bintang(v || 0), lulus: v !== null && v >= s.lulus }; }), lulus: n, ujian: x.u, btUjian: bintang(x.u || 0), nUji: Math.min(isi[10], s.nUjian),
      siapUjian: n === 10 && isi.every(function (v) { return v > 0; }), lulusUjian: x.u !== null && x.u >= s.ujian };
  }
  function catatProgres(a, level, paket, nilai) {
    var l = db.progres(true), i = -1;
    l.forEach(function (p, n) { if (p.id === a.id && p.level === level) i = n; });
    if (i < 0) { i = l.length; l.push({ id: a.id, level: level, p: progresSiswa('', '', []).p, u: null }); }
    var x = l[i]; x.nama = a.nama;
    if (paket) x.p[paket - 1] = Math.max(nilai, x.p[paket - 1] || 0); else x.u = Math.max(nilai, x.u || 0);
    db.tulisProgres(l, i);
    return x;
  }
  function mulaiSesi(a, t) {
    t.id = db.idBaru(); db.simpan('T' + a.id, t, 21600);
    return { sesi: t.id, soal: tampilkan(t.soal) };
  }

  /* ---------- laporan bulanan (batas bulan memakai WIB) ---------- */
  function batasBulan(b, geser) {
    if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(String(b))) gagal('Bulan tidak dikenal.');
    var t = String(b).split('-');
    return Date.UTC(Number(t[0]), Number(t[1]) - 1 + geser, 1) - 7 * 36e5;
  }
  function hasilBulan(b, geser) {
    var o = {};
    db.hasilAntara(batasBulan(b, geser), batasBulan(b, geser + 1)).forEach(function (x) { (o[x.id] = o[x.id] || []).push(x); });
    return o;
  }
  function ringkasBulan(h, L) {
    h = h || [];
    var hari = {}, pk = {}, o = { n: h.length, hari: 0, rata: 0, paket: 0, benar: 0, soal: 0, detik: 0, ujian: null, ujianLevel: '' }, t = 0;
    h.forEach(function (x) {
      var v = Math.round(x.benar / (x.jumlah || 1) * 100);
      t += v; o.benar += Number(x.benar); o.soal += Number(x.jumlah); o.detik += Number(x.detik);
      hari[new Date(new Date(x.waktu).getTime() + 7 * 36e5).toISOString().slice(0, 10)] = 1;
      if (/^Paket /.test(x.mode) && v >= L) pk[x.level + x.mode] = 1;
      if (x.mode === 'Ujian level' && (o.ujian === null || v > o.ujian)) { o.ujian = v; o.ujianLevel = x.level; }
    });
    o.hari = Object.keys(hari).length; o.paket = Object.keys(pk).length; o.rata = h.length ? Math.round(t / h.length) : 0;
    return o;
  }

  /* ---------- soal ---------- */
  /* Tiap level: 10 paket, tiap paket 10 soal */
  function tempatkan(daftar, q, l) {
    var isi = isiPaket(daftar), nama = 'Level ' + l.replace('P', ' Plus');
    if (q.k === UJIAN) { if (isi[10] >= 100) gagal('Ujian ' + nama + ' sudah berisi 100 soal.'); }
    else if (q.k) { if (isi[q.k - 1] >= 10) gagal(nama + ' Paket ' + q.k + ' sudah berisi 10 soal.'); }
    else { for (var i = 0; i < 10 && !q.k; i++) if (isi[i] < 10) q.k = i + 1; if (!q.k) gagal(nama + ' sudah berisi 100 soal.'); }
    daftar.push(q);
  }
  function urutkan(daftar) { return daftar.map(function (q, n) { return [q, n]; }).sort(function (a, b) { return (a[0].k || 99) - (b[0].k || 99) || a[1] - b[1]; }).map(function (x) { return x[0]; }); }
  function rapikanSoal(q) {
    var s = String(q.s || '').trim().slice(0, 300), j = String(q.j == null ? '' : q.j).trim().slice(0, 100);
    if (!s) gagal('Soal belum diisi.');
    if (normJawab(j) === '') gagal('Jawaban belum diisi.');
    var p = (q.p || []).map(function (x) { return String(x).trim().slice(0, 100); }).filter(Boolean).slice(0, 4);
    if (p.length === 1) gagal('Pilihan harus minimal 2, atau dikosongkan semua.');
    if (p.length && !p.some(function (x) { return normJawab(x) === normJawab(j); })) gagal('Jawaban benar harus ada di dalam pilihan.');
    var k = Math.round(Number(q.k)) || 0;
    if (k < 0 || k > UJIAN) gagal('Paket harus 1 sampai 10.');
    return { i: q.i || db.idBaru(), k: k, s: s, j: j, p: p.length ? p : null, w: waktuSoal(q.w) };
  }
  function ubahBank(d, fn) {
    siapa(d, STAF);
    return db.kunci(function () { var o = db.semuaSoal(), h = fn(o); db.tulisSoal(o); return h; });
  }
  function set(ids) { var o = {}; (ids || []).forEach(function (x) { o[x] = 1; }); return o; }

  return {
    masuk: function (d) {
      var u = String(d.u || '').trim().toLowerCase(), k = 'GAGAL_' + u.slice(0, 40), n = Number(db.ambil(k) || 0);
      if (n >= 10) gagal('Terlalu banyak percobaan. Coba lagi 10 menit lagi.');
      var a = db.akun().filter(function (x) { return x.u === u; })[0];
      if (!a || !db.cocok(String(d.p || ''), a.h)) { db.simpan(k, n + 1, 600); gagal('Username atau password salah.'); }
      if (!a.aktif) gagal('Akun ini sedang dinonaktifkan. Hubungi admin.');
      return { token: buatToken(a), akun: umum(a) };
    },
    saya: function (d) { return { akun: umum(siapa(d, SEMUA)) }; },
    gantiSandi: function (d) {
      var a = siapa(d, SEMUA);
      if (!db.cocok(String(d.lama || ''), a.h)) gagal('Password lama salah.');
      cekSandi(d.baru);
      return db.kunci(function () {
        var l = db.akun(true), x = cariAkun(l, a.id); x.h = db.acakSandi(d.baru); db.tulisAkun(l);
        return { token: buatToken(x) };
      });
    },

    /* ---------- siswa ---------- */
    berandaSiswa: function (d) {
      var a = siapa(d, ['siswa']), h = db.daftarHasil().filter(function (x) { return x.id === a.id; }), out = {
        lv: a.lv || '', setelan: db.setelan(), main: h.length, hasil: h.slice(0, 30),
        skor: h.reduce(function (s, x) { return s + (Number(x.skor) || 0); }, 0) };
      if (a.lv) {
        out.level = d.level && bolehLevel(a, d.level) ? d.level : a.lv;
        out.st = status(progresSiswa(a.id, out.level, db.progres()), db.isiPaket()[out.level]);
      }
      return out;
    },
    mulaiPaket: function (d) {
      var a = siapa(d, ['siswa']), level = cekLevel(d.level), k = Number(d.paket);
      if (!bolehLevel(a, level)) gagal('Level ini belum terbuka untukmu.');
      var s = db.bank(level).filter(function (q) { return q.k === k; });
      if (!s.length) gagal('Paket ini belum diisi soal.');
      return mulaiSesi(a, { level: level, paket: k, soal: s });
    },
    mulaiUjian: function (d) {
      var a = siapa(d, ['siswa']);
      if (!a.lv) gagal('Levelmu belum ditentukan guru.');
      var bank = db.bank(a.lv), st = status(progresSiswa(a.id, a.lv, db.progres()), isiPaket(bank));
      if (st.lulusUjian) gagal('Kamu sudah lulus ujian level ini.');
      if (!st.siapUjian) gagal(st.nUji ? 'Selesaikan 10 paket dengan hasil bagus dulu.' : 'Soal ujian level ini belum diisi guru.');
      var s = bank.filter(function (q) { return q.k === UJIAN; });
      return mulaiSesi(a, { level: a.lv, paket: 0, soal: acak(s).slice(0, st.nUji) });
    },
    /* Dinilai di server. Kirim ulang dengan sesi yang sama mengembalikan hasil yang sama. */
    selesai: function (d) {
      var a = siapa(d, ['siswa']);
      return db.kunci(function () {
        var t = db.ambil('T' + a.id);
        if (!t || t.id !== d.sesi) gagal('Pengerjaan ini sudah kedaluwarsa. Silakan ulangi.');
        if (t.hasil) return t.hasil;
        var h = hitungSkor(t.soal, d.jawab), set = db.setelan();
        h.nilai = Math.round(h.benar / h.jumlah * 100); h.bt = bintang(h.nilai);
        h.review = buatReview(t.soal, d.jawab || []);
        h.lulus = h.nilai >= (t.paket ? set.lulus : set.ujian); h.batas = t.paket ? set.lulus : set.ujian;
        catat(t.paket ? 'Paket ' + t.paket : 'Ujian level', a.id, a.nama, t.level, h);
        h.st = status(catatProgres(a, t.level, t.paket, h.nilai), db.isiPaket()[t.level]);
        db.simpan('T' + a.id, { id: t.id, hasil: h }, 3600);
        return h;
      });
    },
    gabung: function (d) {
      var a = siapa(d, ['siswa']);
      return db.kunci(function () {
        var r = ruang(d.kode);
        if (r.pemain.indexOf(a.id) < 0) {
          if (r.status === 'selesai') gagal('Permainan ini sudah selesai.');
          if (r.pemain.length >= 60) gagal('Ruang sudah penuh (60 siswa).');
          r.pemain.push(a.id); simpanRuang(r);
          db.simpan(kunciPemain(r, a.id), { id: a.id, nama: a.nama, jawab: [], skor: 0, benar: 0, ms: 0, usai: false }, 21600);
        }
        return { kode: r.kode, id: a.id, level: r.level };
      });
    },
    cek: function (d) {
      var a = siapa(d, SEMUA), r = ruang(d.kode), out = { status: r.status, level: r.level, jumlah: r.soal.length, papan: papan(r) };
      if (a.peran === 'siswa') {
        var p = db.ambil(kunciPemain(r, a.id));
        if (!p) gagal('Kamu belum tergabung di ruang ini.');
        if (r.status === 'main') { out.soal = r.tampil; out.jawab = p.jawab; }
        /* review live muncul setelah semua siswa selesai, supaya jawaban tidak bocor */
        if (p.jawab.length && (r.status === 'selesai' || out.papan.every(function (x) { return x.usai; }))) out.review = buatReview(r.soal, p.jawab);
      }
      return out;
    },
    progres: function (d) {
      var a = siapa(d, ['siswa']), r = ruang(d.kode), k = kunciPemain(r, a.id), p = db.ambil(k);
      if (!p) gagal('Kamu belum tergabung di ruang ini.');
      var j = (d.jawab || []).slice(0, r.soal.length);
      if (r.status === 'main' && !p.usai && j.length >= p.jawab.length) {
        var h = hitungSkor(r.soal, j);
        p.jawab = j; p.skor = h.skor; p.benar = h.benar; p.ms = h.ms; p.rinci = h.rinci; p.usai = j.length >= r.soal.length;
        db.simpan(k, p, 21600);
        if (p.usai) catat('Live ' + r.kode, a.id, p.nama, r.level, h);
      }
      return { status: r.status, papan: p.usai || r.status === 'selesai' ? papan(r) : null };
    },

    /* ---------- guru dan superadmin ---------- */
    ringkasan: function (d) {
      siapa(d, STAF);
      var h = db.daftarHasil(), kini = Date.now(), hari = db.tanggal(new Date()), lv = {}, sk = {}, main = 0, aktif = {};
      h.forEach(function (x) {
        var t = new Date(x.waktu);
        if (db.tanggal(t) === hari) main++;
        if (kini - t > 7 * 864e5) return;
        aktif[x.id || x.nama] = 1;
        var l = lv[x.level] = lv[x.level] || { b: 0, n: 0 }; l.b += Number(x.benar); l.n += Number(x.jumlah);
        var s = sk[x.id || x.nama] = sk[x.id || x.nama] || { nama: x.nama, skor: 0, main: 0 }; s.skor += Number(x.skor); s.main++;
      });
      var ak = db.akun(), prog = db.progres(), isi = db.isiPaket(), siap = 0;
      ak.forEach(function (a) { if (a.peran === 'siswa' && a.aktif && a.lv && a.lv !== '10' && status(progresSiswa(a.id, a.lv, prog), isi[a.lv]).lulusUjian) siap++; });
      var hit = function (p) { return ak.filter(function (a) { return a.peran === p && a.aktif; }).length; };
      return { ujian: LEVELS.filter(function (l) { return isi[l][10] < db.setelan().nUjian; }), jumlah: db.jumlahSoal(), hariIni: main, aktif: Object.keys(aktif).length, siap: siap, siswa: hit('siswa'), guru: hit('guru'), level: lv,
        juara: Object.keys(sk).map(function (k) { return sk[k]; }).sort(function (a, b) { return b.skor - a.skor; }).slice(0, 5) };
    },
    nilai: function (d) {
      siapa(d, STAF); var kls = {}; db.akun().forEach(function (a) { kls[a.id] = a.kelas; });
      return { hasil: db.daftarHasil().slice(0, 1000).map(function (x) { x.kelas = kls[x.id] || ''; return x; }) };
    },
    buatRuang: function (d) {
      siapa(d, STAF);
      var level = cekLevel(d.level), soal = pilihSoal(level, d.n), kode;
      if (Number(d.waktu)) soal = soal.map(function (q) { return { i: q.i, k: q.k, s: q.s, j: q.j, p: q.p, w: waktuSoal(d.waktu) }; });
      do { kode = String(Math.floor(100000 + Math.random() * 900000)); } while (db.ambil('R' + kode));
      simpanRuang({ kode: kode, level: level, soal: soal, tampil: tampilkan(soal), status: 'lobi', pemain: [] });
      return { kode: kode, level: level, jumlah: soal.length, url: db.url() };
    },
    mulai: function (d) {
      siapa(d, STAF);
      return db.kunci(function () {
        var r = ruang(d.kode);
        if (!r.pemain.length) gagal('Belum ada siswa yang bergabung.');
        if (r.status === 'lobi') { r.status = 'main'; simpanRuang(r); }
        return { status: r.status };
      });
    },
    akhiri: function (d) {
      siapa(d, STAF);
      return db.kunci(function () {
        var r = ruang(d.kode);
        if (r.status === 'main') db.ambilBanyak(r.pemain.map(function (id) { return kunciPemain(r, id); })).forEach(function (p) {
          if (!p || p.usai || !p.jawab.length) return;
          p.usai = true; db.simpan(kunciPemain(r, p.id), p, 21600);
          catat('Live ' + r.kode, p.id, p.nama, r.level, { benar: p.benar, jumlah: r.soal.length, skor: p.skor, ms: p.ms, rinci: p.rinci });
        });
        r.status = 'selesai'; simpanRuang(r);
        return { status: r.status };
      });
    },

    /* level siswa ditentukan guru atau superadmin */
    daftarSiswa: function (d) {
      siapa(d, STAF);
      var prog = db.progres(), isi = db.isiPaket();
      return { setelan: db.setelan(), siswa: db.akun().filter(function (a) { return a.peran === 'siswa' && a.aktif; }).map(function (a) {
        return { id: a.id, nama: a.nama, kelas: a.kelas, lv: a.lv || '', st: a.lv ? status(progresSiswa(a.id, a.lv, prog), isi[a.lv]) : null };
      }) };
    },
    rapor: function (d) {
      siapa(d, STAF);
      var a = cariAkun(db.akun(), d.id), h = db.daftarHasil().filter(function (x) { return x.id === a.id; });
      if (a.peran !== 'siswa') gagal('Rapor hanya untuk akun siswa.');
      return { nama: a.nama, kelas: a.kelas, lv: a.lv || '', main: h.length, hasil: h.slice(0, 30), setelan: db.setelan(),
        skor: h.reduce(function (s, x) { return s + (Number(x.skor) || 0); }, 0),
        st: a.lv ? status(progresSiswa(a.id, a.lv, db.progres()), db.isiPaket()[a.lv]) : null };
    },
    /* ---------- laporan bulanan ---------- */
    laporan: function (d) {
      siapa(d, STAF);
      var L = db.setelan().lulus, ini = hasilBulan(d.bulan, 0), lalu = hasilBulan(d.bulan, -1), cat = db.catatan();
      return { siswa: db.akun().filter(function (a) { return a.peran === 'siswa' && a.aktif; }).map(function (a) {
        var x = ringkasBulan(ini[a.id], L), y = ringkasBulan(lalu[a.id], L);
        return { id: a.id, nama: a.nama, kelas: a.kelas, lv: a.lv || '', x: x, lalu: y.n ? y.rata : null, catatan: !!(cat[d.bulan + '|' + a.id] || {}).isi };
      }) };
    },
    /* siswa hanya bisa membuka laporannya sendiri */
    laporanSiswa: function (d) {
      var s = siapa(d, SEMUA), a = s.peran === 'siswa' ? s : cariAkun(db.akun(), d.id), set = db.setelan();
      if (a.peran !== 'siswa') gagal('Laporan hanya untuk akun siswa.');
      var h = hasilBulan(d.bulan, 0)[a.id] || [], y = ringkasBulan(hasilBulan(d.bulan, -1)[a.id], set.lulus);
      return { id: a.id, nama: a.nama, kelas: a.kelas, lv: a.lv || '', wa: s.peran === 'siswa' ? '' : a.wa || '', bulan: d.bulan, setelan: set,
        x: ringkasBulan(h, set.lulus), lalu: y.n ? y : null, hasil: h, catatan: db.catatan()[d.bulan + '|' + a.id] || { isi: '', oleh: '' } };
    },
    simpanCatatan: function (d) {
      var s = siapa(d, STAF), a = cariAkun(db.akun(), d.id);
      batasBulan(d.bulan, 0);
      var c = { isi: String(d.isi || '').replace(/^[\s=+\-@]+/, '').trim().slice(0, 400), oleh: s.nama };
      db.kunci(function () { db.simpanCatatan(d.bulan, a.id, a.nama, c); });
      return c;
    },
    aturLevel: function (d) {
      siapa(d, STAF);
      var lv = cekLevel(d.lv);
      return db.kunci(function () {
        var l = db.akun(true), a = cariAkun(l, d.id);
        if (a.peran !== 'siswa') gagal('Level hanya untuk akun siswa.');
        a.lv = lv; db.tulisAkun(l); return { ok: true };
      });
    },

    /* bank soal */
    bankSoal: function (d) { siapa(d, STAF); var isi = db.isiPaket(), uj = {}; LEVELS.forEach(function (l) { uj[l] = isi[l][10]; }); return { soal: db.bank(cekLevel(d.level)), jumlah: db.jumlahSoal(), ujian: uj }; },
    ekspor: function (d) { siapa(d, STAF); return { bank: db.semuaSoal() }; },
    simpanSoal: function (d) {
      var level = cekLevel(d.level), q = rapikanSoal(d.q || {});
      return ubahBank(d, function (o) {
        if (d.q.i) {
          var n = o[level].map(function (x) { return x.i; }).indexOf(d.q.i);
          if (n < 0) gagal('Soal ini sudah tidak ada. Muat ulang daftar.');
          var lama = o[level][n];
          if (q.k && q.k === lama.k) o[level][n] = q; else { o[level].splice(n, 1); tempatkan(o[level], q, level); }
        } else tempatkan(o[level], q, level);
        o[level] = urutkan(o[level]);
        return { ok: true };
      });
    },
    hapusSoal: function (d) {
      var level = cekLevel(d.level), s = set(d.ids);
      return ubahBank(d, function (o) { var n = o[level].length; o[level] = o[level].filter(function (q) { return !s[q.i]; }); return { n: n - o[level].length }; });
    },
    ubahWaktu: function (d) {
      var level = cekLevel(d.level), s = set(d.ids), w = Number(d.waktu), n = 0;
      if (!(w >= 3 && w <= 300)) gagal('Waktu harus 3 sampai 300 detik.');
      return ubahBank(d, function (o) { o[level].forEach(function (q) { if (s[q.i]) { q.w = waktuSoal(w); n++; } }); return { n: n }; });
    },
    impor: function (d) {
      return ubahBank(d, function (o) {
        var n = 0;
        Object.keys(d.bank || {}).forEach(function (l) {
          cekLevel(l);
          var qs = d.bank[l].map(function (q) { return rapikanSoal({ k: q.k, s: q.s, j: q.j, p: q.p, w: q.w }); });
          if (!qs.length) return;
          /* mengganti hanya bagian yang ada di file: paket saja, ujian saja, atau keduanya */
          var adaU = qs.some(function (q) { return q.k === UJIAN; }), adaP = qs.some(function (q) { return q.k !== UJIAN; });
          var hasil = o[l].filter(function (q) { return d.cara === 'tambah' || !(q.k === UJIAN ? adaU : adaP); });
          qs.filter(function (q) { return q.k; }).concat(qs.filter(function (q) { return !q.k; })).forEach(function (q) { tempatkan(hasil, q, l); });
          o[l] = urutkan(hasil); n += qs.length;
        });
        if (!n) gagal('Tidak ada soal yang bisa disimpan.');
        return { n: n };
      });
    },

    /* ---------- khusus superadmin ---------- */
    setelan: function (d) { siapa(d, ['superadmin']); return db.setelan(); },
    simpanSetelan: function (d) {
      siapa(d, ['superadmin']);
      var s = { lulus: Math.round(d.lulus), ujian: Math.round(d.ujian), nUjian: Math.round(d.nUjian) };
      if (!(s.lulus >= 10 && s.lulus <= 100 && s.ujian >= 10 && s.ujian <= 100)) gagal('Nilai lulus harus 10 sampai 100.');
      if (!(s.nUjian >= 10 && s.nUjian <= 100)) gagal('Jumlah soal ujian harus 10 sampai 100.');
      db.simpanSetelan(s); return s;
    },
    daftarAkun: function (d) { siapa(d, ['superadmin']); return { akun: db.akun().map(function (a) { var u = umum(a); u.wa = a.wa || ''; return u; }) }; },
    tambahAkun: function (d) {
      siapa(d, ['superadmin']);
      return db.kunci(function () {
        var l = db.akun(true), baru = [];
        (d.baris || []).slice(0, 100).forEach(function (b) {
          var x = rapikanAkun(b, l), p = b.p ? cekSandi(b.p) : db.sandiBaru(x.peran === 'siswa');
          l.push({ id: db.idBaru(), u: x.u, nama: x.nama, peran: x.peran, kelas: x.kelas, lv: x.lv, wa: x.wa, h: db.acakSandi(p), aktif: true, dibuat: new Date().toISOString() });
          baru.push({ nama: x.nama, u: x.u, p: p, kelas: x.kelas, lv: x.lv });
        });
        if (!baru.length) gagal('Belum ada nama yang diisi.');
        db.tulisAkun(l);
        return { baru: baru };
      });
    },
    ubahAkun: function (d) {
      var s = siapa(d, ['superadmin']);
      return db.kunci(function () {
        var l = db.akun(true), a = cariAkun(l, d.id), x = rapikanAkun(d.data || {}, l, a);
        if (a.id === s.id && (x.peran !== 'superadmin' || d.data.aktif === false)) gagal('Anda tidak bisa mengubah peran atau menonaktifkan akun sendiri.');
        a.nama = x.nama; a.u = x.u; a.peran = x.peran; a.kelas = x.kelas; a.lv = x.lv; a.wa = x.wa; a.aktif = d.data.aktif !== false;
        jagaSuper(l); db.tulisAkun(l);
        return { ok: true };
      });
    },
    resetSandi: function (d) {
      siapa(d, ['superadmin']);
      return db.kunci(function () {
        var l = db.akun(true), a = cariAkun(l, d.id), p = db.sandiBaru(a.peran === 'siswa');
        a.h = db.acakSandi(p); db.tulisAkun(l); db.simpan('GAGAL_' + a.u, 0, 60);
        return { baru: [{ nama: a.nama, u: a.u, p: p, kelas: a.kelas, lv: a.lv || '' }] };
      });
    },
    hapusAkun: function (d) {
      var s = siapa(d, ['superadmin']);
      if (d.id === s.id) gagal('Anda tidak bisa menghapus akun sendiri.');
      return db.kunci(function () {
        var l = db.akun(true); cariAkun(l, d.id); l = l.filter(function (a) { return a.id !== d.id; });
        jagaSuper(l); db.tulisAkun(l); return { ok: true };
      });
    }
  };
}
/* ===== AKHIR INTI ===== */
// SELESAI Code.gs
