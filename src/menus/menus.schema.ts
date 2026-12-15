import { z } from 'zod';
import { menuCategories } from './menus.data.js';

const MenuFieldsSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  shop: z.string().trim().min(1).max(60),
  category: z.enum(menuCategories),
  price: z.number().int().min(10).max(500),
  spicyLevel: z.number().int().min(0).max(5),
});

function hasValidSpicyLevel(menu: { category?: string; spicyLevel?: number }) {
  return !(
    (menu.category === 'drink' || menu.category === 'dessert') &&
    menu.spicyLevel !== undefined &&
    menu.spicyLevel !== 0
  );
}

export const CreateMenuSchema = MenuFieldsSchema.refine(hasValidSpicyLevel, {
  path: ['spicyLevel'],
  message: 'เครื่องดื่มและของหวานต้องมี spicyLevel เป็น 0',
});

export const UpdateMenuSchema = MenuFieldsSchema.partial()
  .strict()
  .refine((menu) => Object.keys(menu).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(hasValidSpicyLevel, {
    path: ['spicyLevel'],
    message: 'เครื่องดื่มและของหวานต้องมี spicyLevel เป็น 0',
  });

const QueryIntegerSchema = z
  .string()
  .regex(/^\d+$/, 'ต้องเป็นจำนวนเต็ม')
  .transform(Number)
  .pipe(z.number().int());

export const MenuQuerySchema = z.strictObject({
  category: z.enum(menuCategories).optional(),
  shop: z.string().trim().min(1).max(60).optional(),
  maxPrice: QueryIntegerSchema.pipe(z.number().min(0)).optional(),
  page: QueryIntegerSchema.pipe(z.number().min(1)).default(1),
  limit: QueryIntegerSchema.pipe(z.number().min(1).max(50)).default(10),
});

export const SearchMenusSchema = z.strictObject({
  q: z.string().trim().min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type MenuQueryDto = z.infer<typeof MenuQuerySchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;
