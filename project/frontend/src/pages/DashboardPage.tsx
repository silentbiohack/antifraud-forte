import React, { useEffect, useState } from 'react'
import { Grid, Button } from '@mui/material'
import { fetchMetrics, MetricsResponse } from '../api/metrics'
import MetricsCards from '../components/MetricsCards'
import ConfusionMatrix from '../components/ConfusionMatrix'
import TopFeaturesChart from '../components/TopFeaturesChart'
import ModelInfoCard from '../components/ModelInfoCard'
import ClassDistributionChart from '../components/ClassDistributionChart'
import InfoLegend from '../components/InfoLegend'
import ShapSummaryChart from '../components/ShapSummaryChart'
import { Card, CardContent, Typography, Tooltip } from '@mui/material'
import { useAuth } from '../auth/AuthContext'
import OnboardingOverlay from '../components/OnboardingOverlay'

const DashboardPage: React.FC = () => {
  const [data, setData] = useState<MetricsResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const { isAuthenticated } = useAuth()
  const [showOnboarding, setShowOnboarding] = useState(false)
  const load = async () => { setLoading(true); try { setData(await fetchMetrics()) } finally { setLoading(false) } }
  useEffect(() => { load() }, [])
  useEffect(() => {
    if (isAuthenticated && localStorage.getItem('onboardingDismissed') !== '1') {
      if (localStorage.getItem('showOnboarding') === '1') {
        setShowOnboarding(true)
        localStorage.setItem('showOnboarding', '0')
      }
    }
  }, [isAuthenticated])
  return (
    <Grid container spacing={3}>
      {showOnboarding && (
        <OnboardingOverlay open={showOnboarding} onClose={() => { localStorage.setItem('onboardingDismissed', '1'); setShowOnboarding(false) }} />
      )}
      <Grid item xs={12}><Button variant="outlined" onClick={load} disabled={loading}>{loading ? 'Обновляю…' : 'Обновить'}</Button></Grid>
      <Grid item xs={12}><ModelInfoCard info={data?.model_info} /></Grid>
      <Grid item xs={12}>{data?.current_threshold != null && (
        <Card>
          <CardContent>
            <Typography variant="h6">Текущий рабочий порог</Typography>
            <Typography>
              Порог: {Number(data.current_threshold).toFixed(2)}{' '}
              <Tooltip title="Порог — это граница, выше которой модель считает транзакцию подозрительной."><span style={{ cursor: 'help', color: '#90caf9' }}>i</span></Tooltip>
            </Typography>
          </CardContent>
        </Card>
      )}</Grid>
      <Grid item xs={6}><MetricsCards title="Метрики (val)" metrics={data?.val ?? null} /></Grid>
      <Grid item xs={6}><MetricsCards title="Метрики (test)" metrics={data?.test ?? null} /></Grid>
      <Grid item xs={12}><ClassDistributionChart rows={data?.class_distribution ?? []} /></Grid>
      
      <Grid item xs={6}><ConfusionMatrix title="Матрица ошибок (val)" metrics={data?.val ?? null} /></Grid>
      <Grid item xs={6}><ConfusionMatrix title="Матрица ошибок (test)" metrics={data?.test ?? null} /></Grid>
      <Grid item xs={12}><TopFeaturesChart items={data?.feature_importances ?? []} /></Grid>
      <Grid item xs={12}><ShapSummaryChart items={data?.shap_summary ?? []} /></Grid>
    </Grid>
  )
}

export default DashboardPage