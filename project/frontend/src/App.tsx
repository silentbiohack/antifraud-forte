import React from 'react'
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom'
import { AppBar, Toolbar, Typography, Button, Container, FormControlLabel, Switch } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { getTheme } from './theme'
import DashboardPage from './pages/DashboardPage'
import ThresholdPage from './pages/ThresholdPage'
import DemoPage from './pages/DemoPage'
import InfoPage from './pages/InfoPage'
import BusinessPage from './pages/BusinessPage'
import ModelPage from './pages/ModelPage'
import LoginPage from './pages/LoginPage'
import { AuthProvider, useAuth } from './auth/AuthContext'
import RequireAuth from './auth/RequireAuth'
import ProgressOverlay from './components/ProgressOverlay'

const TopBar: React.FC<{ mode: 'light' | 'dark', setMode: (m: 'light' | 'dark') => void }> = ({ mode, setMode }) => {
  const { isAuthenticated, logout, isLoading } = useAuth()
  const navigate = useNavigate()
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>AntiFraud</Typography>
          {isAuthenticated && <Button color="inherit" component={Link} to="/" sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>Обзор</Button>}
          {isAuthenticated && <Button color="inherit" component={Link} to="/threshold" sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>Порог</Button>}
          {isAuthenticated && <Button color="inherit" component={Link} to="/business" sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>Бизнес‑эффект</Button>}
          {isAuthenticated && <Button color="inherit" component={Link} to="/model" sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>Модель</Button>}
          {isAuthenticated && <Button color="inherit" component={Link} to="/demo" sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>Проверка</Button>}
          <Button color="inherit" component={Link} to="/info" sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>Онбординг</Button>
          <FormControlLabel sx={{ mr: 2 }} control={<Switch checked={mode==='dark'} onChange={(_, checked) => setMode(checked ? 'dark' : 'light')} />} label={mode === 'dark' ? 'Тёмная' : 'Светлая'} />
          {isAuthenticated ? (
            <Button color="inherit" onClick={() => { logout(); navigate('/login') }}>Выйти</Button>
          ) : (
            <Button color="inherit" component={Link} to="/login">Войти</Button>
          )}
        </Toolbar>
      </AppBar>
      <ProgressOverlay open={isLoading} />
    </>
  )
}

const App: React.FC = () => {
  const [mode, setMode] = React.useState<'light' | 'dark'>(() => (localStorage.getItem('themeMode') === 'dark' ? 'dark' : 'light'))
  React.useEffect(() => { localStorage.setItem('themeMode', mode) }, [mode])
  const theme = React.useMemo(() => getTheme(mode), [mode])
  return (
    <AuthProvider>
      <ThemeProvider theme={theme}>
        <BrowserRouter>
          <TopBar mode={mode} setMode={setMode} />
          <Container sx={{ mt: 3 }}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/" element={<RequireAuth><DashboardPage /></RequireAuth>} />
              <Route path="/threshold" element={<RequireAuth><ThresholdPage /></RequireAuth>} />
              <Route path="/business" element={<RequireAuth><BusinessPage /></RequireAuth>} />
              <Route path="/demo" element={<RequireAuth><DemoPage /></RequireAuth>} />
              <Route path="/model" element={<RequireAuth><ModelPage /></RequireAuth>} />
              <Route path="/info" element={<InfoPage />} />
            </Routes>
          </Container>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App