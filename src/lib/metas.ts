import type { ProgestaoAcao } from '@/services/acoes'
import type { Tarefa } from '@/services/tarefas'

export const DIMENSOES = [
  'Controles Internos',
  'Governança Corporativa',
  'Educação Previdenciária',
] as const

export type Dimensao = (typeof DIMENSOES)[number]
export type StatusAcao = ProgestaoAcao['status']

export const STATUS_ACAO: StatusAcao[] = ['nao_iniciado', 'em_andamento', 'em_revisao', 'concluido']

export const ROTULO_STATUS_ACAO: Record<StatusAcao, string> = {
  nao_iniciado: 'Não iniciada',
  em_andamento: 'Em andamento',
  em_revisao: 'Em revisão',
  concluido: 'Concluída',
}

export const TOTAL_ACOES_PROGRAMA = 25
export const TOTAL_OBRIGATORIAS = 13

// Metas mínimas de aderência por nível (Manual Pró-Gestão RPPS 4.2)
export const NIVEIS = [
  { nivel: 'I', rotulo: 'Básico', minimo: 50 },
  { nivel: 'II', rotulo: 'Intermediário', minimo: 70 },
  { nivel: 'III', rotulo: 'Avançado', minimo: 85 },
  { nivel: 'IV', rotulo: 'Excelência', minimo: 95 },
] as const

export interface DimensaoResumo {
  nome: Dimensao
  total: number
  concluidas: number
  percentual: number
  tarefasTotal: number
  tarefasConcluidas: number
  obrigatoriasPendentes: number
  porStatus: Record<StatusAcao, number>
}

export interface AcaoComTarefas {
  id: string
  numero: string
  titulo: string
  dimensao: string
  obrigatoria: boolean
  nivelMinimo: string
  status: StatusAcao
  progresso: number
  tarefasTotal: number
  tarefasConcluidas: number
  tarefasVencidas: number
}

export interface NivelResumo {
  nivel: string
  rotulo: string
  minimo: number
  atual: number
  faltam: number
  atingido: boolean
  acoesNoNivel: number
  concluidasNoNivel: number
}

export interface ResumoMetas {
  totalAcoes: number
  concluidas: number
  percentualGeral: number
  porStatus: Record<StatusAcao, number>
  porDimensao: DimensaoResumo[]
  obrigatoriasTotal: number
  obrigatoriasConcluidas: number
  percentualObrigatorias: number
  obrigatoriasPendentes: { numero: string; titulo: string; progresso: number }[]
  tarefasTotal: number
  tarefasConcluidas: number
  tarefasVencidas: number
  tarefasProximas7Dias: number
  tarefasProximas30Dias: number
  tarefasSemAcao: number
  porAcao: AcaoComTarefas[]
  niveis: NivelResumo[]
}

function parseDataLocal(valor: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim())
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatarData(valor?: string): string {
  if (!valor) return '—'
  const d = parseDataLocal(valor)
  if (!d) return valor
  return d.toLocaleDateString('pt-BR')
}

export function inicioDoDia(data: Date): Date {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate())
}

export function diasParaPrazo(prazo: string, hoje: Date): number | null {
  const d = parseDataLocal(prazo)
  if (!d) return null
  const ms = d.getTime() - inicioDoDia(hoje).getTime()
  return Math.round(ms / 86400000)
}

function statusVazio(): Record<StatusAcao, number> {
  return { nao_iniciado: 0, em_andamento: 0, em_revisao: 0, concluido: 0 }
}

function mediaProgresso(acoes: ProgestaoAcao[]): number {
  if (acoes.length === 0) return 0
  return Math.round(acoes.reduce((acc, a) => acc + (a.progresso || 0), 0) / acoes.length)
}

