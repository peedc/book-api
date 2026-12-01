import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  assertInteger,
  assertOneOf,
  assertOnlyFields,
  assertRecord,
  assertString,
  paginate,
} from '../common/pagination.js';
import { Booking, BookingRoom, bookingRooms, bookings } from './bookings.data.js';

type BookingInput = Omit<Booking, 'id'>;

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateInput(input: unknown, partial: true): Partial<BookingInput>;
function validateInput(input: unknown, partial?: false): BookingInput;
function validateInput(input: unknown, partial = false): Partial<BookingInput> {
  assertRecord(input);
  const fields = ['room', 'bookedBy', 'date', 'startHour', 'hours'] as const;
  assertOnlyFields(input, fields, partial ? [] : fields);

  if ('room' in input) assertOneOf(input.room, 'room', bookingRooms);
  if ('bookedBy' in input) assertString(input.bookedBy, 'bookedBy', 1, 80);
  if ('date' in input) {
    assertString(input.date, 'date', 10, 10);
    if (!isValidDate(input.date)) {
      throw new BadRequestException('date ต้องอยู่ในรูปแบบ YYYY-MM-DD และเป็นวันที่ที่ถูกต้อง');
    }
  }
  if ('startHour' in input) assertInteger(input.startHour, 'startHour', 8, 18);
  if ('hours' in input) assertInteger(input.hours, 'hours', 1, 4);

  return input as Partial<BookingInput>;
}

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

  create(input: unknown) {
    const booking: Booking = { id: this.nextId++, ...validateInput(input) };
    this.items.push(booking);
    return booking;
  }

  update(id: number, input: unknown) {
    const booking = this.findOne(id);
    Object.assign(booking, validateInput(input, true));
    return booking;
  }

  remove(id: number) {
    const booking = this.findOne(id);
    this.items.splice(this.items.indexOf(booking), 1);
  }

  validateRoom(room?: string): BookingRoom | undefined {
    if (room === undefined) return undefined;
    if (!bookingRooms.includes(room as BookingRoom)) {
      throw new BadRequestException(`room ต้องเป็นหนึ่งใน ${bookingRooms.join(', ')}`);
    }
    return room as BookingRoom;
  }

  validateDate(date?: string) {
    if (date === undefined) return undefined;
    if (!isValidDate(date)) {
      throw new BadRequestException('date ต้องอยู่ในรูปแบบ YYYY-MM-DD และเป็นวันที่ที่ถูกต้อง');
    }
    return date;
  }
}
