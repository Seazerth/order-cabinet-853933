import type { ItemFilter, ItemSort, OrderItem } from '../types/order';

export interface OrderSummaryMetrics {
  totalCount: number;
  matchedCount: number;
  pendingCount: number;
  progressPercent: number;
  totalKopecks: number;
  hasPendingItems: boolean;
  hasSimulatedItems: boolean;
  fastEtaCount: number;
  fastEtaKopecks: number;
  slowEtaCount: number;
  slowEtaKopecks: number;
}

export interface NameMatchMeta {
  kind: 'clarified_spec' | 'expanded_name' | 'demo_offer' | 'pending';
  label: string;
  details: string | null;
}

export function computeOrderMetrics(items: OrderItem[]): OrderSummaryMetrics {
  let matchedCount = 0;
  let pendingCount = 0;
  let totalKopecks = 0;
  let hasSimulatedItems = false;
  let fastEtaCount = 0;
  let fastEtaKopecks = 0;
  let slowEtaCount = 0;
  let slowEtaKopecks = 0;

  for (const item of items) {
    if (item.isSimulated) {
      hasSimulatedItems = true;
    }

    if (item.status === 'matched' && item.lineTotalKopecks !== null) {
      matchedCount += 1;
      totalKopecks += item.lineTotalKopecks;

      if (item.shippingEta?.startsWith('2-3')) {
        fastEtaCount += 1;
        fastEtaKopecks += item.lineTotalKopecks;
      } else if (item.shippingEta?.startsWith('5-7')) {
        slowEtaCount += 1;
        slowEtaKopecks += item.lineTotalKopecks;
      }
    } else {
      pendingCount += 1;
    }
  }

  const totalCount = items.length;
  const progressPercent =
    totalCount > 0 ? Math.round((matchedCount / totalCount) * 100) : 0;

  return {
    totalCount,
    matchedCount,
    pendingCount,
    progressPercent,
    totalKopecks,
    hasPendingItems: pendingCount > 0,
    hasSimulatedItems,
    fastEtaCount,
    fastEtaKopecks,
    slowEtaCount,
    slowEtaKopecks,
  };
}

export function describeItemMatch(item: OrderItem): NameMatchMeta {
  if (item.status !== 'matched' || !item.supplierName) {
    return {
      kind: 'pending',
      label: 'Ожидает подбора',
      details: 'Поставщик ещё не дал цену и срок отгрузки',
    };
  }

  if (item.isSimulated) {
    return {
      kind: 'demo_offer',
      label: 'Демо-предложение',
      details: item.matchNote ?? 'Смоделировано для демонстрации полного цикла',
    };
  }

  if (item.id === 1) {
    return {
      kind: 'clarified_spec',
      label: 'Уточнены марка и параметры',
      details: 'НПВХ → ПВХ Sinikon · Ду110 → DN110×3,2 · 3 м → 3000 мм',
    };
  }

  if (item.id === 2) {
    return {
      kind: 'expanded_name',
      label: 'Уточнена единица длины',
      details: 'НПВХ Ду110, 2 м → ПВХ DN110, 2000 мм',
    };
  }

  if (item.id === 8) {
    return {
      kind: 'expanded_name',
      label: 'Развёрнутое наименование',
      details: 'Добавлены материал, класс SN4 и длина 3000 мм',
    };
  }

  return {
    kind: 'expanded_name',
    label: 'Наименование поставщика',
    details: 'Краткое обозначение заявки сопоставлено с позицией каталога',
  };
}

function etaRank(item: OrderItem): number {
  if (item.status !== 'matched' || !item.shippingEta) return 99;
  if (item.shippingEta.startsWith('2-3')) return 1;
  if (item.shippingEta.startsWith('5-7')) return 2;
  return 5;
}

export function filterAndSortItems(
  items: OrderItem[],
  query: string,
  filter: ItemFilter,
  sort: ItemSort
): OrderItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (filter === 'matched' && item.status !== 'matched') return false;
    if (filter === 'pending' && item.status !== 'pending') return false;
    if (filter === 'eta_fast' && !item.shippingEta?.startsWith('2-3')) return false;
    if (filter === 'eta_slow' && !item.shippingEta?.startsWith('5-7')) return false;

    if (!normalizedQuery) return true;

    const haystack = [
      String(item.id),
      item.clientName,
      item.supplierName ?? '',
      item.supplierSku ?? '',
      item.shippingEta ?? '',
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];

  if (sort === 'total_desc') {
    sorted.sort((a, b) => {
      if (a.lineTotalKopecks === null && b.lineTotalKopecks === null) return a.id - b.id;
      if (a.lineTotalKopecks === null) return 1;
      if (b.lineTotalKopecks === null) return -1;
      return b.lineTotalKopecks - a.lineTotalKopecks;
    });
  } else if (sort === 'eta_asc') {
    sorted.sort((a, b) => {
      const diff = etaRank(a) - etaRank(b);
      return diff !== 0 ? diff : a.id - b.id;
    });
  } else {
    sorted.sort((a, b) => a.id - b.id);
  }

  return sorted;
}

export function validateLineMath(item: OrderItem): boolean {
  if (item.status !== 'matched') {
    return item.unitPriceKopecks === null && item.lineTotalKopecks === null;
  }
  if (item.unitPriceKopecks === null || item.lineTotalKopecks === null) {
    return false;
  }
  return item.quantity * item.unitPriceKopecks === item.lineTotalKopecks;
}
