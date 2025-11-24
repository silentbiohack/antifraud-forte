import React from 'react'
import { Grid, Card, CardContent, Typography, Tooltip } from '@mui/material'
import type { Metrics } from '../api/metrics'

type Props = {
  title: string
  metrics: Metrics | null
}

const fmt = (x: number | null | undefined) => x == null || Number.isNaN(x) ? '-' : x.toFixed(4)

const MetricsCards: React.FC<Props> = ({ title, metrics }) => {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">{title}</Typography>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <Typography sx={{ fontWeight: 600 }}>Общая точность модели <Tooltip title="Сводные метрики качества. Precision/Recall/F1/ROC-AUC."><span style={{ cursor: 'help' }}>ℹ️</span></Tooltip></Typography>
          </Grid>
          <Grid item xs={3}><Typography>Precision: {fmt(metrics?.precision)}</Typography></Grid>
          <Grid item xs={3}><Typography>Recall: {fmt(metrics?.recall)}</Typography></Grid>
          <Grid item xs={3}><Typography>F1: {fmt(metrics?.f_beta)}</Typography></Grid>
          <Grid item xs={3}><Typography>ROC-AUC: {fmt(metrics?.roc_auc)}</Typography></Grid>
          <Grid item xs={12} sx={{ mt: 1 }}>
            <Typography sx={{ fontWeight: 600 }}>Ошибки <Tooltip title="TP/TN/FP/FN — матрица ошибок."><span style={{ cursor: 'help' }}>ℹ️</span></Tooltip></Typography>
          </Grid>
          <Grid item xs={3}><Typography>TP: {metrics?.tp ?? '-'}</Typography></Grid>
          <Grid item xs={3}><Typography>FP: {metrics?.fp ?? '-'}</Typography></Grid>
          <Grid item xs={3}><Typography>TN: {metrics?.tn ?? '-'}</Typography></Grid>
          <Grid item xs={3}><Typography>FN: {metrics?.fn ?? '-'}</Typography></Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default MetricsCards