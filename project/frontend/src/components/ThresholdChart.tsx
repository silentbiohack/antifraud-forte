import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Label, ReferenceDot, ReferenceLine } from 'recharts'
import type { ThresholdRow } from '../api/metrics'

type Props = { rows: ThresholdRow[], current?: ThresholdRow | null }

const ThresholdChart: React.FC<Props> = ({ rows, current }) => {
  const data = rows.map(r => ({ threshold: r.threshold, precision: r.precision, recall: r.recall, tp: r.tp, fp: r.fp }))
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Trade-off по порогу</Typography>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data}>
            <XAxis dataKey="threshold">
              <Label value="Порог" position="insideBottom" offset={-5} />
            </XAxis>
            <YAxis>
              <Label value="Значение" angle={-90} position="insideLeft" />
            </YAxis>
            <Tooltip formatter={(val, name) => [Number(val).toFixed(4), name]} />
            <Legend verticalAlign="bottom" height={36} />
            <Line type="monotone" dataKey="precision" stroke="#3949ab" dot isAnimationActive />
            <Line type="monotone" dataKey="recall" stroke="#d32f2f" dot isAnimationActive />
            <Line type="monotone" dataKey="tp" stroke="#2e7d32" dot isAnimationActive />
            <Line type="monotone" dataKey="fp" stroke="#ed6c02" dot isAnimationActive />
            {current && (
              <>
                <ReferenceDot x={current.threshold} y={current.tp} r={5} fill="#2e7d32" stroke="#2e7d32" />
                <ReferenceDot x={current.threshold} y={current.fp} r={5} fill="#ed6c02" stroke="#ed6c02" />
                <ReferenceLine x={current.threshold} stroke="#4E6BFA" strokeDasharray="4 2" label={{ value: 'Текущий порог', position: 'top', fill: '#4E6BFA' }} />
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default ThresholdChart