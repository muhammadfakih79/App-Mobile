<?php
header("Content-Type: application/json");
include "koneksi.php";

$username_pembeli  = mysqli_real_escape_string($koneksi, $_POST['username_pembeli'] ?? '');
$nama_penerima     = mysqli_real_escape_string($koneksi, $_POST['nama_penerima'] ?? '');
$no_hp             = mysqli_real_escape_string($koneksi, $_POST['no_hp'] ?? '');
$alamat            = mysqli_real_escape_string($koneksi, $_POST['alamat'] ?? '');
$nama_produk       = mysqli_real_escape_string($koneksi, $_POST['nama_produk'] ?? '');
$harga             = mysqli_real_escape_string($koneksi, $_POST['harga'] ?? '');
$catatan           = mysqli_real_escape_string($koneksi, $_POST['catatan'] ?? '');
$metode_pembayaran = mysqli_real_escape_string($koneksi, $_POST['metode_pembayaran'] ?? '');

if (!empty($nama_penerima) && !empty($alamat) && !empty($nama_produk)) {
    $query = mysqli_query($koneksi, "INSERT INTO pesanan (username_pembeli, nama_penerima, no_hp, alamat, nama_produk, harga, catatan, metode_pembayaran, status_pembayaran) VALUES ('$username_pembeli', '$nama_penerima', '$no_hp', '$alamat', '$nama_produk', '$harga', '$catatan', '$metode_pembayaran', 'Belum Dibayar')");

    if ($query) {
        echo json_encode(array("status" => "success", "message" => "Pesanan berhasil disimpan ke database"));
    } else {
        echo json_encode(array("status" => "error", "message" => "Gagal menyimpan pesanan"));
    }
} else {
    echo json_encode(array("status" => "error", "message" => "Data pembeli tidak lengkap"));
}
?>