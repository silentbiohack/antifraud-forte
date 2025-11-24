import React, { useEffect, useState } from 'react'
import { Grid, Button, Card, CardContent, Typography, Table, TableHead, TableRow, TableCell, TableBody, LinearProgress, Tooltip } from '@mui/material'
import { fetchMetrics, MetricsResponse } from '../api/metrics'
import { fetchModelHistory, postRetrain, postUploadRetrain, ModelHistoryRow } from '../api/model'
import ModelInfoCard from '../components/ModelInfoCard'
import ProgressOverlay from '../components/ProgressOverlay'

const ModelPage: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null)
  const [rows, setRows] = useState<ModelHistoryRow[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string>('')
  const [ok, setOk] = useState<boolean | null>(null)

  const load = async () => {
    const m = await fetchMetrics(); setMetrics(m)
    try { const h = await fetchModelHistory(); setRows(h.rows) } catch {}
  }

  useEffect(() => { load() }, [])

  const retrain = async () => {
    setLoading(true); setMessage(''); setOk(null)
    try {
      const res = await postRetrain()
      const isOk = res.message === 'ok'
      setOk(isOk)
      setMessage(isOk ? `Модель переобучена: ${res.version ?? ''}` : 'Ошибка переобучения')
      await load()
    } catch {
      setOk(false); setMessage('Ошибка переобучения')
    } finally {
      setLoading(false)
    }
  }

  const uploadAndRetrain = async (file: File) => {
    setLoading(true); setMessage(''); setOk(null)
    try {
      const res = await postUploadRetrain(file)
      const isOk = res.message === 'ok'
      setOk(isOk)
      setMessage(isOk ? `Модель обучена на загруженных данных: ${res.version ?? ''}` : `Ошибка загрузки/обучения${res.error ? `: ${res.error}` : ''}`)
      await load()
    } catch {
      setOk(false); setMessage('Ошибка загрузки/обучения')
    } finally {
      setLoading(false)
    }
  }

  const currentVersion = rows.length ? rows[rows.length-1]?.version : ''
  const toDateString = (ts: any) => {
    try {
      if (ts == null) return new Date().toLocaleString()
      const n = Number(ts)
      if (!Number.isFinite(n)) return new Date().toLocaleString()
      let ms = n
      if (n < 1e11) ms = Math.round(n * 1000)
      if (n > 1e14) ms = Math.round(n / 1000)
      const d = new Date(ms)
      return isNaN(d.getTime()) ? new Date().toLocaleString() : d.toLocaleString()
    } catch {
      return new Date().toLocaleString()
    }
  }
  const trainedAtStr = metrics?.model_info?.trained_at ? toDateString(metrics?.model_info?.trained_at) : ''
  return (
    <Grid container spacing={2}>
      <Grid item xs={12}><ModelInfoCard info={metrics?.model_info} /></Grid>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6">Управление моделью</Typography>
            <Typography sx={{ mb: 1 }}>Это модель, которая сейчас проверяет все переводы в системе.</Typography>
            <Typography sx={{ mb: 2 }}>Текущая версия: {currentVersion || '-'}{trainedAtStr ? `, от ${trainedAtStr}` : ''}</Typography>
            <Button variant="contained" onClick={retrain} disabled={loading} sx={{ mr: 2 }}>Переобучить модель</Button>
            <Button variant="outlined" component="label" disabled={loading} sx={{ mr: 2 }}>
              Загрузить данные для обучения новой модели
              <input type="file" hidden accept=".csv,.xlsx,.xls" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadAndRetrain(f) }} />
            </Button>
            <span onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) uploadAndRetrain(f) }} style={{ display: 'inline-block', border: '1px dashed #90caf9', borderRadius: 8, padding: '8px 12px', color: '#1976d2', cursor: 'default' }}>
              или перетащите CSV/Excel сюда
            </span>
            {loading && <LinearProgress sx={{ mt: 1 }} />}
            {message && <Typography sx={{ mt: 1, color: ok ? 'success.main' : 'error.main' }}>{message}</Typography>}
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6">История моделей</Typography>
            <Table size="small" sx={{ mt: 1 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Версия</TableCell>
                  <TableCell>Дата</TableCell>
                  <TableCell>ROC-AUC val</TableCell>
                  <TableCell>ROC-AUC test</TableCell>
                  <TableCell>Комментарий</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((r, i) => (
                  <Tooltip key={r.version ?? i} title="При необходимости можно откатиться к этой версии (концепт)">
                  <TableRow>
                    <TableCell>{r.version}</TableCell>
                    <TableCell>{toDateString(r.trained_at)}</TableCell>
                    <TableCell>{typeof r.val?.roc_auc === 'number' ? r.val.roc_auc.toFixed(4) : '-'}</TableCell>
                    <TableCell>{typeof r.test?.roc_auc === 'number' ? r.test.roc_auc.toFixed(4) : '-'}</TableCell>
                    <TableCell>{(r as any).comment ?? '—'}</TableCell>
                  </TableRow>
                  </Tooltip>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Grid>
      <ProgressOverlay open={loading} />
    </Grid>
  )
}

export default ModelPage