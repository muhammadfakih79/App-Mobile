<?php
$host = "localhost";
$user = "root";
$pass = "";
$db   = "db_kielshopping";

$koneksi = mysqli_connect($host, $user, $pass, $db);
if (!$koneksi) {
    die(json_encode(array("status" => "error", "message" => "Koneksi database gagal")));
}
?>
