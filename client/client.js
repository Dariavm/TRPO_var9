const readline = require('readline');

// Создаём интерфейс для ввода данных пользователем
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Запрашиваем строки у пользователя
rl.question(
  'Введите элементы массива через запятую (например: Молоко, Батон, Яблоки, Кефир): ',
  async (userInput) => {
    try {
      // Преобразуем введённую строку в массив
      const items = userInput
        .split(',')
        .map(s => s.trim());

      // Отправляем массив на сервер
      const response = await fetch(
        'http://localhost:3000/api/v1/sort-strings',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ items })
        }
      );

      // Получаем ответ сервера
      const result = await response.json();

      // Проверяем результат выполнения запроса
      if (response.ok) {
        console.log('\n[Клиент] Сортировка выполнена успешно!');
        console.log('[Клиент] Алгоритм:', result.data.algorithm);
        console.log('[Клиент] Количество элементов:', result.data.count);
        console.log('[Клиент] Отсортированный массив:');

        result.data.sorted.forEach((item, index) => {
          console.log(`${index + 1}. ${item}`);
        });
      } else {
        console.error('\n[Клиент] Ошибка!');
        console.error('Код:', result.error.code);
        console.error('Сообщение:', result.error.message);
      }
    } catch (err) {
      console.error(
        '\n[Клиент] Не удалось подключиться к серверу:',
        err.message
      );
    } finally {
      rl.close();
    }
  }
);
