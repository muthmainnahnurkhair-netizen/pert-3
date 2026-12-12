// Kunci penyimpanan di localStorage
const STORAGE_KEY = 'mymoney_transactions';

// Mengambil elemen-elemen DOM yang dibutuhkan
const form = document.getElementById('transaction-form');
const keteranganInput = document.getElementById('keterangan');
const nominalInput = document.getElementById('nominal');
const jenisInput = document.getElementById('jenis');
const tanggalInput = document.getElementById('tanggal');

const totalPemasukanEl = document.getElementById('total-pemasukan');
const totalPengeluaranEl = document.getElementById('total-pengeluaran');
const sisaSaldoEl = document.getElementById('sisa-saldo');
const transactionListEl = document.getElementById('transaction-list');
const emptyStateEl = document.getElementById('empty-state');

// Memuat data transaksi dari localStorage (atau array kosong jika belum ada)
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Fungsi untuk mengatur tanggal hari ini secara otomatis pada input tanggal
function setDefaultDate() {
  const today = new Date().toISOString().split('T')[0];
  tanggalInput.value = today;
}

// Fungsi untuk memformat angka ke format mata uang Rupiah
function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(angka);
}

// Fungsi untuk menyimpan data ke localStorage browser
function saveToLocalStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// Fungsi untuk menghitung dan memperbarui tampilan ringkasan saldo
function updateSummary() {
  let pemasukan = 0;
  let pengeluaran = 0;

  transactions.forEach(item => {
    if (item.jenis === 'pemasukan') {
      pemasukan += item.nominal;
    } else {
      pengeluaran += item.nominal;
    }
  });

  const saldo = pemasukan - pengeluaran;

  totalPemasukanEl.textContent = formatRupiah(pemasukan);
  totalPengeluaranEl.textContent = formatRupiah(pengeluaran);
  sisaSaldoEl.textContent = formatRupiah(saldo);
}

// Fungsi untuk menampilkan daftar riwayat transaksi ke dalam tabel
function renderTransactions() {
  // Bersihkan isi tabel sebelum render ulang
  transactionListEl.innerHTML = '';

  // Tampilkan atau sembunyikan pesan jika data kosong
  if (transactions.length === 0) {
    emptyStateEl.style.display = 'block';
  } else {
    emptyStateEl.style.display = 'none';
  }

  // Urutkan transaksi dari yang terbaru (berdasarkan tanggal)
  const sortedTransactions = [...transactions].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

  sortedTransactions.forEach(item => {
    const tr = document.createElement('tr');

    // Tentukan tanda (+ atau -) dan warna nominal berdasarkan jenis transaksi
    const isPemasukan = item.jenis === 'pemasukan';
    const sign = isPemasukan ? '+' : '-';
    const colorClass = isPemasukan ? 'income' : 'expense';

    // Mencegah celah keamanan XSS pada teks keterangan
    const tdTanggal = document.createElement('td');
    tdTanggal.textContent = item.tanggal;

    const tdKeterangan = document.createElement('td');
    tdKeterangan.textContent = item.keterangan;

    const tdNominal = document.createElement('td');
    tdNominal.className = colorClass;
    tdNominal.style.fontWeight = '600';
    tdNominal.textContent = `${sign} ${formatRupiah(item.nominal)}`;

    const tdAksi = document.createElement('td');
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Hapus';
    deleteBtn.onclick = () => deleteTransaction(item.id);
    tdAksi.appendChild(deleteBtn);

    tr.append(tdTanggal, tdKeterangan, tdNominal, tdAksi);
    transactionListEl.appendChild(tr);
  });
}

// Fungsi untuk menambah transaksi baru saat formulir dikirim
function addTransaction(e) {
  e.preventDefault();

  const keterangan = keteranganInput.value.trim();
  const nominal = parseFloat(nominalInput.value);
  const jenis = jenisInput.value;
  const tanggal = tanggalInput.value;

  // Validasi input sederhana
  if (!keterangan || isNaN(nominal) || nominal <= 0 || !tanggal) {
    alert('Mohon lengkapi semua data dengan benar.');
    return;
  }

  // Buat objek transaksi baru dengan ID unik menggunakan timestamp
  const newTransaction = {
    id: Date.now(),
    keterangan,
    nominal,
    jenis,
    tanggal
  };

  // Tambahkan ke array, simpan, dan perbarui tampilan
  transactions.push(newTransaction);
  saveToLocalStorage();
  updateSummary();
  renderTransactions();

  // Reset formulir dan kembalikan tanggal ke hari ini
  form.reset();
  setDefaultDate();
}

// Fungsi untuk menghapus transaksi berdasarkan ID
function deleteTransaction(id) {
  transactions = transactions.filter(item => item.id !== id);
  saveToLocalStorage();
  updateSummary();
  renderTransactions();
}

// Event listener saat formulir di-submit
form.addEventListener('submit', addTransaction);

// Inisialisasi aplikasi saat halaman pertama kali dibuka
setDefaultDate();
updateSummary();
renderTransactions();