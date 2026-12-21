UPDATE `menus`
SET `sku` = CONCAT('MENU-', LPAD(`id`, 10, '0'))
WHERE `sku` IS NULL;

ALTER TABLE `menus` MODIFY `sku` VARCHAR(20) NOT NULL;
