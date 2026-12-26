<?php
header("Content-Type: application/json");
include "koneksi.php";

$id     = mysqli_real_escape_string($koneksi, $_POST['id'] ?? '');
$status = mysqli_real_escape_string($koneksi, $_POST['status_pembayaran'] ?? 'Sudah Dibayar');

if (!empty($id)) {
    $query = mysqli_query($koneksi, "UPDATE pesanan SET status_pembayaran = '$status' WHERE id = '$id'");

    if ($query) {
        echo json_encode(array("status" => "success", "message" => "Status pembayaran diperbarui"));
    } else {
        echo json_encode(array("status" => "error", "message" => "Gagal memperbarui status"));
    }
} else {
    echo json_encode(array("status" => "error", "message" => "ID pesanan tidak valid"));
}
?>