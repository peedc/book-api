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
import { EquipmentsService } from './equipments.service.js';

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly equipments: EquipmentsService) {}

  @Get()
  findAll(
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pagination = parsePagination(page, limit);
    return this.equipments.findAll(
      this.equipments.validateType(type),
      this.equipments.validateStatus(status),
      pagination.page,
      pagination.limit,
    );
  }

  @Get('search')
  search(@Query('q') query?: string) {
    if (query === undefined || query.trim() === '') {
      return this.equipments.search('');
    }
    return this.equipments.search(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipments.findOne(id);
  }

  @Post()
  create(@Body() input: unknown) {
    return this.equipments.create(input);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() input: unknown) {
    return this.equipments.update(id, input);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipments.remove(id);
  }
}
