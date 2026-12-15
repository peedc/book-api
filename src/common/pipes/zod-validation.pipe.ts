import {
  PipeTransform,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import type { ZodError, ZodSchema } from 'zod';

export function zodValidationException(error: ZodError) {
  const errors = error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'body',
    message: issue.message,
  }));
  const message =
    errors.length === 1 ? errors[0].message : 'ข้อมูลที่ส่งมาไม่ถูกต้อง';
  return new BadRequestException({
    statusCode: 400,
    message,
    errors,
  });
}

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}
  transform(value: unknown) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw zodValidationException(result.error);
    }
    // คืนค่าที่ผ่านการแปลงชนิด (coerce) และตัดเขตข้อมูลส่วนเกินแล้ว
    return result.data;
  }
}
