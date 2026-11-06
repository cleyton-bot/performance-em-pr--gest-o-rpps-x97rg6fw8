import { Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'

// Guarda por papel para rotas de auditoria:
// o Auditor vê a tela; os demais papéis também podem acompanhar
// (o que pode ou não ser editado é decidido dentro da tela).
export const AuditoriaRoute = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-700"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role && !['auditor', 'admin', 'gestao', 'tecnico', 'conselheiro'].includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
