import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, AlertTriangle, ListTodo, Award, ArrowRight } from 'lucide-react'
import type { Tarefa } from '@/services/tarefas'
import type { CertificacaoDirigente } from '@/services/certificacoes'
import { formatarData, diasParaPrazo, inicioDoDia } from '@/lib/metas'
import { cn } from '@/lib/utils'

interface PrazosCertsProps {
  tarefas: Tarefa[]
  certificacoes: CertificacaoDirigente[]
  hoje: Date
}

interface ItemPrazo {
  t: Tarefa
  dias: number
}

function rotuloPrazo(dias: number): string {
  if (dias < 0) return `Vencida há ${Math.abs(dias)} dia(s)`
  if (dias === 0) return 'Vence hoje'
  return `Vence em ${dias} dia(s)`
}

export default function PrazosCertificacoes({ tarefas, certificacoes, hoje }: PrazosCertsProps) {
  const pendentes = tarefas
    .filter((t) => t.status !== 'concluida')
    .map((t) => ({ t, dias: diasParaPrazo(t.prazo, hoje) }))
    .filter((i): i is ItemPrazo => i.dias !== null)
    .sort((a, b) => a.dias - b.dias)

  const vencidas = pendentes.filter((i) => i.dias < 0)
  const proximas = pendentes.filter((i) => i.dias >= 0 && i.dias <= 7)
  const destacadas = [...vencidas, ...proximas, ...pendentes.filter((i) => i.dias > 7)].slice(0, 8)

  const certVencidas = certificacoes.filter((c) => c.status === 'vencido')
  const certEmProc = certificacoes.filter((c) => c.status === 'em_processo')
  const certOk = certificacoes.filter((c) => c.status === 'certificado')
  const certNao = certificacoes.filter((c) => c.status === 'nao_certificado')

  const alertasCert = certificacoes.filter((c) => c.status !== 'certificado').slice(0, 4)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Prazos das tarefas */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-5 pb-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div>
            <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-emerald-700" />
              Metas com prazo
            </CardTitle>
            <CardDescription className="text-xs">
              Tarefas abertas ordenadas por prazo — vencidas primeiro
            </CardDescription>
          </div>
          <Link to="/tarefas" className="shrink-0">
            <Button size="sm" variant="outline" className="text-xs h-8 w-full sm:w-auto">
              Gerenciar
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-5 pt-0 space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-red-50 border border-red-100 p-2">
              <p className="text-lg font-bold text-red-700 tabular-nums">{vencidas.length}</p>
              <p className="text-[10px] text-red-600 font-medium">Vencidas</p>
            </div>
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-2">
              <p className="text-lg font-bold text-amber-800 tabular-nums">{proximas.length}</p>
              <p className="text-[10px] text-amber-700 font-medium">Próximos 7 dias</p>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
              <p className="text-lg font-bold text-slate-700 tabular-nums">
                {tarefas.filter((t) => t.status === 'concluida').length}
              </p>
              <p className="text-[10px] text-slate-500 font-medium">Concluídas</p>
            </div>
          </div>

          <div className="space-y-2">
            {destacadas.map(({ t, dias }) => (
              <div
                key={t.id}
                className={cn(
                  'p-2.5 rounded-lg border flex items-start justify-between gap-2 transition-colors',
                  dias < 0
                    ? 'bg-red-50/70 border-red-200'
                    : dias <= 7
                      ? 'bg-amber-50/70 border-amber-200'
                      : 'bg-slate-50/70 border-slate-100 hover:bg-slate-50',
                )}
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 leading-snug truncate">
                    {t.titulo}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {t.expand?.acao_id?.numero && (
                      <span className="font-mono font-semibold text-slate-600 mr-1">
                        Ação {t.expand.acao_id.numero}
                      </span>
                    )}
                    Resp.: {t.responsavel_nome || 'Equipe'}
                  </p>
                </div>
                <div className="text-right shrink-0 space-y-0.5">
                  <Badge
                    className={cn(
                      'text-[9px]',
                      t.status === 'em_andamento'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-800',
                    )}
                  >
                    {t.status === 'em_andamento' ? 'Em andamento' : 'Pendente'}
                  </Badge>
                  <p
                    className={cn(
                      'text-[10px] font-medium flex items-center justify-end gap-1',
                      dias < 0 ? 'text-red-700' : dias <= 7 ? 'text-amber-700' : 'text-slate-500',
                    )}
                  >
                    <Clock className="w-3 h-3" />
                    {rotuloPrazo(dias)} • {formatarData(t.prazo)}
                  </p>
                </div>
              </div>
            ))}
            {pendentes.length === 0 && (
              <p className="text-xs text-slate-500 flex items-center gap-1.5 py-4 justify-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Nenhuma tarefa em aberto — todas as metas têm atividades concluídas.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Alertas de certificação impactando metas */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-5 pb-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div>
            <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-700" />
              Certificação dos dirigentes × metas
            </CardTitle>
            <CardDescription className="text-xs">
              Impacto no cumprimento da Ação obrigatória 2.9 (Art. 8º-B, Lei 9.717/98)
            </CardDescription>
          </div>
          <Link to="/certificacoes" className="shrink-0">
            <Button size="sm" variant="outline" className="text-xs h-8 w-full sm:w-auto">
              Painel
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-5 pt-0 space-y-3">
          <div className="grid grid-cols-2 xs:grid-cols-4 gap-2 text-center">
            <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-2">
              <p className="text-lg font-bold text-emerald-700 tabular-nums">{certOk.length}</p>
              <p className="text-[10px] text-emerald-600 font-medium">Certificados</p>
            </div>
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-2">
              <p className="text-lg font-bold text-amber-800 tabular-nums">{certEmProc.length}</p>
              <p className="text-[10px] text-amber-700 font-medium">Em processo</p>
            </div>
            <div className="rounded-lg bg-red-50 border border-red-100 p-2">
              <p className="text-lg font-bold text-red-700 tabular-nums">{certVencidas.length}</p>
              <p className="text-[10px] text-red-600 font-medium">Vencidos</p>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
              <p className="text-lg font-bold text-slate-700 tabular-nums">{certNao.length}</p>
              <p className="text-[10px] text-slate-500 font-medium">Não certif.</p>
            </div>
          </div>

          {(certVencidas.length > 0 || certEmProc.length > 0 || certNao.length > 0) && (
            <div
              className={cn(
                'rounded-lg border p-2.5 text-[11px] flex items-start gap-1.5',
                certVencidas.length > 0
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800',
              )}
            >
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>
                {certVencidas.length > 0 &&
                  `${certVencidas.length} certificação(ões) vencida(s) compromete(m) a meta da Ação 2.9. `}
                {certEmProc.length > 0 &&
                  `${certEmProc.length} em processo — acompanhe a data da prova/renovação. `}
                {certNao.length > 0 &&
                  `${certNao.length} sem certificação — impacto direto na aderência.`}
              </span>
            </div>
          )}

          <div className="space-y-2">
            {alertasCert.map((c) => (
              <div
                key={c.id}
                className={cn(
                  'p-2.5 rounded-lg border flex items-center justify-between gap-2',
                  c.status === 'vencido'
                    ? 'bg-red-50/70 border-red-200'
                    : c.status === 'em_processo'
                      ? 'bg-amber-50/70 border-amber-200'
                      : 'bg-slate-50/70 border-slate-100',
                )}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">
                    {c.nome_dirigente}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {c.cargo} • {c.tipo_certificacao}
                  </p>
                </div>
                <Badge
                  className={cn(
                    'text-[9px] shrink-0',
                    c.status === 'em_processo'
                      ? 'bg-amber-600 text-white'
                      : c.status === 'vencido'
                        ? 'bg-red-600 text-white'
                        : 'bg-slate-300 text-slate-800',
                  )}
                >
                  {c.status === 'em_processo'
                    ? 'Em processo'
                    : c.status === 'vencido'
                      ? 'Vencido'
                      : 'Não certificado'}
                </Badge>
              </div>
            ))}
            {alertasCert.length === 0 && (
              <p className="text-xs text-emerald-700 flex items-center gap-1.5 py-2">
                <CheckCircle2 className="w-4 h-4" />
                Todos os dirigentes certificados — sem alertas.
              </p>
            )}
          </div>

          <Link
            to="/certificacoes"
            className="text-[11px] text-emerald-700 hover:text-emerald-800 font-medium inline-flex items-center gap-1"
          >
            Ver painel completo de certificações <ArrowRight className="w-3 h-3" />
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}

// garante uso do utilitário em contextos futuros
export { inicioDoDia }
