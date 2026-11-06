import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ShieldCheck, Lock, Mail, AlertCircle, UserCheck } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function Login() {
  const navigate = useNavigate()
  const { signIn, user } = useAuth()
  const [email, setEmail] = useState('cleyton@bittencourtassessoria.adv.br')
  const [password, setPassword] = useState('Skip@Pass')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  // Se já autenticado, redireciona ao dashboard
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard')
    }
  }, [user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)

    const { error } = await signIn(email, password)
    setLoading(false)

    if (error) {
      setErrorMsg('Falha no acesso. Verifique seu e-mail e senha cadastrados.')
    } else {
      navigate('/dashboard')
    }
  }

  const fillTestUser = (e: string, p: string) => {
    setEmail(e)
    setPassword(p)
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-emerald-800 text-white rounded-2xl shadow-lg ring-4 ring-emerald-100">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pró-Gestão RPPS</h1>
          <p className="text-sm text-slate-600">
            Sistema de Gestão & Assessoria para Certificação (Manual v4.2)
          </p>
        </div>

        <Card className="shadow-xl border-slate-200">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Acesso ao Sistema</CardTitle>
            <CardDescription>
              Informe suas credenciais para gerenciar a jornada de certificação
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {errorMsg && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errorMsg}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">E-mail Institucional</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu.email@rpps.gov.br"
                    className="pl-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Senha</Label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-9"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button
                type="submit"
                className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-medium"
                disabled={loading}
              >
                {loading ? 'Autenticando...' : 'Entrar no Sistema'}
              </Button>

              <div className="w-full border-t border-slate-100 pt-4">
                <p className="text-xs text-center text-slate-500 font-medium mb-2">
                  Acessos rápidos por perfil (demonstração):
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      fillTestUser('cleyton@bittencourtassessoria.adv.br', 'Skip@Pass')
                    }
                    className="p-1.5 border rounded bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center gap-1 font-mono"
                  >
                    <UserCheck className="w-3 h-3 text-emerald-700" /> Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => fillTestUser('gestao.rpps@exemplo.gov.br', 'Skip@Pass')}
                    className="p-1.5 border rounded bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center gap-1 font-mono"
                  >
                    <UserCheck className="w-3 h-3 text-blue-700" /> Gestão
                  </button>
                  <button
                    type="button"
                    onClick={() => fillTestUser('tecnico.rpps@exemplo.gov.br', 'Skip@Pass')}
                    className="p-1.5 border rounded bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center gap-1 font-mono"
                  >
                    <UserCheck className="w-3 h-3 text-amber-700" /> Técnico
                  </button>
                  <button
                    type="button"
                    onClick={() => fillTestUser('conselheiro.rpps@exemplo.gov.br', 'Skip@Pass')}
                    className="p-1.5 border rounded bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center gap-1 font-mono"
                  >
                    <UserCheck className="w-3 h-3 text-purple-700" /> Conselheiro
                  </button>
                </div>
              </div>
            </CardFooter>
          </form>
        </Card>

        <p className="text-center text-xs text-slate-500">
          RPPS em conformidade com o Manual do Pró-Gestão RPPS Versão 4.2 • SPREV / MPS
        </p>
      </div>
    </div>
  )
}
