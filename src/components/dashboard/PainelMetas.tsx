import DonutProgress from '@/components/dashboard/DonutProgress'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import {
  COR_STATUS,
  ROTULO_STATUS_ACAO,
  TOTAL_ACOES_PROGRAMA,
  TOTAL_OBRIGATORIAS,
  type ResumoMetas,
  type StatusAcao,
} from '@/lib/metas'
import { Target, CheckCircle2, AlertTriangle, Layers, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

const CORES_DIMENSAO: Record<string, string> = {
  'Controles Internos': '#0e7490',
  'Governança Corporativa': '#047857',
  'Educação Previdenciária': '#b45309',
}

const BARRA_DIMENSAO: Record<string, string> = {
  'Controles Internos': 'bg-cyan-600',
  'Governança Corporativa': 'bg-emerald-600',
  'Educação Previdenciária': 'bg-amber-600',
}

const BARRA_NIVEL = ['bg-sky-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500']

export default function PainelMetas({ resumo }: { resumo: ResumoMetas }) {
  return (
    <div className="space-y-4">
      {/* Bloco de destaque: percentual geral + obrigatórias */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 sm:p-5">
          <DonutProgress
            value={resumo.percentualGeral}
            size={132}
            sublabel="Geral"
            className="mx-auto sm:mx-0"
          />
          <div className="flex-1 min-w-0 w-full space-y-2.5">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-700" />
              <h4 className="text-sm font-bold text-slate-800">
                Meta geral do programa — Manual 4.2
              </h4>
            </div>
            <p className="text-xs text-slate-500">
              Progresso médio das {resumo.totalAcoes || TOTAL_ACOES_PROGRAMA} ações do programa.
            </p>
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2 pt-1">
              <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-emerald-900">Ações concluídas</span>
                  <span className="text-xs font-bold text-emerald-800 tabular-nums">
                    {resumo.concluidas}/{resumo.totalAcoes}
                  </span>
                </div>
                <Progress value={resumo.percentualGeral} className="h-1.5 mt-1.5 bg-emerald-100" />
              </div>
              <div
                className={cn(
                  'rounded-lg p-2.5 border',
                  resumo.obrigatoriasPendentes.length === 0
                    ? 'bg-emerald-50 border-emerald-100'
                    : 'bg-amber-50 border-amber-200',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-700">
                    13 ações obrigatórias
                  </span>
                  <span className="text-xs font-bold text-slate-800 tabular-nums">
                    {resumo.obrigatoriasConcluidas}/{TOTAL_OBRIGATORIAS}
                  </span>
                </div>
                <Progress
                  value={resumo.percentualObrigatorias}
                  className={cn(
                    'h-1.5 mt-1.5',
                    resumo.obrigatoriasPendentes.length === 0 ? 'bg-emerald-100' : 'bg-amber-100',
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Três dimensões com anéis de progresso */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {resumo.porDimensao.map((dim) => (
          <Card key={dim.nome} className="border-slate-200 shadow-sm">
            <div className="p-4 sm:p-5 flex items-center gap-4">
              <DonutProgress
                value={dim.percentual}
                size={92}
                strokeWidth={10}
                color={CORES_DIMENSAO[dim.nome]}
                label={`${dim.percentual}%`}
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <h5 className="text-sm font-bold text-slate-800 leading-tight">{dim.nome}</h5>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {dim.concluidas}/{dim.total} ações concluídas • {dim.tarefasConcluidas}/
                  {dim.tarefasTotal} tarefas
                </p>
                <div className="flex flex-wrap gap-1">
                  {(Object.keys(dim.porStatus) as StatusAcao[]).map((s) => (
                    <span
                      key={s}
                      title={`${ROTULO_STATUS_ACAO[s]}: ${dim.porStatus[s]}`}
                      className={cn(
                        'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-700 bg-slate-50 border border-slate-200 tabular-nums',
                      )}
                    >
                      <span className={cn('w-1.5 h-1.5 rounded-full', COR_STATUS[s])} />
                      {dim.porStatus[s]}
                    </span>
                  ))}
                </div>
                {dim.obrigatoriasPendentes > 0 && (
                  <p className="text-[11px] text-amber-700 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {dim.obrigatoriasPendentes} obrigatória(s) pendente(s)
                  </p>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Barras de empilhamento por status + Níveis I a IV */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-slate-200 shadow-sm">
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-700" />
                Situação das {resumo.totalAcoes || TOTAL_ACOES_PROGRAMA} ações
              </h4>
              <Link
                to="/acoes"
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 shrink-0"
              >
                Detalhar <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
              {(Object.keys(resumo.porStatus) as StatusAcao[]).map((s) => {
                const qtd = resumo.porStatus[s]
                if (!qtd) return null
                return (
                  <div
                    key={s}
                    className={cn(COR_STATUS[s], 'transition-all duration-500')}
                    style={{ width: `${(qtd / Math.max(1, resumo.totalAcoes)) * 100}%` }}
                    title={`${ROTULO_STATUS_ACAO[s]}: ${qtd}`}
                  />
                )
              })}
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {(Object.keys(resumo.porStatus) as StatusAcao[]).map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 tabular-nums"
                >
                  <span className={cn('w-2 h-2 rounded-full', COR_STATUS[s])} />
                  {ROTULO_STATUS_ACAO[s]}:{' '}
                  <strong className="text-slate-800">{resumo.porStatus[s]}</strong>
                </span>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h5 className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                Percentual por nível de aderência
              </h5>
              {resumo.niveis.map((nv, i) => (
                <div key={nv.nivel} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700">
                      Nível {nv.nivel} — {nv.rotulo}
                    </span>
                    {nv.atingido ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3 h-3" /> Atingido
                      </span>
                    ) : (
                      <span className="text-slate-500 tabular-nums">Faltam {nv.faltam} p.p.</span>
                    )}
                  </div>
                  <div className="relative">
                    <Progress value={Math.min(100, nv.atual)} className="h-2 bg-slate-100" />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-800"
                      style={{ left: `${Math.min(100, nv.minimo)}%` }}
                      title={`Meta mínima: ${nv.minimo}%`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="tabular-nums">
                      Aderência atual: <strong className="text-slate-700">{nv.atual}%</strong> •
                      Meta mínima: {nv.minimo}%
                    </span>
                    <span className="tabular-nums">
                      {nv.concluidasNoNivel}/{nv.acoesNoNivel} ações do nível
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Ações obrigatórias: lista detalhada */}
        <Card className="border-slate-200 shadow-sm">
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-700" />
                As 13 ações obrigatórias
              </h4>
              <Badge
                className={cn(
                  'text-[11px]',
                  resumo.obrigatoriasPendentes.length === 0
                    ? 'bg-emerald-700 text-white'
                    : 'bg-amber-100 text-amber-800 border-amber-200',
                )}
                variant="outline"
              >
                {resumo.obrigatoriasConcluidas}/{resumo.obrigatoriasTotal} concluídas
              </Badge>
            </div>
            <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
              {resumo.porAcao
                .filter((a) => a.obrigatoria)
                .map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center gap-2 p-1.5 rounded-md hover:bg-slate-50 transition-colors"
                  >
                    <span
                      className={cn('w-1.5 h-1.5 rounded-full shrink-0', COR_STATUS[a.status])}
                    />
                    <span className="text-[11px] font-mono font-semibold text-slate-600 w-8 shrink-0">
                      {a.numero}
                    </span>
                    <span className="text-[11px] text-slate-700 truncate flex-1" title={a.titulo}>
                      {a.titulo}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 tabular-nums shrink-0">
                      {a.progresso}%
                    </span>
                  </div>
                ))}
              {resumo.obrigatoriasPendentes.length > 0 && (
                <p className="text-[11px] text-amber-700 flex items-start gap-1 pt-1 border-t border-slate-100">
                  <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                  Priorize as {resumo.obrigatoriasPendentes.length} obrigatória(s) pendente(s) —
                  elas impactam diretamente a aderência.
                </p>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Metas vinculadas a tarefas — por ação */}
      <Card className="border-slate-200 shadow-sm">
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              Metas vinculadas a tarefas
            </h4>
            <span className="text-[11px] text-slate-500 tabular-nums">
              {resumo.tarefasConcluidas}/{resumo.tarefasTotal} tarefas concluídas no programa
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {resumo.porAcao.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-2 p-2 rounded-lg border border-slate-100 bg-slate-50/60 hover:bg-slate-100/60 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono font-bold text-slate-600 shrink-0">
                      {a.numero}
                    </span>
                    {a.obrigatoria && (
                      <Badge className="text-[9px] px-1 py-0 bg-emerald-700 text-white">
                        Obrigatória
                      </Badge>
                    )}
                    {a.tarefasVencidas > 0 && (
                      <span className="text-[10px] text-red-600 font-medium shrink-0">
                        {a.tarefasVencidas} vencida(s)
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-700 truncate" title={a.titulo}>
                    {a.titulo}
                  </p>
                </div>
                <div className="text-right shrink-0 w-20">
                  <p className="text-[10px] text-slate-500 tabular-nums">
                    {a.tarefasConcluidas}/{a.tarefasTotal} tarefas
                  </p>
                  <Progress value={a.progresso} className="h-1.5 mt-1 bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Ações rápidas */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Link to="/acoes" className="flex-1">
          <Button
            variant="outline"
            className="w-full text-xs border-slate-300 hover:bg-slate-50 hover:text-slate-800"
          >
            <Layers className="w-3.5 h-3.5 mr-1.5 text-emerald-700" /> Ver todas as ações do
            programa
          </Button>
        </Link>
        <Link to="/tarefas" className="flex-1">
          <Button
            variant="outline"
            className="w-full text-xs border-slate-300 hover:bg-slate-50 hover:text-slate-800"
          >
            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-700" /> Gerenciar tarefas das
            metas
          </Button>
        </Link>
      </div>
    </div>
  )
}

// Reexport para uso futuro se necessário
export { BARRA_NIVEL, BARRA_DIMENSAO }
