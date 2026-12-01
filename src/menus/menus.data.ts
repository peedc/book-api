export const menuCategories = ['rice', 'noodle', 'drink', 'dessert'] as const;
export type MenuCategory = (typeof menuCategories)[number];

export type Menu = {
  id: number;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
};

export const menus: Menu[] = [
  { id: 1, name: 'ข้าวกะเพราไก่', shop: 'ครัวป้าแดง', category: 'rice', price: 55, spicyLevel: 3 },
  { id: 2, name: 'ข้าวผัดหมู', shop: 'ครัวป้าแดง', category: 'rice', price: 50, spicyLevel: 1 },
  { id: 3, name: 'ผัดไทยกุ้งสด', shop: 'เส้นสุข', category: 'noodle', price: 75, spicyLevel: 2 },
  { id: 4, name: 'ก๋วยเตี๋ยวเรือ', shop: 'เส้นสุข', category: 'noodle', price: 60, spicyLevel: 3 },
  { id: 5, name: 'ชาไทยเย็น', shop: 'มุมเครื่องดื่ม', category: 'drink', price: 35, spicyLevel: 0 },
  { id: 6, name: 'กาแฟเย็น', shop: 'มุมเครื่องดื่ม', category: 'drink', price: 45, spicyLevel: 0 },
  { id: 7, name: 'บัวลอย', shop: 'หวานใจ', category: 'dessert', price: 40, spicyLevel: 0 },
  { id: 8, name: 'ลอดช่อง', shop: 'หวานใจ', category: 'dessert', price: 30, spicyLevel: 0 },
  { id: 9, name: 'ข้าวมันไก่', shop: 'ครัวคุณนิด', category: 'rice', price: 60, spicyLevel: 1 },
  { id: 10, name: 'ราดหน้าหมู', shop: 'เส้นสุข', category: 'noodle', price: 65, spicyLevel: 0 },
];
