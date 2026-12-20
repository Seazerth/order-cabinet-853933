const rubWholeFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const rubFractionFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatKopecks(kopecks: number): string {
  const isWholeRuble = kopecks % 100 === 0;
  const rubles = kopecks / 100;
  return isWholeRuble
    ? rubWholeFormatter.format(rubles)
    : rubFractionFormatter.format(rubles);
}

export function pluralizePositions(count: number): string {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 >= 11 && mod100 <= 19) return 'позиций';
  if (mod10 === 1) return 'позиция';
  if (mod10 >= 2 && mod10 <= 4) return 'позиции';
  return 'позиций';
}

export function shortEtaLabel(eta: string | null): string {
  if (!eta) return 'Уточняется';
  if (eta.startsWith('2-3')) return '2–3 раб. дня';
  if (eta.startsWith('5-7')) return '5–7 раб. дней';
  return eta;
}
