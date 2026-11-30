import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Login from './components/Login'
import Navigation from './components/Navigation.jsx'
import ProtectedRoute from './components/ProtectedRoute'
import Register from './components/Register'
import { TeamProvider } from './context/TeamContext.jsx'
import Conversation from './pages/Conversation.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Messages from './pages/Messages.jsx'
import NotFound from './pages/NotFound.jsx'
import PlayerProfile from './pages/PlayerProfile.jsx'
import Roster from './pages/Roster.jsx'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <TeamProvider>
        <BrowserRouter>
          <div className="app">
            <Navigation />
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="/roster" element={<Roster />} />
              <Route path="/players/:playerId" element={<PlayerProfile />} />
              <Route path="/messages" element={<Messages />} />
              <Route
                path="/messages/:conversationId"
                element={<Conversation />}
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </BrowserRouter>
      </TeamProvider>
    </AuthProvider>
  )
}

export default App
