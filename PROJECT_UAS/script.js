// Dijalankan saat halaman selesai dimuat: pasang logo, badge keranjang, lalu jalankan fungsi sesuai halaman (data-page di <body>)
document.addEventListener('DOMContentLoaded', () => {
  buatLogo();
  perbaruiBadge();

  const halaman = document.body.dataset.page;

  const peta = {
    keranjang: halamanKeranjang,
    riwayat: halamanRiwayat,
    katalog: halamanKatalog,
    beranda: halamanBeranda
  };

  if (peta[halaman]) peta[halaman]();
});


// Kunci penyimpanan di LocalStorage dan batas stok menipis
const KEY_BARANG = 'barang';
const KEY_TRX = 'transaksi';
const KEY_KERANJANG = 'keranjang';

const BATAS_MENIPIS = 10;

// Mengambil data (array) dari LocalStorage, mengembalikan [] jika kosong atau rusak
function ambil(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (e) {
    return [];
  }
}

// Menyimpan data ke LocalStorage dalam bentuk JSON
function simpan(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    alert('Penyimpanan browser penuh.');
  }
}

// Mengubah angka menjadi format Rupiah, contoh: 3500 -> Rp 3.500
function rupiah(n) {
  return 'Rp ' + Number(n).toLocaleString('id-ID');
}

// Mengamankan teks sebelum dimasukkan ke HTML (mencegah injeksi tag)
function esc(t) {
  return String(t).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Mengubah objek Date menjadi teks YYYY-MM-DD sesuai zona waktu lokal
function tanggalLokal(d) {
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

// Popup konfirmasi di tengah layar (pengganti confirm bawaan browser); onYa dijalankan jika pengguna menekan "Ya"
function konfirmasi(pesan, onYa) {
  const lapisan = document.createElement('div');
  lapisan.className = 'popup-lapisan';
  lapisan.innerHTML = `<div class="popup" role="dialog" aria-modal="true" aria-labelledby="popupPesan">
    <p id="popupPesan">${esc(pesan)}</p>
    <div class="popup-aksi">
      <button type="button" class="merah" data-jawab="ya">Ya</button>
      <button type="button" data-jawab="tidak">Batal</button>
    </div></div>`;

  function tutup() {
    lapisan.remove();
    document.removeEventListener('keydown', saatTombol);
  }
  function saatTombol(e) {
    if (e.key === 'Escape') tutup();
  }

  lapisan.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (t) {
      tutup();
      if (t.dataset.jawab === 'ya') onYa();
    } else if (e.target === lapisan) {
      tutup();
    }
  });
  document.addEventListener('keydown', saatTombol);
  document.body.appendChild(lapisan);
  lapisan.querySelector('[data-jawab="tidak"]').focus();
}

// Menampilkan pesan sukses/error selama 3,5 detik
function notif(pesan, error) {
  const el = document.getElementById('notif');
  if (!el) return;
  el.textContent = pesan;
  el.className = 'notif' + (error ? ' error' : '');
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 3500);
}

// Menampilkan atau menghapus pesan error di bawah sebuah input (dipakai validasi form)
function setError(input, pesan) {
  input.classList.toggle('salah', !!pesan);
  const box = input.parentElement.querySelector('.pesan-error');
  if (box) box.textContent = pesan || '';
  return !pesan;
}

// Menambah barang ke keranjang; mengembalikan pesan error jika stok tidak cukup, atau '' jika berhasil
function tambahKeKeranjang(idBarang, jumlah) {
  const b = ambil(KEY_BARANG).find(x => x.id === idBarang);
  if (!b) return 'Barang tidak ditemukan';

  const keranjang = ambil(KEY_KERANJANG);
  const ada = keranjang.find(k => k.id === b.id);
  const totalQty = (ada ? ada.qty : 0) + jumlah;
  if (totalQty > b.stok) return 'Stok ' + b.nama + ' hanya tersedia ' + b.stok;

  if (ada) ada.qty = totalQty;
  else keranjang.push({ id: b.id, nama: b.nama, harga: b.harga, qty: jumlah });

  simpan(KEY_KERANJANG, keranjang);
  perbaruiBadge();
  return '';
}

