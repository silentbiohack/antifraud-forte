import React, { useEffect, useState } from 'react'
import { Grid, Typography } from '@mui/material'
import { fetchMetrics, MetricsResponse } from '../api/metrics'
import BusinessEffectCard from '../components/BusinessEffectCard'

const BusinessPage: React.FC = () => {
  const [data, setData] = useState<MetricsResponse | null>(null)
  const [thr, setThr] = useState<number>(0.5)
  useEffect(() => { (async () => { const m = await fetchMetrics(); setData(m); if (typeof m.current_threshold === 'number') setThr(m.current_threshold) })() }, [])
  return (
    <Grid container spacing={3}>
      <Grid item xs={12}><Typography variant="h5">Бизнес‑эффект</Typography></Grid>
      <Grid item xs={12}><BusinessEffectCard rows={data?.thresholds ?? []} currentThreshold={thr} cost_fp={data?.business?.cost_fp ?? 0} benefit_tp={data?.business?.benefit_tp ?? 0} /></Grid>
    </Grid>
  )
}

export default BusinessPage