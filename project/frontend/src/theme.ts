import { createTheme } from '@mui/material/styles'

export function getTheme(mode: 'light' | 'dark') {
  const isDark = mode === 'dark'
  return createTheme({
    palette: {
      mode,
      primary: { main: isDark ? '#4E6BFA' : '#4E6BFA' },
      secondary: { main: isDark ? '#00C896' : '#00C896' },
      background: {
        default: isDark ? '#1E1F25' : '#F4F6FA',
        paper: isDark ? '#24262e' : '#ffffff'
      },
      error: { main: '#FF5F5F' },
      success: { main: '#41D783' },
      warning: { main: isDark ? '#ffcc80' : '#ffb74d' }
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 }
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            boxShadow: isDark ? '0 6px 18px rgba(0,0,0,0.3)' : '0 4px 14px rgba(0, 0, 0, 0.08)',
            transition: 'box-shadow 0.2s ease, transform 0.2s ease',
            '&:hover': { boxShadow: isDark ? '0 10px 28px rgba(0,0,0,0.45)' : '0 8px 24px rgba(0, 0, 0, 0.12)' }
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 12,
            padding: '6px 14px'
          }
        }
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: isDark
              ? 'linear-gradient(90deg, #1E1F25 0%, #283046 50%, #313a57 100%)'
              : 'linear-gradient(90deg, #425AF5 0%, #4E6BFA 50%, #5c7efa 100%)'
          }
        }
      }
    }
  })
}