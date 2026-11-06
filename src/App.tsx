import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/hooks/use-auth'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AuditoriaRoute } from '@/components/AuditoriaRoute'
import Layout from './components/Layout'

// Páginas
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AcoesPrograma from './pages/AcoesPrograma'
import TarefasPage from './pages/Tarefas'
import AgendaPage from './pages/Agenda'
import CadastroPage from './pages/Cadastro'
import CertificacoesPage from './pages/Certificacoes'
import ModelosAnexosPage from './pages/ModelosAnexos'
import EnvioCadprevPage from './pages/EnvioCadprev'
import AuditoriaPage from './pages/Auditoria'
import MeusDadosPage from './pages/MeusDados'
import NotFound from './pages/NotFound'

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Routes>
          {/* Rota Pública de Login */}
          <Route path="/login" element={<Login />} />

          {/* Rotas Protegidas no Layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route element={<AuditoriaRoute />}>
                <Route path="/auditoria" element={<AuditoriaPage />} />
              </Route>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/acoes" element={<AcoesPrograma />} />
              <Route path="/tarefas" element={<TarefasPage />} />
              <Route path="/agenda" element={<AgendaPage />} />
              <Route path="/cadastro" element={<CadastroPage />} />
              <Route path="/certificacoes" element={<CertificacoesPage />} />
              <Route path="/anexos" element={<ModelosAnexosPage />} />
              <Route path="/cadprev" element={<EnvioCadprevPage />} />
            </Route>
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App
