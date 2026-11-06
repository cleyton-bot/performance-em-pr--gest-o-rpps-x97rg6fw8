import { DIMENSOES, type Dimensao, formatarData, diasParaPrazo } from '@/lib/metas'
import type { ProgestaoAcao } from '@/services/acoes'
import type {
  AuditoriaEtapa,
  AuditoriaRelatorio,
  StatusVerificacao,
  Parecer,
} from '@/services/auditoria'

export { DIMENSOES, formatarData }
export type { Dimensao }

// ---------- Papéis: quem pode pontuar / emitir relatório ----------

export function podeEditarAuditoria(role?: string): boolean {
  return role === 'auditor' || role === 'admin' || role === 'gestao'
}

// ---------- Rótulos e cores (padrão visual do sistema) ----------

export const ROTULO_STATUS_VERIFICACAO: Record<StatusVerificacao, string> = {
  pendente: 'Pendente',
  conforme: 'Conforme',
  parcialmente_conforme: 'Parcialmente conforme',
  nao_conforme: 'Não conforme',
}

export const CLASSE_STATUS_VERIFICACAO: Record<StatusVerificacao, string> = {
  pendente: 'bg-slate-100 text-slate-700 border-slate-200',
  conforme: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  parcialmente_conforme: 'bg-amber-50 text-amber-800 border-amber-200',
  nao_conforme: 'bg-red-50 text-red-700 border-red-200',
}

export const ROTULO_PARECER: Record<Parecer, string> = {
  certificacao_recomendada: 'Certificação recomendada',
  recomendada_com_ressalvas: 'Recomendada com ressalvas',
  nao_recomendada: 'Não recomendada',
}

// ---------- Pontuação (0 a 10 por etapa; percentual = média × 10) ----------

const NOTA_PADRAO: Record<Exclude<StatusVerificacao, 'pendente'>, number> = {
  conforme: 10,
  parcialmente_conforme: 5,
  nao_conforme: 0,
}

// Nota da etapa: a digitada pelo auditor ou a sugerida pelo status.
export function notaEtapa(
  etapa: Pick<AuditoriaEtapa, 'status_verificacao' | 'nota'>,
): number | null {
  if (etapa.status_verificacao === 'pendente') return null
  if (typeof etapa.nota === 'number' && !Number.isNaN(etapa.nota)) return etapa.nota
  return NOTA_PADRAO[etapa.status_verificacao]
}

// ---------- Datas (local, sem fuso — mesmo padrão do restante do sistema) ----------

export function hojeIso(): string {
  const hoje = new Date()
  const p = (n: number) => (n < 10 ? '0' + n : '' + n)
  return `${hoje.getFullYear()}-${p(hoje.getMonth() + 1)}-${p(hoje.getDate())}`
}

export interface EtapaComAcao {
  id: string | null
  acaoId: string
  acaoNumero: string
  acaoTitulo: string
  dimensao: string
  obrigatoria: boolean
  nivelMinimo: string
  parametro: string
  status: StatusVerificacao
  nota: number | null
  observacao: string
  prazoRegularizacao: string
  motivoProrrogacao: string
  prorrogadoPorNome: string
  auditorNome: string
  avaliadoEm: string
  etapa: AuditoriaEtapa | null
}

// Junta cada ação do programa com a etapa de auditoria correspondente
// (uma etapa por ação — o parâmetro verificado é a própria ação).
export function montarEtapas(acoes: ProgestaoAcao[], etapas: AuditoriaEtapa[]): EtapaComAcao[] {
  const porAcao = new Map<string, AuditoriaEtapa>()
  for (const e of etapas) {
    if (e.acao && !porAcao.has(e.acao)) porAcao.set(e.acao, e)
  }

  return acoes
    .slice()
    .sort((a, b) => a.numero.localeCompare(b.numero, 'pt-BR'))
    .map((a) => {
      const e = porAcao.get(a.id) || null
      return {
        id: e?.id || null,
        acaoId: a.id,
        acaoNumero: a.numero,
        acaoTitulo: a.titulo,
        dimensao: a.dimensao,
        obrigatoria: !!a.obrigatoria,
        nivelMinimo: a.nivel_minimo,
        parametro: e?.parametro || a.titulo,
        status: (e?.status_verificacao || 'pendente') as StatusVerificacao,
        nota: e ? notaEtapa(e) : null,
        observacao: e?.observacao || '',
        prazoRegularizacao: e?.prazo_regularizacao || '',
        motivoProrrogacao: e?.motivo_prorrogacao || '',
        prorrogadoPorNome: e?.expand?.prorrogado_por?.name || '',
        auditorNome: e?.expand?.auditor?.name || '',
        avaliadoEm: e?.avaliado_em || '',
        etapa: e,
      }
    })
}

// ---------- Resumo / percentuais ----------

export interface DimensaoAuditoriaResumo {
  nome: Dimensao
  total: number
  avaliadas: number
  conformes: number
  parciais: number
  naoConformes: number
  pendentes: number
  percentual: number
  prorrogadas: number
}

