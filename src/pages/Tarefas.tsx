import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CheckSquare, Plus, Calendar, Trash2 } from 'lucide-react'
import { tarefasService, Tarefa } from '@/services/tarefas'
import { TagResponsavel } from '@/components/tarefas/TagResponsavel'
import { ModalTarefa } from '@/components/tarefas/ModalTarefa'
import { coresStatus } from '@/components/tarefas/statusTarefa'
import { classePrioridade } from '@/components/tarefas/statusTarefa'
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
  const [prazoInicial, setPrazoInicial] = useState<string | undefined>(undefined)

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
    setPrazoInicial(undefined)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (t: Tarefa) => {
    setEditingTarefa(t)
    setPrazoInicial(undefined)
    setIsModalOpen(true)
  }

  // Callback do ModalTarefa: injeta/atualiza a tarefa no estado local, sem recarregar.
  const handleSaved = (tarefa: Tarefa, criada: boolean) => {
    setTarefas((prev) =>
      criada ? [tarefa, ...prev] : prev.map((t) => (t.id === tarefa.id ? tarefa : t)),
    )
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
                    <Badge className={`text-[10px] ${coresStatus(tarefa.status).badge}`}>
                      {coresStatus(tarefa.status).rotulo}
                    </Badge>

                    <Badge
                      variant="outline"
                      className={`text-[10px] ${classePrioridade(tarefa.prioridade)}`}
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

      {/* Modal Criar / Editar Tarefa (compartilhado com a /agenda) */}
      <ModalTarefa
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        editing={editingTarefa}
        users={users}
        acoes={acoes}
        prazoInicial={prazoInicial}
        onSaved={handleSaved}
      />
    </div>
  )
}
