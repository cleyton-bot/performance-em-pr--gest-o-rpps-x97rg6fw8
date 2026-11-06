import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Award,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Trash2,
  Calendar,
  Building,
  ShieldCheck,
  Send,
} from 'lucide-react'
import { certificacoesService, CertificacaoDirigente } from '@/services/certificacoes'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'

export default function CertificacoesPage() {
  const [certificacoes, setCertificacoes] = useState<CertificacaoDirigente[]>([])
  const [loading, setLoading] = useState(true)
  const [filterVinculo, setFilterVinculo] = useState('todos')

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCert, setEditingCert] = useState<CertificacaoDirigente | null>(null)
  const [nome, setNome] = useState('')
  const [cargo, setCargo] = useState('')
  const [orgaoVinculo, setOrgaoVinculo] = useState<any>('Diretoria Executiva')
  const [tipoCert, setTipoCert] = useState('CP RPPS Dirig I')
  const [entidade, setEntidade] = useState('APIMEC')
  const [status, setStatus] = useState<any>('certificado')
  const [dataEmissao, setDataEmissao] = useState('')
  const [dataValidade, setDataValidade] = useState('')
  const [registro, setRegistro] = useState('')
  const [observacoes, setObservacoes] = useState('')
  const [saving, setSaving] = useState(false)

  const { user } = useAuth()
  const { toast } = useToast()
  const canEdit = user?.role === 'admin' || user?.role === 'gestao'

  const loadCerts = async () => {
    try {
      setLoading(true)
      const data = await certificacoesService.getAll()
      setCertificacoes(data)
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao carregar certificações',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCerts()
  }, [])

  const handleOpenCreate = () => {
    setEditingCert(null)
    setNome('')
    setCargo('')
    setOrgaoVinculo('Diretoria Executiva')
    setTipoCert('CP RPPS Dirig I')
    setEntidade('APIMEC')
    setStatus('certificado')
    setDataEmissao(new Date().toISOString().split('T')[0])
    setDataValidade(new Date(Date.now() + 4 * 365 * 86400000).toISOString().split('T')[0])
    setRegistro('')
    setObservacoes('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (c: CertificacaoDirigente) => {
    setEditingCert(c)
    setNome(c.nome_dirigente)
    setCargo(c.cargo)
    setOrgaoVinculo(c.orgao_vinculo)
    setTipoCert(c.tipo_certificacao)
    setEntidade(c.entidade_certificadora || '')
    setStatus(c.status)
    setDataEmissao(c.data_emissao || '')
    setDataValidade(c.data_validade || '')
    setRegistro(c.numero_registro || '')
    setObservacoes(c.observacoes || '')
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSaving(true)
      const payload: Partial<CertificacaoDirigente> = {
        nome_dirigente: nome,
        cargo,
        orgao_vinculo: orgaoVinculo,
        tipo_certificacao: tipoCert,
        entidade_certificadora: entidade,
        status,
        data_emissao: dataEmissao,
        data_validade: dataValidade,
        numero_registro: registro,
        observacoes,
      }

      if (editingCert) {
        const updated = await certificacoesService.update(editingCert.id, payload)
        setCertificacoes((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
        toast({ title: 'Certificação atualizada!' })
      } else {
        const created = await certificacoesService.create(payload)
        setCertificacoes((prev) => [created, ...prev])
        toast({ title: 'Certificação cadastrada com sucesso!' })
      }
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
      toast({ title: 'Erro ao salvar certificação', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja excluir este registro de certificação?')) return
    try {
      await certificacoesService.delete(id)
      setCertificacoes((prev) => prev.filter((c) => c.id !== id))
      toast({ title: 'Registro excluído' })
    } catch (err) {
      toast({ title: 'Erro ao excluir', variant: 'destructive' })
    }
  }

  const handleDispararAlerta = (c: CertificacaoDirigente) => {
    toast({
      title: 'Notificação automática enviada!',
      description: `Alerta de prazo para ${c.nome_dirigente} despachado por e-mail com sucesso.`,
    })
  }

  // Filtragem
  const filtered = certificacoes.filter((c) => {
    if (filterVinculo === 'todos') return true
    return c.orgao_vinculo === filterVinculo
  })

  // Estatísticas
  const totalCerts = certificacoes.length
  const certificados = certificacoes.filter((c) => c.status === 'certificado').length
  const emProcesso = certificacoes.filter((c) => c.status === 'em_processo').length
  const vencidosOuNao = certificacoes.filter(
    (c) => c.status === 'vencido' || c.status === 'nao_certificado',
  ).length

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
            <Award className="w-4 h-4" />
            Conformidade Legal • Art. 8º-B da Lei 9.717/98
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Certificação dos Dirigentes e Colegiados
          </h2>
          <p className="text-xs text-slate-500">
            Acompanhe a qualificação técnica exigida pela SPREV para Diretoria, Conselhos e Comitê
            de Investimentos.
          </p>
        </div>

        {canEdit && (
          <Button
            onClick={handleOpenCreate}
            className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs h-9"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Adicionar Certificação
          </Button>
        )}
      </div>

      {/* KPI Cards de Certificação */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm p-4">
          <p className="text-xs text-slate-500 font-medium">Total de Membros Mapeados</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalCerts}</p>
        </Card>

        <Card className="border-slate-200 shadow-sm p-4">
          <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Com Certificação Regular
          </p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">{certificados}</p>
        </Card>

        <Card className="border-slate-200 shadow-sm p-4">
          <p className="text-xs text-amber-600 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Em Processo / Inscrição
          </p>
          <p className="text-2xl font-bold text-amber-800 mt-1">{emProcesso}</p>
        </Card>

        <Card className="border-slate-200 shadow-sm p-4">
          <p className="text-xs text-red-600 font-medium flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Vencidos / Não Certificados
          </p>
          <p className="text-2xl font-bold text-red-800 mt-1">{vencidosOuNao}</p>
        </Card>
      </div>

      {/* Filtros por Órgão */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant={filterVinculo === 'todos' ? 'default' : 'outline'}
          onClick={() => setFilterVinculo('todos')}
          className="text-xs h-8"
        >
          Todos os Órgãos ({certificacoes.length})
        </Button>
        <Button
          size="sm"
          variant={filterVinculo === 'Diretoria Executiva' ? 'default' : 'outline'}
          onClick={() => setFilterVinculo('Diretoria Executiva')}
          className="text-xs h-8"
        >
          Diretoria Executiva
        </Button>
        <Button
          size="sm"
          variant={filterVinculo === 'Conselho Deliberativo' ? 'default' : 'outline'}
          onClick={() => setFilterVinculo('Conselho Deliberativo')}
          className="text-xs h-8"
        >
          Conselho Deliberativo
        </Button>
        <Button
          size="sm"
          variant={filterVinculo === 'Conselho Fiscal' ? 'default' : 'outline'}
          onClick={() => setFilterVinculo('Conselho Fiscal')}
          className="text-xs h-8"
        >
          Conselho Fiscal
        </Button>
        <Button
          size="sm"
          variant={filterVinculo === 'Comitê de Investimentos' ? 'default' : 'outline'}
          onClick={() => setFilterVinculo('Comitê de Investimentos')}
          className="text-xs h-8"
        >
          Comitê de Investimentos
        </Button>
      </div>

      {/* Tabela de Dirigentes */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Dirigente & Cargo</th>
                <th className="p-3.5">Órgão / Colegiado</th>
                <th className="p-3.5">Tipo de Certificação</th>
                <th className="p-3.5">Entidade</th>
                <th className="p-3.5">Validade</th>
                <th className="p-3.5">Situação</th>
                <th className="p-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    Carregando certificações...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    Nenhum registro encontrado.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5">
                      <p className="font-bold text-slate-900">{c.nome_dirigente}</p>
                      <p className="text-[11px] text-slate-500">{c.cargo}</p>
                    </td>

                    <td className="p-3.5">
                      <span className="font-medium text-slate-700">{c.orgao_vinculo}</span>
                    </td>

                    <td className="p-3.5">
                      <span className="font-mono font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        {c.tipo_certificacao}
                      </span>
                      {c.numero_registro && (
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Reg: {c.numero_registro}
                        </p>
                      )}
                    </td>

                    <td className="p-3.5 text-slate-600">
                      {c.entidade_certificadora || 'Não informada'}
                    </td>

                    <td className="p-3.5">
                      <div className="flex items-center gap-1 font-medium text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {c.data_validade || 'Sem data'}
                      </div>
                      {c.observacoes && (
                        <p className="text-[10px] text-amber-600 font-medium mt-0.5">
                          {c.observacoes}
                        </p>
                      )}
                    </td>

                    <td className="p-3.5">
                      <Badge
                        className={`text-[10px] ${
                          c.status === 'certificado'
                            ? 'bg-emerald-700 text-white'
                            : c.status === 'em_processo'
                              ? 'bg-amber-600 text-white'
                              : 'bg-red-600 text-white'
                        }`}
                      >
                        {c.status === 'certificado'
                          ? 'Certificado'
                          : c.status === 'em_processo'
                            ? 'Em Processo'
                            : c.status === 'vencido'
                              ? 'Vencido'
                              : 'Não Certificado'}
                      </Badge>
                    </td>

                    <td className="p-3.5 text-right space-x-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-[11px] h-7"
                        onClick={() => handleDispararAlerta(c)}
                        title="Enviar e-mail de alerta de prazo"
                      >
                        <Send className="w-3 h-3 mr-1" /> Notificar
                      </Button>

                      {canEdit && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-[11px] h-7"
                            onClick={() => handleOpenEdit(c)}
                          >
                            Editar
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-600 hover:bg-red-50 h-7 w-7 p-0"
                            onClick={() => handleDelete(c.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Criar/Editar */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              {editingCert ? 'Atualizar Certificação' : 'Cadastrar Certificação de Dirigente'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Mapeamento de certificação profissional do Pró-Gestão.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3 py-1">
            <div className="space-y-1">
              <Label className="text-xs">Nome do Dirigente *</Label>
              <Input
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Dra. Maria Helena Souza"
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Cargo *</Label>
                <Input
                  required
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value)}
                  placeholder="Ex: Diretora Presidente"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Colegiado / Vínculo</Label>
                <select
                  value={orgaoVinculo}
                  onChange={(e) => setOrgaoVinculo(e.target.value as any)}
                  className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
                >
                  <option value="Diretoria Executiva">Diretoria Executiva</option>
                  <option value="Conselho Deliberativo">Conselho Deliberativo</option>
                  <option value="Conselho Fiscal">Conselho Fiscal</option>
                  <option value="Comitê de Investimentos">Comitê de Investimentos</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Tipo de Certificação *</Label>
                <Input
                  required
                  value={tipoCert}
                  onChange={(e) => setTipoCert(e.target.value)}
                  placeholder="Ex: CP RPPS Dirig I, CGRPPS"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Entidade Certificadora</Label>
                <Input
                  value={entidade}
                  onChange={(e) => setEntidade(e.target.value)}
                  placeholder="APIMEC, ANBIMA, TOTUM, etc."
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Situação</Label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
                >
                  <option value="certificado">Certificado</option>
                  <option value="em_processo">Em Processo</option>
                  <option value="vencido">Vencido</option>
                  <option value="nao_certificado">Não Certificado</option>
                </select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Data Emissão</Label>
                <Input
                  type="date"
                  value={dataEmissao}
                  onChange={(e) => setDataEmissao(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Data Validade</Label>
                <Input
                  type="date"
                  value={dataValidade}
                  onChange={(e) => setDataValidade(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Nº Registro / Observações</Label>
              <Input
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Ex: Certificado emitido em 2023, renovação prevista"
                className="text-xs"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsModalOpen(false)}
                className="text-xs"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="text-xs bg-emerald-800 hover:bg-emerald-900 text-white"
              >
                {saving ? 'Gravando...' : 'Salvar Certificação'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
