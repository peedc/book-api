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
import { MenusService } from './menus.service.js';
import {
  CreateMenuSchema,
  MenuQuerySchema,
  SearchMenusSchema,
  UpdateMenuSchema,
  type CreateMenuDto,
  type MenuQueryDto,
  type SearchMenusDto,
  type UpdateMenuDto,
} from './menus.schema.js';

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly menus: MenusService) {}

  @Get()
  findAll(@Query(new ZodValidationPipe(MenuQuerySchema)) query: MenuQueryDto) {
    return this.menus.findAll(
      query.category,
      query.shop,
      query.maxPrice,
      query.page,
      query.limit,
    );
  }

  @Get('search')
  search(
    @Query(new ZodValidationPipe(SearchMenusSchema)) query: SearchMenusDto,
  ) {
    return this.menus.search(query.q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menus.findOne(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateMenuSchema)) input: CreateMenuDto,
  ) {
    return this.menus.create(input);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateMenuSchema)) input: UpdateMenuDto,
  ) {
    return this.menus.update(id, input);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.menus.remove(id);
  }
}
