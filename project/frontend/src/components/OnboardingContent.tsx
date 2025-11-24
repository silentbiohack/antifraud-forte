import React from 'react'
import { Typography } from '@mui/material'

const OnboardingContent: React.FC = () => (
  <>
    <Typography variant="h6" sx={{ mt: 0 }}>1. Основные типы ошибок модели</Typography>
    <Typography>TP — Модель правильно нашла мошенничество. Хороший результат.</Typography>
    <Typography>FP — Модель ошибочно заблокировала чистую операцию. Плохо: клиент сталкивается с неудобством.</Typography>
    <Typography>TN — Модель правильно пропустила чистую операцию. Всё ок.</Typography>
    <Typography>FN — Мошенничество было, но модель его не увидела. Самая опасная ошибка — ведёт к прямым потерям.</Typography>
    <Typography variant="h6" sx={{ mt: 2 }}>2. Метрики качества</Typography>
    <Typography>Precision — насколько аккуратны тревоги модели. Высокий precision = мало FP.</Typography>
    <Typography>Recall — насколько хорошо модель ловит мошенничества. Высокий recall = мало FN.</Typography>
    <Typography>F1-score — баланс между precision и recall.</Typography>
    <Typography>ROC-AUC — способность отличать мошенничество от нормальных операций без порога.</Typography>
    <Typography>0.5 — как монетка, 0.6–0.7 — слабая, 0.7–0.8 — нормальная, 0.8+ — хорошая.</Typography>
    <Typography variant="h6" sx={{ mt: 2 }}>3. Матрица ошибок</Typography>
    <Typography>Показывает взаимосвязь прогнозов и реальности: TN/FP; FN/TP. Используется для анализа причин ошибок.</Typography>
    <Typography variant="h6" sx={{ mt: 2 }}>4. Анализ порога (threshold)</Typography>
    <Typography>Низкий порог → много TP, но много FP. Высокий порог → мало FP, но много FN. Trade-off помогает выбрать баланс.</Typography>
    <Typography variant="h6" sx={{ mt: 2 }}>5. SHAP и важность признаков</Typography>
    <Typography>Какие признаки и насколько повлияли на решение модели. Это критично для объяснимости.</Typography>
  </>
)

export default OnboardingContent