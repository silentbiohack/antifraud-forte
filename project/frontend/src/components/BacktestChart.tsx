import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Label } from 'recharts'
import type { BacktestRow } from '../api/metrics'

type Props = { rows: BacktestRow[] }

const BacktestChart: React.FC<Props> = ({ rows }) => {
  const data = rows.map(r => ({ period: r.period, precision: r.precision, recall: r.recall, tp: r.tp, fp: r.fp }))
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Динамика по месяцам</Typography>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data}>
            <XAxis dataKey="period">
              <Label value="Месяц" position="insideBottom" offset={-5} />
            </XAxis>
            <YAxis>
              <Label value="Значение" angle={-90} position="insideLeft" />
            </YAxis>
            <Tooltip labelFormatter={(label) => `Период: ${label}`} formatter={(val, name) => [Number(val).toFixed(4), name]} />
            <Legend verticalAlign="bottom" height={36} />
            <Line type="monotone" dataKey="precision" stroke="#3949ab" dot isAnimationActive />
            <Line type="monotone" dataKey="recall" stroke="#d32f2f" dot isAnimationActive />
            <Line type="monotone" dataKey="tp" stroke="#2e7d32" dot isAnimationActive />
            <Line type="monotone" dataKey="fp" stroke="#ed6c02" dot isAnimationActive />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default BacktestChart