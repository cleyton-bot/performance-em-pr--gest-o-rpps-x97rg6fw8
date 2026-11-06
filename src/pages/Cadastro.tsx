import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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
  Building2,
  Users,
  ShieldCheck,
  Plus,
  Trash2,
  Mail,
  Phone,
  Briefcase,
  CheckCircle2,
} from 'lucide-react'
import { rppsService, RppsInfo } from '@/services/rpps'
import { usersService, UserProfile } from '@/services/users'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'

export default function CadastroPage() {
  const [rpps, setRpps] = useState<RppsInfo | null>(null)
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [savingRpps, setSavingRpps] = useState(false)

  // Formulário RPPS
  const [ente, setEnte] = useState('')
  const [unidade, setUnidade] = useState('')
  const [cnpj, setCnpj] = useState('')
  const [natureza, setNatureza] = useState('')
  const [endereco, setEndereco] = useState('')
  const [cidade, setCidade] = useState('')
  const [uf, setUf] = useState('')
  const [telefone, setTelefone] = useState('')
  const [emailInst, setEmailInst] = useState('')
  const [responsavelLegal, setResponsavelLegal] = useState('')
  const [cargoResp, setCargoResp] = useState('')
  const [nivelPretendido, setNivelPretendido] = useState<'I' | 'II' | 'III' | 'IV'>('II')

  // Modal Novo Colaborador
  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [newUserName, setNewUserName] = useState('')
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserPass, setNewUserPass] = useState('Skip@Pass')
  const [newUserRole, setNewUserRole] = useState<
    'admin' | 'gestao' | 'tecnico' | 'conselheiro' | 'auditor'
  >('tecnico')
  const [newUserPosition, setNewUserPosition] = useState('')
  const [newUserVinculo, setNewUserVinculo] = useState<any>('colaborador')
  const [newUserPhone, setNewUserPhone] = useState('')
  const [savingUser, setSavingUser] = useState(false)

  const { user } = useAuth()
  const { toast } = useToast()
  const isAdmin = user?.role === 'admin'

  const loadData = async () => {
    try {
      setLoading(true)
      const [rData, uData] = await Promise.all([rppsService.getInfo(), usersService.getAll()])

      if (rData) {
        setRpps(rData)
        setEnte(rData.ente_federativo || '')
        setUnidade(rData.unidade_gestora || '')
        setCnpj(rData.cnpj || '')
        setNatureza(rData.natureza_juridica || '')
        setEndereco(rData.endereco || '')
        setCidade(rData.cidade || '')
        setUf(rData.uf || '')
        setTelefone(rData.telefone || '')
        setEmailInst(rData.email_institucional || '')
        setResponsavelLegal(rData.responsavel_legal || '')
        setCargoResp(rData.cargo_responsavel || '')
        setNivelPretendido((rData.nivel_aderencia_pretendido as any) || 'II')
      }

      setUsers(uData)
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao carregar cadastros',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSaveRpps = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSavingRpps(true)
      const payload: Partial<RppsInfo> = {
        ente_federativo: ente,
        unidade_gestora: unidade,
        cnpj,
        natureza_juridica: natureza,
        endereco,
        cidade,
        uf,
        telefone,
        email_institucional: emailInst,
        responsavel_legal: responsavelLegal,
        cargo_responsavel: cargoResp,
        nivel_aderencia_pretendido: nivelPretendido,
      }

      if (rpps?.id) {
        const updated = await rppsService.updateInfo(rpps.id, payload)
        setRpps(updated)
      } else {
        const created = await rppsService.createInfo(payload)
        setRpps(created)
      }

      toast({
        title: 'Dados do RPPS atualizados!',
        description: 'Informações institucionais salvas com sucesso.',
      })
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao salvar dados do RPPS',
        variant: 'destructive',
      })
    } finally {
      setSavingRpps(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSavingUser(true)
      const created = await usersService.create({
        name: newUserName,
        email: newUserEmail,
        password: newUserPass,
        passwordConfirm: newUserPass,
        role: newUserRole,
        position: newUserPosition,
        vinculo: newUserVinculo,
        phone: newUserPhone,
      })

      setUsers((prev) => [...prev, created])
      setIsUserModalOpen(false)
      toast({
        title: 'Membro cadastrado com sucesso!',
        description: `${created.name} agora possui acesso com nível ${newUserRole}.`,
      })
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao criar usuário',
        description: 'Verifique se o e-mail já não está cadastrado.',
        variant: 'destructive',
      })
    } finally {
      setSavingUser(false)
    }
  }

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Deseja desativar este usuário?')) return
    try {
      await usersService.delete(id)
      setUsers((prev) => prev.filter((u) => u.id !== id))
      toast({ title: 'Membro removido da equipe' })
    } catch (err) {
      toast({ title: 'Erro ao remover', variant: 'destructive' })
    }
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
          <Building2 className="w-4 h-4" />
          Estrutura Institucional
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Cadastro do Ente, Unidade Gestora & Equipe
        </h2>
        <p className="text-xs text-slate-500">
          Configuração do RPPS para emissão automática dos anexos, níveis de acesso e designação de
          tarefas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Formulário RPPS (7 colunas) */}
        <div className="lg:col-span-7">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="p-5 pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                Dados do Ente e da Unidade Gestora
              </CardTitle>
              <CardDescription className="text-xs">
                Estes dados alimentam os cabeçalhos dos Anexos II, III, X, XI e XII do Pró-Gestão.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              <form onSubmit={handleSaveRpps} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Ente Federativo *</Label>
                    <Input
                      required
                      value={ente}
                      onChange={(e) => setEnte(e.target.value)}
                      placeholder="Ex: Município de Boa Esperança"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Unidade Gestora do RPPS *</Label>
                    <Input
                      required
                      value={unidade}
                      onChange={(e) => setUnidade(e.target.value)}
                      placeholder="Ex: IPREM-BE"
                      className="text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">CNPJ da Unidade *</Label>
                    <Input
                      required
                      value={cnpj}
                      onChange={(e) => setCnpj(e.target.value)}
                      placeholder="00.000.000/0001-00"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Natureza Jurídica</Label>
                    <Input
                      value={natureza}
                      onChange={(e) => setNatureza(e.target.value)}
                      placeholder="Ex: Autarquia Municipal"
                      className="text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <Label className="text-xs">Endereço Sede</Label>
                    <Input
                      value={endereco}
                      onChange={(e) => setEndereco(e.target.value)}
                      placeholder="Logradouro, número, bairro"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Município / UF</Label>
                    <Input
                      value={`${cidade}${uf ? ` / ${uf}` : ''}`}
                      onChange={(e) => {
                        const parts = e.target.value.split('/')
                        setCidade(parts[0]?.trim() || '')
                        setUf(parts[1]?.trim() || '')
                      }}
                      placeholder="Boa Esperança / SP"
                      className="text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Telefone Institucional</Label>
                    <Input
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="(11) 3456-7800"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">E-mail Institucional</Label>
                    <Input
                      type="email"
                      value={emailInst}
                      onChange={(e) => setEmailInst(e.target.value)}
                      placeholder="contato@iprem.gov.br"
                      className="text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-100 pt-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Responsável Legal</Label>
                    <Input
                      value={responsavelLegal}
                      onChange={(e) => setResponsavelLegal(e.target.value)}
                      placeholder="Nome do Dirigente Máximo"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Cargo do Responsável</Label>
                    <Input
                      value={cargoResp}
                      onChange={(e) => setCargoResp(e.target.value)}
                      placeholder="Ex: Diretora-Presidente"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Nível Pretendido</Label>
                    <select
                      value={nivelPretendido}
                      onChange={(e) => setNivelPretendido(e.target.value as any)}
                      className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700 font-bold"
                    >
                      <option value="I">Nível I (50%+)</option>
                      <option value="II">Nível II (70%+)</option>
                      <option value="III">Nível III (80%+)</option>
                      <option value="IV">Nível IV (90%+)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={savingRpps}
                    className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs h-9"
                  >
                    {savingRpps ? 'Salvando...' : 'Salvar Dados do RPPS'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Gestão de Equipe e Níveis de Acesso (5 colunas) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="p-5 pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-700" />
                  Equipe & Níveis de Acesso
                </CardTitle>
                <CardDescription className="text-xs">
                  Diretoria, conselheiros, comitê e colaboradores
                </CardDescription>
              </div>

              {isAdmin && (
                <Button
                  size="sm"
                  onClick={() => setIsUserModalOpen(true)}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs h-8"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Novo
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-5 pt-0 space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-slate-900">{u.name}</p>
                      <Badge
                        className={`text-[9px] px-1.5 py-0 ${
                          u.role === 'admin'
                            ? 'bg-emerald-700'
                            : u.role === 'gestao'
                              ? 'bg-blue-700'
                              : u.role === 'conselheiro'
                                ? 'bg-purple-700'
                                : u.role === 'auditor'
                                  ? 'bg-slate-700'
                                  : 'bg-amber-700'
                        }`}
                      >
                        {u.role?.toUpperCase()}
                      </Badge>
                    </div>

                    <p className="text-[11px] text-slate-600 flex items-center gap-1">
                      <Briefcase className="w-3 h-3 text-slate-400" />
                      {u.position || 'Colaborador'}
                    </p>

                    <p className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
                      <Mail className="w-3 h-3 text-slate-400" />
                      {u.email}
                    </p>
                  </div>

                  {isAdmin && u.id !== user?.id && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteUser(u.id)}
                      className="text-red-600 hover:bg-red-50 h-7 w-7 p-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal Novo Membro */}
      <Dialog open={isUserModalOpen} onOpenChange={setIsUserModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Cadastrar Novo Membro da Equipe
            </DialogTitle>
            <DialogDescription className="text-xs">
              Crie o usuário informando o nível de acesso e cargo na estrutura previdenciária.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateUser} className="space-y-3 py-1">
            <div className="space-y-1">
              <Label className="text-xs">Nome Completo *</Label>
              <Input
                required
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="Ex: Dra. Juliana Santos"
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">E-mail Institucional *</Label>
              <Input
                type="email"
                required
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="juliana.santos@iprem.gov.br"
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Nível de Acesso *</Label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as any)}
                  className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
                >
                  <option value="admin">Administrador (Total)</option>
                  <option value="gestao">Gestão / Diretoria</option>
                  <option value="tecnico">Técnico / Operacional</option>
                  <option value="conselheiro">Conselheiro (Consulta)</option>
                  <option value="auditor">Auditor (Certificação)</option>
                </select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Vínculo Institucional</Label>
                <select
                  value={newUserVinculo}
                  onChange={(e) => setNewUserVinculo(e.target.value as any)}
                  className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
                >
                  <option value="diretoria">Diretoria Executiva</option>
                  <option value="conselho_deliberativo">Conselho Deliberativo</option>
                  <option value="conselho_fiscal">Conselho Fiscal</option>
                  <option value="comite_investimentos">Comitê de Investimentos</option>
                  <option value="colaborador">Colaborador / Técnico</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Cargo / Função</Label>
              <Input
                value={newUserPosition}
                onChange={(e) => setNewUserPosition(e.target.value)}
                placeholder="Ex: Membro do Comitê de Investimentos"
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Telefone / WhatsApp</Label>
                <Input
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  placeholder="(11) 98765-4321"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Senha Inicial</Label>
                <Input
                  type="password"
                  value={newUserPass}
                  onChange={(e) => setNewUserPass(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsUserModalOpen(false)}
                className="text-xs"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={savingUser}
                className="text-xs bg-emerald-800 hover:bg-emerald-900 text-white"
              >
                {savingUser ? 'Gravando...' : 'Salvar Membro'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
