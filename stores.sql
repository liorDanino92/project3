-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: יוני 28, 2026 בזמן 02:50 AM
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
-- מבנה טבלה עבור טבלה `stores`
--

CREATE TABLE `stores` (
  `id` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `quality` varchar(20) NOT NULL,
  `minOrder` decimal(10,2) NOT NULL,
  `deliveryFee` decimal(10,2) NOT NULL,
  `areas` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- הוצאת מידע עבור טבלה `stores`
--

INSERT INTO `stores` (`id`, `name`, `quality`, `minOrder`, `deliveryFee`, `areas`) VALUES
('s1', 'ירק פרימיום', 'פרימיום', 160.00, 25.00, 'תל אביב,הרצליה,רמת גן,גבעתיים'),
('s2', 'השדה המובחר', 'מובחר', 120.00, 29.00, 'חיפה,קריות,נהריה,עכו'),
('s3', 'ירקות בזול', 'מוזל', 90.00, 35.00, 'באר שבע,אשקלון,אשדוד'),
('s4', 'פירות גורמה', 'פרימיום', 200.00, 19.00, 'תל אביב,רמת השרון,כפר סבא'),
('s5', 'מבחר יומי', 'מובחר', 110.00, 32.00, 'ירושלים,מודיעין,בית שמש');

--
-- Indexes for dumped tables
--

--
-- אינדקסים לטבלה `stores`
--
ALTER TABLE `stores`
  ADD PRIMARY KEY (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
