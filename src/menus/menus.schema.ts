import { z } from 'zod';

const MenuFieldsSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  shop: z.string().trim().min(1).max(60),
  sku: z.string().trim().min(1).max(20),
  category: z.string().trim().min(1).max(30),
  price: z.number()
    .min(0, 'price ต้องไม่ติดลบ')
    .refine(
      (price) => Number(price.toFixed(2)) === price,
      'price ต้องมีทศนิยมไม่เกิน 2 ตำแหน่ง',
    ),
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

const QueryPriceSchema = z
  .string()
  .regex(/^\d+(?:\.\d{1,2})?$/, 'price ต้องเป็นจำนวนเงินที่มีทศนิยมไม่เกิน 2 ตำแหน่ง')
  .transform(Number)
  .pipe(z.number().min(0));

export const MenuQuerySchema = z.strictObject({
  category: z.string().trim().min(1).max(30).optional(),
  shop: z.string().trim().min(1).max(60).optional(),
  maxPrice: QueryPriceSchema.optional(),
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
