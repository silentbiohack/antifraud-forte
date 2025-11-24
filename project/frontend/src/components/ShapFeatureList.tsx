import React from 'react'
import { Card, CardContent, Typography, List, ListItem, ListItemText, Tooltip } from '@mui/material'
import type { ShapFeature } from '../api/predict'

type Props = { features: ShapFeature[] }

const ShapFeatureList: React.FC<Props> = ({ features }) => {
  const sorted = [...features].sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
  const tips: Record<string, string> = {
    direction_amount_sum_before: 'Сколько денег проходило в этом направлении раньше. Если сумма была маленькая, а сейчас резко выросла — это может быть подозрительно.',
    client_amount_sum_before: 'Общая сумма переводов клиента ранее. Если раньше переводил мало, а сейчас очень крупно — риск увеличивается.',
    client_amount_diff_from_mean: 'Насколько текущая сумма отличается от среднего размера переводов клиента. Большая разница — признак необычного поведения.',
    client_amount_mean_before: 'Средняя сумма предыдущих переводов клиента. Помогает понять, соответствует ли операция обычной активности.',
    client_minutes_since_prev: 'Сколько времени прошло с момента предыдущего перевода клиента. Слишком частые операции подряд выглядят подозрительно.',
    direction_minutes_since_prev: 'Интервал между операциями по тому же направлению. Частые повторения могут быть аномальными.',
    log_amount: 'Логарифм суммы перевода. Чем больше логарифм — тем крупнее операция.',
    direction_tx_count_before: 'Сколько операций ранее совершали по этому направлению. Нетипичные направления увеличивают риск.',
    tx_dow: 'День недели операции. Мошенничества чаще случаются в выходные или поздно вечером.',
    client_tx_count_before: 'Сколько переводов клиент делал ранее. Резкий всплеск активности может нести риск.',
    client_amount_std_before: 'Насколько колебались суммы предыдущих переводов клиента. Сильное отличие текущей суммы настораживает.',
    tx_hour: 'Час суток операции. Ночные или нетипичные часы для клиента повышают риск.',
    tx_is_weekend: 'Операция в выходной день. Иногда мошенники активнее по выходным.',
    tx_is_night: 'Операция ночью. Ночные операции чаще выглядят подозрительно.'
  }
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Локальный SHAP: вклад признаков</Typography>
        <Typography sx={{ mb: 1 }}>
          Красный — увеличивает риск мошенничества; зелёный — снижает риск.
        </Typography>
        <List>
          {sorted.map((f, i) => {
            const sign = f.contribution >= 0 ? '+' : ''
            return (
              <ListItem key={i}>
                <Tooltip title={tips[f.name] || 'Этот признак влияет на решение модели.'} placement="top-start">
                  <ListItemText
                    primary={`${f.name}: ${f.value.toFixed(4)}`}
                    secondary={<Typography sx={{ color: f.contribution >= 0 ? 'error.main' : 'success.main' }}>{`вклад: ${sign}${f.contribution.toFixed(6)}`}</Typography>}
                  />
                </Tooltip>
              </ListItem>
            )
          })}
        </List>
      </CardContent>
    </Card>
  )
}

export default ShapFeatureList