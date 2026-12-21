  import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { BookingsService } from './bookings.service.js';
import {
  BookingQuerySchema,
  CreateBookingSchema,
  SearchBookingsSchema,
  UpdateBookingSchema,
  type BookingQueryDto,
  type CreateBookingDto,
  type SearchBookingsDto,
  type UpdateBookingDto,
} from './bookings.schema.js';

@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(BookingQuerySchema)) query: BookingQueryDto,
  ) {
    return this.bookings.findAll(
      query.room,
      query.date,
      query.page,
      query.limit,
    );
  }

  @Get('search')
  search(
    @Query(new ZodValidationPipe(SearchBookingsSchema)) query: SearchBookingsDto,
  ) {
    return this.bookings.search(query.q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookings.findOne(id);
  }

  @Post()
  create(@Body(new ZodValidationPipe(CreateBookingSchema)) input: CreateBookingDto) {
    return this.bookings.create(input);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateBookingSchema)) input: UpdateBookingDto,
  ) {
    return this.bookings.update(id, input);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.bookings.remove(id);
  }
}
