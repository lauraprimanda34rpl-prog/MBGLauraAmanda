// =============================================
//  SISTEM MBG - MAKANAN BERGIZI GRATIS
//  script.js
// =============================================

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzGVKEk3aENiQjvqHfrNEYJqe0pejd4mix2rMtf4p_UqCKbVPqOVC07DufsUWtR2See/exec";

// ===== STATE =====
let allData         = [];
let filteredData    = [];
let pendingRowIndex = null;

// ===== DOM =====
const form           = document.getElementById("mbgForm");
const tableBody      = document.getElementById("tableBody");
const loading        = document.getElementById("loading");
const tableWrapper   = document.getElementById("tableWrapper");
const emptyState     = document.getElementById("emptyState");
const searchInput    = document.getElementById("searchInput");
const filterStatus   = document.getElementById("filterStatus");
const filterTanggal  = document.getElementById("filterTanggal");
const toast          = document.getElementById("toast");
const toastMsg       = document.getElementById("toastMsg");
const toastIcon      = document.getElementById("toastIcon");
const modalOverlay   = document.getElementById("modalOverlay");
const modalConfirm   = document.getElementById("modalConfirm");
const modalCancel    = document.getElementById("modalCancel");
const modalText      = document.getElementById("modalText");
const btnSubmit      = document.getElementById("btnSubmit");
const btnReset       = document.getElementById("btnReset");
const btnRefresh     = document.getElementById("btnRefresh");
const btnClearFilter = document.getElementById("btnClearFilter");
const toggleForm     = document.getElementById("toggleForm");
const formBody       = document.getElementById("formBody");
const toggleIcon     = document.getElementById("toggleIcon");

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  setTodayDate();
  showHeaderDate();
  loadData();
  setupEventListeners();
});

function setTodayDate() {
  document.getElementById("tanggal").value = new Date().toISOString().split("T")[0];
}

function showHeaderDate() {
  document.getElementById("headerDate").textContent = new Date().toLocaleDateString("id-ID", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
  form.addEventListener("submit", handleSubmit);
  btnReset.addEventListener("click", () => { form.reset(); setTodayDate(); });
  btnRefresh.addEventListener("click", () => { loadData(); });

  toggleForm.addEventListener("click", () => {
    formBody.classList.toggle("collapsed");
    toggleIcon.className = formBody.classList.contains("collapsed")
      ? "fas fa-chevron-down" : "fas fa-chevron-up";
  });

  searchInput.addEventListener("input", applyFilter);
  filterStatus.addEventListener("change", applyFilter);
  filterTanggal.addEventListener("change", applyFilter);

  btnClearFilter.addEventListener("click", () => {
    searchInput.value = "";
    filterStatus.value = "";
    filterTanggal.value = "";
    applyFilter();
  });

  modalCancel.addEventListener("click", closeModal);
  modalConfirm.addEventListener("click", confirmUpdateStatus);
  modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) closeModal(); });
}

// ===== LOAD DATA =====
// Pakai fetch biasa — URL sudah terbukti bisa diakses publik
async function loadData() {
  showLoading(true);
  try {
    const res = await fetch(`${APPS_SCRIPT_URL}?action=getData`);
    const json = await res.json();

    if (json.status !== "success") throw new Error(json.message);

    allData = (json.data || []).map((row, i) => ({
      rowIndex    : i + 2,
      namaKelas   : String(row[0] || ""),
      jumlahSiswa : Number(row[1]) || 0,
      jumlahPorsi : Number(row[2]) || 0,
      status      : String(row[3] || "Belum"),
      tanggal     : String(row[4] || "")
    }));

    applyFilter();
    updateDashboard();
    showToast("Data berhasil dimuat", "success");

  } catch (err) {
    console.error("loadData error:", err);
    showToast("Gagal memuat data: " + err.message, "error");
  } finally {
    showLoading(false);
  }
}

// ===== SUBMIT FORM =====
// Kirim data lewat GET request (append ke URL) karena POST kena CORS
async function handleSubmit(e) {
  e.preventDefault();

  const namaKelas   = document.getElementById("namaKelas").value.trim();
  const jumlahSiswa = document.getElementById("jumlahSiswa").value;
  const jumlahPorsi = document.getElementById("jumlahPorsi").value;
  const tanggal     = document.getElementById("tanggal").value;

  if (!namaKelas || !jumlahSiswa || !jumlahPorsi || !tanggal) {
    showToast("Harap isi semua field!", "error");
    return;
  }

  btnSubmit.disabled = true;
  btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menyimpan...';

  try {
    // Kirim lewat GET — semua parameter di URL
    const params = new URLSearchParams({
      action      : "addData",
      namaKelas,
      jumlahSiswa,
      jumlahPorsi,
      status      : "Belum",
      tanggal
    });

    const res  = await fetch(`${APPS_SCRIPT_URL}?${params.toString()}`);
    const json = await res.json();

    if (json.status === "success") {
      showToast("✅ Data berhasil disimpan ke Google Sheets!", "success");
      form.reset();
      setTodayDate();
      // Tunggu sebentar lalu reload data
      setTimeout(() => loadData(), 1000);
    } else {
      throw new Error(json.message || "Gagal menyimpan");
    }

  } catch (err) {
    console.error("submit error:", err);
    showToast("Gagal menyimpan: " + err.message, "error");
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = '<i class="fas fa-paper-plane"></i> Simpan Data';
  }
}

