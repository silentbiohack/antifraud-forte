import React from 'react'
import { Card, CardContent, Typography, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material'
import type { Metrics } from '../api/metrics'

type Props = { title: string, metrics: Metrics | null }

const ConfusionMatrix: React.FC<Props> = ({ title, metrics }) => {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">{title}</Typography>
        <Table size="small" sx={{ mt: 1 }}>
          <TableHead>
            <TableRow>
              <TableCell></TableCell>
              <TableCell>Pred 0</TableCell>
              <TableCell>Pred 1</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>True 0</TableCell>
              <TableCell>{metrics?.tn ?? '-'}</TableCell>
              <TableCell>{metrics?.fp ?? '-'}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>True 1</TableCell>
              <TableCell>{metrics?.fn ?? '-'}</TableCell>
              <TableCell>{metrics?.tp ?? '-'}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export default ConfusionMatrix