import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Label } from 'recharts'
import MultiLineTick from './MultiLineTick'

type Props = { items: { name: string, importance: number }[] }

const TopFeaturesChart: React.FC<Props> = ({ items }) => {
  const data = [...items].sort((a,b) => b.importance - a.importance).slice(0, 10)
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Топ признаков по важности</Typography>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} margin={{ left: 40, bottom: 80, top: 30 }}>
            <XAxis dataKey="name" interval={0} height={90} tick={<MultiLineTick fontSize={11} maxLines={3} wordsPerLine={2} />} tickMargin={8} tickLine={false}>
              <Label value="Признаки" position="insideBottom" offset={-20} />
            </XAxis>
            <YAxis width={80} tickMargin={8}>
              <Label value="Важность" angle={-90} position="left" offset={20} />
            </YAxis>
            <Tooltip formatter={(value: any, name: any, props: any) => [Number(value).toFixed(4), 'importance']} />
            <Legend verticalAlign="top" align="center" wrapperStyle={{ paddingBottom: 8 }} />
            <Bar dataKey="importance" name="Importance" fill="#3949ab" isAnimationActive radius={[6,6,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default TopFeaturesChart