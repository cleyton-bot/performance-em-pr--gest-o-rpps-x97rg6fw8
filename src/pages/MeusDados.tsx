import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pb from '@/lib/pocketbase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  User,
  Mail,
  Phone,
  Briefcase,
  ShieldCheck,
  Lock,
  Trash2,
  Eye,
  FileText,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'
import { DialogPoliticaPrivacidade } from '@/components/PoliticaPrivacidade'

const ROTULOS_PAPEL: Record<string, string> = {
  admin: 'Administrador',
  gestao: 'Gestão / Diretoria',
  tecnico: 'Técnico / Operacional',
  conselheiro: 'Conselheiro (Consulta)',
  auditor: 'Auditor',
}

const ROTULOS_VINCULO: Record<string, string> = {
  diretoria: 'Diretoria Executiva',
  conselho_deliberativo: 'Conselho Deliberativo',
  conselho_fiscal: 'Conselho Fiscal',
  comite_investimentos: 'Comitê de Investimentos',
  colaborador: 'Colaborador / Técnico',
}

export default function MeusDadosPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  // Perfil
  const [nome, setNome] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [telefone, setTelefone] = useState(user?.phone || '')
  const [salvando, setSalvando] = useState(false)

  // Senha
  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmaSenha, setConfirmaSenha] = useState('')
  const [trocandoSenha, setTrocandoSenha] = useState(false)

  // Exclusão da própria conta
  const [modalExcluir, setModalExcluir] = useState(false)
  const [senhaExcluir, setSenhaExcluir] = useState('')
  const [excluindo, setExcluindo] = useState(false)

  if (!user) return null

  const handleSalvarPerfil = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSalvando(true)
      const atualizado = await pb.collection('users').update(user.id, {
        name: nome.trim(),
        email: email.trim().toLowerCase(),
        phone: telefone.trim(),
      })
      pb.authStore.save(atualizado)
      toast({
        title: 'Dados atualizados!',
        description: 'Suas informações de cadastro foram salvas.',
      })
    } catch (err: any) {
      console.error(err)
      toast({
        title: 'Erro ao salvar os dados',
        description:
          err?.response?.message ||
          'Verifique se o e-mail informado já não está em uso por outra conta.',
        variant: 'destructive',
      })
    } finally {
      setSalvando(false)
    }
  }

  const handleTrocarSenha = async (e: React.FormEvent) => {
    e.preventDefault()
    if (novaSenha !== confirmaSenha) {
      toast({
        title: 'As senhas não coincidem',
        description: 'Confirme a nova senha digitando-a novamente.',
        variant: 'destructive',
      })
      return
    }
    if (novaSenha.length < 8) {
      toast({
        title: 'Senha muito curta',
        description: 'A senha deve ter pelo menos 8 caracteres.',
        variant: 'destructive',
      })
      return
    }
    try {
      setTrocandoSenha(true)
      // A troca exige a senha atual: impede que alguém com a sessão aberta
      // troque a senha do titular sem a chave dele (art. 46 da LGPD — segurança).
      await pb.collection('users').update(user.id, {
        password: novaSenha,
        passwordConfirm: confirmaSenha,
        oldPassword: senhaAtual,
      })
      setSenhaAtual('')
      setNovaSenha('')
      setConfirmaSenha('')
      toast({
        title: 'Senha alterada!',
        description: 'Use a nova senha no próximo acesso.',
      })
    } catch (err: any) {
      console.error(err)
      toast({
        title: 'Erro ao alterar a senha',
        description: err?.response?.message || 'Confira a senha atual informada.',
        variant: 'destructive',
      })
    } finally {
      setTrocandoSenha(false)
    }
  }

  const handleExcluirConta = async () => {
    if (!senhaExcluir) {
      toast({
        title: 'Informe a sua senha',
        description: 'A exclusão da conta exige a confirmação da sua senha.',
        variant: 'destructive',
      })
      return
    }
    try {
      setExcluindo(true)
      // Reautenticação antes da eliminação dos dados (art. 18, VI da LGPD).
      await pb.collection('users').authWithPassword(user.email, senhaExcluir)
      await pb.collection('users').delete(user.id)
      pb.authStore.clear()
      toast({
        title: 'Conta excluída',
        description: 'Os seus dados de acesso foram eliminados do sistema.',
      })
      navigate('/login')
    } catch (err: any) {
      console.error(err)
      toast({
        title: 'Erro ao excluir a conta',
        description: err?.response?.message || 'Confira a senha informada e tente novamente.',
        variant: 'destructive',
      })
      setExcluindo(false)
    }
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-3xl mx-auto w-full">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
          <User className="w-4 h-4" />
          Titular dos dados
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Meus Dados</h2>
        <p className="text-xs text-slate-500">
          Veja e corrija os seus dados de cadastro. Conforme a Lei nº 13.709/2018 (LGPD), você
          também pode solicitar informações sobre o tratamento dos seus dados ao administrador da
          unidade gestora.
        </p>
      </div>

      {/* Dados de cadastro */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            Dados de cadastro
          </CardTitle>
          <CardDescription className="text-xs">
            Nome, e-mail e telefone usados no sistema e nas notificações por e-mail.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-0">
          <form onSubmit={handleSalvarPerfil} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Nome completo</Label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="pl-9 text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">E-mail (login e avisos)</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Telefone / WhatsApp</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="pl-9 text-xs"
                />
              </div>
            </div>

            {/* Cargo e vínculo: definidos pela administração (não editáveis pelo titular) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100 pt-3">
              <div className="space-y-1">
                <Label className="text-xs flex items-center gap-1">
                  <Briefcase className="w-3 h-3 text-slate-400" /> Cargo / função
                </Label>
                <p className="text-xs text-slate-700">{user.position || '—'}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Nível de acesso</Label>
                <div className="flex items-center gap-2">
                  <Badge className="bg-slate-700 hover:bg-slate-800 text-[10px]">
                    {ROTULOS_PAPEL[user.role || ''] || user.role || 'Usuário'}
                  </Badge>
                  {user.vinculo && (
                    <span className="text-[10px] text-slate-500">
                      {ROTULOS_VINCULO[user.vinculo] || user.vinculo}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={salvando}
                className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs h-9"
              >
                {salvando ? 'Salvando...' : 'Salvar dados'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Senha */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-blue-700" />
            Alterar senha
          </CardTitle>
          <CardDescription className="text-xs">
            Para trocar a senha, confirme a senha atual. Em caso de esquecimento, use a opção
            &quot;Esqueci minha senha&quot; na tela de acesso.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-0">
          <form onSubmit={handleTrocarSenha} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Senha atual</Label>
                <Input
                  type="password"
                  required
                  value={senhaAtual}
                  onChange={(e) => setSenhaAtual(e.target.value)}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Nova senha</Label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Confirmar nova senha</Label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={confirmaSenha}
                  onChange={(e) => setConfirmaSenha(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={trocandoSenha}
                variant="outline"
                className="text-xs h-9"
              >
                {trocandoSenha ? 'Alterando...' : 'Alterar senha'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Direitos do titular */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Eye className="w-5 h-5 text-slate-700" />
            Direitos do titular
          </CardTitle>
          <CardDescription className="text-xs">
            A qualquer momento você pode consultar a Política de Privacidade ou eliminar a sua conta
            e os seus dados de acesso deste sistema.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-0 space-y-3">
          <DialogPoliticaPrivacidade>
            <Button variant="outline" size="sm" className="text-xs">
              <FileText className="w-4 h-4 mr-2" />
              Ver Política de Privacidade
            </Button>
          </DialogPoliticaPrivacidade>

          <div className="border border-red-100 bg-red-50/60 rounded-lg p-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-red-800">Excluir minha conta</p>
              <p className="text-[11px] text-red-700/80">
                Elimina o seu acesso e os dados do seu cadastro. A ação é definitiva e exige a sua
                senha. Registros de tarefas, certificações e auditorias em que você aparece
                permanecem no sistema, sem identificação de acesso.
              </p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setModalExcluir(true)}
              className="text-red-600 hover:bg-red-100 h-8 shrink-0 text-xs"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              Excluir
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Confirmação de exclusão da própria conta */}
      <Dialog open={modalExcluir} onOpenChange={setModalExcluir}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Excluir a minha conta
            </DialogTitle>
            <DialogDescription className="text-xs">
              Esta ação elimina o seu cadastro e o seu acesso ao sistema e não pode ser desfeita.
              Confirme com a sua senha.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1">
              <Label className="text-xs">Sua senha</Label>
              <Input
                type="password"
                value={senhaExcluir}
                onChange={(e) => setSenhaExcluir(e.target.value)}
                className="text-xs"
              />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModalExcluir(false)}
              className="text-xs"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={excluindo}
              onClick={handleExcluirConta}
              className="text-xs bg-red-700 hover:bg-red-800 text-white"
            >
              {excluindo ? 'Excluindo...' : 'Excluir definitivamente'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