// Kode awal Virtual Account tiap bank (simulasi)
const KODE_BANK = { BCA: '70012', BRI: '88810', Mandiri: '88908', BNI: '8277' };

// Membuat data pembayaran pesanan: bank + nomor VA untuk transfer, batas waktu 24 jam, dan status awal
function buatPembayaran(metode, bank, hp) {
  const p = { metode: metode, bank: '', va: '', status: 'Bayar di Tempat', batas: '' };
  if (metode === 'Transfer Bank' || metode === 'QRIS') {
    p.status = 'Menunggu Pembayaran';
    p.batas = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  }
  if (metode === 'Transfer Bank') {
    p.bank = bank;
    p.va = (KODE_BANK[bank] || '') + hp.replace(/^0/, '');
  }
  return p;
}

// Membuat HTML instruksi pembayaran sesuai metode (VA bank, kode QRIS, atau COD)
function htmlPembayaran(t) {
  const p = t.pembayaran;
  if (!p) return '';
  let h = `<div class="bayar"><p>Total: <strong>${rupiah(t.total)}</strong> | Status: <strong>${esc(p.status)}</strong></p>`;

  if (p.metode === 'Transfer Bank') {
    h += `<p>Transfer lewat bank <strong>${esc(p.bank)}</strong><br>Nomor Virtual Account:
      <strong class="va">${esc(p.va)}</strong><br>a.n. TulisKita</p>`;
  } else if (p.metode === 'QRIS') {
    h += `<p>Scan QRIS di bawah memakai aplikasi e-wallet atau mobile banking.</p>
      <div class="qr-box" data-teks="QRIS|TULISKITA|${esc(t.id)}|${t.total}"></div>`;
  } else {
    h += '<p>Siapkan uang pas, bayar saat pesanan tiba.</p>';
  }

  if (p.status === 'Menunggu Pembayaran') {
    h += `<p>Bayar sebelum ${new Date(p.batas).toLocaleString('id-ID')}</p>
      <button type="button" class="kuning btn-bayar" data-id="${esc(t.id)}">Saya sudah bayar (simulasi)</button>`;
  }
  return h + '</div>';
}

// Mengubah teks pada kotak .qr-box menjadi gambar kode QR (memakai library qrcode.js)
function pasangQR(wadah) {
  wadah.querySelectorAll('.qr-box').forEach(el => {
    if (el.innerHTML !== '') return;
    if (typeof qrcode === 'undefined') {
      el.textContent = el.dataset.teks;
      return;
    }
    const qr = qrcode(0, 'M');
    qr.addData(el.dataset.teks);
    qr.make();
    el.innerHTML = qr.createSvgTag(5, 0);
  });
}

// Mengubah status pesanan menjadi Dibayar
function konfirmasiBayar(id) {
  const trx = ambil(KEY_TRX);
  const t = trx.find(x => x.id === id);
  if (!t || !t.pembayaran) return false;
  t.pembayaran.status = 'Dibayar';
  simpan(KEY_TRX, trx);
  return true;
}

// Menampilkan jumlah item keranjang di menu Keranjang
function perbaruiBadge() {
  let jumlah = 0;
  for (const k of ambil(KEY_KERANJANG)) jumlah += k.qty;

  const link = document.querySelector('nav a[href="keranjang.html"]');
  if (!link) return;
  const lama = link.querySelector('.badge-keranjang');
  if (lama) lama.remove();

  if (jumlah > 0) {
    const span = document.createElement('span');
    span.className = 'badge-keranjang';
    span.textContent = jumlah;
    link.appendChild(span);
  }
}

// Daftar kategori beserta ikonnya. Dipakai oleh katalog dan beranda
const IKON = {
  Tulis: '✏️',
  Buku: '📓',
  Kertas: '📄',
  Perlengkapan: '🎒',
  'Alat Gambar': '🎨',
};

