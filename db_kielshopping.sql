-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 26, 2026 at 09:26 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_kielshopping`
--

-- --------------------------------------------------------

--
-- Table structure for table `pesanan`
--

CREATE TABLE `pesanan` (
  `id` int(11) NOT NULL,
  `username_pembeli` varchar(50) DEFAULT NULL,
  `nama_penerima` varchar(100) DEFAULT NULL,
  `no_hp` varchar(25) DEFAULT NULL,
  `alamat` text DEFAULT NULL,
  `nama_produk` varchar(100) DEFAULT NULL,
  `harga` varchar(50) DEFAULT NULL,
  `catatan` varchar(255) DEFAULT NULL,
  `metode_pembayaran` varchar(50) DEFAULT NULL,
  `status_pembayaran` varchar(30) DEFAULT 'Belum Dibayar',
  `waktu_pesan` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pesanan`
--

INSERT INTO `pesanan` (`id`, `username_pembeli`, `nama_penerima`, `no_hp`, `alamat`, `nama_produk`, `harga`, `catatan`, `metode_pembayaran`, `status_pembayaran`, `waktu_pesan`) VALUES
(1, 'Dendy ', 'Dedy', '084564876', 'Surabaya ', 'Parfum Vanila', '150.000', '50 ml', 'QRIS Nasional (Instan)', 'Sudah Dibayar', '2026-11-12 17:44:16'),
(2, 'Fakih', 'Fakih', '08565598588558', 'Beciro', 'Sepatu Sneaker Casual', 'Rp 150.000', '42', 'QRIS Nasional (Instan)', 'Sudah Dibayar', '2026-12-26 07:25:15'),
(3, 'Fakih', 'Fakih', '08565598588558', 'Beciro', 'Sepatu Sneaker Casual', 'Rp 150.000', '43', 'QRIS Nasional (Instan)', 'Sudah Dibayar', '2026-12-26 07:29:32');

-- --------------------------------------------------------

--
-- Table structure for table `produk`
--

CREATE TABLE `produk` (
  `id` int(11) NOT NULL,
  `nama_produk` varchar(100) NOT NULL,
  `harga` varchar(50) NOT NULL,
  `kategori` varchar(50) NOT NULL,
  `ukuran` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `produk`
--

INSERT INTO `produk` (`id`, `nama_produk`, `harga`, `kategori`, `ukuran`) VALUES
(1, 'Sepatu Sneaker Casual', 'Rp 150.000', 'Sepatu Pria/Wanita', '40 - 43'),
(2, 'Kaos Polos Cotton Combed', 'Rp 65.000', 'Pakaian Atasan', 'S, M, L, XL'),
(3, 'Sepatu Running Sport', 'Rp 220.000', 'Sepatu Olahraga', '39 - 42'),
(4, 'Parfum Vanila', '150.000', 'Parfum Pria - Wanita', '30-100 ml');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `produk`
--
ALTER TABLE `produk`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `pesanan`
--
ALTER TABLE `pesanan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `produk`
--
ALTER TABLE `produk`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
