<?php
header("Content-Type: application/json");
include "koneksi.php";

$id = $_POST['id'] ?? '';

if (!empty($id)) {
    $query = mysqli_query($koneksi, "DELETE FROM produk WHERE id = '$id'");
    
    if ($query) {
        echo json_encode(array("status" => "success", "message" => "Produk berhasil dihapus"));
    } else {
        echo json_encode(array("status" => "error", "message" => "Gagal menghapus produk"));
    }
} else {
    echo json_encode(array("status" => "error", "message" => "ID tidak valid"));
}
?>