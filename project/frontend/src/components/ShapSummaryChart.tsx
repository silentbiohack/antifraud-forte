import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Label } from 'recharts'
import MultiLineTick from './MultiLineTick'

type Props = { items: { name: string, mean_abs_shap: number }[] }

const ShapSummaryChart: React.FC<Props> = ({ items }) => {
  const data = [...items].sort((a,b) => b.mean_abs_shap - a.mean_abs_shap).slice(0, 15)
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Какие факторы сильнее всего влияют на решения модели</Typography>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} margin={{ left: 40, bottom: 80, top: 30 }}>
            <XAxis dataKey="name" interval={0} height={90} tick={<MultiLineTick fontSize={11} maxLines={3} wordsPerLine={2} />} tickMargin={8} tickLine={false}>
              <Label value="Признаки" position="insideBottom" offset={-20} />
            </XAxis>
            <YAxis width={80} tickMargin={8}>
              <Label value="Среднее |SHAP|" angle={-90} position="left" offset={20} />
            </YAxis>
            <Tooltip formatter={(value: any, name: any, props: any) => {
              const v = Number(value)
              const label = props?.payload?.name || 'Признак'
              const level = v >= 0.05 ? 'сильно' : v >= 0.01 ? 'заметно' : 'слабо'
              return [`${v.toFixed(6)}`, `Признак: «${label}». В среднем он ${level} влияет на решение модели.`]
            }} />
            <Legend verticalAlign="top" align="center" wrapperStyle={{ paddingBottom: 8 }} />
            <Bar dataKey="mean_abs_shap" name="Mean |SHAP|" fill="#2e7d32" isAnimationActive radius={[6,6,0,0]} />
          </BarChart>
        </ResponsiveContainer>
        <Typography sx={{ mt: 1 }}>
          Этот график показывает среднее влияние признаков на решение модели.
        </Typography>
      </CardContent>
    </Card>
  )
}

export default ShapSummaryChart