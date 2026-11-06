import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  CalendarDays,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
  Trash2,
  BellRing,
} from 'lucide-react'
import { tarefasService, Tarefa } from '@/services/tarefas'
import { acoesService, ProgestaoAcao } from '@/services/acoes'
import { usersService, UserProfile } from '@/services/users'
import { TagResponsavel } from '@/components/tarefas/TagResponsavel'
import { ModalTarefa } from '@/components/tarefas/ModalTarefa'
import { coresStatus, classePrioridade } from '@/components/tarefas/statusTarefa'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]
const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const DIAS_SEMANA_CURTOS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

const fmt = (n: number) => String(n).padStart(2, '0')
const chaveDia = (d: Date) => `${d.getFullYear()}-${fmt(d.getMonth() + 1)}-${fmt(d.getDate())}`
const hojeChave = () => chaveDia(new Date())
const isVencida = (t: Tarefa, hoje: string) => (t.prazo || '') < hoje && t.status !== 'concluida'
const iniciaisNome = (nome: string) =>
  nome
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
const nomeAbreviado = (nome?: string) => {
  const partes = (nome || '').trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return ''
  if (partes.length === 1) return partes[0]
  return `${partes[0]} ${partes[partes.length - 1][0].toUpperCase()}.`
}

export default function AgendaPage() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([])
  const [acoes, setAcoes] = useState<ProgestaoAcao[]>([])
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)

  const [mesVisivel, setMesVisivel] = useState(new Date().getMonth())
  const [anoVisivel, setAnoVisivel] = useState(new Date().getFullYear())
  const [diaSelecionado, setDiaSelecionado] = useState<string | null>(null)

  // Modal compartilhado de criar/editar tarefa
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTarefa, setEditingTarefa] = useState<Tarefa | null>(null)
  const [prazoInicial, setPrazoInicial] = useState<string | undefined>(undefined)

  const { user } = useAuth()
  const { toast } = useToast()
  const isMobile = useIsMobile()
  const canEdit = user?.role === 'admin' || user?.role === 'gestao'

  useEffect(() => {
    const load = async () => {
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
          description: 'Não foi possível carregar a agenda.',
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [toast])

  const handleSaved = (tarefa: Tarefa, criada: boolean) => {
    setTarefas((prev) =>
      criada ? [...prev, tarefa] : prev.map((t) => (t.id === tarefa.id ? tarefa : t)),
    )
    // Se o prazo foi alterado para outro mês, mostra o mês da tarefa.
    if (tarefa.prazo) {
      const [a, m] = tarefa.prazo.split('-').map(Number)
      if (a && m && (a !== anoVisivel || m - 1 !== mesVisivel)) {
        setAnoVisivel(a)
        setMesVisivel(m - 1)
      }
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta tarefa?')) return
    try {
      await tarefasService.delete(id)
      setTarefas((prev) => prev.filter((t) => t.id !== id))
      toast({ title: 'Tarefa removida com sucesso' })
    } catch {
      toast({ title: 'Erro ao excluir', variant: 'destructive' })
    }
  }

  const abrirNovaTarefa = (chave: string | null) => {
    setEditingTarefa(null)
    setPrazoInicial(chave || hojeChave())
    setIsModalOpen(true)
  }

  const abrirEdicao = (t: Tarefa) => {
    setEditingTarefa(t)
    setPrazoInicial(undefined)
    setIsModalOpen(true)
  }

  const fecharPainelDia = () => {
    setDiaSelecionado(null)
    setEditingTarefa(null)
    setIsModalOpen(false)
  }

  const navegarMes = (delta: number) => {
    let m = mesVisivel + delta
    let a = anoVisivel
    if (m < 0) {
      m = 11
      a -= 1
    } else if (m > 11) {
      m = 0
      a += 1
    }
    setMesVisivel(m)
    setAnoVisivel(a)
  }

  const irHoje = () => {
    const agora = new Date()
    setMesVisivel(agora.getMonth())
    setAnoVisivel(agora.getFullYear())
  }

  // Grade do mês: sempre 6 semanas, começando no domingo.
  const primeiroDia = new Date(anoVisivel, mesVisivel, 1)
  const inicioGrade = new Date(anoVisivel, mesVisivel, 1)
  inicioGrade.setDate(1 - primeiroDia.getDay())
  const semanas: Date[][] = []
  const cursor = new Date(inicioGrade)
  for (let s = 0; s < 6; s++) {
    const semana: Date[] = []
    for (let d = 0; d < 7; d++) {
      semana.push(new Date(cursor))
      cursor.setDate(cursor.getDate() + 1)
    }
    semanas.push(semana)
  }

  // Mapa prazo -> tarefas (prazo no formato YYYY-MM-DD).
  const tarefasPorDia = new Map<string, Tarefa[]>()
  for (const t of tarefas) {
    if (!t.prazo) continue
    const lista = tarefasPorDia.get(t.prazo) || []
    lista.push(t)
    tarefasPorDia.set(t.prazo, lista)
  }

  const hoje = hojeChave()
  const tarefasDoDiaSelecionado = diaSelecionado ? tarefasPorDia.get(diaSelecionado) || [] : []

  const mesAnoLabel = `${MESES[mesVisivel]} de ${anoVisivel}`
  const dataDiaSelecionado = diaSelecionado ? new Date(`${diaSelecionado}T12:00:00`) : null
  const rotuloDiaSelecionado = diaSelecionado
    ? `${new Date(`${diaSelecionado}T12:00:00`).getDate()} de ${MESES[Number(diaSelecionado.slice(5, 7)) - 1]} de ${diaSelecionado.slice(0, 4)}`
    : ''

  const contarPorStatus = (lista: Tarefa[]) => ({
    pendentes: lista.filter((t) => t.status === 'pendente').length,
    andamento: lista.filter((t) => t.status === 'em_andamento').length,
    concluidas: lista.filter((t) => t.status === 'concluida').length,
  })

  const renderChips = (dia: Date) => {
    const chave = chaveDia(dia)
    const lista = tarefasPorDia.get(chave)
    if (!lista || lista.length === 0) return null

    if (isMobile) {
      const { pendentes, andamento, concluidas } = contarPorStatus(lista)
      return (
        <div className="flex items-center justify-center gap-1 pt-0.5">
          {andamento > 0 && <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />}
          {pendentes > 0 && <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />}
          {concluidas > 0 && <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />}
          {lista.length > 1 && (
            <span className="text-[9px] leading-none font-semibold text-slate-600">
              {lista.length}
            </span>
          )}
        </div>
      )
    }

    const visiveis = lista.slice(0, 2)
    const extras = lista.length - visiveis.length
    return (
      <div className="mt-0.5 space-y-0.5">
        {visiveis.map((t) => {
          const cor = coresStatus(t.status)
          return (
            <div
              key={t.id}
              className={cn(
                'truncate rounded px-1 py-0.5 text-[10px] font-medium leading-tight',
                cor.chip,
              )}
              title={`${t.titulo}${t.responsavel_nome ? ` — ${t.responsavel_nome}` : ''}`}
            >
              {t.responsavel_nome ? `${nomeAbreviado(t.responsavel_nome)} · ${t.titulo}` : t.titulo}
            </div>
          )
        })}
        {extras > 0 && (
          <div className="px-1 text-[9px] font-semibold text-slate-500">
            +{extras} tarefa{extras > 1 ? 's' : ''}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
            <CalendarDays className="w-4 h-4" />
            Agenda Compartilhada da Equipe
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Agenda de Tarefas</h2>
          <p className="text-xs text-slate-500">
            Calendário mensal da equipe: prazos, responsáveis e status de todas as tarefas do
            programa.
          </p>
        </div>

        {canEdit && (
          <Button
            onClick={() => abrirNovaTarefa(diaSelecionado)}
            className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs h-9"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Nova Tarefa
          </Button>
        )}
      </div>

      {/* Aviso de alertas automáticos por e-mail */}
      <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        <BellRing className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
        <p>
          <span className="font-semibold">Alertas por e-mail ativos:</span> avisos diários são
          enviados automaticamente ao responsável quando uma tarefa vence ou está a até 7 dias do
          prazo — e ao dirigente quando uma certificação está vencida ou vence em até 90 dias. Os
          e-mails partem do endereço da unidade gestora cadastrado no sistema.
        </p>
      </div>

      {/* Navegação de mês */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navegarMes(-1)}
            aria-label="Mês anterior"
            className="h-8 w-8"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="min-w-[9.5rem] text-center text-sm font-bold text-slate-900 capitalize">
            {mesAnoLabel}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => navegarMes(1)}
            aria-label="Próximo mês"
            className="h-8 w-8"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={irHoje} className="ml-1 h-8 text-xs">
            Hoje
          </Button>
        </div>

        {/* Legenda de status */}
        <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-600">
          {(['pendente', 'em_andamento', 'concluida'] as const).map((s) => (
            <span key={s} className="inline-flex items-center gap-1">
              <span className={cn('h-2 w-2 rounded-full', coresStatus(s).dot)} />
              {coresStatus(s).rotulo}
            </span>
          ))}
        </div>
      </div>

      {/* Calendário */}
      {loading ? (
        <div className="p-12 text-center text-slate-500">Carregando agenda...</div>
      ) : (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-2 sm:p-4">
            {/* Cabeçalho dos dias da semana */}
            <div className="grid grid-cols-7">
              {DIAS_SEMANA.map((d, i) => (
                <div
                  key={d}
                  className="py-2 text-center text-[10px] sm:text-xs font-bold uppercase tracking-wide text-slate-500"
                >
                  <span className="sm:hidden">{DIAS_SEMANA_CURTOS[i]}</span>
                  <span className="hidden sm:inline">{d}</span>
                </div>
              ))}
            </div>

            {/* Grade */}
            <div className="grid grid-cols-7">
              {semanas.flat().map((dia) => {
                const chave = chaveDia(dia)
                const noMes = dia.getMonth() === mesVisivel
                const isHoje = chave === hoje
                const lista = tarefasPorDia.get(chave) || []
                const temVencidas = lista.some((t) => isVencida(t, hoje))
                const selecionado = chave === diaSelecionado

                return (
                  <button
                    key={chave}
                    type="button"
                    onClick={() => setDiaSelecionado(chave)}
                    className={cn(
                      'flex flex-col items-stretch min-h-[3.5rem] sm:min-h-[6rem] border-b border-r border-slate-100 p-1 sm:p-1.5 text-left transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-600',
                      noMes ? 'bg-white' : 'bg-slate-50/60',
                      selecionado && 'ring-2 ring-emerald-700 ring-inset bg-emerald-50/50',
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          'flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full text-[10px] sm:text-xs font-semibold',
                          noMes ? 'text-slate-700' : 'text-slate-400',
                          isHoje && 'bg-emerald-700 text-white',
                        )}
                      >
                        {dia.getDate()}
                      </span>
                      {temVencidas && (
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500 animate-pulse"
                          title="Há tarefas vencidas neste dia"
                        />
                      )}
                    </div>
                    {renderChips(dia)}
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Painel do dia selecionado */}
      <Dialog
        open={!!diaSelecionado}
        onOpenChange={(open) => {
          if (!open) fecharPainelDia()
        }}
      >
        <DialogContent
          className={cn(
            'p-0 gap-0 overflow-hidden max-w-lg',
            isMobile && 'top-4 bottom-0 h-[auto] max-h-[92vh] translate-y-0 rounded-t-2xl',
          )}
          style={isMobile ? { width: '100%', maxWidth: '100vw' } : undefined}
        >
          <div className="max-h-[92vh] overflow-y-auto">
            <DialogHeader className="px-4 py-3 border-b border-slate-100 bg-slate-50 text-left">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <DialogTitle className="text-sm font-bold text-slate-900">
                    {rotuloDiaSelecionado}
                  </DialogTitle>
                  <DialogDescription className="text-[11px]">
                    {tarefasDoDiaSelecionado.length === 0
                      ? 'Nenhuma tarefa com prazo neste dia.'
                      : `${tarefasDoDiaSelecionado.length} tarefa${tarefasDoDiaSelecionado.length > 1 ? 's' : ''} com prazo neste dia.`}
                  </DialogDescription>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {canEdit && diaSelecionado && (
                    <Button
                      size="sm"
                      onClick={() => abrirNovaTarefa(diaSelecionado)}
                      className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs h-8"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      Nova
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={fecharPainelDia}
                    aria-label="Fechar"
                    className="h-8 w-8 text-slate-500"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </DialogHeader>

            <div className="p-4 space-y-3">
              {tarefasDoDiaSelecionado.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  Nenhuma tarefa programada.{' '}
                  {canEdit ? 'Use "Nova" para criar uma com prazo neste dia.' : ''}
                </div>
              ) : (
                tarefasDoDiaSelecionado.map((t) => {
                  const cor = coresStatus(t.status)
                  const acaoVinculada = acoes.find((a) => a.id === t.acao_id)
                  return (
                    <Card key={t.id} className="border-slate-200 shadow-sm">
                      <CardHeader className="p-3 pb-1.5 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <Badge className={cn('text-[10px]', cor.badge)}>{cor.rotulo}</Badge>
                          <Badge
                            variant="outline"
                            className={cn('text-[10px]', classePrioridade(t.prioridade))}
                          >
                            Prioridade {t.prioridade || 'Média'}
                          </Badge>
                        </div>
                        <CardTitle className="text-sm font-bold text-slate-900 leading-snug">
                          <button
                            type="button"
                            onClick={() => abrirEdicao(t)}
                            className="text-left hover:text-emerald-800 hover:underline w-full"
                          >
                            {t.titulo}
                          </button>
                        </CardTitle>
                        {acaoVinculada && (
                          <div className="text-[10px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded inline-block">
                            Ação {acaoVinculada.numero} — {acaoVinculada.titulo}
                          </div>
                        )}
                      </CardHeader>
                      <CardContent className="p-3 pt-1.5 space-y-2">
                        {t.descricao && (
                          <CardDescription className="text-xs text-slate-600 line-clamp-3">
                            {t.descricao}
                          </CardDescription>
                        )}
                        <TagResponsavel
                          nome={t.responsavel_nome}
                          responsavelId={t.responsavel_id}
                          usuarios={users}
                          className="w-full justify-start"
                        />
                        <div className="flex items-center gap-1 text-[11px] font-medium text-slate-700">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Prazo: {t.prazo}</span>
                          {isVencida(t, hoje) && (
                            <Badge className="ml-1 bg-red-100 text-red-800 text-[9px]">
                              Vencida
                            </Badge>
                          )}
                        </div>
                        {canEdit && (
                          <div className="flex items-center justify-end gap-2 pt-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-xs h-7 text-slate-600 hover:text-slate-900"
                              onClick={() => abrirEdicao(t)}
                            >
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-xs h-7 text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => handleDelete(t.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal compartilhado de criar/editar tarefa */}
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
