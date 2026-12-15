import { z } from 'zod';
import { equipmentStatuses, equipmentTypes } from './equipments.data.js';

const EquipmentFieldsSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  type: z.enum(equipmentTypes),
  status: z.enum(equipmentStatuses),
  pricePerDay: z.number().int().min(0).max(5000),
  year: z.number().int().min(2550).max(2569),
});

function hasValidRepairPrice(equipment: {
  status?: string;
  pricePerDay?: number;
}) {
  return !(
    equipment.status === 'repair' &&
    equipment.pricePerDay !== undefined &&
    equipment.pricePerDay !== 0
  );
}

export const CreateEquipmentSchema = EquipmentFieldsSchema.refine(
  hasValidRepairPrice,
  {
    path: ['pricePerDay'],
    message: 'อุปกรณ์ที่กำลังซ่อมต้องมี pricePerDay เป็น 0',
  },
);

export const UpdateEquipmentSchema = EquipmentFieldsSchema.partial()
  .strict()
  .refine((equipment) => Object.keys(equipment).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(hasValidRepairPrice, {
    path: ['pricePerDay'],
    message: 'อุปกรณ์ที่กำลังซ่อมต้องมี pricePerDay เป็น 0',
  });

export const EquipmentQuerySchema = z.strictObject({
  type: z.enum(equipmentTypes).optional(),
  status: z.enum(equipmentStatuses).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SearchEquipmentsSchema = z.strictObject({
  q: z.string().trim().min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;
export type EquipmentQueryDto = z.infer<typeof EquipmentQuerySchema>;
export type SearchEquipmentsDto = z.infer<typeof SearchEquipmentsSchema>;
