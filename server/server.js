const express = require('express');

const app = express();
const PORT = 3000;

// Позволяет серверу принимать данные в формате JSON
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

// Функция быстрой сортировки строк (QuickSort)
function quickSortStrings(arr) {
  if (arr.length <= 1) {
    return arr;
  }

  // Выбираем опорный элемент
  const pivot = arr[Math.floor(arr.length / 2)];

  const left = [];
  const middle = [];
  const right = [];

  // Распределяем элементы относительно опорного
  for (const item of arr) {
    const cmp = item.localeCompare(pivot, 'ru', {
      sensitivity: 'variant'
    });

    if (cmp < 0) {
      left.push(item);
    } else if (cmp > 0) {
      right.push(item);
    } else {
      middle.push(item);
    }
  }

  // Рекурсивно сортируем части и объединяем результат
  return [
    ...quickSortStrings(left),
    ...middle,
    ...quickSortStrings(right)
  ];
}

// Endpoint для сортировки массива строк
app.post('/api/v1/sort-strings', (req, res) => {
  const { items } = req.body || {};

  // Проверяем наличие массива
  if (!Array.isArray(items)) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Поле items обязательно и должно быть массивом строк'
      }
    });
  }

  // Проверяем, что массив не пустой
  if (items.length === 0) {
    return res.status(400).json({
      error: {
        code: 'EMPTY_ARRAY',
        message: 'Передан пустой массив строк'
      }
    });
  }

  // Проверяем максимальное количество элементов
  if (items.length > 10000) {
    return res.status(400).json({
      error: {
        code: 'ARRAY_TOO_LARGE',
        message: 'Массив не должен содержать более 10000 элементов'
      }
    });
  }

  const normalized = [];

  // Проверяем каждый элемент массива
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

  // Сортируем массив
  const sorted = quickSortStrings(normalized);

  // Выводим результат в консоль сервера
  console.log('[Сервер] Исходный массив:', normalized);
  console.log('[Сервер] Отсортированный массив:', sorted);

  // Отправляем результат клиенту
  return res.status(200).json({
    data: {
      algorithm: 'QuickSort',
      count: sorted.length,
      sorted: sorted
    }
  });
});

// Запускаем сервер
app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
