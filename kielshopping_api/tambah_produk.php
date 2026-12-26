<?php
header("Content-Type: application/json");
include "koneksi.php";

$nama_produk = $_POST['nama_produk'] ?? '';
$harga       = $_POST['harga'] ?? '';
$kategori    = $_POST['kategori'] ?? '';
$ukuran      = $_POST['ukuran'] ?? '';

if (!empty($nama_produk) && !empty($harga)) {
    $query = mysqli_query($koneksi, "INSERT INTO produk (nama_produk, harga, kategori, ukuran) VALUES ('$nama_produk', '$harga', '$kategori', '$ukuran')");
    
    if ($query) {
        echo json_encode(array("status" => "success", "message" => "Produk berhasil ditambahkan"));
    } else {
        echo json_encode(array("status" => "error", "message" => "Gagal menambah produk"));
    }
} else {
    echo json_encode(array("status" => "error", "message" => "Data tidak boleh kosong"));
}
?>