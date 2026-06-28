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
-- מבנה טבלה עבור טבלה `products`
--

CREATE TABLE `products` (
  `id` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `unit` varchar(20) DEFAULT NULL,
  `category` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- הוצאת מידע עבור טבלה `products`
--

INSERT INTO `products` (`id`, `name`, `unit`, `category`) VALUES
('apple', 'תפוח', 'ק\"ג', 'פירות'),
('avocado', 'אבוקדו', 'ק\"ג', 'פירות'),
('banana', 'בננה', 'ק\"ג', 'פירות'),
('cucumber', 'מלפפון', 'ק\"ג', 'ירקות'),
('garlic', 'שום', 'ק\"ג', 'מיוחדים'),
('lemon', 'לימון', 'ק\"ג', 'פירות'),
('lettuce', 'חסה', 'יח\'', 'ירק'),
('onion', 'בצל', 'ק\"ג', 'ירקות'),
('pepper', 'פלפל אדום', 'ק\"ג', 'ירקות'),
('potato', 'תפוח אדמה', 'ק\"ג', 'ירקות'),
('strawberry', 'תות שדה', 'ק\"ג', 'פירות'),
('tomato', 'עגבניות', 'ק\"ג', 'ירקות');

--
-- Indexes for dumped tables
--

--
-- אינדקסים לטבלה `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
