import React, { useEffect, useMemo, useState } from 'react'
import { Grid, Slider, Typography, Card, CardContent, Button, ButtonGroup } from '@mui/material'
import { fetchMetrics, MetricsResponse } from '../api/metrics'
import { fetchBacktest } from '../api/backtest'
import ThresholdTable from '../components/ThresholdTable'
import ThresholdChart from '../components/ThresholdChart'
import BacktestChart from '../components/BacktestChart'
import BusinessEffectCard from '../components/BusinessEffectCard'
import InfoLegend from '../components/InfoLegend'

const ThresholdPage: React.FC = () => {
  const [data, setData] = useState<MetricsResponse | null>(null)
  const [thr, setThr] = useState<number>(0.5)
  const [btRows, setBtRows] = useState<any[]>([])
  const animateTo = (t: number) => {
    const start = thr
    const diff = t - start
    const dur = 450
    const t0 = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur)
      setThr(start + diff * p)
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  useEffect(() => { (async () => {
    const m = await fetchMetrics()
    setData(m)
    if (typeof m.current_threshold === 'number') setThr(m.current_threshold)
    try { const bt = await fetchBacktest(); setBtRows(bt.rows) } catch {}
  })() }, [])

  const current = useMemo(() => {
    const rows = data?.thresholds ?? []
    if (!rows.length) return null
    let best = rows[0]
    for (const r of rows) {
      if (Math.abs(r.threshold - thr) < Math.abs(best.threshold - thr)) best = r
    }
    return best
  }, [data, thr])

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}><InfoLegend /></Grid>
      <Grid item xs={12}><BacktestChart rows={btRows} /></Grid>
      <Grid item xs={12}><ThresholdChart rows={data?.thresholds ?? []} current={current ?? null} /></Grid>
      <Grid item xs={12}><ThresholdTable rows={data?.thresholds ?? []} /></Grid>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6">Порог срабатывания</Typography>
            <ButtonGroup sx={{ mb: 1 }}>
              <Button onClick={() => animateTo(0.20)}>Консервативный</Button>
              <Button onClick={() => animateTo(0.10)}>Сбалансированный</Button>
              <Button onClick={() => animateTo(0.05)}>Агрессивный</Button>
            </ButtonGroup>
            <Slider value={thr} min={0} max={1} step={0.01} onChange={(_, v) => setThr(v as number)} />
            {current && (
              <Typography>Оценка при пороге {current.threshold.toFixed(2)}: precision {current.precision.toFixed(3)}, recall {current.recall.toFixed(3)}, TP {current.tp}, FP {current.fp}</Typography>
            )}
            {current && (
              <Typography sx={{ mt: 1 }}>В этом режиме ожидаем примерно {current.tp} предотвращённых мошенничеств и {current.fp} ложных блокировок.</Typography>
            )}
            <Typography sx={{ mt: 1 }}>Консервативный → меньше FP, больше FN; Агрессивный → больше TP, больше FP.</Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12}><BusinessEffectCard rows={data?.thresholds ?? []} currentThreshold={thr} cost_fp={data?.business?.cost_fp ?? 0} benefit_tp={data?.business?.benefit_tp ?? 0} /></Grid>
    </Grid>
  )
}

export default ThresholdPage