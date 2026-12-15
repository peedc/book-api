import { Injectable, NotFoundException } from '@nestjs/common';
import { paginate } from '../common/pagination.js';
import { zodValidationException } from '../common/pipes/zod-validation.pipe.js';
import {
  CreateBookingSchema,
  type CreateBookingDto,
  type UpdateBookingDto,
} from './bookings.schema.js';
import { Booking, BookingRoom, bookings } from './bookings.data.js';

@Injectable()
export class BookingsService {
  private readonly items = bookings.map((booking) => ({ ...booking }));
  private nextId = 11;

  findAll(room: BookingRoom | undefined, date: string | undefined, page: number, limit: number) {
    const filtered = this.items.filter(
      (booking) =>
        (room === undefined || booking.room === room) &&
        (date === undefined || booking.date === date),
    );
    return paginate(filtered, page, limit);
  }

  search(query: string) {
    const normalizedQuery = query.toLocaleLowerCase();
    return {
      data: this.items.filter((booking) =>
        booking.bookedBy.toLocaleLowerCase().includes(normalizedQuery),
      ),
    };
  }

  findOne(id: number) {
    const booking = this.items.find((item) => item.id === id);
    if (!booking) throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    return booking;
  }

  create(input: CreateBookingDto) {
    const booking: Booking = { id: this.nextId++, ...input };
    this.items.push(booking);
    return booking;
  }

  update(id: number, input: UpdateBookingDto) {
    const booking = this.findOne(id);
    const result = CreateBookingSchema.safeParse({
      room: booking.room,
      bookedBy: booking.bookedBy,
      date: booking.date,
      startHour: booking.startHour,
      hours: booking.hours,
      ...input,
    });
    if (!result.success) throw zodValidationException(result.error);
    Object.assign(booking, result.data);
    return booking;
  }

  remove(id: number) {
    const booking = this.findOne(id);
    this.items.splice(this.items.indexOf(booking), 1);
  }
}
