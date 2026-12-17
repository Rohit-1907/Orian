import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import StudioApp from './pages/StudioApp.jsx'
import { GlassBreakProvider } from './components/glassBreak/GlassBreakContext.jsx'
import { ThemeProvider } from './theme/ThemeContext.jsx'

export default function App() {
  return (
    <ThemeProvider>
      <GlassBreakProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/studio" element={<StudioApp />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </GlassBreakProvider>
    </ThemeProvider>
  )
}
