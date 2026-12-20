const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDocument = YAML.load('../openapi.yaml');
const { rateLimitMiddleware } = require('./middlewares/rateLimit.middleware');
const { forbiddenMiddleware } = require('./middlewares/forbidden.middleware');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Обработка ошибок при неправильном JSON
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Некорректный формат JSON в теле запроса'
      }
    });
  }
  next(err);
});

// Заполнение req.auth по заголовку X-User-Id
app.use((req, res, next) => {
  const uid = req.headers['x-user-id'];
  if (uid === '11111111-1111-4111-8111-111111111101') {
    req.auth = { role: 'ADMIN', emailConfirmed: true, isBlocked: false };
  } else if (uid === '22222222-2222-4222-8222-222222222201') {
    req.auth = { role: 'OPERATOR', emailConfirmed: true, isBlocked: false };
  } else if (uid === '44444444-4444-4444-8444-444444444401') {
    req.auth = { role: 'USER', emailConfirmed: true, isBlocked: false };
  } else {
    req.auth = { role: null, emailConfirmed: false, isBlocked: false };
  }
  next();
});

// 429 TOO MANY REQUESTS — глобально на /api/v1
// Для быстрой демонстрации можно временно поставить max: 5
app.use('/api/v1', rateLimitMiddleware({ windowMs: 60_000, max: 100 }));

// Функция быстрой сортировки строк (QuickSort)
function quickSortStrings(arr) {
  if (arr.length <= 1) return arr;
  const pivot = arr[Math.floor(arr.length / 2)];
  const left = [], middle = [], right = [];
  for (const item of arr) {
    const cmp = item.localeCompare(pivot, 'ru', { sensitivity: 'variant' });
    if (cmp < 0) left.push(item);
    else if (cmp > 0) right.push(item);
    else middle.push(item);
  }
  return [...quickSortStrings(left), ...middle, ...quickSortStrings(right)];
}

// Endpoint из Лаб. №3
app.post('/api/v1/sort-strings', (req, res) => {
  const { items } = req.body || {};

  if (!Array.isArray(items)) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Поле items обязательно и должно быть массивом строк'
      }
    });
  }
  if (items.length === 0) {
    return res.status(400).json({
      error: { code: 'EMPTY_ARRAY', message: 'Передан пустой массив строк' }
    });
  }
  if (items.length > 10000) {
    return res.status(400).json({
      error: {
        code: 'ARRAY_TOO_LARGE',
        message: 'Массив не должен содержать более 10000 элементов'
      }
    });
  }

  const normalized = [];
  for (let i = 0; i < items.length; i++) {
    if (typeof items[i] !== 'string') {
      return res.status(400).json({
        error: {
          code: 'INVALID_ELEMENT_TYPE',
          message: `Элемент с индексом ${i} не является строкой`
        }
      });
    }
    const trimmed = items[i].trim();
    if (trimmed.length === 0) {
      return res.status(400).json({
        error: {
          code: 'EMPTY_STRING_ELEMENT',
          message: `Элемент с индексом ${i} является пустой строкой`
        }
      });
    }
    normalized.push(trimmed);
  }

  const sorted = quickSortStrings(normalized);
  console.log('[Сервер] Исходный массив:', normalized);
  console.log('[Сервер] Отсортированный массив:', sorted);

  return res.status(200).json({
    data: { algorithm: 'QuickSort', count: sorted.length, sorted }
  });
});

// Демонстрационные endpoint-ы для 403 FORBIDDEN

// Только ADMIN
app.get(
  '/api/v1/admin/stats',
  forbiddenMiddleware({ requireRole: 'ADMIN' }),
  (req, res) => {
    res.status(200).json({
      data: { message: 'Статистика доступна только администратору', role: req.auth.role }
    });
  }
);

// Только OPERATOR
app.get(
  '/api/v1/operator/orders',
  forbiddenMiddleware({ requireRole: 'OPERATOR' }),
  (req, res) => {
    res.status(200).json({
      data: { message: 'Список заказов доступен оператору', role: req.auth.role }
    });
  }
);

// Требует подтверждённый email
app.get(
  '/api/v1/account/secure',
  forbiddenMiddleware({ requireConfirmed: true }),
  (req, res) => {
    res.status(200).json({
      data: { message: 'Доступ к защищённому профилю разрешён', role: req.auth.role }
    });
  }
);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});