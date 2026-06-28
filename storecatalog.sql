-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: יוני 28, 2026 בזמן 02:51 AM
-- גרסת שרת: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `price_comparison`
--

-- --------------------------------------------------------

--
-- מבנה טבלה עבור טבלה `storecatalog`
--

CREATE TABLE `storecatalog` (
  `id` int(11) NOT NULL,
  `storeId` varchar(50) NOT NULL,
  `productId` varchar(50) NOT NULL,
  `price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- הוצאת מידע עבור טבלה `storecatalog`
--

INSERT INTO `storecatalog` (`id`, `storeId`, `productId`, `price`) VALUES
(1, 's1', 'tomato', 12.90),
(2, 's1', 'cucumber', 7.90),
(3, 's1', 'pepper', 16.90),
(4, 's1', 'onion', 6.90),
(5, 's1', 'potato', 5.90),
(6, 's1', 'lemon', 11.90),
(7, 's1', 'apple', 14.90),
(8, 's1', 'banana', 10.90),
(9, 's1', 'avocado', 34.90),
(10, 's1', 'lettuce', 8.50),
(11, 's1', 'strawberry', 39.90),
(12, 's2', 'tomato', 11.50),
(13, 's2', 'cucumber', 6.90),
(14, 's2', 'pepper', 15.90),
(15, 's2', 'onion', 6.20),
(16, 's2', 'potato', 5.50),
(17, 's2', 'lemon', 10.90),
(18, 's2', 'apple', 13.90),
(19, 's2', 'banana', 9.90),
(20, 's2', 'avocado', 33.90),
(21, 's2', 'lettuce', 7.90),
(22, 's3', 'tomato', 9.90),
(23, 's3', 'cucumber', 5.90),
(24, 's3', 'onion', 5.80),
(25, 's3', 'potato', 4.90),
(26, 's3', 'lemon', 9.90),
(27, 's3', 'apple', 12.90),
(28, 's3', 'banana', 8.90),
(29, 's3', 'lettuce', 6.90),
(30, 's4', 'apple', 16.90),
(31, 's4', 'banana', 11.90),
(32, 's4', 'avocado', 36.90),
(33, 's4', 'strawberry', 42.90),
(34, 's4', 'lemon', 12.90),
(35, 's5', 'tomato', 10.90),
(36, 's5', 'cucumber', 6.40),
(37, 's5', 'pepper', 16.20),
(38, 's5', 'onion', 6.00),
(39, 's5', 'potato', 5.20),
(40, 's5', 'lemon', 10.20),
(41, 's5', 'apple', 13.20),
(42, 's5', 'banana', 9.40),
(43, 's5', 'avocado', 32.50),
(44, 's5', 'garlic', 22.00);

--
-- Indexes for dumped tables
--

--
-- אינדקסים לטבלה `storecatalog`
--
ALTER TABLE `storecatalog`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `storecatalog`
--
ALTER TABLE `storecatalog`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
