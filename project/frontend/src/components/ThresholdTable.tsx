import React from 'react'
import { Card, CardContent, Typography, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material'
import type { ThresholdRow } from '../api/metrics'

type Props = { rows: ThresholdRow[] }

const ThresholdTable: React.FC<Props> = ({ rows }) => (
  <Card>
    <CardContent>
      <Typography variant="h6">Таблица порогов</Typography>
      <Table size="small" sx={{ mt: 1 }}>
        <TableHead>
          <TableRow>
            <TableCell>threshold</TableCell>
            <TableCell>precision</TableCell>
            <TableCell>recall</TableCell>
            <TableCell>F1</TableCell>
            <TableCell>TP</TableCell>
            <TableCell>FP</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={i}>
              <TableCell>{r.threshold.toFixed(2)}</TableCell>
              <TableCell>{r.precision.toFixed(4)}</TableCell>
              <TableCell>{r.recall.toFixed(4)}</TableCell>
              <TableCell>{r.f_beta.toFixed(4)}</TableCell>
              <TableCell>{r.tp}</TableCell>
              <TableCell>{r.fp}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </CardContent>
  </Card>
)

export default ThresholdTable