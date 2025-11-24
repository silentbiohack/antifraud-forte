import React from 'react'
import { Card, CardContent, Typography, Button, Box } from '@mui/material'
import OnboardingContent from './OnboardingContent'

type Props = { onClose?: () => void }

const OnboardingCard: React.FC<Props> = ({ onClose }) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6">Онбординг: как пользоваться</Typography>
        <Button variant="text" onClick={onClose}>Закрыть</Button>
      </Box>
      <OnboardingContent />
    </CardContent>
  </Card>
)

export default OnboardingCard