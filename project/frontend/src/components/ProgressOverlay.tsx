import React from 'react'
import { Box, CircularProgress, Typography, Fade } from '@mui/material'

const ProgressOverlay: React.FC<{ open: boolean }> = ({ open }) => {
  return (
    <Fade in={open} timeout={400}>
      <Box sx={{ position: 'fixed', inset: 0, bgcolor: 'rgba(15, 33, 85, 0.75)', backdropFilter: 'blur(2px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
        <Box sx={{ textAlign: 'center', color: '#e3f2fd', p: 4, borderRadius: 2 }}>
          <CircularProgress size={80} thickness={4} sx={{ color: '#90caf9', mb: 3 }} />
          <Typography variant="h5" sx={{ mb: 1 }}>Загружаем антифрод-кабинет…</Typography>
          <Typography variant="body1">Обновляем метрики, модель и дашборды…</Typography>
        </Box>
      </Box>
    </Fade>
  )
}

export default ProgressOverlay