export interface ResumoAuditoria {
  total: number
  avaliadas: number
  conformes: number
  parciais: number
  naoConformes: number
  pendentes: number
  prorrogadas: number
  prorrogacoesVencidas: number
  percentual: number
  porDimensao: DimensaoAuditoriaResumo[]
}

export function calcularResumoAuditoria(etapas: EtapaComAcao[]): ResumoAuditoria {
  const hoje = hojeIso()
  const base: DimensaoAuditoriaResumo[] = DIMENSOES.map((nome) => ({
    nome,
    total: 0,
    avaliadas: 0,
    conformes: 0,
    parciais: 0,
    naoConformes: 0,
    pendentes: 0,
    percentual: 0,
    prorrogadas: 0,
  }))

  const resumo: ResumoAuditoria = {
    total: etapas.length,
    avaliadas: 0,
    conformes: 0,
    parciais: 0,
    naoConformes: 0,
    pendentes: 0,
    prorrogadas: 0,
    prorrogacoesVencidas: 0,
    percentual: 0,
    porDimensao: base,
  }

  let soma = 0
  for (const e of etapas) {
    const dim = resumo.porDimensao.find((d) => d.nome === e.dimensao)
    if (dim) dim.total++
    if (e.status === 'pendente') {
      resumo.pendentes++
      if (dim) dim.pendentes++
      continue
    }
    resumo.avaliadas++
    if (dim) dim.avaliadas++
    if (e.nota !== null) soma += e.nota
    if (e.status === 'conforme') {
      resumo.conformes++
      if (dim) dim.conformes++
    } else if (e.status === 'parcialmente_conforme') {
      resumo.parciais++
      if (dim) dim.parciais++
    } else {
      resumo.naoConformes++
      if (dim) dim.naoConformes++
    }
    if (e.prazoRegularizacao) {
      resumo.prorrogadas++
      if (dim) dim.prorrogadas++
      const dias = diasParaPrazo(e.prazoRegularizacao, new Date())
      if (dias !== null && dias < 0) resumo.prorrogacoesVencidas++
      void hoje
    }
  }

  for (const d of resumo.porDimensao) {
    const notasDaDim = etapas
      .filter((e) => e.dimensao === d.nome && e.nota !== null)
      .map((e) => e.nota as number)
    d.percentual = notasDaDim.length
      ? Math.round((notasDaDim.reduce((acc, n) => acc + n, 0) / notasDaDim.length) * 10)
      : 0
  }

  resumo.percentual = resumo.avaliadas ? Math.round((soma / resumo.avaliadas) * 10) : 0
  return resumo
}

// ---------- Prorrogações ----------

export function situacaoPrazoRegularizacao(prazo: string): {
  classe: string
  rotulo: string
} | null {
  if (!prazo) return null
  const dias = diasParaPrazo(prazo, new Date())
  if (dias === null) return null
  if (dias < 0) return { classe: 'bg-red-50 text-red-700 border-red-200', rotulo: 'Prazo vencido' }
  if (dias <= 7)
    return { classe: 'bg-amber-50 text-amber-800 border-amber-200', rotulo: 'Prazo próximo' }
  return { classe: 'bg-blue-50 text-blue-700 border-blue-200', rotulo: 'Em regularização' }
}

// ---------- Relatório final (snapshot) ----------

export interface EtapaSnapshot {
  numero: string
  titulo: string
  dimensao: string
  obrigatoria: boolean
  nivel: string
  status: StatusVerificacao
  nota: number | null
  observacao: string
  prazoRegularizacao: string
  motivoProrrogacao: string
}

export function snapshotEtapas(etapas: EtapaComAcao[]): EtapaSnapshot[] {
  return etapas.map((e) => ({
    numero: e.acaoNumero,
    titulo: e.acaoTitulo,
    dimensao: e.dimensao,
    obrigatoria: e.obrigatoria,
    nivel: e.nivelMinimo,
    status: e.status,
    nota: e.nota,
    observacao: e.observacao,
    prazoRegularizacao: e.prazoRegularizacao,
    motivoProrrogacao: e.motivoProrrogacao,
  }))
}

export function dadosRelatorio(
  resumo: ResumoAuditoria,
  etapas: EtapaComAcao[],
  parecer: Parecer,
  observacoesGerais: string,
  auditorId?: string,
): Partial<AuditoriaRelatorio> {
  return {
    auditor: auditorId || undefined,
    data_relatorio: new Date().toISOString(),
    parecer,
    pontuacao_geral: resumo.percentual,
    total_etapas: resumo.total,
    conformes: resumo.conformes,
    parciais: resumo.parciais,
    nao_conformes: resumo.naoConformes,
    por_dimensao: JSON.stringify(resumo.porDimensao),
    resumo_etapas: JSON.stringify(snapshotEtapas(etapas)),
    observacoes_gerais: observacoesGerais,
  }
}

// Rotulo de data em pt-BR a partir de um valor qualquer do banco.
export function dataBonita(valor?: string): string {
  if (!valor) return '—'
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return formatarData(valor)
  const d = new Date(valor)
  return Number.isNaN(d.getTime()) ? valor : d.toLocaleDateString('pt-BR')
}
