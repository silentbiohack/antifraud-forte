import React, { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, Typography, Grid } from '@mui/material'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, Cell } from 'recharts'
import type { ThresholdRow } from '../api/metrics'

type Props = {
  rows: ThresholdRow[]
  currentThreshold: number
  cost_fp: number
  benefit_tp: number
}

const BusinessEffectCard: React.FC<Props> = ({ rows, currentThreshold, cost_fp, benefit_tp }) => {
  const current = useMemo(() => {
    if (!rows.length) return null
    let best = rows[0]
    for (const r of rows) {
      if (Math.abs(r.threshold - currentThreshold) < Math.abs(best.threshold - currentThreshold)) best = r
    }
    return best
  }, [rows, currentThreshold])

  const tp = current?.tp ?? 0
  const fp = current?.fp ?? 0
  const prevented = benefit_tp * tp
  const cost = cost_fp * fp
  const effect = prevented - cost
  const fmt = (n: number) => n.toLocaleString('ru-RU', { style: 'currency', currency: 'KZT', currencyDisplay: 'symbol', maximumFractionDigits: 0 })
  const [animPrev, setAnimPrev] = useState(0)
  const [animCost, setAnimCost] = useState(0)
  const [animEffect, setAnimEffect] = useState(0)
  useEffect(() => {
    const dur = 600
    const t0 = performance.now()
    const prev0 = animPrev
    const cost0 = animCost
    const eff0 = animEffect
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur)
      setAnimPrev(prev0 + (prevented - prev0) * p)
      setAnimCost(cost0 + (cost - cost0) * p)
      setAnimEffect(eff0 + (effect - eff0) * p)
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prevented, cost, effect])
  const chartData = [{ name: 'Предотвращённый ущерб', value: prevented }, { name: 'Стоимость ложных блокировок', value: cost }]

  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Бизнес-эффект при текущем пороге</Typography>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}><Typography>Параметры: ущерб одной мошеннической транзакции — {fmt(benefit_tp)}, стоимость ложной блокировки — {fmt(cost_fp)}</Typography></Grid>
          <Grid item xs={12}><Typography>TP: {tp}, FP: {fp}</Typography></Grid>
          <Grid item xs={12}><Typography>Предотвращённый ущерб: {tp} × {fmt(benefit_tp)} = {fmt(animPrev)}</Typography></Grid>
          <Grid item xs={12}><Typography>Стоимость ложных блокировок: {fp} × {fmt(cost_fp)} = {fmt(animCost)}</Typography></Grid>
          <Grid item xs={12}><Typography>Чистый эффект: {fmt(animEffect)}</Typography></Grid>
          <Grid item xs={12}><Typography>При текущем пороге мы предотвращаем мошенничества на сумму ~{fmt(animPrev)} и создаём ложных блокировок на ~{fmt(animCost)}. Чистый эффект: {animEffect >= 0 ? '+' : ''}{fmt(animEffect)} (на выборке).</Typography></Grid>
          <Grid item xs={12}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" interval={0} />
                <YAxis hide />
                <Tooltip formatter={(val) => fmt(Number(val))} />
                <Legend />
                <Bar dataKey="value" name="Сумма" isAnimationActive>
                  {chartData.map((d, i) => (
                    <Cell key={i} fill={i === 0 ? '#2e7d32' : '#d32f2f'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Grid>
          <Grid item xs={12}><Typography variant="body2">Цифры примерные, чтобы показать порядок величин и бизнес‑эффект.</Typography></Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default BusinessEffectCard