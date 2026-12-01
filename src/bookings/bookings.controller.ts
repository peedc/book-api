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
import { parsePagination } from '../common/pagination.js';
import { BookingsService } from './bookings.service.js';

@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Get()
  findAll(
    @Query('room') room?: string,
    @Query('date') date?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pagination = parsePagination(page, limit);
    return this.bookings.findAll(
      this.bookings.validateRoom(room),
      this.bookings.validateDate(date),
      pagination.page,
      pagination.limit,
    );
  }

  @Get('search')
  search(@Query('q') query?: string) {
    return this.bookings.search(query ?? '');
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookings.findOne(id);
  }

  @Post()
  create(@Body() input: unknown) {
    return this.bookings.create(input);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() input: unknown) {
    return this.bookings.update(id, input);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.bookings.remove(id);
  }
}
