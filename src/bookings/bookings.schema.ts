import { z } from 'zod';
import { bookingRooms } from './bookings.data.js';

function isRealDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12) return false;

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1];

  return day >= 1 && day <= daysInMonth;
}

const BookingDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date ต้องอยู่ในรูปแบบ YYYY-MM-DD')
  .refine(isRealDate, 'date ต้องเป็นวันที่ที่มีอยู่จริงตามปฏิทิน');

const BookingFieldsSchema = z.strictObject({
  room: z.enum(bookingRooms),
  bookedBy: z.string().trim().min(1).max(80),
  date: BookingDateSchema,
  startHour: z.number().int().min(8).max(18),
  hours: z.number().int().min(1).max(4),
});

function hasValidSchedule(booking: {
  startHour?: number;
  hours?: number;
}) {
  return (
    booking.startHour === undefined ||
    booking.hours === undefined ||
    booking.startHour + booking.hours <= 20
  );
}

export const CreateBookingSchema = BookingFieldsSchema.refine(
  hasValidSchedule,
  {
    path: ['hours'],
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
  },
);

export const UpdateBookingSchema = BookingFieldsSchema.partial()
  .strict()
  .refine((booking) => Object.keys(booking).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(hasValidSchedule, {
    path: ['hours'],
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
  });

export const BookingQuerySchema = z.strictObject({
  room: z.enum(bookingRooms).optional(),
  date: BookingDateSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SearchBookingsSchema = z.strictObject({
  q: z.string().trim().min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type BookingQueryDto = z.infer<typeof BookingQuerySchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;
