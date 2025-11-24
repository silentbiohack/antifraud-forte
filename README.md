# AntiFraud Dashboard (Forte)

Проект демонстрирует интерфейс и бэкенд антифрод‑системы для анализа транзакций, настройки порога, интерпретации решений модели (SHAP), расчёта бизнес‑эффекта и управления переобучением.

## Возможности

- Обзор метрик и динамики качества по месяцам
- Интерпретируемость модели:
  - Глобальная: бар‑чарт среднего `|SHAP|` по признакам с подсказками
  - Локальная: вклад признаков по одной транзакции, цвета риск/смягчение, человекопонятные пояснения
- Порог и пресеты: «Консервативный», «Сбалансированный», «Агрессивный», анимация перемещения
- Бизнес‑эффект: предотвращённый ущерб и стоимость ложных блокировок в тенге `₸` с анимацией
- Управление моделью:
  - Переобучение на текущих данных
  - Загрузка CSV/Excel для обучения новой модели (drag‑and‑drop и кнопка)
  - История версий с ROC‑AUC и датой обучения
- Тёмная/светлая темы, дружелюбные тултипы и аккуратная визуализация (Recharts + MUI)

## Архитектура

- Frontend: `React + Vite + Material UI + Recharts`
  - Корень: `project/frontend`
  - Основные страницы: `DashboardPage`, `ThresholdPage`, `ModelPage`, `DemoPage`, `InfoPage`
- Backend: `FastAPI`
  - Корень: `project/src`
  - Основные модули: загрузка/нормализация данных, построение признаков, обучение, метрики, интерпретация (SHAP), API

Ключевые файлы:
- API эндпоинты: `project/src/api_server.py`
  - Метрики: `get_metrics` (project/src/api_server.py:44)
  - Предсказание одной транзакции: `post_predict` (project/src/api_server.py:177)
  - Переобучение: `post_retrain` (project/src/api_server.py:275)
  - История моделей: `get_model_history` (project/src/api_server.py:317)
  - Бэктест по месяцам: `get_backtest` (project/src/api_server.py:256)
  - Опции для формы: `get_options` (project/src/api_server.py:221)
  - Обучение на загруженном файле: `post_upload_retrain` (project/src/api_server.py:339)
- Признаки и фичебилдинг: `project/src/features.py` (например, `build_features`, `FeatureBuilder`)
- Загрузка и нормализация датасета: `project/src/data_loading.py` (`normalize_transactions_df`, `load_transactions`)
- Разбиение по времени: `project/src/preprocess.py` (`temporal_split`)
- Обучение и сохранение: `project/src/model_training.py` (`train_model`, `save_artifacts`, `load_artifacts`)
- Метрики: `project/src/evaluation.py` (`evaluate_metrics`)
- Скрипт обучения: `project/scripts/train.py`

## Требования

- Node.js ≥ 18, npm
- Python ≥ 3.10 (виртуальное окружение рекомендуется)

Рекомендуемые Python‑пакеты:
```
pip install fastapi uvicorn[standard] pandas numpy scikit-learn imbalanced-learn shap python-multipart
```

Frontend зависимости устанавливаются через `npm`.

## Установка и запуск

1) Установить зависимости фронта:
```
cd project/frontend
npm install
```

2) Настроить путь к данным (при необходимости):
- `project/src/config.py` — параметр `DATA_PATH` должен указывать на CSV с транзакциями.
  - Пример: `DATA_PATH = r"C:\Users\Palea\Desktop\Forte\project\src\транзакции_в_Мобильном_интернет_Банкинге.csv"`

3) Запустить бэкенд:
```
cd C:\Users\Palea\Desktop\Forte
python -m project.scripts.run_api
```
- Сервер поднимется на `http://localhost:8000/`

4) Запустить фронтенд:
```
cd project/frontend
npm run dev
```
- Открыть `http://localhost:5173/`

## Данные

Нормализация данных происходит автоматически (`normalize_transactions_df`).
- Поддерживаются CSV (`cp1251`, `utf-8`, `utf-8-sig`, разделитель `;` и `,`) и Excel `.xlsx/.xls`.
- Ожидаемые поля (или их алиасы):
  - Идентификаторы: `cst_dim_id`, `direction`
  - Время: `transdatetime` или `transdate` → создаётся `transdatetime_parsed`
  - Сумма: `amount` → создаётся `amount_num`
  - Таргет: `target` или бинарный столбец (0/1) → создаётся `target_num`
- Фичебилдинг формирует признаки: `tx_hour`, `tx_dow`, `tx_is_weekend`, `tx_is_night`, `log_amount`, исторические по клиенту/направлению и т.д. (см. `project/src/features.py:20-43, 61-83`).

## API (кратко)

- `GET /api/metrics` — свод метрик, фичи, бизнес‑параметры
- `GET /api/backtest` — метрики по периодам (month‑to‑month)
- `POST /api/predict` — прогноз по одной транзакции (amount, datetime, client, direction) с локальным SHAP
- `POST /api/retrain` — переобучение на текущем датасете (`config.DATA_PATH`)
- `POST /api/upload_retrain` — обучение на загруженном файле (CSV/Excel)
- `GET /api/model_history` — истории обучений
- `GET /api/options` — значения для формы демо‑предсказания

## Страницы интерфейса

- Обзор: метрики, распределения классов, текущий порог
- Порог: слайдер + пресеты, график trade‑off, блок бизнес‑эффекта
- Модель: карточка текущей модели, кнопка «Переобучить», «Загрузить данные» (кнопка + drag‑and‑drop), история версий
- Проверка: форма одной транзакции, вероятность, решение, локальный SHAP‑график и список с пояснениями
- Метрики: справка по метрикам (precision/recall/F1/ROC‑AUC) и матрице ошибок

## Бизнес‑эффект

- Параметры (задаются сервером): `FP_COST`, `TP_BENEFIT` → `KZT` (тенге)
- Подсчёт: `предотвращённый ущерб = TP * TP_BENEFIT`, `стоимость блокировок = FP * FP_COST`, `чистый эффект = предотвращённый – стоимость`
- Отображение: числа с анимацией и мини бар‑чарт

## Примечания

- Даты в истории хранятся в секундах или миллисекундах — фронт корректно форматирует оба вида (см. `project/frontend/src/pages/ModelPage.tsx:36-46`).
- Для SHAP используется `TreeExplainer` при наличии признаков дерева, иначе общий `Explainer` (см. `project/src/api_server.py:118-145` и `project/src/api_server.py:197-217`).
- Установка `python-multipart` обязательна для загрузки файлов.

## FAQ

- «Загрузил файл — ошибка?»
  - Сообщение теперь включает деталь: фронт показывает текст `error` от сервера.
  - Проверьте, что в файле есть бинарный таргет (0/1) и поле суммы. Если названия нестандартные, нормализатор их попытается распознать.
- «Где включить тему?» — переключатель в правой части топ‑бара.
- «Где текущий порог?» — в разделе «Порог» и в `metrics` поле `current_threshold`.