import rawOrderJson from './order.json';
import type { DemoScenario, OrderData, OrderItem } from '../types/order';

export const ORIGINAL_ORDER: OrderData = rawOrderJson as OrderData;
export const DEMO_SUPPLIER_NAME = 'ООО Учебный поставщик (вымышленная организация)';

export function buildItemsForScenario(mode: DemoScenario['itemsMode']): OrderItem[] {
  if (mode === 'original') {
    return ORIGINAL_ORDER.items.map((item) => ({ ...item }));
  }

  if (mode === 'empty') {
    return ORIGINAL_ORDER.items.map((item) => ({
      ...item,
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
      status: 'pending' as const,
    }));
  }

  return ORIGINAL_ORDER.items.map((item) => {
    if (item.id !== 10) {
      return { ...item };
    }
    const unitPriceKopecks = 149000;
    return {
      ...item,
      supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45° (демо-позиция)',
      supplierSku: 'DEMO-010',
      unitPriceKopecks,
      lineTotalKopecks: item.quantity * unitPriceKopecks,
      shippingEta: '5-7 рабочих дней после оплаты',
      status: 'matched' as const,
      isSimulated: true,
      matchNote:
        'Учебное предложение для показа полного цикла. В исходном order.json позиция № 10 ожидает подбора.',
    };
  });
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'received',
    shortLabel: 'Получена (0/10)',
    label: 'Заявка получена',
    description: 'Стартовое состояние сразу после загрузки заявки в учётную систему.',
    defaultPaymentStatus: 'not_issued',
    actionTitle: 'Заявка принята в обработку',
    actionDescription:
      'Все 10 позиций зарегистрированы и переданы менеджеру для подбора товаров поставщиков. Сумма и счёт появятся после оценки позиций — сейчас действий от вас не требуется.',
    requiresAction: false,
    itemsMode: 'empty',
    history: [
      {
        id: 'h-rec-1',
        timestamp: '20.12.2026 · 09:40',
        title: 'Заявка № 853933 зарегистрирована',
        description: 'Поступило 10 товарных позиций от ООО Учебный покупатель.',
        kind: 'system',
      },
      {
        id: 'h-rec-2',
        timestamp: '20.12.2026 · 09:45',
        title: 'Назначен менеджер обработки',
        description: 'Начинаем проверку наличия и сроков поставки по каталогу поставщиков.',
        kind: 'manager',
      },
    ],
  },
  {
    id: 'matching',
    shortLabel: 'Подбор · 9/10',
    label: 'Подбираем товары (исходные данные)',
    description: 'Точное состояние из учебных файлов order.json и positions.csv.',
    defaultPaymentStatus: 'unpaid',
    isOriginalData: true,
    actionTitle: 'Подбираем оставшуюся 1 позицию из 10',
    actionDescription:
      'По 9 позициям уже подобраны товары поставщиков на сумму 131 786 ₽. По позиции «Тройник DN160/110 45°» (4 шт.) уточняем наличие и цену — поэтому итог пока предварительный. Действий от вас не требуется.',
    requiresAction: false,
    itemsMode: 'original',
    history: [
      {
        id: 'h-mat-1',
        timestamp: '20.12.2026 · 09:40',
        title: 'Заявка № 853933 получена',
        description: 'Входящий список из 10 позиций зарегистрирован в учётной системе.',
        kind: 'system',
      },
      {
        id: 'h-mat-2',
        timestamp: '20.12.2026 · 10:15',
        title: 'Подобрано 7 позиций со сроком 2–3 рабочих дня',
        description: 'DEMO-001…DEMO-007 на сумму 65 844 ₽. Для поз. № 1 уточнена марка Sinikon.',
        kind: 'manager',
      },
      {
        id: 'h-mat-3',
        timestamp: '20.12.2026 · 11:02',
        title: 'Подобрано ещё 2 позиции со сроком 5–7 рабочих дней',
        description: 'DEMO-008 и DEMO-009 на сумму 65 942 ₽. Промежуточный итог — 131 786 ₽.',
        kind: 'manager',
      },
      {
        id: 'h-mat-4',
        timestamp: '20.12.2026 · 11:18',
        title: 'Запрос цены по позиции № 10',
        description: 'Ожидаем ответ поставщика по «Тройник DN160/110 45°» (4 шт.).',
        kind: 'system',
      },
    ],
  },
  {
    id: 'awaiting_approval',
    shortLabel: 'Согласование',
    label: 'Ждёт вашего подтверждения',
    description: 'Менеджер завершил подбор и просит подтвердить аналоги и сроки.',
    defaultPaymentStatus: 'unpaid',
    actionTitle: 'Требуется ваше подтверждение состава и сроков',
    actionDescription:
      'В поз. № 1 предложена труба ПВХ Sinikon DN110×3,2 (3000 мм), а сроки поставки делятся на 2 партии (2–3 и 5–7 раб. дней). Поз. № 10 смоделирована для демо — проверьте состав и подтвердите заявку.',
    requiresAction: true,
    itemsMode: 'all_matched_demo',
    history: [
      {
        id: 'h-app-1',
        timestamp: '20.12.2026 · 11:18',
        title: 'Позиция № 10 оценена (демо-сценарий)',
        description: 'Добавлено учебное предложение DEMO-010 для демонстрации полного подбора.',
        kind: 'manager',
      },
      {
        id: 'h-app-2',
        timestamp: '20.12.2026 · 12:05',
        title: 'Отправлено на согласование покупателю',
        description: 'Ожидаем подтверждение марки Sinikon (поз. № 1) и двух этапов отгрузки.',
        kind: 'system',
      },
    ],
  },
  {
    id: 'invoiced',
    shortLabel: 'Счёт готов',
    label: 'Предложение и счёт готовы',
    description: 'Состав согласован, итоговый счёт доступен к скачиванию и оплате.',
    defaultPaymentStatus: 'unpaid',
    actionTitle: 'Можно скачать счёт и перейти к оплате',
    actionDescription:
      'Состав и цены зафиксированы. Статус обработки и оплаты отслеживаются раздельно: после поступления платежа заказ перейдёт в комплектацию на складе.',
    requiresAction: true,
    itemsMode: 'all_matched_demo',
    history: [
      {
        id: 'h-inv-1',
        timestamp: '20.12.2026 · 12:20',
        title: 'Состав заявки подтверждён покупателем',
        description: 'Утверждены все 10 позиций и график отгрузки.',
        kind: 'buyer',
      },
      {
        id: 'h-inv-2',
        timestamp: '20.12.2026 · 12:25',
        title: 'Сформирован учебный счёт DEMO-853933',
        description: 'Документ доступен в PDF. Оплата пока не поступила.',
        kind: 'payment',
      },
    ],
  },
  {
    id: 'fulfillment',
    shortLabel: 'В отгрузке',
    label: 'В отгрузке (оплата получена)',
    description: 'Демонстрация раздельных осей: оплата закрыта, обработка продолжается.',
    defaultPaymentStatus: 'paid',
    actionTitle: 'Оплата получена, комплектуем заказ на складе',
    actionDescription:
      'Отсчёт сроков поставки начат. 7 позиций будут готовы к отгрузке через 2–3 рабочих дня, 3 позиции (включая демо-поз. № 10) — через 5–7 рабочих дней.',
    requiresAction: false,
    itemsMode: 'all_matched_demo',
    history: [
      {
        id: 'h-ful-1',
        timestamp: '20.12.2026 · 13:10',
        title: 'Оплата по счёту подтверждена',
        description: 'Статус оплаты переведён в «Оплачен» независимо от этапа логистики.',
        kind: 'payment',
      },
      {
        id: 'h-ful-2',
        timestamp: '20.12.2026 · 13:30',
        title: 'Заявка передана в комплектацию',
        description: 'Склад собирает первую партию (DEMO-001…DEMO-007).',
        kind: 'shipping',
      },
    ],
  },
  {
    id: 'completed',
    shortLabel: 'Выполнена',
    label: 'Заявка выполнена',
    description: 'Финальный этап: оплачено, отгружено и передано покупателю.',
    defaultPaymentStatus: 'paid',
    actionTitle: 'Все товары отгружены и получены',
    actionDescription:
      'Обработка заявки № 853933 завершена. Учебный счёт и детализация позиций остаются доступны в кабинете для истории.',
    requiresAction: false,
    itemsMode: 'all_matched_demo',
    history: [
      {
        id: 'h-com-1',
        timestamp: '23.12.2026 · 15:00',
        title: 'Отгружена первая партия (7 позиций)',
        description: 'Позиции DEMO-001…DEMO-007 переданы в доставку.',
        kind: 'shipping',
      },
      {
        id: 'h-com-2',
        timestamp: '28.12.2026 · 14:20',
        title: 'Отгружена вторая партия — заявка выполнена',
        description: 'Все 10 позиций доставлены покупателю, закрывающие документы сформированы.',
        kind: 'system',
      },
    ],
  },
  {
    id: 'cancelled',
    shortLabel: 'Отменена',
    label: 'Заявка отменена',
    description: 'Внелинейная ветка: обработка остановлена по запросу клиента.',
    defaultPaymentStatus: 'not_issued',
    stoppedAtStep: 'matching',
    actionTitle: 'Обработка заявки остановлена',
    actionDescription:
      'Заявка отменена по инициативе покупателя на этапе подбора товаров. Оплата не требуется; при необходимости можно оформить новую заявку на базе этого списка.',
    requiresAction: false,
    cancellationReason: 'По запросу покупателя: изменился график монтажа объекта.',
    itemsMode: 'original',
    history: [
      {
        id: 'h-can-1',
        timestamp: '20.12.2026 · 11:18',
        title: 'Подобрано 9 из 10 позиций',
        description: 'Позиция № 10 ожидала ответа поставщика.',
        kind: 'manager',
      },
      {
        id: 'h-can-2',
        timestamp: '20.12.2026 · 12:40',
        title: 'Заявка отменена покупателем',
        description: 'Причина: изменился график монтажа объекта.',
        kind: 'buyer',
      },
    ],
  },
];

export const SCENARIO_BY_ID: Record<DemoScenario['id'], DemoScenario> =
  Object.fromEntries(DEMO_SCENARIOS.map((s) => [s.id, s])) as Record<
    DemoScenario['id'],
    DemoScenario
  >;
