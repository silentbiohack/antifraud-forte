import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import type { ShapFeature } from '../api/predict'

type Props = { features: ShapFeature[] }

const ShapLocalChart: React.FC<Props> = ({ features }) => {
  const data = [...features]
    .sort((a,b) => Math.abs(b.contribution) - Math.abs(a.contribution))
    .map(f => ({ name: f.name, value: f.value, contribution: f.contribution, dir: f.contribution >= 0 ? 'block' : 'allow' }))
  const tips: Record<string, string> = {
    direction_amount_sum_before: 'Сколько денег проходило в этом направлении раньше. Если сумма была маленькая, а сейчас резко выросла — это может быть подозрительно.',
    client_amount_sum_before: 'Общая сумма переводов клиента ранее. Если раньше переводил мало, а сейчас очень крупно — риск увеличивается.',
    client_amount_diff_from_mean: 'Насколько текущая сумма отличается от среднего размера переводов клиента. Большая разница — признак необычного поведения.',
    client_amount_mean_before: 'Средняя сумма предыдущих переводов клиента. Помогает понять, соответствует ли операция обычной активности.',
    client_minutes_since_prev: 'Сколько времени прошло с момента предыдущего перевода клиента. Слишком частые операции подряд выглядят подозрительно.',
    direction_minutes_since_prev: 'Интервал между операциями по тому же направлению. Частые повторения могут быть аномальными.',
    log_amount: 'Логарифм суммы перевода. Преобразование, помогающее модели работать с большими значениями. Чем больше логарифм — тем крупнее операция.',
    direction_tx_count_before: 'Сколько операций ранее совершали по этому направлению. Нетипичные направления увеличивают риск.',
    tx_dow: 'День недели операции. Мошенничества чаще случаются в выходные или поздно вечером.',
    client_tx_count_before: 'Сколько переводов клиент делал ранее. Резкий всплеск активности может нести риск.',
    client_amount_std_before: 'Насколько колебались суммы предыдущих переводов клиента. Сильное отличие текущей суммы настораживает.',
    tx_hour: 'Час суток операции. Ночные или нетипичные часы для клиента повышают риск.',
    tx_is_weekend: 'Операция в выходной день. Иногда мошенники активнее по выходным.',
    tx_is_night: 'Операция ночью. Ночные операции чаще выглядят подозрительно.'
  }
  const TipContent = (props: any) => {
    const p = props?.payload?.[0]?.payload
    if (!props?.active || !p) return null
    const dirText = p.dir === 'block' ? '🟥 красный — повышает риск' : '🟩 зелёный — снижает риск'
    const text = tips[p.name] || 'Этот признак влияет на решение модели.'
    return (
      <div style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid #ddd', padding: 10, borderRadius: 6 }}>
        <div style={{ fontWeight: 600 }}>{p.name}</div>
        <div style={{ marginTop: 4 }}>{text}</div>
        <div style={{ marginTop: 6, color: p.dir === 'block' ? '#d32f2f' : '#2e7d32' }}>{dirText}</div>
      </div>
    )
  }
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Здесь видно, какие признаки «убедили» модель разрешить или заблокировать перевод.</Typography>
        <Typography sx={{ mb: 1 }}>🟥 красный — повышает риск, 🟩 зелёный — снижает риск.</Typography>
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={data} layout="vertical">
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={160} />
            <Tooltip content={<TipContent />} />
            <Bar dataKey="contribution" name="Вклад" isAnimationActive>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.dir === 'block' ? '#d32f2f' : '#2e7d32'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default ShapLocalChart