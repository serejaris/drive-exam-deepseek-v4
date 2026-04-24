import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type SeedOption = { id: string; text_es: string; text_ru: string };
type SeedQuestion = {
  id: string;
  category: string;
  question_es: string;
  question_ru: string;
  type?: 'single_choice' | 'multiple_choice' | 'true_false';
  options: SeedOption[];
  correct_option_ids: string[];
  media?: { type: 'image'; url: string } | null;
  explanation_ru?: string;
  source: { title: string; url: string; retrieved_at: string };
};

const SEED: SeedQuestion[] = [
  {
    id: 'ar-caba-b-001',
    category: 'seniales',
    question_es: 'Determine qué indica la señal de tránsito.',
    question_ru: 'Определите, что означает этот дорожный знак.',
    options: [
      { id: 'a', text_es: 'Cruce de peatones.', text_ru: 'Пешеходный переход.' },
      { id: 'b', text_es: 'Zona escolar.', text_ru: 'Школьная зона.' },
      { id: 'c', text_es: 'Prohibido estacionar.', text_ru: 'Стоянка запрещена.' },
    ],
    correct_option_ids: ['a'],
    media: {
      type: 'image',
      url: 'https://placehold.co/600x400/2563eb/ffffff?text=Peatones',
    },
    explanation_ru:
      'Знак предупреждает о пешеходном переходе. Водитель обязан снизить скорость и быть готов уступить дорогу.',
    source: {
      title: 'CABA manual del conductor (placeholder)',
      url: 'https://buenosaires.gob.ar/licencias',
      retrieved_at: '2026-04-24',
    },
  },
  {
    id: 'ar-caba-b-002',
    category: 'seniales',
    question_es: '¿Qué significa esta señal?',
    question_ru: 'Что означает этот знак?',
    options: [
      { id: 'a', text_es: 'Velocidad máxima 40 km/h.', text_ru: 'Максимальная скорость 40 км/ч.' },
      { id: 'b', text_es: 'Velocidad mínima 40 km/h.', text_ru: 'Минимальная скорость 40 км/ч.' },
      { id: 'c', text_es: 'Fin de restricción de velocidad.', text_ru: 'Конец ограничения скорости.' },
    ],
    correct_option_ids: ['a'],
    media: {
      type: 'image',
      url: 'https://placehold.co/600x400/dc2626/ffffff?text=40',
    },
    explanation_ru:
      'Круглый знак с красной каймой и числом — максимальная разрешённая скорость в км/ч.',
    source: {
      title: 'CABA manual del conductor (placeholder)',
      url: 'https://buenosaires.gob.ar/licencias',
      retrieved_at: '2026-04-24',
    },
  },
  {
    id: 'ar-caba-b-003',
    category: 'normas',
    question_es:
      '¿Cuál es la velocidad máxima permitida en avenidas de la Ciudad Autónoma de Buenos Aires, salvo señalización en contrario?',
    question_ru:
      'Какая максимальная скорость разрешена на проспектах в CABA, если нет знака с иным ограничением?',
    options: [
      { id: 'a', text_es: '40 km/h', text_ru: '40 км/ч' },
      { id: 'b', text_es: '60 km/h', text_ru: '60 км/ч' },
      { id: 'c', text_es: '80 km/h', text_ru: '80 км/ч' },
    ],
    correct_option_ids: ['b'],
    explanation_ru:
      'По Ley Nacional de Tránsito и нормам CABA, максимальная скорость на проспектах — 60 км/ч, если знак не устанавливает иначе.',
    source: {
      title: 'Ley Nacional de Tránsito 24.449 (placeholder)',
      url: 'https://www.argentina.gob.ar/normativa/nacional/ley-24449-818',
      retrieved_at: '2026-04-24',
    },
  },
  {
    id: 'ar-caba-b-004',
    category: 'normas',
    question_es: '¿Cuál es la tasa máxima de alcohol en sangre permitida para conductores particulares en CABA?',
    question_ru:
      'Какая максимальная концентрация алкоголя в крови допустима для частных водителей в CABA?',
    options: [
      { id: 'a', text_es: '0,5 g/l', text_ru: '0,5 г/л' },
      { id: 'b', text_es: '0,2 g/l', text_ru: '0,2 г/л' },
      { id: 'c', text_es: '0,0 g/l', text_ru: '0,0 г/л' },
    ],
    correct_option_ids: ['c'],
    explanation_ru:
      'С 2023 года в CABA действует политика «Alcohol Cero» — любой алкоголь в крови запрещён при управлении автомобилем.',
    source: {
      title: 'Ley CABA Alcohol Cero (placeholder)',
      url: 'https://buenosaires.gob.ar/alcoholcero',
      retrieved_at: '2026-04-24',
    },
  },
  {
    id: 'ar-caba-b-005',
    category: 'seniales',
    question_es: '¿Qué indica una señal octogonal de color rojo con la inscripción "PARE"?',
    question_ru: 'Что означает восьмиугольный красный знак с надписью «PARE»?',
    options: [
      { id: 'a', text_es: 'Ceder el paso si hay otros vehículos.', text_ru: 'Уступить дорогу, если есть другие машины.' },
      { id: 'b', text_es: 'Detención total obligatoria.', text_ru: 'Обязательная полная остановка.' },
      { id: 'c', text_es: 'Disminuir la velocidad sin detenerse.', text_ru: 'Снизить скорость, не останавливаясь.' },
    ],
    correct_option_ids: ['b'],
    media: {
      type: 'image',
      url: 'https://placehold.co/600x400/b91c1c/ffffff?text=PARE',
    },
    explanation_ru:
      'Знак «PARE» (аналог STOP) требует полной остановки перед пересечением, даже если дорога пуста.',
    source: {
      title: 'CABA manual del conductor (placeholder)',
      url: 'https://buenosaires.gob.ar/licencias',
      retrieved_at: '2026-04-24',
    },
  },
  {
    id: 'ar-caba-b-006',
    category: 'prioridad',
    question_es:
      'En una intersección sin semáforos ni señales, ¿quién tiene la prioridad de paso?',
    question_ru: 'На перекрёстке без светофоров и знаков, кто имеет приоритет?',
    options: [
      { id: 'a', text_es: 'El que circula por la derecha.', text_ru: 'Тот, кто едет справа.' },
      { id: 'b', text_es: 'El que circula por la izquierda.', text_ru: 'Тот, кто едет слева.' },
      { id: 'c', text_es: 'El que llega primero.', text_ru: 'Тот, кто приехал первым.' },
    ],
    correct_option_ids: ['a'],
    explanation_ru:
      'Базовое правило: приоритет у того, кто подъезжает справа (regla de la derecha), если иное не указано знаками.',
    source: {
      title: 'Ley Nacional de Tránsito 24.449 (placeholder)',
      url: 'https://www.argentina.gob.ar/normativa/nacional/ley-24449-818',
      retrieved_at: '2026-04-24',
    },
  },
  {
    id: 'ar-caba-b-007',
    category: 'documentacion',
    question_es: '¿Qué documentación debe llevar obligatoriamente un conductor particular en CABA?',
    question_ru:
      'Какие документы обязан иметь при себе частный водитель в CABA?',
    options: [
      { id: 'a', text_es: 'Licencia, cédula verde/azul y comprobante de seguro.', text_ru: 'Права, зелёная/синяя cédula и страховка.' },
      { id: 'b', text_es: 'Solamente la licencia.', text_ru: 'Только права.' },
      { id: 'c', text_es: 'Solo el DNI.', text_ru: 'Только DNI.' },
    ],
    correct_option_ids: ['a'],
    explanation_ru:
      'Водитель обязан иметь: действующие права, техпаспорт (cédula verde или azul) и полис обязательного страхования.',
    source: {
      title: 'Ley Nacional de Tránsito 24.449 art. 40 (placeholder)',
      url: 'https://www.argentina.gob.ar/normativa/nacional/ley-24449-818',
      retrieved_at: '2026-04-24',
    },
  },
  {
    id: 'ar-caba-b-008',
    category: 'seguridad',
    question_es: '¿Cuándo es obligatorio el uso del cinturón de seguridad?',
    question_ru: 'Когда обязательно использовать ремень безопасности?',
    type: 'single_choice',
    options: [
      { id: 'a', text_es: 'Solo en autopista.', text_ru: 'Только на автомагистрали.' },
      { id: 'b', text_es: 'Siempre, para todos los ocupantes del vehículo.', text_ru: 'Всегда, для всех пассажиров автомобиля.' },
      { id: 'c', text_es: 'Solo para el conductor.', text_ru: 'Только для водителя.' },
    ],
    correct_option_ids: ['b'],
    explanation_ru:
      'Ремень безопасности обязателен для всех пассажиров на любом типе дороги.',
    source: {
      title: 'Ley Nacional de Tránsito 24.449 (placeholder)',
      url: 'https://www.argentina.gob.ar/normativa/nacional/ley-24449-818',
      retrieved_at: '2026-04-24',
    },
  },
];

async function main() {
  for (const q of SEED) {
    await prisma.question.upsert({
      where: { id: q.id },
      update: {
        category: q.category,
        questionEs: q.question_es,
        questionRu: q.question_ru,
        type: q.type ?? 'single_choice',
        correctOptionIds: q.correct_option_ids,
        media: q.media ?? undefined,
        explanationRu: q.explanation_ru,
        source: q.source,
      },
      create: {
        id: q.id,
        jurisdiction: 'CABA',
        licenseClass: 'B',
        category: q.category,
        questionEs: q.question_es,
        questionRu: q.question_ru,
        type: q.type ?? 'single_choice',
        correctOptionIds: q.correct_option_ids,
        media: q.media ?? undefined,
        explanationRu: q.explanation_ru,
        source: q.source,
      },
    });

    await prisma.questionOption.deleteMany({ where: { questionId: q.id } });
    await prisma.questionOption.createMany({
      data: q.options.map((opt, idx) => ({
        questionId: q.id,
        optionId: opt.id,
        textEs: opt.text_es,
        textRu: opt.text_ru,
        sortOrder: idx,
      })),
    });
  }

  console.log(`Seeded ${SEED.length} questions.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
