import fs from 'node:fs';
import path from 'node:path';

const requirePdf = process.argv.includes('--require-pdf');
const orderPath = path.resolve('src/data/order.json');
const pdfPath = path.resolve('public/materials/invoice-demo.pdf');

const order = JSON.parse(fs.readFileSync(orderPath, 'utf8'));

if (!Array.isArray(order.items) || order.items.length !== order.totalCount) {
  throw new Error(`Ожидалось ${order.totalCount} позиций, получено ${order.items?.length}`);
}

let matched = 0;
let sumKopecks = 0;

for (const item of order.items) {
  if (item.status === 'matched') {
    if (
      item.unitPriceKopecks === null ||
      item.lineTotalKopecks === null ||
      !item.supplierName ||
      !item.supplierSku
    ) {
      throw new Error(`Позиция #${item.id} помечена matched, но заполнена не полностью`);
    }
    const expected = item.quantity * item.unitPriceKopecks;
    if (expected !== item.lineTotalKopecks) {
      throw new Error(`Ошибка суммы в позиции #${item.id}: ${expected} !== ${item.lineTotalKopecks}`);
    }
    sumKopecks += item.lineTotalKopecks;
    matched += 1;
  } else {
    if (item.unitPriceKopecks !== null || item.lineTotalKopecks !== null) {
      throw new Error(`Ожидающая позиция #${item.id} не должна содержать числовую цену/сумму`);
    }
  }
}

if (matched !== order.processedCount) {
  throw new Error(`processedCount=${order.processedCount}, фактически matched=${matched}`);
}

if (sumKopecks !== order.totalKopecks) {
  throw new Error(`totalKopecks=${order.totalKopecks}, фактически sum=${sumKopecks}`);
}

console.log(
  `[ok] order.json проверен: ${matched}/${order.totalCount} позиций, итог ${(sumKopecks / 100).toLocaleString('ru-RU')} ₽`
);

if (fs.existsSync(pdfPath)) {
  const buf = fs.readFileSync(pdfPath);
  const header = buf.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    throw new Error(`Файл ${pdfPath} не похож на корректный PDF (заголовок: ${header})`);
  }
  console.log(`[ok] invoice-demo.pdf на месте (${buf.length} байт, заголовок %PDF-)`);
} else if (requirePdf) {
  throw new Error(
    'Не найден public/materials/invoice-demo.pdf! Скопируйте учебный PDF из materials.zip перед публикацией.'
  );
} else {
  console.warn('[warn] public/materials/invoice-demo.pdf не найден.');
}
