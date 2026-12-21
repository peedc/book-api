export const menuCategories = ['rice', 'noodle', 'drink', 'dessert'] as const;
export type MenuCategory = (typeof menuCategories)[number];

export type Menu = {
  id: number;
  name: string;
  shop: string;
  sku: string;
  category: string;
  price: number;
  spicyLevel: number;
};

export const menus: Menu[] = [
  { id: 1, name: 'ข้าวกะเพราไก่', shop: 'ครัวป้าแดง', sku: 'MENU-0000000001', category: 'rice', price: 55, spicyLevel: 3 },
  { id: 2, name: 'ข้าวผัดหมู', shop: 'ครัวป้าแดง', sku: 'MENU-0000000002', category: 'rice', price: 50, spicyLevel: 1 },
  { id: 3, name: 'ผัดไทยกุ้งสด', shop: 'เส้นสุข', sku: 'MENU-0000000003', category: 'noodle', price: 75, spicyLevel: 2 },
  { id: 4, name: 'ก๋วยเตี๋ยวเรือ', shop: 'เส้นสุข', sku: 'MENU-0000000004', category: 'noodle', price: 60, spicyLevel: 3 },
  { id: 5, name: 'ชาไทยเย็น', shop: 'มุมเครื่องดื่ม', sku: 'MENU-0000000005', category: 'drink', price: 35, spicyLevel: 0 },
  { id: 6, name: 'กาแฟเย็น', shop: 'มุมเครื่องดื่ม', sku: 'MENU-0000000006', category: 'drink', price: 45, spicyLevel: 0 },
  { id: 7, name: 'บัวลอย', shop: 'หวานใจ', sku: 'MENU-0000000007', category: 'dessert', price: 40, spicyLevel: 0 },
  { id: 8, name: 'ลอดช่อง', shop: 'หวานใจ', sku: 'MENU-0000000008', category: 'dessert', price: 30, spicyLevel: 0 },
  { id: 9, name: 'ข้าวมันไก่', shop: 'ครัวคุณนิด', sku: 'MENU-0000000009', category: 'rice', price: 60, spicyLevel: 1 },
  { id: 10, name: 'ราดหน้าหมู', shop: 'เส้นสุข', sku: 'MENU-0000000010', category: 'noodle', price: 65, spicyLevel: 0 },
];
