import { Injectable, NotFoundException } from '@nestjs/common';
import { paginate } from '../common/pagination.js';
import { zodValidationException } from '../common/pipes/zod-validation.pipe.js';
import {
  CreateEquipmentSchema,
  type CreateEquipmentDto,
  type UpdateEquipmentDto,
} from './equipments.schema.js';
import { Equipment, EquipmentStatus, EquipmentType, equipments } from './equipments.data.js';

@Injectable()
export class EquipmentsService {
  private readonly items = equipments.map((equipment) => ({ ...equipment }));
  private nextId = 11;

  findAll(
    type: EquipmentType | undefined,
    status: EquipmentStatus | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter(
      (equipment) =>
        (type === undefined || equipment.type === type) &&
        (status === undefined || equipment.status === status),
    );
    return paginate(filtered, page, limit);
  }

  search(query: string) {
    const normalizedQuery = query.toLocaleLowerCase();
    return {
      data: this.items.filter((equipment) =>
        equipment.name.toLocaleLowerCase().includes(normalizedQuery),
      ),
    };
  }

  findOne(id: number) {
    const equipment = this.items.find((item) => item.id === id);
    if (!equipment) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    return equipment;
  }

  create(input: CreateEquipmentDto) {
    const equipment: Equipment = { id: this.nextId++, ...input };
    this.items.push(equipment);
    return equipment;
  }

  update(id: number, input: UpdateEquipmentDto) {
    const equipment = this.findOne(id);
    const result = CreateEquipmentSchema.safeParse({
      name: equipment.name,
      type: equipment.type,
      status: equipment.status,
      pricePerDay: equipment.pricePerDay,
      year: equipment.year,
      ...input,
    });
    if (!result.success) throw zodValidationException(result.error);
    Object.assign(equipment, result.data);
    return equipment;
  }

  remove(id: number) {
    const equipment = this.findOne(id);
    this.items.splice(this.items.indexOf(equipment), 1);
  }
}
