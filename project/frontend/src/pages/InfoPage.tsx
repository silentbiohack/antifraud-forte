import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import OnboardingContent from '../components/OnboardingContent'

const InfoPage: React.FC = () => (
  <Card>
    <CardContent>
      <Typography variant="h5">Пояснение метрик антифрод-системы</Typography>
      <OnboardingContent />
    </CardContent>
  </Card>
)

export default InfoPage