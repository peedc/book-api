CREATE TABLE `menus` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `shop` VARCHAR(60) NOT NULL,
    `category` VARCHAR(30) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `spicyLevel` INTEGER NOT NULL,
 
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `menus` (`id`, `name`, `shop`, `category`, `price`, `spicyLevel`) VALUES
    (1, 'ข้าวกะเพราไก่', 'ครัวป้าแดง', 'rice', 55.00, 3),
    (2, 'ข้าวผัดหมู', 'ครัวป้าแดง', 'rice', 50.00, 1),
    (3, 'ผัดไทยกุ้งสด', 'เส้นสุข', 'noodle', 75.00, 2),
    (4, 'ก๋วยเตี๋ยวเรือ', 'เส้นสุข', 'noodle', 60.00, 3),
    (5, 'ชาไทยเย็น', 'มุมเครื่องดื่ม', 'drink', 35.00, 0),
    (6, 'กาแฟเย็น', 'มุมเครื่องดื่ม', 'drink', 45.00, 0),
    (7, 'บัวลอย', 'หวานใจ', 'dessert', 40.00, 0),
    (8, 'ลอดช่อง', 'หวานใจ', 'dessert', 30.00, 0),
    (9, 'ข้าวมันไก่', 'ครัวคุณนิด', 'rice', 60.00, 1),
    (10, 'ราดหน้าหมู', 'เส้นสุข', 'noodle', 65.00, 0);
