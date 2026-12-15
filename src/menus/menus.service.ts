import { Injectable, NotFoundException } from '@nestjs/common';
import { paginate } from '../common/pagination.js';
import { zodValidationException } from '../common/pipes/zod-validation.pipe.js';
import { CreateMenuSchema, type CreateMenuDto, type UpdateMenuDto } from './menus.schema.js';
import { Menu, menus } from './menus.data.js';

@Injectable()
export class MenusService {
  private readonly items = menus.map((menu) => ({ ...menu }));
  private nextId = 11;

  findAll(
    category: Menu['category'] | undefined,
    shop: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter(
      (menu) =>
        (category === undefined || menu.category === category) &&
        (shop === undefined || menu.shop === shop) &&
        (maxPrice === undefined || menu.price <= maxPrice),
    );
    return paginate(filtered, page, limit);
  }

  search(query: string) {
    const normalizedQuery = query.toLocaleLowerCase();
    return {
      data: this.items.filter((menu) =>
        `${menu.name} ${menu.shop}`.toLocaleLowerCase().includes(normalizedQuery),
      ),
    };
  }

  findOne(id: number) {
    const menu = this.items.find((item) => item.id === id);
    if (!menu) throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    return menu;
  }

  create(input: CreateMenuDto) {
    const menu: Menu = { id: this.nextId++, ...input };
    this.items.push(menu);
    return menu;
  }

  update(id: number, input: UpdateMenuDto) {
    const menu = this.findOne(id);
    const result = CreateMenuSchema.safeParse({
      name: menu.name,
      shop: menu.shop,
      category: menu.category,
      price: menu.price,
      spicyLevel: menu.spicyLevel,
      ...input,
    });
    if (!result.success) throw zodValidationException(result.error);
    Object.assign(menu, result.data);
    return menu;
  }

  remove(id: number) {
    const menu = this.findOne(id);
    this.items.splice(this.items.indexOf(menu), 1);
  }
}
