import React, { useRef, useState } from 'react'
import { Backdrop, Card, CardContent, Typography, Box, Button } from '@mui/material'

type Slide = { title: string, items: string[] }

const slides: Slide[] = [
  {
    title: 'Основные типы ошибок модели',
    items: [
      'TP — Модель правильно нашла мошенничество. Хороший результат.',
      'FP — Модель ошибочно заблокировала чистую операцию. Плохо: клиент сталкивается с неудобством.',
      'TN — Модель правильно пропустила чистую операцию. Всё ок.',
      'FN — Мошенничество было, но модель его не увидела. Самая опасная ошибка — ведёт к прямым потерям.'
    ]
  },
  {
    title: 'Метрики качества',
    items: [
      'Precision — насколько аккуратны тревоги модели. Высокий precision = мало FP.',
      'Recall — насколько хорошо модель ловит мошенничества. Высокий recall = мало FN.',
      'F1-score — баланс между precision и recall.',
      'ROC-AUC — способность отличать мошенничество от нормальных операций без порога. 0.5 — монетка, 0.8+ — хорошая.'
    ]
  },
  {
    title: 'Матрица ошибок',
    items: [
      'Показывает взаимосвязь прогнозов и реальности: TN/FP; FN/TP.',
      'Используется для анализа причин ошибок и улучшения модели.'
    ]
  },
  {
    title: 'Анализ порога (threshold)',
    items: [
      'Низкий порог → много TP, но много FP.',
      'Высокий порог → мало FP, но много FN.',
      'Trade-off помогает выбрать баланс для бизнеса.'
    ]
  },
  {
    title: 'SHAP и важность признаков',
    items: [
      'Какие признаки и насколько повлияли на решение модели.',
      'Критично для объяснимости и доверия к системе.'
    ]
  }
]

type Props = { open: boolean, onClose: () => void }

const OnboardingOverlay: React.FC<Props> = ({ open, onClose }) => {
  const [idx, setIdx] = useState(0)
  const startX = useRef<number | null>(null)

  const prev = () => setIdx(i => Math.max(0, i - 1))
  const next = () => setIdx(i => Math.min(slides.length - 1, i + 1))

  const onTouchStart = (e: React.TouchEvent) => { startX.current = e.touches[0].clientX }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current == null) return
    const dx = e.changedTouches[0].clientX - startX.current
    startX.current = null
    if (Math.abs(dx) < 50) return
    if (dx < 0) next(); else prev()
  }

  const s = slides[idx]
  return (
    <Backdrop open={open} sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.modal + 1 }}>
      <Box sx={{ width: 'min(840px, 92vw)', maxHeight: '80vh' }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="h6">Онбординг: как пользоваться</Typography>
              <Button variant="text" onClick={onClose} color="inherit">Закрыть</Button>
            </Box>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>{s.title}</Typography>
            {s.items.map((t, i) => (
              <Typography key={i} sx={{ mb: 0.5 }}>{t}</Typography>
            ))}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2 }}>
              <Button onClick={prev} disabled={idx === 0}>Назад</Button>
              <Box>
                {slides.map((_, i) => (
                  <span key={i} style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 4, margin: '0 4px', background: i === idx ? '#1976d2' : '#b0bec5' }} />
                ))}
              </Box>
              <Button onClick={next} disabled={idx === slides.length - 1}>Далее</Button>
            </Box>
            <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'text.secondary' }}>Свайпните по карточке влево/вправо, чтобы перейти между шагами.</Typography>
          </CardContent>
        </Card>
      </Box>
    </Backdrop>
  )
}

export default OnboardingOverlay