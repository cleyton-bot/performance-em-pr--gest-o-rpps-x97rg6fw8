import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Award,
  Layers,
  FileCheck2,
  ListTodo,
  TrendingUp,
  Building,
  ArrowRight,
  ExternalLink,
} from 'lucide-react'
import { acoesService, ProgestaoAcao } from '@/services/acoes'
import { rppsService, RppsInfo } from '@/services/rpps'
import { tarefasService, Tarefa } from '@/services/tarefas'
import { certificacoesService, CertificacaoDirigente } from '@/services/certificacoes'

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

  // Métricas calculadas
  const totalAcoes = acoes.length || 25
  const acoesConcluidas = acoes.filter((a) => a.status === 'concluido').length
  const acoesAndamento = acoes.filter((a) => a.status === 'em_andamento').length
  const acoesRevisao = acoes.filter((a) => a.status === 'em_revisao').length
  const acoesNaoIniciadas = acoes.filter((a) => a.status === 'nao_iniciado').length

  // 13 ações obrigatórias
  const obrigatorias = acoes.filter((a) => a.obrigatoria)
  const obrigatoriasConcluidas = obrigatorias.filter((a) => a.status === 'concluido').length
  const pctObrigatorias =
    obrigatorias.length > 0 ? Math.round((obrigatoriasConcluidas / obrigatorias.length) * 100) : 0

  // Progresso Geral Ponderado (média dos progressos das ações)
  const progressoGlobal =
    acoes.length > 0
      ? Math.round(acoes.reduce((acc, curr) => acc + (curr.progresso || 0), 0) / acoes.length)
      : 0

  // Dimensões
  const dimensoes = [
    {
      nome: 'Controles Internos',
      acoes: acoes.filter((a) => a.dimensao === 'Controles Internos'),
      metaI: 'Mín. 50%',
      metaII: 'Mín. 70%',
    },
    {
      nome: 'Governança Corporativa',
      acoes: acoes.filter((a) => a.dimensao === 'Governança Corporativa'),
      metaI: 'Mín. 50%',
      metaII: 'Mín. 70%',
    },
    {
      nome: 'Educação Previdenciária',
      acoes: acoes.filter((a) => a.dimensao === 'Educação Previdenciária'),
      metaI: 'Mín. 50%',
      metaII: 'Mín. 70%',
    },
  ]

  // Alertas de certificação
  const certsVencendoOuEmProc = certificacoes.filter(
    (c) =>
      c.status === 'em_processo' || c.status === 'vencido' || c.observacoes?.includes('Alerta'),
  )

  // Tarefas pendentes/em andamento
  const tarefasUrgentes = tarefas.filter((t) => t.status !== 'concluida')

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
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Top Banner RPPS */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-emerald-800/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Manual Versão 4.2
            </span>
            <span className="text-xs text-slate-300 flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-emerald-400" />
              {rpps?.ente_federativo || 'Município de Boa Esperança'}
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {rpps?.unidade_gestora || 'Instituto de Previdência dos Servidores'}
          </h2>
          <p className="text-xs text-slate-300">
            CNPJ: {rpps?.cnpj || '12.345.678/0001-90'} • Responsável Legal:{' '}
            {rpps?.responsavel_legal || 'Diretoria Executiva'}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-800/80 px-4 py-3 rounded-xl border border-slate-700/80">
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
            <div className="text-2xl font-bold text-slate-900">{progressoGlobal}%</div>
            <div className="mt-2">
              <Progress value={progressoGlobal} className="h-2 bg-slate-100" />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {acoesConcluidas} de {totalAcoes} ações totalmente cumpridas
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ações Obrigatórias
            </CardTitle>
            <ShieldCheck className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold text-slate-900">
              {obrigatoriasConcluidas}{' '}
              <span className="text-sm font-normal text-slate-500">/ {obrigatorias.length}</span>
            </div>
            <div className="mt-2">
              <Progress value={pctObrigatorias} className="h-2 bg-slate-100" />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {pctObrigatorias}% das 13 obrigatórias homologadas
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
            <div className="text-2xl font-bold text-slate-900">{tarefasUrgentes.length}</div>
            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              Tarefas designadas com prazo ativo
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
              {certsVencendoOuEmProc.length > 0 ? (
                <span className="text-amber-600 font-medium flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {certsVencendoOuEmProc.length} requer atenção/renovação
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

      {/* Dimensões do Manual 4.2 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-700" />
            Cumprimento por Dimensão do Pró-Gestão RPPS
          </h3>
          <Link
            to="/acoes"
            className="text-xs font-medium text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            Detalhar 25 Ações <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dimensoes.map((dim) => {
            const concluidas = dim.acoes.filter((a) => a.status === 'concluido').length
            const progressoDim =
              dim.acoes.length > 0
                ? Math.round(
                    dim.acoes.reduce((acc, curr) => acc + (curr.progresso || 0), 0) /
                      dim.acoes.length,
                  )
                : 0

            return (
              <Card
                key={dim.nome}
                className="border-slate-200 shadow-sm flex flex-col justify-between"
              >
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-bold text-slate-800">{dim.nome}</CardTitle>
                    <Badge variant="outline" className="text-[11px] font-mono">
                      {dim.acoes.length} ações
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    Nível I: {dim.metaI} • Nível II: {dim.metaII}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-1 space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700">
                        {progressoDim}% Aderência
                      </span>
                      <span className="text-slate-500">
                        {concluidas}/{dim.acoes.length} concluídas
                      </span>
                    </div>
                    <Progress value={progressoDim} className="h-2 bg-slate-100" />
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-100">
                    {dim.acoes.slice(0, 3).map((acao) => (
                      <div
                        key={acao.id}
                        className="text-xs flex items-center justify-between text-slate-600"
                      >
                        <span className="truncate max-w-[200px]" title={acao.titulo}>
                          <strong className="text-slate-800">{acao.numero}</strong> {acao.titulo}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                            acao.status === 'concluido'
                              ? 'bg-emerald-100 text-emerald-800'
                              : acao.status === 'em_andamento'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {acao.progresso}%
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Grid: Tarefas Prioritárias & Alertas de Certificação */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tarefas Próximas */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-5 pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-emerald-700" />
                Tarefas com Prazos e Responsáveis
              </CardTitle>
              <CardDescription className="text-xs">
                Acompanhamento das atividades prioritárias da comissão
              </CardDescription>
            </div>
            <Link to="/tarefas">
              <Button size="sm" variant="outline" className="text-xs h-8">
                Gerenciar
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-3">
            {tarefas.slice(0, 4).map((t) => (
              <div
                key={t.id}
                className="p-3 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-colors flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-800 leading-snug">{t.titulo}</p>
                  <p className="text-[11px] text-slate-500">
                    Responsável:{' '}
                    <span className="text-slate-700 font-medium">
                      {t.responsavel_nome || 'Equipe'}
                    </span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <Badge
                    variant={t.status === 'concluida' ? 'default' : 'secondary'}
                    className={`text-[10px] ${
                      t.status === 'concluida'
                        ? 'bg-emerald-700'
                        : t.status === 'em_andamento'
                          ? 'bg-blue-600 text-white'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {t.status === 'concluida'
                      ? 'Concluída'
                      : t.status === 'em_andamento'
                        ? 'Em andamento'
                        : 'Pendente'}
                  </Badge>
                  <p className="text-[10px] text-slate-400 mt-1 flex items-center justify-end gap-1">
                    <Clock className="w-3 h-3" />
                    Prazo: {t.prazo}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Status de Certificação de Dirigentes */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-5 pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-700" />
                Certificação Profissional dos Dirigentes
              </CardTitle>
              <CardDescription className="text-xs">
                Controle do Art. 8º-B da Lei 9.717/98 e Ação 2.9 do manual
              </CardDescription>
            </div>
            <Link to="/certificacoes">
              <Button size="sm" variant="outline" className="text-xs h-8">
                Painel
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-3">
            {certificacoes.slice(0, 4).map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-800">{c.nome_dirigente}</p>
                  <p className="text-[11px] text-slate-500">
                    {c.cargo} •{' '}
                    <span className="font-mono text-slate-700">{c.tipo_certificacao}</span>
                  </p>
                </div>
                <div className="text-right shrink-0">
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
                        : 'Não Certificado'}
                  </Badge>
                  {c.data_validade && (
                    <p className="text-[10px] text-slate-400 mt-1">Validade: {c.data_validade}</p>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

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

        <div className="flex items-center gap-2">
          <Link to="/anexos">
            <Button size="sm" variant="outline" className="text-xs bg-white">
              Modelos e Anexos
            </Button>
          </Link>
          <Link to="/cadprev">
            <Button size="sm" className="text-xs bg-emerald-800 hover:bg-emerald-900 text-white">
              Envio ao Cadprev
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
