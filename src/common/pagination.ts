import { BadRequestException } from '@nestjs/common';

const MAX_LIMIT = 50;

export function parsePagination(page = '1', limit = '10') {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
  }
  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > MAX_LIMIT) {
    throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`);
  }

  return { page: parsedPage, limit: parsedLimit };
}

export function paginate<T>(items: T[], page: number, limit: number) {
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    meta: {
      page,
      limit,
      total: items.length,
      totalPages: Math.ceil(items.length / limit),
    },
  };
}

export function assertRecord(input: unknown): asserts input is Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new BadRequestException('ข้อมูลต้องเป็นอ็อบเจกต์');
  }
}

export function assertOnlyFields(
  input: Record<string, unknown>,
  fields: readonly string[],
  requiredFields: readonly string[] = [],
) {
  for (const key of Object.keys(input)) {
    if (!fields.includes(key)) {
      throw new BadRequestException(`ไม่รองรับเขตข้อมูล ${key}`);
    }
  }
  for (const field of requiredFields) {
    if (!(field in input)) {
      throw new BadRequestException(`ต้องระบุ ${field}`);
    }
  }
  if (requiredFields.length === 0 && Object.keys(input).length === 0) {
    throw new BadRequestException('ต้องระบุเขตข้อมูลที่ต้องการแก้ไข');
  }
}

export function assertString(
  value: unknown,
  field: string,
  minLength: number,
  maxLength: number,
): asserts value is string {
  if (typeof value !== 'string' || value.length < minLength || value.length > maxLength) {
    throw new BadRequestException(`${field} ต้องเป็นข้อความความยาว ${minLength} ถึง ${maxLength} อักขระ`);
  }
}

export function assertInteger(
  value: unknown,
  field: string,
  min: number,
  max: number,
): asserts value is number {
  if (!Number.isInteger(value) || (value as number) < min || (value as number) > max) {
    throw new BadRequestException(`${field} ต้องเป็นจำนวนเต็มระหว่าง ${min} ถึง ${max}`);
  }
}

export function assertOneOf<T extends string>(
  value: unknown,
  field: string,
  allowed: readonly T[],
): asserts value is T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw new BadRequestException(`${field} ต้องเป็นหนึ่งใน ${allowed.join(', ')}`);
  }
}