export function calcularResumoMetas(
  acoes: ProgestaoAcao[],
  tarefas: Tarefa[],
  hoje: Date = new Date(),
): ResumoMetas {
  const porStatus = statusVazio()
  for (const a of acoes) {
    const s = (normalizarStatus(a.status) ?? 'nao_iniciado') as StatusAcao
    porStatus[s] = (porStatus[s] || 0) + 1
  }

  // Tarefas por ação
  const tarefasPorAcao = new Map<string, { total: number; concluidas: number; vencidas: number }>()
  let tarefasSemAcao = 0
  let tarefasVencidas = 0
  let tarefasProximas7Dias = 0
  let tarefasProximas30Dias = 0
  let tarefasConcluidas = 0

  for (const t of tarefas) {
    const concluida = t.status === 'concluida'
    if (concluida) tarefasConcluidas++
    if (t.acao_id) {
      const item = tarefasPorAcao.get(t.acao_id) || { total: 0, concluidas: 0, vencidas: 0 }
      item.total++
      if (concluida) item.concluidas++
      else {
        const dias = diasParaPrazo(t.prazo, hoje)
        if (dias !== null && dias < 0) item.vencidas++
      }
      tarefasPorAcao.set(t.acao_id, item)
    } else {
      tarefasSemAcao++
    }
    if (!concluida) {
      const dias = diasParaPrazo(t.prazo, hoje)
      if (dias !== null) {
        if (dias < 0) tarefasVencidas++
        else if (dias <= 7) tarefasProximas7Dias++
        else if (dias <= 30) tarefasProximas30Dias++
      }
    }
  }

  const porDimensao: DimensaoResumo[] = DIMENSOES.map((nome) => {
    const da = acoes.filter((a) => a.dimensao === nome)
    let tarefasTotal = 0
    let tarefasConcluidasDim = 0
    for (const a of da) {
      const item = tarefasPorAcao.get(a.id)
      if (item) {
        tarefasTotal += item.total
        tarefasConcluidasDim += item.concluidas
      }
    }
    return {
      nome,
      total: da.length,
      concluidas: da.filter((a) => a.status === 'concluido').length,
      percentual: mediaProgresso(da),
      tarefasTotal,
      tarefasConcluidas: tarefasConcluidasDim,
      obrigatoriasPendentes: da.filter((a) => a.obrigatoria && a.status !== 'concluido').length,
      porStatus: da.reduce((acc, a) => {
        const s = (normalizarStatus(a.status) ?? 'nao_iniciado') as StatusAcao
        acc[s] = (acc[s] || 0) + 1
        return acc
      }, statusVazio()),
    }
  })

  const obrigatorias = acoes.filter((a) => a.obrigatoria)
  const obrigatoriasConcluidas = obrigatorias.filter((a) => a.status === 'concluido').length

  const porAcao: AcaoComTarefas[] = acoes
    .slice()
    .sort((a, b) => a.numero.localeCompare(b.numero, 'pt-BR'))
    .map((a) => {
      const item = tarefasPorAcao.get(a.id)
      return {
        id: a.id,
        numero: a.numero,
        titulo: a.titulo,
        dimensao: a.dimensao,
        obrigatoria: a.obrigatoria,
        nivelMinimo: a.nivel_minimo,
        status: (normalizarStatus(a.status) ?? 'nao_iniciado') as StatusAcao,
        progresso: a.progresso || 0,
        tarefasTotal: item?.total || 0,
        tarefasConcluidas: item?.concluidas || 0,
        tarefasVencidas: item?.vencidas || 0,
      }
    })

  const percentualGeral = mediaProgresso(acoes)
  const niveis: NivelResumo[] = NIVEIS.map(({ nivel, rotulo, minimo }) => {
    const noNivel = acoes.filter((a) => a.nivel_minimo === nivel)
    return {
      nivel,
      rotulo,
      minimo,
      atual: percentualGeral,
      faltam: Math.max(0, minimo - percentualGeral),
      atingido: percentualGeral >= minimo,
      acoesNoNivel: noNivel.length,
      concluidasNoNivel: noNivel.filter((a) => a.status === 'concluido').length,
    }
  })

  return {
    totalAcoes: acoes.length,
    concluidas: porStatus.concluido,
    percentualGeral,
    porStatus,
    porDimensao,
    obrigatoriasTotal: obrigatorias.length,
    obrigatoriasConcluidas,
    percentualObrigatorias:
      obrigatorias.length > 0
        ? Math.round((obrigatoriasConcluidas / obrigatorias.length) * 100)
        : 0,
    obrigatoriasPendentes: obrigatorias
      .filter((a) => a.status !== 'concluido')
      .sort((a, b) => a.progresso - b.progresso)
      .map((a) => ({ numero: a.numero, titulo: a.titulo, progresso: a.progresso || 0 })),
    tarefasTotal: tarefas.length,
    tarefasConcluidas,
    tarefasVencidas,
    tarefasProximas7Dias,
    tarefasProximas30Dias,
    tarefasSemAcao,
    porAcao,
    niveis,
  }
}

// Normaliza variações de status vindas do banco
function normalizarStatus(status: string): string | null {
  const mapa: Record<string, string> = {
    nao_iniciado: 'nao_iniciado',
    em_andamento: 'em_andamento',
    em_revisao: 'em_revisao',
    concluido: 'concluido',
  }
  return mapa[status] || null
}

export const CLASSE_STATUS: Record<StatusAcao, string> = {
  nao_iniciado: 'bg-slate-100 text-slate-700 border-slate-200',
  em_andamento: 'bg-blue-50 text-blue-700 border-blue-200',
  em_revisao: 'bg-amber-50 text-amber-800 border-amber-200',
  concluido: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

export const COR_STATUS: Record<StatusAcao, string> = {
  nao_iniciado: 'bg-slate-300',
  em_andamento: 'bg-blue-500',
  em_revisao: 'bg-amber-500',
  concluido: 'bg-emerald-500',
}