// Gambar barang dicari dari nama barang (huruf kecil, spasi jadi '-'). Ekstensi dicoba satu per satu
const EKSTENSI = ['jpg', 'jpeg', 'png', 'webp', 'svg'];

function namaFile(nama) {
  return nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function gambarBarang(b, kelas) {
  const ikon = IKON[b.kategori] || '🎒';
  const nf = namaFile(b.nama);
  return `<img class="${kelas}" src="gambar/${nf}.${EKSTENSI[0]}" data-nama="${nf}" data-urut="0"
    data-ikon="${ikon}" alt="${esc(b.nama)}">`;
}

// Jika gambar tidak ditemukan, coba ekstensi lain; kalau tetap gagal tampilkan ikon kategori
function pasangFallback(wadah) {
  wadah.querySelectorAll('img[data-ikon]').forEach(img => {
    img.addEventListener('error', () => {
      const urut = Number(img.dataset.urut) + 1;
      if (urut < EKSTENSI.length) {
        img.dataset.urut = urut;
        img.src = `gambar/${img.dataset.nama}.${EKSTENSI[urut]}`;
        return;
      }
      const d = document.createElement('div');
      d.className = img.className + ' ikon';
      d.textContent = img.dataset.ikon;
      img.replaceWith(d);
    });
  });
}

// Membuat logo huruf per huruf di header lewat DOM
function buatLogo() {
  const h1 = document.querySelector('header h1');
  if (!h1) return;

  const teks = 'TulisKita';
  let huruf = '';
  for (let i = 0; i < teks.length; i++) {
    const jenis = i < 5 ? 'tulis' : 'kita';
    huruf += `<b class="huruf ${jenis}" style="--i:${i}">${teks[i]}</b>`;
  }

  h1.className = 'logo';
  h1.setAttribute('aria-label', 'TulisKita');
  h1.innerHTML = `<span class="logo-teks" aria-hidden="true">${huruf}</span>`;
}

// Nomor versi data awal. Naikkan angkanya setiap kali kamu mengubah data awal di bawah,
// maka browser otomatis memuat ulang data awal (keranjang dan riwayat ikut dikosongkan)
const VERSI_DATA = 6;

// Stok awal semua barang. Ubah angka ini untuk mengganti stok semua barang sekaligus
const STOK_SEMUA = 50;

// Data awal barang: dibuat saat pertama kali dibuka, atau saat VERSI_DATA berubah
if (localStorage.getItem('versiData') !== String(VERSI_DATA)) {
  const awal = [
    { id: 1, nama: 'Pulpen Hitam 0.5', kategori: 'Tulis', harga: 3500 },
    { id: 2, nama: 'Buku Tulis 38 Lembar', kategori: 'Buku', harga: 4500 },
    { id: 3, nama: 'Pensil 2B', kategori: 'Tulis', harga: 2500 },
    { id: 4, nama: 'Penghapus', kategori: 'Perlengkapan', harga: 2000 },
    { id: 5, nama: 'Kertas HVS A4', kategori: 'Kertas', harga: 5000 },
    { id: 6, nama: 'Stabilo berwarna', kategori: 'Tulis', harga: 7000 },
    { id: 7, nama: 'Penggaris 30 cm', kategori: 'Perlengkapan', harga: 4000 },
    { id: 8, nama: 'Pensil Warna 12 Warna', kategori: 'Alat Gambar', harga: 18000 },
    { id: 9, nama: 'Tipe-X', kategori: 'Tulis', harga: 5000 },
    { id: 10, nama: 'Buku Gambar A4', kategori: 'Alat Gambar', harga: 9000 }
  ];
  simpan(KEY_BARANG, awal.map(b => ({ ...b, stok: STOK_SEMUA })));
  simpan(KEY_KERANJANG, []);
  simpan(KEY_TRX, []);
  localStorage.setItem('versiData', String(VERSI_DATA));
}


// HALAMAN KERANJANG: ubah jumlah, hapus item, lalu checkout (stok berkurang otomatis)
function halamanKeranjang() {
  const form = document.getElementById('formCheckout');

  // Menampilkan isi keranjang dari LocalStorage beserta total belanja (Read)
  function tampilKeranjang() {
    const keranjang = ambil(KEY_KERANJANG);
    const tbody = document.getElementById('tabelKeranjang');
    let total = 0;

    if (keranjang.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="kosong">Keranjang masih kosong. Pilih barang di menu Katalog.</td></tr>';
    } else {
      tbody.innerHTML = '';
      keranjang.forEach((k, i) => {
        const sub = k.harga * k.qty;
        total += sub;
        tbody.innerHTML += `<tr><td>${esc(k.nama)}</td><td class="kanan">${rupiah(k.harga)}</td>
          <td class="kanan"><div class="qty-kontrol">
            <button type="button" class="kecil" data-aksi="kurang" data-i="${i}" aria-label="Kurangi jumlah">-</button>
            <span>${k.qty}</span>
            <button type="button" class="kecil" data-aksi="tambah" data-i="${i}" aria-label="Tambah jumlah">+</button>
          </div></td>
          <td class="kanan">${rupiah(sub)}</td>
          <td><button type="button" class="kecil merah" data-aksi="hapus" data-i="${i}">Hapus</button></td></tr>`;
      });
    }
    document.getElementById('totalBayar').textContent = rupiah(total);
  }

  // Tombol - / + / Hapus di tabel keranjang (Update dan Delete)
  document.getElementById('tabelKeranjang').addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;

    const keranjang = ambil(KEY_KERANJANG);
    const i = Number(t.dataset.i);
    const item = keranjang[i];
    if (!item) return;

    if (t.dataset.aksi === 'hapus') {
      keranjang.splice(i, 1);
    } else if (t.dataset.aksi === 'tambah') {
      const b = ambil(KEY_BARANG).find(x => x.id === item.id);
      if (!b || item.qty + 1 > b.stok) {
        notif('Stok ' + item.nama + ' hanya tersedia ' + (b ? b.stok : 0), true);
        return;
      }
      item.qty++;
    } else if (t.dataset.aksi === 'kurang') {
      if (item.qty <= 1) {
        notif('Jumlah minimal 1. Gunakan tombol Hapus untuk membuang barang.', true);
        return;
      }
      item.qty--;
    }
    simpan(KEY_KERANJANG, keranjang);
    perbaruiBadge();
    tampilKeranjang();
  });

  // Mengosongkan seluruh keranjang
  document.getElementById('btnKosongkan').addEventListener('click', () => {
    if (ambil(KEY_KERANJANG).length === 0) {
      notif('Keranjang sudah kosong', true);
      return;
    }
    konfirmasi('Kosongkan semua isi keranjang?', () => {
      simpan(KEY_KERANJANG, []);
      perbaruiBadge();
      tampilKeranjang();
    });
  });

  // Validasi form data pemesan; mengembalikan true jika semua isian benar
  function validasi() {
    let ok = true;
    const nama = form.elements.nama.value.trim();
    const hp = form.elements.hp.value.trim();
    const alamat = form.elements.alamat.value.trim();

    ok = setError(form.elements.nama, nama.length < 3 ? 'Nama minimal 3 karakter' : '') && ok;
    ok = setError(form.elements.hp, !/^08[0-9]{8,11}$/.test(hp) ? 'Nomor HP harus diawali 08 dan 10-13 digit' : '') && ok;
    ok = setError(form.elements.alamat, alamat.length < 10 ? 'Alamat minimal 10 karakter' : '') && ok;
    ok = setError(form.elements.metode, form.elements.metode.value === '' ? 'Pilih metode pembayaran' : '') && ok;
    const butuhBank = form.elements.metode.value === 'Transfer Bank';
    ok = setError(form.elements.bank, (butuhBank && form.elements.bank.value === '') ? 'Pilih bank tujuan transfer' : '') && ok;
    return ok;
  }

  // Checkout: cek form dan stok, kurangi stok, simpan pesanan ke riwayat (Create)
  form.addEventListener('submit', e => {
    e.preventDefault();
    const keranjang = ambil(KEY_KERANJANG);

    if (keranjang.length === 0) {
      notif('Keranjang masih kosong', true);
      return;
    }
    if (!validasi()) return;

    const barang = ambil(KEY_BARANG);
    let total = 0;

    for (const k of keranjang) {
      const b = barang.find(x => x.id === k.id);
      if (!b || b.stok < k.qty) {
        notif('Stok ' + k.nama + ' tidak cukup', true);
        return;
      }
    }
    for (const k of keranjang) {
      barang.find(x => x.id === k.id).stok -= k.qty;
      total += k.harga * k.qty;
    }

    const trx = ambil(KEY_TRX);
    const terakhir = trx.reduce((m, t) => Math.max(m, parseInt(String(t.id).replace(/\D/g, ''), 10) || 0), 0);
    const pesanan = {
      id: 'PSN-' + String(terakhir + 1).padStart(4, '0'),
      waktu: new Date().toISOString(),
      pelanggan: {
        nama: form.elements.nama.value.trim(),
        hp: form.elements.hp.value.trim(),
        alamat: form.elements.alamat.value.trim(),
        metode: form.elements.metode.value
      },
      pembayaran: buatPembayaran(form.elements.metode.value, form.elements.bank.value, form.elements.hp.value.trim()),
      items: keranjang,
      total: total
    };
    trx.push(pesanan);
    simpan(KEY_BARANG, barang);
    simpan(KEY_TRX, trx);
    simpan(KEY_KERANJANG, []);

    form.reset();
    aturKolomBank();
    perbaruiBadge();
    tampilKeranjang();
    tampilPembayaran(pesanan.id);
    notif('Pesanan berhasil dibuat. Total ' + rupiah(total) + '. Selesaikan pembayaran di bawah.');
  });

  // Menampilkan panel instruksi pembayaran untuk pesanan yang baru dibuat
  function tampilPembayaran(id) {
    const panel = document.getElementById('panelBayar');
    const t = ambil(KEY_TRX).find(x => x.id === id);
    if (!t) return;
    panel.innerHTML = '<h3>Pembayaran pesanan ' + esc(t.id) + '</h3>' + htmlPembayaran(t);
    panel.style.display = 'block';
    pasangQR(panel);
    panel.scrollIntoView({ behavior: 'smooth' });
  }

  // Tombol "Saya sudah bayar" pada panel pembayaran
  document.getElementById('panelBayar').addEventListener('click', e => {
    const t = e.target.closest('.btn-bayar');
    if (!t) return;
    if (konfirmasiBayar(t.dataset.id)) {
      tampilPembayaran(t.dataset.id);
      notif('Pembayaran dikonfirmasi. Terima kasih!');
    }
  });

  // Kolom pilihan bank hanya muncul jika metode Transfer Bank
  function aturKolomBank() {
    const tampilBank = form.elements.metode.value === 'Transfer Bank';
    document.getElementById('kolomBank').style.display = tampilBank ? 'block' : 'none';
    if (!tampilBank) setError(form.elements.bank, '');
  }
  form.elements.metode.addEventListener('change', aturKolomBank);

  tampilKeranjang();
}


