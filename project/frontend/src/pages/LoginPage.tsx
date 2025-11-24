import React, { useState } from 'react'
import { Box, Card, CardContent, Typography, TextField, Button, Alert } from '@mui/material'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation() as any
  const from = location.state?.from?.pathname || '/'

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    login(
      username,
      password,
      () => navigate(from, { replace: true }),
      (msg) => setError(msg)
    )
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 64px)', background: 'linear-gradient(180deg, #eef2f7 0%, #f6f9fc 100%)' }}>
      <Card sx={{ width: 420 }}>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 2, textAlign: 'center' }}>Вход в AntiFraud-кабинет</Typography>
          <form onSubmit={onSubmit}>
            <TextField label="Логин" value={username} onChange={e => setUsername(e.target.value)} fullWidth sx={{ mb: 2 }} />
            <TextField label="Пароль" type="password" value={password} onChange={e => setPassword(e.target.value)} fullWidth sx={{ mb: 2 }} />
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <Button type="submit" variant="contained" color="primary" fullWidth disabled={isLoading} sx={{ py: 1.2 }}>
              ВОЙТИ
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  )
}

export default LoginPage