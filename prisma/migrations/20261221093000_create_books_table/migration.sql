CREATE TABLE `books` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(150) NOT NULL,
    `author` VARCHAR(100) NOT NULL,
    `category` VARCHAR(30) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `year` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `books` (`id`, `title`, `author`, `category`, `price`, `year`) VALUES
    (1, 'สถาปัตยกรรมคอมพิวเตอร์', 'ธนกฤต วงศ์เรือง', 'hardware', 320.00, 2562),
    (2, 'ระบบปฏิบัติการสมัยใหม่', 'ปวีณา สุขเจริญ', 'system', 450.00, 2563),
    (3, 'โครงสร้างข้อมูลและอัลกอริทึม', 'ธนกฤต วงศ์เรือง', 'programming', 390.00, 2564),
    (4, 'ระบบฐานข้อมูลเชิงสัมพันธ์', 'อนุชา พรหมมา', 'database', 410.00, 2561),
    (5, 'เครือข่ายคอมพิวเตอร์เบื้องต้น', 'ปวีณา สุขเจริญ', 'network', 350.00, 2565),
    (6, 'การเขียนโปรแกรมเชิงวัตถุ', 'สิรินทร์ ใจงาม', 'programming', 300.00, 2563),
    (7, 'ความมั่นคงของระบบสารสนเทศ', 'อนุชา พรหมมา', 'security', 480.00, 2566),
    (8, 'การพัฒนาเว็บแอปพลิเคชัน', 'สิรินทร์ ใจงาม', 'programming', 420.00, 2566),
    (9, 'ปัญญาประดิษฐ์เบื้องต้น', 'ธนกฤต วงศ์เรือง', 'ai', 520.00, 2567),
    (10, 'การจัดการฐานข้อมูลไม่มีโครงสร้าง', 'อนุชา พรหมมา', 'database', 460.00, 2567);
