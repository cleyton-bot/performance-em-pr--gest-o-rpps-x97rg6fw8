import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Award,
  FileCheck2,
  ListTodo,
  TrendingUp,
  Building,
  ArrowRight,
} from 'lucide-react'
import { acoesService, ProgestaoAcao } from '@/services/acoes'
import { rppsService, RppsInfo } from '@/services/rpps'
import { tarefasService, Tarefa } from '@/services/tarefas'
import { certificacoesService, CertificacaoDirigente } from '@/services/certificacoes'
import PainelMetas from '@/components/dashboard/PainelMetas'
import PrazosCertificacoes from '@/components/dashboard/PrazosCertificacoes'
import { calcularResumoMetas } from '@/lib/metas'

export default function Dashboard() {
  const [acoes, setAcoes] = useState<ProgestaoAcao[]>([])
  const [rpps, setRpps] = useState<RppsInfo | null>(null)
  const [tarefas, setTarefas] = useState<Tarefa[]>([])
  const [certificacoes, setCertificacoes] = useState<CertificacaoDirigente[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [acoesData, rppsData, tarefasData, certData] = await Promise.all([
          acoesService.getAll(),
          rppsService.getInfo(),
          tarefasService.getAll(),
          certificacoesService.getAll(),
        ])
        setAcoes(acoesData)
        setRpps(rppsData)
        setTarefas(tarefasData)
        setCertificacoes(certData)
      } catch (err) {
        console.error('Erro ao carregar dados do dashboard:', err)
      } finally {
        setLoading(false)
      }
    }
    loadDashboardData()
  }, [])

  // Cálculo central do painel de metas (dados reais das coleções PocketBase)
  const hoje = new Date()
  const resumo = calcularResumoMetas(acoes, tarefas, hoje)

  // Tarefas pendentes/em andamento
  const tarefasAbertas = tarefas.filter((t) => t.status !== 'concluida').length
  const tarefasVencidas = resumo.tarefasVencidas

  // Alertas de certificação
  const certsAtencao = certificacoes.filter((c) => c.status !== 'certificado')

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-slate-600">
            Calculando indicadores do Pró-Gestão...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full overflow-x-hidden">
      {/* Top Banner RPPS */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-emerald-800/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Manual Versão 4.2
            </span>
            <span className="text-xs text-slate-300 flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-emerald-400" />
              {rpps?.ente_federativo || 'Município de Boa Esperança'}
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white truncate">
            {rpps?.unidade_gestora || 'Instituto de Previdência dos Servidores'}
          </h2>
          <p className="text-xs text-slate-300 truncate">
            CNPJ: {rpps?.cnpj || '12.345.678/0001-90'} • Responsável Legal:{' '}
            {rpps?.responsavel_legal || 'Diretoria Executiva'}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-800/80 px-4 py-3 rounded-xl border border-slate-700/80 shrink-0">
          <Award className="w-8 h-8 text-amber-400 shrink-0" />
          <div>
            <div className="text-[11px] text-slate-400 font-medium">Nível Pretendido</div>
            <div className="text-lg font-bold text-white flex items-center gap-1.5">
              Nível {rpps?.nivel_aderencia_pretendido || 'II'}
              <span className="text-xs text-emerald-400 font-normal">(Aderência 70%+)</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Progresso Geral das Ações
            </CardTitle>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold text-slate-900">{resumo.percentualGeral}%</div>
            <div className="mt-2">
              <Progress value={resumo.percentualGeral} className="h-2 bg-slate-100" />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {resumo.concluidas} de {resumo.totalAcoes} ações totalmente cumpridas
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ações Obrigatórias
            </CardTitle>
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold text-slate-900">
              {resumo.obrigatoriasConcluidas}{' '}
              <span className="text-sm font-normal text-slate-500">
                / {resumo.obrigatoriasTotal}
              </span>
            </div>
            <div className="mt-2">
              <Progress value={resumo.percentualObrigatorias} className="h-2 bg-slate-100" />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {resumo.percentualObrigatorias}% das {resumo.obrigatoriasTotal} obrigatórias
              homologadas
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tarefas em Aberto
            </CardTitle>
            <ListTodo className="w-4 h-4 text-amber-600" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold text-slate-900">{tarefasAbertas}</div>
            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              {tarefasVencidas > 0 ? (
                <span className="text-red-600 font-medium">
                  {tarefasVencidas} vencida(s) • risco às metas
                </span>
              ) : (
                'Tarefas designadas com prazo ativo'
              )}
            </p>
            <Link
              to="/tarefas"
              className="text-xs text-emerald-700 hover:text-emerald-800 font-medium inline-flex items-center gap-1 mt-1"
            >
              Ver todas as tarefas <ArrowRight className="w-3 h-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Dirigentes Certificados
            </CardTitle>
            <Award className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold text-slate-900">
              {certificacoes.filter((c) => c.status === 'certificado').length}{' '}
              <span className="text-sm font-normal text-slate-500">/ {certificacoes.length}</span>
            </div>
            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
              {certsAtencao.length > 0 ? (
                <span className="text-amber-600 font-medium flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {certsAtencao.length} impactam a Ação 2.9
                </span>
              ) : (
                <span className="text-emerald-600 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  100% de certificações regulares
                </span>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ===== PAINEL DE METAS ===== */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-1 h-5 bg-emerald-600 rounded-full" />
          <h3 className="text-base font-bold text-slate-800">Dashboard de Metas do Programa</h3>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Percentuais calculados a partir das ações e tarefas cadastradas
          </span>
        </div>
        <PainelMetas resumo={resumo} />
      </div>

      {/* Prazos das tarefas + alertas de certificação */}
      <PrazosCertificacoes tarefas={tarefas} certificacoes={certificacoes} hoje={hoje} />

      {/* Acesso rápido às rotas de auditoria */}
      <div className="bg-slate-100 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-700 text-white p-2.5 rounded-lg">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">
              Pronto para preparar o pacote da Auditoria Externa?
            </h4>
            <p className="text-[11px] text-slate-500">
              Preencha os anexos do Manual 4.2 e organize o checklist de envio ao Cadprev.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
          <Link to="/anexos" className="w-full sm:w-auto">
            <Button size="sm" variant="outline" className="text-xs bg-white w-full sm:w-auto">
              Modelos e Anexos
            </Button>
          </Link>
          <Link to="/cadprev" className="w-full sm:w-auto">
            <Button
              size="sm"
              className="text-xs bg-emerald-800 hover:bg-emerald-900 text-white w-full sm:w-auto"
            >
              Envio ao Cadprev
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
