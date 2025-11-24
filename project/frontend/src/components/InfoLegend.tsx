import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'

const InfoLegend: React.FC = () => (
  <Card>
    <CardContent>
      <Typography variant="h6">Подсказки по метрикам</Typography>
      <Typography>TP — Правильно пойманные мошеннические транзакции. Хороший результат.</Typography>
      <Typography>FP — Чистые переводы, ошибочно заблокированные. Ложные тревоги — ухудшают опыт клиентов.</Typography>
      <Typography>TN — Корректно пропущенные чистые транзакции.</Typography>
      <Typography>FN — Мошенничества, которые модель пропустила. Самый опасный тип ошибки.</Typography>
      <Typography>Precision — доля правильных срабатываний. Чем выше, тем меньше ложных блокировок.</Typography>
      <Typography>Recall — доля найденных мошенничеств. Чем выше, тем меньше пропусков.</Typography>
      <Typography>F1-score — баланс точности и полноты.</Typography>
      <Typography>ROC-AUC — способность отличать мошенничество от чистых операций независимо от порога.</Typography>
      <Typography>Матрица ошибок — показывает FP, FN, TP, TN.</Typography>
      <Typography>Trade-off по порогу — как меняются precision/recall при разных порогах.</Typography>
      <Typography>Feature Importance / SHAP — вклад признаков в решение модели.</Typography>
    </CardContent>
  </Card>
)

export default InfoLegend