import { DIMENSOES, type Dimensao, formatarData, diasParaPrazo } from '@/lib/metas'
import type { ProgestaoAcao } from '@/services/acoes'
import type {
  AuditoriaEtapa,
  AuditoriaRelatorio,
  StatusVerificacao,
  Parecer,
} from '@/services/auditoria'

// Nível de aderência da etapa (escala do programa Pró-Gestão RPPS).
export type NivelAderencia = 'I' | 'II' | 'III' | 'IV'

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

// ---------- Escala de aderência (I a IV por etapa; percentual = média dos níveis) ----------

// Rótulos coerentes com a nomenclatura de aderência do programa Pró-Gestão.
export const ROTULO_NIVEL_ADERENCIA: Record<NivelAderencia, string> = {
  I: 'I – Inicial / Recomendado',
  II: 'II – Em estruturação',
  III: 'III – Adequado',
  IV: 'IV – Pleno',
}

// Rótulo curto (badges e relatório).
export const ROTULO_NIVEL_CURTO: Record<NivelAderencia, string> = {
  I: 'Nível I',
  II: 'Nível II',
  III: 'Nível III',
  IV: 'Nível IV',
}

// Cores no mesmo padrão visual do restante do sistema.
export const CLASSE_NIVEL_ADERENCIA: Record<NivelAderencia, string> = {
  I: 'bg-red-50 text-red-700 border-red-200',
  II: 'bg-amber-50 text-amber-800 border-amber-200',
  III: 'bg-blue-50 text-blue-700 border-blue-200',
  IV: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

// Conversão do nível para percentual: I=25, II=50, III=75, IV=100.
export const VALOR_NIVEL: Record<NivelAderencia, number> = {
  I: 25,
  II: 50,
  III: 75,
  IV: 100,
}

// Mapeamento legado → nível (mesma conversão da migration 0006), usado
// para etapas antigas que chegam sem nivel_aderencia preenchido.
export function nivelDeLegado(
  status: StatusVerificacao,
  nota?: number | null,
): NivelAderencia | null {
  if (status === 'pendente') return null
  if (status === 'conforme') return typeof nota === 'number' && nota >= 8 ? 'IV' : 'III'
  if (status === 'parcialmente_conforme') return 'II'
  return 'I'
}

// Nível registrado na etapa (com fallback para o modelo antigo).
export function nivelEtapa(
  etapa: Pick<AuditoriaEtapa, 'nivel_aderencia' | 'status_verificacao' | 'nota'>,
): NivelAderencia | null {
  const direto = etapa.nivel_aderencia as NivelAderencia | undefined
  if (direto && ['I', 'II', 'III', 'IV'].includes(direto)) return direto
  return nivelDeLegado(etapa.status_verificacao, etapa.nota)
}

// Status e nota derivados do nível: mantidos nos campos legados da coleção
// para que o job de alertas (filtro status_verificacao = 'nao_conforme')
// e os relatórios antigos continuem funcionando sem mudança.
export function legadoDeNivel(nivel: NivelAderencia): {
  status: Exclude<StatusVerificacao, 'pendente'>
  nota: number
} {
  if (nivel === 'IV') return { status: 'conforme', nota: 10 }
  if (nivel === 'III') return { status: 'conforme', nota: 7.5 }
  if (nivel === 'II') return { status: 'parcialmente_conforme', nota: 5 }
  return { status: 'nao_conforme', nota: 0 }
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
  nivel: NivelAderencia | null
  percentual: number | null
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
        nota: e && typeof e.nota === 'number' ? e.nota : null,
        nivel: e ? nivelEtapa(e) : null,
        percentual: e && nivelEtapa(e) ? VALOR_NIVEL[nivelEtapa(e) as NivelAderencia] : null,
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
  let contagem = 0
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
    if (e.percentual !== null) {
      soma += e.percentual
      contagem++
    }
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
    const valoresDaDim = etapas
      .filter((e) => e.dimensao === d.nome && e.percentual !== null)
      .map((e) => e.percentual as number)
    d.percentual = valoresDaDim.length
      ? Math.round(valoresDaDim.reduce((acc, n) => acc + n, 0) / valoresDaDim.length)
      : 0
  }

  resumo.percentual = contagem ? Math.round(soma / contagem) : 0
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
  nivelAderencia: NivelAderencia | null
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
    nivelAderencia: e.nivel,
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