// HALAMAN RIWAYAT: daftar pesanan, status pembayaran, filter tanggal, rincian, dan pembatalan (memakai jQuery)
function halamanRiwayat() {
  // Menampilkan pesanan (bisa difilter tanggal) dan ringkasan belanja
  function tampil() {
    const tgl = $('#filterTanggal').val();
    const semua = ambil(KEY_TRX).reverse();

    const data = tgl
      ? semua.filter(t => tanggalLokal(new Date(t.waktu)) === tgl)
      : semua;

    let totalBelanja = 0;
    $('#tabelRiwayat').empty();

    if (data.length === 0) {
      $('#tabelRiwayat').html('<tr><td colspan="5" class="kosong">Belum ada pesanan.</td></tr>');
    }

    data.forEach(t => {
      totalBelanja += t.total;
      const rincian = t.items.map(i => `${esc(i.nama)} x${i.qty} (${rupiah(i.harga * i.qty)})`).join(', ');
      const p = t.pelanggan;
      const pemesan = p
        ? `<br><small>Pemesan: ${esc(p.nama)} | ${esc(p.hp)}<br>Alamat: ${esc(p.alamat)}</small>`
        : '';
      const status = t.pembayaran ? t.pembayaran.status : '-';
      $('#tabelRiwayat').append(`
        <tr><td>${esc(t.id)}</td><td>${new Date(t.waktu).toLocaleString('id-ID')}</td>
          <td class="kanan">${rupiah(t.total)}</td><td>${esc(status)}</td>
          <td><button class="kecil btn-detail" data-id="${esc(t.id)}">Lihat</button>
              <button class="kecil merah btn-batal" data-id="${esc(t.id)}">Batalkan</button></td></tr>
        <tr class="detail" id="detail-${esc(t.id)}" style="display:none"><td colspan="5">${rincian}${pemesan}${htmlPembayaran(t)}</td></tr>`);
    });

    pasangQR(document.getElementById('tabelRiwayat'));
    $('#jmlPesanan').text(data.length);
    $('#jmlBelanja').text(rupiah(totalBelanja));
  }

  $('#filterTanggal').on('change', tampil);

  $('#resetFilter').on('click', () => {
    $('#filterTanggal').val('');
    tampil();
  });

  // Tombol Lihat: tampilkan atau sembunyikan rincian pesanan
  $('#tabelRiwayat').on('click', '.btn-detail', function () {
    $('#detail-' + $(this).data('id')).fadeToggle(150);
  });

  // Tombol "Saya sudah bayar" di rincian pesanan
  $('#tabelRiwayat').on('click', '.btn-bayar', function () {
    if (konfirmasiBayar(String($(this).data('id')))) {
      notif('Pembayaran dikonfirmasi. Terima kasih!');
      tampil();
      $('#detail-' + $(this).data('id')).show();
    }
  });

  // Tombol Batalkan: hapus pesanan dan kembalikan stok barang (Delete)
  $('#tabelRiwayat').on('click', '.btn-batal', function () {
    const id = String($(this).data('id'));
    konfirmasi('Batalkan pesanan ' + id + '? Stok barang akan dikembalikan.', () => {
      const trx = ambil(KEY_TRX);
      const target = trx.find(t => t.id === id);
      if (!target) return;

      const barang = ambil(KEY_BARANG);
      for (const i of target.items) {
        const b = barang.find(x => x.id === i.id);
        if (b) b.stok += i.qty;
      }
      simpan(KEY_BARANG, barang);
      simpan(KEY_TRX, trx.filter(t => t.id !== id));
      notif('Pesanan ' + id + ' dibatalkan, stok dikembalikan');
      tampil();
    });
  });

  tampil();
}


