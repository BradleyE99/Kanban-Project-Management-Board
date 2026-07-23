import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import { PreferencesProvider } from './contexts/PreferencesContext'
import { BoardDataProvider } from './contexts/BoardDataContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ToastProvider>
        <PreferencesProvider>
          <BoardDataProvider>
            <App />
          </BoardDataProvider>
        </PreferencesProvider>
      </ToastProvider>
    </AuthProvider>
  </StrictMode>,
)
