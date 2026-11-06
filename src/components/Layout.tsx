import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import {
  ShieldCheck,
  LayoutDashboard,
  CheckSquare,
  Award,
  Building2,
  FileText,
  Send,
  LogOut,
  User,
  Menu,
  X,
  Target,
  CalendarDays,
  ClipboardCheck,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { UserCircle } from 'lucide-react'
import { DialogPoliticaPrivacidade } from '@/components/PoliticaPrivacidade'

export default function Layout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    signOut()
    navigate('/login')
  }

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/meus-dados', label: 'Meus Dados', icon: UserCircle },
    { to: '/acoes', label: 'Ações do Programa', icon: Target },
    { to: '/tarefas', label: 'Tarefas', icon: CheckSquare },
    { to: '/agenda', label: 'Agenda', icon: CalendarDays },
    { to: '/certificacoes', label: 'Certificação Dirigentes', icon: Award },
    { to: '/anexos', label: 'Modelos e Anexos', icon: FileText },
    { to: '/cadprev', label: 'Envio ao Cadprev', icon: Send },
    { to: '/cadastro', label: 'Cadastro RPPS & Equipe', icon: Building2 },
    // Auditoria: visível para o Auditor e para quem acompanha (admin/gestão).
    // Para o Auditor, é o ÚNICO item do menu.
    { to: '/auditoria', label: 'Auditoria', icon: ClipboardCheck },
  ]

  // Auditor: menu exclusivo de auditoria — os demais itens ficam invisíveis/inacessíveis.
  const itensMenu =
    user?.role === 'auditor' ? navItems.filter((i) => i.to === '/auditoria') : navItems

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-emerald-700 hover:bg-emerald-800 text-xs">Administrador</Badge>
      case 'gestao':
        return <Badge className="bg-blue-700 hover:bg-blue-800 text-xs">Gestão</Badge>
      case 'tecnico':
        return <Badge className="bg-amber-700 hover:bg-amber-800 text-xs">Técnico</Badge>
      case 'conselheiro':
        return <Badge className="bg-purple-700 hover:bg-purple-800 text-xs">Conselheiro</Badge>
      case 'auditor':
        return <Badge className="bg-slate-700 hover:bg-slate-800 text-xs">Auditor</Badge>
      default:
        return (
          <Badge variant="outline" className="text-xs">
            Usuário
          </Badge>
        )
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-100 border-r border-slate-800 shrink-0">
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-wide text-white leading-tight">
              Pró-Gestão RPPS
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">Manual v4.2 • Certificação</p>
          </div>
        </div>

        {/* User Card */}
        {user && (
          <div className="p-4 border-b border-slate-800/80 bg-slate-800/30 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-emerald-400 shrink-0 font-bold border border-slate-600">
              {user.name ? user.name[0].toUpperCase() : <User className="w-4 h-4" />}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{user.name || user.email}</p>
              <div className="mt-0.5">{getRoleBadge(user.role)}</div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {itensMenu.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom actions */}
        <div className="p-3 border-t border-slate-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start text-xs text-slate-400 hover:text-red-400 hover:bg-slate-800/50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair da Sessão
          </Button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden bg-slate-900 text-white border-b border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-600 p-1.5 rounded-lg text-white">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-xs leading-none">Pró-Gestão RPPS</h1>
            <span className="text-[10px] text-slate-400">Manual v4.2</span>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 text-slate-300 hover:text-white focus:outline-none"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 text-white p-4 space-y-3 z-40">
          {user && (
            <div className="pb-3 border-b border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold">{user.name}</p>
                <p className="text-[10px] text-slate-400">{user.email}</p>
              </div>
              {getRoleBadge(user.role)}
            </div>
          )}
          <nav className="space-y-1">
            {itensMenu.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium ${
                      isActive ? 'bg-emerald-700 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
          <div className="pt-2 border-t border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full text-xs text-red-400 border-slate-700 hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair da Sessão
            </Button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
