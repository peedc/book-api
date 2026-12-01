import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  assertInteger,
  assertOneOf,
  assertOnlyFields,
  assertRecord,
  assertString,
  paginate,
} from '../common/pagination.js';
import {
  Equipment,
  EquipmentStatus,
  EquipmentType,
  equipmentStatuses,
  equipmentTypes,
  equipments,
} from './equipments.data.js';

type EquipmentInput = Omit<Equipment, 'id'>;

function validateInput(input: unknown, partial: true): Partial<EquipmentInput>;
function validateInput(input: unknown, partial?: false): EquipmentInput;
function validateInput(input: unknown, partial = false): Partial<EquipmentInput> {
  assertRecord(input);
  const fields = ['name', 'type', 'status', 'pricePerDay', 'year'] as const;
  assertOnlyFields(input, fields, partial ? [] : fields);

  if ('name' in input) assertString(input.name, 'name', 1, 120);
  if ('type' in input) assertOneOf(input.type, 'type', equipmentTypes);
  if ('status' in input) assertOneOf(input.status, 'status', equipmentStatuses);
  if ('pricePerDay' in input) assertInteger(input.pricePerDay, 'pricePerDay', 0, 5000);
  if ('year' in input) assertInteger(input.year, 'year', 2550, 2569);

  return input as Partial<EquipmentInput>;
}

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

  create(input: unknown) {
    const equipment: Equipment = { id: this.nextId++, ...validateInput(input) };
    this.items.push(equipment);
    return equipment;
  }

  update(id: number, input: unknown) {
    const equipment = this.findOne(id);
    Object.assign(equipment, validateInput(input, true));
    return equipment;
  }

  remove(id: number) {
    const equipment = this.findOne(id);
    this.items.splice(this.items.indexOf(equipment), 1);
  }

  validateType(type?: string): EquipmentType | undefined {
    if (type === undefined) return undefined;
    if (!equipmentTypes.includes(type as EquipmentType)) {
      throw new BadRequestException(`type ต้องเป็นหนึ่งใน ${equipmentTypes.join(', ')}`);
    }
    return type as EquipmentType;
  }

  validateStatus(status?: string): EquipmentStatus | undefined {
    if (status === undefined) return undefined;
    if (!equipmentStatuses.includes(status as EquipmentStatus)) {
      throw new BadRequestException(`status ต้องเป็นหนึ่งใน ${equipmentStatuses.join(', ')}`);
    }
    return status as EquipmentStatus;
  }
}
