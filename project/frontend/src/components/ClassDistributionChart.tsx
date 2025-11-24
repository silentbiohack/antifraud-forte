import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

type Row = { split: string, n0: number, n1: number, fraud_pct: number }
type Props = { rows: Row[] }

const ClassDistributionChart: React.FC<Props> = ({ rows }) => {
  const data = rows.map(r => ({ split: r.split, clean: r.n0, fraud: r.n1, fraud_pct: (r.fraud_pct * 100) }))
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Распределение классов</Typography>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <XAxis dataKey="split" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="clean" name="0 (чистые)" fill="#2e7d32" />
            <Bar dataKey="fraud" name="1 (мошенничества)" fill="#d32f2f" />
          </BarChart>
        </ResponsiveContainer>
        <Typography variant="body2" sx={{ mt: 1 }}>
          Доля fraud (%): train {data[0]?.fraud_pct?.toFixed(2) ?? '-'}, val {data[1]?.fraud_pct?.toFixed(2) ?? '-'}, test {data[2]?.fraud_pct?.toFixed(2) ?? '-'}
        </Typography>
      </CardContent>
    </Card>
  )
}

export default ClassDistributionChart