// HALAMAN KATALOG: kartu barang dengan pencarian, filter kategori, dan tombol + Keranjang
function halamanKatalog() {
  const barang = ambil(KEY_BARANG);
  const pilihKategori = document.getElementById('filterKategori');

  for (const k of Object.keys(IKON)) {
    pilihKategori.innerHTML += `<option>${esc(k)}</option>`;
  }

  const dariUrl = new URLSearchParams(location.search).get('kategori');
  if (dariUrl) pilihKategori.value = dariUrl;

  function tampil() {
    const kata = document.getElementById('cariKatalog').value.toLowerCase();
    const kat = pilihKategori.value;
    const data = barang.filter(b =>
      b.nama.toLowerCase().includes(kata) && (kat === '' || b.kategori === kat));
    const grid = document.getElementById('gridKatalog');

    if (data.length === 0) {
      grid.innerHTML = '<p class="kosong">Barang tidak ditemukan.</p>';
      return;
    }
    grid.innerHTML = data.map(b => {
      const tipis = b.stok <= BATAS_MENIPIS;
      return `<article class="kartu${b.stok === 0 ? ' habis' : ''}">${gambarBarang(b, 'gambar-besar')}
        <div class="isi"><h3>${esc(b.nama)}</h3><p class="kat">${esc(b.kategori)}</p>
        <p class="harga">${rupiah(b.harga)}</p>
        <span class="badge ${tipis ? 'tipis' : 'aman'}">${b.stok === 0 ? 'Habis' : 'Stok ' + b.stok}</span>
        <button class="kuning btn-beli" data-id="${b.id}" ${b.stok === 0 ? 'disabled' : ''}>+ Keranjang</button></div></article>`;
    }).join('');
    pasangFallback(grid);
  }

  document.getElementById('gridKatalog').addEventListener('click', e => {
    const tombol = e.target.closest('.btn-beli');
    if (!tombol) return;
    const pesan = tambahKeKeranjang(Number(tombol.dataset.id), 1);
    notif(pesan || 'Ditambahkan ke keranjang. Buka menu Keranjang untuk checkout.', !!pesan);
  });

  document.getElementById('cariKatalog').addEventListener('input', tampil);
  pilihKategori.addEventListener('change', tampil);

  tampil();
}


