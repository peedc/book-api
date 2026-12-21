import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type Menu as PrismaMenu } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { zodValidationException } from '../common/pipes/zod-validation.pipe.js';
import {
  CreateMenuSchema,
  type CreateMenuDto,
  type UpdateMenuDto,
} from './menus.schema.js';

@Injectable()
export class MenusService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    category: string | undefined,
    shop: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    const where: Prisma.MenuWhereInput = {
      ...(category === undefined ? {} : { category }),
      ...(shop === undefined ? {} : { shop }),
      ...(maxPrice === undefined ? {} : { price: { lte: maxPrice } }),
    };

    return this.prisma.$transaction(async (tx) => {
      const total = await tx.menu.count({ where });
      const totalPages = Math.ceil(total / limit);
      const menus = page > totalPages
        ? []
        : await tx.menu.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy: { id: 'asc' },
          });

      return {
        data: menus.map((menu) => this.toResponse(menu)),
        meta: { page, limit, total, totalPages },
      };
    });
  }

  async search(query: string) {
    const menus = await this.prisma.menu.findMany({
      where: {
        OR: [
          { name: { contains: query } },
          { shop: { contains: query } },
        ],
      },
      orderBy: { id: 'asc' },
    });
    return { data: menus.map((menu) => this.toResponse(menu)) };
  }

  async findOne(id: number) {
    const menu = await this.prisma.menu.findUnique({ where: { id } });
    if (!menu) throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    return this.toResponse(menu);
  }

  async create(input: CreateMenuDto) {
    try {
      const menu = await this.prisma.menu.create({ data: input });
      return this.toResponse(menu);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: number, input: UpdateMenuDto) {
    const existing = await this.findOne(id);
    const result = CreateMenuSchema.safeParse({
      name: existing.name,
      shop: existing.shop,
      sku: existing.sku,
      category: existing.category,
      price: existing.price,
      spicyLevel: existing.spicyLevel,
      ...input,
    });
    if (!result.success) throw zodValidationException(result.error);

    try {
      const menu = await this.prisma.menu.update({ where: { id }, data: input });
      return this.toResponse(menu);
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.menu.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  private toResponse(menu: PrismaMenu) {
    return { ...menu, price: menu.price.toNumber() };
  }

  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }

    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    }

    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'SKU นี้ถูกใช้ไปแล้ว',
        errors: [{ field: 'sku', message: 'SKU นี้ถูกใช้ไปแล้ว' }],
      });
    }

    if (error.code === 'P2000') {
      const details = error.meta?.driverAdapterError as {
        cause?: { column?: string };
      } | undefined;
      const column = details?.cause?.column ?? error.meta?.column_name;
      return new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [{
          field: typeof column === 'string' ? column : 'body',
          message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้',
        }],
      });
    }

    return error;
  }
}
