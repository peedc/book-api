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
import { EquipmentsService } from './equipments.service.js';
import {
  CreateEquipmentSchema,
  EquipmentQuerySchema,
  SearchEquipmentsSchema,
  UpdateEquipmentSchema,
  type CreateEquipmentDto,
  type EquipmentQueryDto,
  type SearchEquipmentsDto,
  type UpdateEquipmentDto,
} from './equipments.schema.js';

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly equipments: EquipmentsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(EquipmentQuerySchema))
    query: EquipmentQueryDto,
  ) {
    return this.equipments.findAll(
      query.type,
      query.status,
      query.page,
      query.limit,
    );
  }

  @Get('search')
  search(
    @Query(new ZodValidationPipe(SearchEquipmentsSchema))
    query: SearchEquipmentsDto,
  ) {
    return this.equipments.search(query.q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipments.findOne(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateEquipmentSchema))
    input: CreateEquipmentDto,
  ) {
    return this.equipments.create(input);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateEquipmentSchema))
    input: UpdateEquipmentDto,
  ) {
    return this.equipments.update(id, input);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipments.remove(id);
  }
}
