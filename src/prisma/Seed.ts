import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
import { menus } from '../menus/menus.data.js';
import { books } from '../books/books.data.js';
 
const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });
 
try {
  await prisma.$transaction([
    ...menus.map((menu) =>
      prisma.menu.upsert({
        where: { id: menu.id },
        create: menu,
        update: {},
      }),
    ),
    ...books.map((book) =>
      prisma.book.upsert({
        where: { id: book.id },
        create: { ...book, isbn: null, stock: 0 },
        update: {},
      }),
    ),
  ]);
  console.log(
    'ข้อมูลตั้งต้นพร้อมแล้ว',
    menus.length,
    'รายการอาหารและ',
    books.length,
    'รายการหนังสือ',
  );
} finally {
  await prisma.$disconnect();
}
