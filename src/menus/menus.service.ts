import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  assertInteger,
  assertOneOf,
  assertOnlyFields,
  assertRecord,
  assertString,
  paginate,
} from '../common/pagination.js';
import { Menu, menuCategories, menus } from './menus.data.js';

type MenuInput = Omit<Menu, 'id'>;

function validateInput(input: unknown, partial: true): Partial<MenuInput>;
function validateInput(input: unknown, partial?: false): MenuInput;
function validateInput(input: unknown, partial = false): Partial<MenuInput> {
  assertRecord(input);
  const fields = ['name', 'shop', 'category', 'price', 'spicyLevel'] as const;
  assertOnlyFields(input, fields, partial ? [] : fields);

  if ('name' in input) assertString(input.name, 'name', 1, 120);
  if ('shop' in input) assertString(input.shop, 'shop', 1, 60);
  if ('category' in input) assertOneOf(input.category, 'category', menuCategories);
  if ('price' in input) assertInteger(input.price, 'price', 10, 500);
  if ('spicyLevel' in input) assertInteger(input.spicyLevel, 'spicyLevel', 0, 5);

  return input as Partial<MenuInput>;
}

@Injectable()
export class MenusService {
  private readonly items = menus.map((menu) => ({ ...menu }));
  private nextId = 11;

  findAll(shop: string | undefined, maxPrice: number | undefined, page: number, limit: number) {
    const filtered = this.items.filter(
      (menu) =>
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

  create(input: unknown) {
    const menu: Menu = { id: this.nextId++, ...validateInput(input) };
    this.items.push(menu);
    return menu;
  }

  update(id: number, input: unknown) {
    const menu = this.findOne(id);
    Object.assign(menu, validateInput(input, true));
    return menu;
  }

  remove(id: number) {
    const menu = this.findOne(id);
    this.items.splice(this.items.indexOf(menu), 1);
  }

  validateMaxPrice(maxPrice?: string) {
    if (maxPrice === undefined) return undefined;
    if (!/^\d+$/.test(maxPrice)) {
      throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
    }
    const parsedPrice = Number(maxPrice);
    if (!Number.isSafeInteger(parsedPrice)) {
      throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
    }
    return parsedPrice;
  }

}
