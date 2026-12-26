<?php
header("Content-Type: application/json");
include "koneksi.php";

$query = mysqli_query($koneksi, "SELECT * FROM pesanan ORDER BY id DESC");
$data = array();

while ($row = mysqli_fetch_assoc($query)) {
    $data[] = $row;
}

echo json_encode($data);
?>