// HALAMAN BERANDA: profil toko, kategori, stok terbatas, produk terlaris
function halamanBeranda() {
  const barang = ambil(KEY_BARANG);
  const trx = ambil(KEY_TRX);

  const terjual = {};
  let totalTerjual = 0;
  for (const t of trx) {
    for (const i of t.items) {
      terjual[i.id] = (terjual[i.id] || 0) + i.qty;
      totalTerjual += i.qty;
    }
  }
  document.getElementById('infoToko').textContent =
    barang.length + ' produk | ' + totalTerjual + ' terjual';

  function tileKategori(k) {
    return `<a class="kat-tile" href="katalog.html?kategori=${encodeURIComponent(k)}">
      <span class="kat-ikon">${IKON[k]}</span>${esc(k)}</a>`;
  }
  document.getElementById('kategoriToko').innerHTML =
    Object.keys(IKON).map(tileKategori).join('');

  const terbatas = barang.filter(b => b.stok > 0 && b.stok <= BATAS_MENIPIS)
    .sort((a, b) => a.stok - b.stok).slice(0, 3);
  document.getElementById('stokTerbatas').innerHTML = terbatas.length === 0
    ? '<p class="kosong">Semua stok aman.</p>'
    : terbatas.map(b => `<div class="terbatas">${gambarBarang(b, 'gambar-sedang')}
        <div class="info"><strong>${esc(b.nama)}</strong>
          <p class="harga-teks">${rupiah(b.harga)}</p><small>Sisa ${b.stok}</small>
          <div class="bar"><div class="isi-bar tipis" style="width:${b.stok / BATAS_MENIPIS * 100}%"></div></div></div>
        <a class="tombol kuning" href="katalog.html">Lihat</a></div>`).join('');

  const urut = barang.slice()
    .sort((a, b) => (terjual[b.id] || 0) - (terjual[a.id] || 0))
    .slice(0, 6);
  document.getElementById('terlaris').innerHTML = urut.length === 0
    ? '<p class="kosong">Belum ada produk.</p>'
    : urut.map((b, i) => {
        const n = terjual[b.id] || 0;
        return `<a class="kartu kartu-h" href="katalog.html">
          ${i < 3 ? `<span class="top">TOP ${i + 1}</span>` : ''}
          ${gambarBarang(b, 'gambar-besar')}
          <div class="isi"><p class="nama">${esc(b.nama)}</p>
          <div class="baris-harga"><p class="harga">${rupiah(b.harga)}</p><small>${n} terjual</small></div></div></a>`;
      }).join('');

  pasangFallback(document.querySelector('main'));
}