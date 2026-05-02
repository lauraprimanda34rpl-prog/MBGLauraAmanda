// =============================================
//  GOOGLE APPS SCRIPT - SISTEM MBG
//  Salin kode ini ke Google Apps Script Editor
//  SEMUA request pakai GET + JSONP (bukan POST)
//  karena URL /a/macros/ tidak support CORS
// =============================================

const SPREADSHEET_ID = "1LIeGs7w1-vpq0CccIY1-04RTWzFMkFVddz6QXEl13s4";
const SHEET_NAME     = "MBG 1";

// ===== doGet =====
// Semua request (getData, addData, updateStatus) masuk lewat sini
function doGet(e) {
  try {
    const p        = e.parameter;
    const action   = p.action   || "getData";
    const callback = p.callback || null;

    let result;

    if (action === "getData") {
      result = getDataResult();

    } else if (action === "addData") {
      result = addDataResult(p);

    } else if (action === "updateStatus") {
      result = updateStatusResult(p);

    } else {
      result = { status: "error", message: "Action tidak dikenal: " + action };
    }

    // Kembalikan sebagai JSONP jika ada callback
    if (callback) {
      return ContentService
        .createTextOutput(callback + "(" + JSON.stringify(result) + ")")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }

    // Kembalikan JSON biasa
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    const errResult = { status: "error", message: err.toString() };
    const cb = (e.parameter || {}).callback;
    if (cb) {
      return ContentService
        .createTextOutput(cb + "(" + JSON.stringify(errResult) + ")")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService
      .createTextOutput(JSON.stringify(errResult))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ===== Ambil semua data =====
function getDataResult() {
  const sheet   = getSheet();
  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) return { status: "success", data: [] };

  const values = sheet.getRange(2, 1, lastRow - 1, 5).getValues();

  const data = values.map(function(row) {
    var tanggal = row[4];
    var tanggalStr = "";
    if (tanggal instanceof Date) {
      var y = tanggal.getFullYear();
      var m = String(tanggal.getMonth() + 1).padStart(2, "0");
      var d = String(tanggal.getDate()).padStart(2, "0");
      tanggalStr = y + "-" + m + "-" + d;
    } else {
      tanggalStr = String(tanggal);
    }
    return [row[0], row[1], row[2], row[3], tanggalStr];
  });

  return { status: "success", data: data };
}

// ===== Tambah data baru =====
function addDataResult(p) {
  if (!p.namaKelas || !p.jumlahSiswa || !p.jumlahPorsi || !p.tanggal) {
    return { status: "error", message: "Data tidak lengkap" };
  }

  const sheet = getSheet();
  sheet.appendRow([
    p.namaKelas,
    Number(p.jumlahSiswa),
    Number(p.jumlahPorsi),
    p.status || "Belum",
    new Date(p.tanggal)
  ]);

  return { status: "success", message: "Data berhasil ditambahkan" };
}

// ===== Update status =====
function updateStatusResult(p) {
  const rowIndex = Number(p.rowIndex);
  const status   = p.status || "Sudah";

  if (!rowIndex || rowIndex < 2) {
    return { status: "error", message: "Row index tidak valid" };
  }

  const sheet = getSheet();
  sheet.getRange(rowIndex, 4).setValue(status);

  return { status: "success", message: "Status berhasil diubah" };
}

// ===== Helper: ambil/buat sheet =====
function getSheet() {
  const ss  = SpreadsheetApp.openById("1LIeGs7w1-vpq0CccIY1-04RTWzFMkFVddz6QXEl13s4");
  var sheet = ss.getSheetByName("MBG 1");

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["Nama Kelas", "Jumlah Siswa", "Jumlah Porsi MBG", "Status Distribusi", "Tanggal Distribusi"]);
    var header = sheet.getRange(1, 1, 1, 5);
    header.setFontWeight("bold");
    header.setBackground("#f8bbd0");
  }

  return sheet;
}
