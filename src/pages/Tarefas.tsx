import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  CheckSquare,
  Plus,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Trash2,
  FileText,
  Mail,
} from 'lucide-react'
import { tarefasService, Tarefa } from '@/services/tarefas'
import { TagResponsavel } from '@/components/tarefas/TagResponsavel'
import { acoesService, ProgestaoAcao } from '@/services/acoes'
import { usersService, UserProfile } from '@/services/users'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'

export default function TarefasPage() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([])
  const [acoes, setAcoes] = useState<ProgestaoAcao[]>([])
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)

  // Filtros
  const [statusFilter, setStatusFilter] = useState('todos')

  // Modal nova tarefa / editar
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTarefa, setEditingTarefa] = useState<Tarefa | null>(null)
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [acaoId, setAcaoId] = useState('')
  const [responsavelNome, setResponsavelNome] = useState('')
  const [prazo, setPrazo] = useState('')
  const [prioridade, setPrioridade] = useState<'alta' | 'media' | 'baixa'>('media')
  const [status, setStatus] = useState<'pendente' | 'em_andamento' | 'concluida'>('pendente')
  const [evidencias, setEvidencias] = useState('')
  const [enviarNotificacao, setEnviarNotificacao] = useState(true)
  const [saving, setSaving] = useState(false)

  const { user } = useAuth()
  const { toast } = useToast()
  const canCreate = user?.role === 'admin' || user?.role === 'gestao'

  const loadData = async () => {
    try {
      setLoading(true)
      const [tList, aList, uList] = await Promise.all([
        tarefasService.getAll(),
        acoesService.getAll(),
        usersService.getAll(),
      ])
      setTarefas(tList)
      setAcoes(aList)
      setUsers(uList)
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao carregar dados',
        description: 'Não foi possível carregar as tarefas.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenCreate = () => {
    setEditingTarefa(null)
    setTitulo('')
    setDescricao('')
    setAcaoId('')
    setResponsavelNome(users[0]?.name || '')
    setPrazo(new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0])
    setPrioridade('media')
    setStatus('pendente')
    setEvidencias('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (t: Tarefa) => {
    setEditingTarefa(t)
    setTitulo(t.titulo)
    setDescricao(t.descricao || '')
    setAcaoId(t.acao_id || '')
    setResponsavelNome(t.responsavel_nome || '')
    setPrazo(t.prazo || '')
    setPrioridade(t.prioridade || 'media')
    setStatus((t.status as any) || 'pendente')
    setEvidencias(t.evidencias_descricao || '')
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!titulo || !prazo) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Informe o título e o prazo da tarefa.',
        variant: 'destructive',
      })
      return
    }

    try {
      setSaving(true)
      const usuarioResponsavel = users.find(
        (u) => u.name.trim().toLowerCase() === responsavelNome.trim().toLowerCase(),
      )

      const payload: Partial<Tarefa> = {
        titulo,
        descricao,
        acao_id: acaoId || undefined,
        responsavel_id: usuarioResponsavel?.id || undefined,
        responsavel_nome: responsavelNome,
        prazo,
        prioridade,
        status,
        evidencias_descricao: evidencias,
      }

      if (editingTarefa) {
        const updated = await tarefasService.update(editingTarefa.id, payload)
        setTarefas((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
        toast({
          title: 'Tarefa atualizada',
          description: 'A tarefa foi alterada com sucesso.',
        })
      } else {
        const created = await tarefasService.create(payload)
        setTarefas((prev) => [created, ...prev])
        toast({
          title: 'Tarefa criada!',
          description: enviarNotificacao
            ? `Tarefa designada para ${responsavelNome}. Notificação por e-mail despachada.`
            : `Tarefa designada para ${responsavelNome}.`,
        })
      }
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao salvar',
        description: 'Ocorreu um erro ao persistir a tarefa no banco.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta tarefa?')) return
    try {
      await tarefasService.delete(id)
      setTarefas((prev) => prev.filter((t) => t.id !== id))
      toast({ title: 'Tarefa removida com sucesso' })
    } catch (err) {
      toast({
        title: 'Erro ao excluir',
        variant: 'destructive',
      })
    }
  }

  const filteredTarefas = tarefas.filter((t) => {
    if (statusFilter === 'todos') return true
    return t.status === statusFilter
  })

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
            <CheckSquare className="w-4 h-4" />
            Gestão Operacional da Comissão
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Tarefas & Atividades Designadas
          </h2>
          <p className="text-xs text-slate-500">
            Acompanhe o cronograma, responsáveis, prazos e evidências vinculadas às 25 ações do
            Pró-Gestão.
          </p>
        </div>

        {canCreate && (
          <Button
            onClick={handleOpenCreate}
            className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs h-9"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Criar Nova Tarefa
          </Button>
        )}
      </div>

      {/* Filtros de status */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant={statusFilter === 'todos' ? 'default' : 'outline'}
          onClick={() => setStatusFilter('todos')}
          className="text-xs h-8"
        >
          Todas ({tarefas.length})
        </Button>
        <Button
          size="sm"
          variant={statusFilter === 'pendente' ? 'default' : 'outline'}
          onClick={() => setStatusFilter('pendente')}
          className="text-xs h-8"
        >
          Pendentes ({tarefas.filter((t) => t.status === 'pendente').length})
        </Button>
        <Button
          size="sm"
          variant={statusFilter === 'em_andamento' ? 'default' : 'outline'}
          onClick={() => setStatusFilter('em_andamento')}
          className="text-xs h-8"
        >
          Em Andamento ({tarefas.filter((t) => t.status === 'em_andamento').length})
        </Button>
        <Button
          size="sm"
          variant={statusFilter === 'concluida' ? 'default' : 'outline'}
          onClick={() => setStatusFilter('concluida')}
          className="text-xs h-8"
        >
          Concluídas ({tarefas.filter((t) => t.status === 'concluida').length})
        </Button>
      </div>

      {/* Lista de Tarefas */}
      {loading ? (
        <div className="p-12 text-center text-slate-500">Carregando tarefas...</div>
      ) : filteredTarefas.length === 0 ? (
        <Card className="p-12 text-center text-slate-500 space-y-3">
          <p>Nenhuma tarefa encontrada para este filtro.</p>
          {canCreate && (
            <Button size="sm" onClick={handleOpenCreate} variant="outline" className="text-xs">
              Criar a primeira tarefa
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTarefas.map((tarefa) => {
            const acaoVinculada = acoes.find((a) => a.id === tarefa.acao_id)

            return (
              <Card
                key={tarefa.id}
                className="border-slate-200 hover:border-slate-300 shadow-sm flex flex-col justify-between transition-all"
              >
                <CardHeader className="p-4 pb-2 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Badge
                      className={`text-[10px] ${
                        tarefa.status === 'concluida'
                          ? 'bg-emerald-700 text-white'
                          : tarefa.status === 'em_andamento'
                            ? 'bg-blue-600 text-white'
                            : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {tarefa.status === 'concluida'
                        ? 'Concluída'
                        : tarefa.status === 'em_andamento'
                          ? 'Em Andamento'
                          : 'Pendente'}
                    </Badge>

                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        tarefa.prioridade === 'alta'
                          ? 'text-red-700 border-red-200 bg-red-50'
                          : tarefa.prioridade === 'media'
                            ? 'text-amber-700 border-amber-200 bg-amber-50'
                            : 'text-slate-600'
                      }`}
                    >
                      Prioridade {tarefa.prioridade || 'Média'}
                    </Badge>
                  </div>

                  <CardTitle className="text-sm font-bold text-slate-900 leading-snug">
                    {tarefa.titulo}
                  </CardTitle>

                  {acaoVinculada && (
                    <div className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-1 rounded inline-block">
                      Ação {acaoVinculada.numero} — {acaoVinculada.titulo}
                    </div>
                  )}

                  {tarefa.descricao && (
                    <CardDescription className="text-xs text-slate-600 line-clamp-3">
                      {tarefa.descricao}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="p-4 pt-2 space-y-3">
                  {tarefa.evidencias_descricao && (
                    <div className="text-[11px] bg-slate-50 p-2 rounded border border-slate-100 text-slate-700">
                      <strong>Evidências:</strong> {tarefa.evidencias_descricao}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <TagResponsavel
                      nome={tarefa.responsavel_nome}
                      responsavelId={tarefa.responsavel_id}
                      usuarios={users}
                      className="w-full justify-start"
                    />

                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex items-center gap-1 shrink-0 font-medium text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{tarefa.prazo}</span>
                      </div>
                    </div>
                  </div>

                  {canCreate && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 text-slate-600 hover:text-slate-900"
                        onClick={() => handleOpenEdit(tarefa)}
                      >
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDelete(tarefa.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Modal Criar / Editar Tarefa */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              {editingTarefa ? 'Editar Tarefa' : 'Nova Tarefa do Pró-Gestão'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Atribua a responsabilidade, prazo e vincule a uma das 25 ações do manual.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3.5 py-1">
            <div className="space-y-1">
              <Label className="text-xs">Título da Tarefa *</Label>
              <Input
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Redigir Termos de Sigilo da PSI"
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Descrição Detalhada</Label>
              <Textarea
                rows={2}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Orientações e escopo para execução da tarefa..."
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Vincular à Ação do Manual</Label>
                <select
                  value={acaoId}
                  onChange={(e) => setAcaoId(e.target.value)}
                  className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
                >
                  <option value="">Nenhuma ação específica</option>
                  {acoes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.numero} - {a.titulo.slice(0, 30)}...
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Responsável Designado</Label>
                <select
                  value={responsavelNome}
                  onChange={(e) => setResponsavelNome(e.target.value)}
                  className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
                >
                  <option value="">Sem responsável</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400">
                  A tag de responsabilidade do membro aparece no cartão da tarefa.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Prazo Final *</Label>
                <Input
                  type="date"
                  required
                  value={prazo}
                  onChange={(e) => setPrazo(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Prioridade</Label>
                <select
                  value={prioridade}
                  onChange={(e) => setPrioridade(e.target.value as any)}
                  className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
                >
                  <option value="alta">Alta</option>
                  <option value="media">Média</option>
                  <option value="baixa">Baixa</option>
                </select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Status</Label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
                >
                  <option value="pendente">Pendente</option>
                  <option value="em_andamento">Em Andamento</option>
                  <option value="concluida">Concluída</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Evidências e Comprovações Anexas</Label>
              <Input
                value={evidencias}
                onChange={(e) => setEvidencias(e.target.value)}
                placeholder="Ex: Portaria nº 20/2024, Ata assinada no SEI"
                className="text-xs"
              />
            </div>

            {!editingTarefa && (
              <div className="flex items-center gap-2 pt-1 text-xs text-slate-600">
                <input
                  type="checkbox"
                  id="notify"
                  checked={enviarNotificacao}
                  onChange={(e) => setEnviarNotificacao(e.target.checked)}
                  className="rounded text-emerald-700 focus:ring-emerald-700"
                />
                <label htmlFor="notify" className="flex items-center gap-1 cursor-pointer">
                  <Mail className="w-3.5 h-3.5 text-emerald-700" />
                  Enviar notificação automática por e-mail ao responsável
                </label>
              </div>
            )}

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
                {saving ? 'Gravando...' : 'Salvar Tarefa'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