// ===== FILTER =====
function applyFilter() {
  const keyword = searchInput.value.toLowerCase().trim();
  const status  = filterStatus.value;
  const tanggal = filterTanggal.value;

  filteredData = allData.filter(row => {
    const matchKeyword = !keyword || row.namaKelas.toLowerCase().includes(keyword);
    const matchStatus  = !status  || row.status === status;
    const matchTanggal = !tanggal || row.tanggal === tanggal;
    return matchKeyword && matchStatus && matchTanggal;
  });

  renderTable();
  updateDataCount();
}

// ===== RENDER TABEL =====
function renderTable() {
  tableBody.innerHTML = "";

  if (filteredData.length === 0) {
    emptyState.style.display = "block";
    return;
  }
  emptyState.style.display = "none";

  filteredData.forEach((row, i) => {
    const isSudah = row.status === "Sudah";
    const tr = document.createElement("tr");
    tr.style.animation = `fadeInUp 0.3s ease ${i * 0.04}s both`;
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td><span class="badge-kelas">${escapeHtml(row.namaKelas)}</span></td>
      <td>${row.jumlahSiswa}</td>
      <td>${row.jumlahPorsi}</td>
      <td>${formatTanggal(row.tanggal)}</td>
      <td>
        <span class="badge-status ${isSudah ? "badge-sudah" : "badge-belum"}">
          <i class="fas ${isSudah ? "fa-check-circle" : "fa-clock"}"></i>
          ${row.status}
        </span>
      </td>
      <td>
        <button class="btn-status ${isSudah ? "done" : ""}"
          onclick="openModal(${row.rowIndex}, '${escapeHtml(row.namaKelas)}')"
          ${isSudah ? "disabled" : ""}
          title="${isSudah ? "Sudah menerima" : "Tandai sudah menerima"}">
          <i class="fas ${isSudah ? "fa-check" : "fa-edit"}"></i>
          ${isSudah ? "Selesai" : "Ubah Status"}
        </button>
      </td>`;
    tableBody.appendChild(tr);
  });
}

// ===== DASHBOARD =====
function updateDashboard() {
  animateNumber("totalKelas", allData.length);
  animateNumber("totalSudah", allData.filter(r => r.status === "Sudah").length);
  animateNumber("totalBelum", allData.filter(r => r.status === "Belum").length);
  animateNumber("totalPorsi", allData.reduce((s, r) => s + Number(r.jumlahPorsi), 0));
}

function animateNumber(id, target) {
  const el = document.getElementById(id);
  const start = parseInt(el.textContent) || 0;
  const t0 = performance.now();
  (function tick(now) {
    const p = Math.min((now - t0) / 600, 1);
    el.textContent = Math.round(start + (target - start) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}

function updateDataCount() {
  document.getElementById("dataCount").textContent = `${filteredData.length} data`;
}

// ===== MODAL =====
function openModal(rowIndex, namaKelas) {
  pendingRowIndex = rowIndex;
  modalText.innerHTML = `Tandai kelas <strong>${namaKelas}</strong> sebagai <strong>Sudah</strong> menerima MBG?`;
  modalOverlay.classList.add("active");
}

function closeModal() {
  modalOverlay.classList.remove("active");
  pendingRowIndex = null;
}

async function confirmUpdateStatus() {
  if (pendingRowIndex === null) return;
  const rowIndex = pendingRowIndex;
  closeModal();

  try {
    const params = new URLSearchParams({ action: "updateStatus", rowIndex, status: "Sudah" });
    const res  = await fetch(`${APPS_SCRIPT_URL}?${params.toString()}`);
    const json = await res.json();

    if (json.status === "success") {
      showToast("✅ Status berhasil diubah!", "success");
      setTimeout(() => loadData(), 800);
    } else {
      throw new Error(json.message);
    }

  } catch (err) {
    console.error("updateStatus error:", err);
    showToast("Gagal ubah status: " + err.message, "error");
  }
}

// ===== TOAST =====
let toastTimer = null;
function showToast(message, type = "success") {
  const icons = { success: "fa-check-circle", error: "fa-times-circle", info: "fa-info-circle" };
  toastMsg.textContent = message;
  toastIcon.className  = `fas ${icons[type] || icons.success}`;
  toast.className      = `toast ${type} show`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 4000);
}

// ===== LOADING =====
function showLoading(show) {
  loading.style.display      = show ? "flex" : "none";
  tableWrapper.style.display = show ? "none" : "block";
}

// ===== HELPERS =====
function formatTanggal(dateStr) {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("id-ID", {
      day: "numeric", month: "long", year: "numeric"
    });
  } catch { return dateStr; }
}

function escapeHtml(str) {
  const d = document.createElement("div");
  d.appendChild(document.createTextNode(String(str)));
  return d.innerHTML;
}
