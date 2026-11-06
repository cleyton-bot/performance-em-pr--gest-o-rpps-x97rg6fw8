import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  ClipboardCheck,
  CalendarClock,
  Save,
  X,
  Printer,
  FileBarChart2,
  AlertTriangle,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'
import { acoesService, type ProgestaoAcao } from '@/services/acoes'
import {
  auditoriaService,
  type AuditoriaEtapa,
  type AuditoriaRelatorio,
  type Parecer,
  type StatusVerificacao,
} from '@/services/auditoria'
import {
  DIMENSOES,
  podeEditarAuditoria,
  ROTULO_STATUS_VERIFICACAO,
  CLASSE_STATUS_VERIFICACAO,
  ROTULO_PARECER,
  montarEtapas,
  calcularResumoAuditoria,
  situacaoPrazoRegularizacao,
  dadosRelatorio,
  dataBonita,
  hojeIso,
  type EtapaComAcao,
} from '@/lib/auditoria'
import { relatorioAuditoriaHtml, relatorioEtapasHtml } from '@/components/auditoria/relatorioHtml'

const OPCOES_STATUS: StatusVerificacao[] = [
  'pendente',
  'conforme',
  'parcialmente_conforme',
  'nao_conforme',
]

export default function AuditoriaPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const podeEditar = podeEditarAuditoria(user?.role)

  const [loading, setLoading] = useState(true)
  const [acoes, setAcoes] = useState<ProgestaoAcao[]>([])
  const [etapas, setEtapas] = useState<AuditoriaEtapa[]>([])
  const [relatorios, setRelatorios] = useState<AuditoriaRelatorio[]>([])
  const [dimensaoFiltro, setDimensaoFiltro] = useState<string>('todas')

  // Edição da etapa
  const [etapaEdit, setEtapaEdit] = useState<EtapaComAcao | null>(null)
  const [statusEdit, setStatusEdit] = useState<StatusVerificacao>('pendente')
  const [notaEdit, setNotaEdit] = useState('')
  const [obsEdit, setObsEdit] = useState('')
  const [prazoEdit, setPrazoEdit] = useState('')
  const [motivoEdit, setMotivoEdit] = useState('')
  const [salvando, setSalvando] = useState(false)

  // Relatório final
  const [relatorioAberto, setRelatorioAberto] = useState(false)
  const [parecerSel, setParecerSel] = useState<Parecer>('certificacao_recomendada')
  const [obsGerais, setObsGerais] = useState('')
  const [gerando, setGerando] = useState(false)

  const carregar = async () => {
    try {
      setLoading(true)
      const [a, e, r] = await Promise.all([
        acoesService.getAll(),
        auditoriaService.getEtapas(),
        auditoriaService.getRelatorios(),
      ])
      setAcoes(a)
      setEtapas(e)
      setRelatorios(r)
    } catch (err) {
      console.error(err)
      toast({ title: 'Erro ao carregar a auditoria', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const lista = useMemo(() => montarEtapas(acoes, etapas), [acoes, etapas])
  const resumo = useMemo(() => calcularResumoAuditoria(lista), [lista])
  const visiveis =
    dimensaoFiltro === 'todas' ? lista : lista.filter((e) => e.dimensao === dimensaoFiltro)

  const abrirEtapa = (item: EtapaComAcao) => {
    if (!podeEditar) return
    setEtapaEdit(item)
    setStatusEdit(item.status)
    setNotaEdit(item.nota !== null ? String(item.nota) : '')
    setObsEdit(item.observacao)
    setPrazoEdit(item.prazoRegularizacao)
    setMotivoEdit(item.motivoProrrogacao)
  }

  const salvarEtapa = async () => {
    if (!etapaEdit) return
    try {
      setSalvando(true)
      const notaNum = notaEdit.trim() === '' ? undefined : Number(notaEdit.replace(',', '.'))
      if (notaNum !== undefined && (Number.isNaN(notaNum) || notaNum < 0 || notaNum > 10)) {
        toast({
          title: 'Nota inválida',
          description: 'Informe uma nota entre 0 e 10.',
          variant: 'destructive',
        })
        return
      }

      const payload: Partial<AuditoriaEtapa> = {
        acao: etapaEdit.acaoId,
        parametro: etapaEdit.parametro,
        status_verificacao: statusEdit,
        nota: statusEdit === 'pendente' ? undefined : notaNum,
        observacao: obsEdit,
        prazo_regularizacao: statusEdit === 'nao_conforme' ? prazoEdit || undefined : undefined,
        motivo_prorrogacao: statusEdit === 'nao_conforme' ? motivoEdit || undefined : undefined,
        auditor: user?.id,
        avaliado_em: statusEdit === 'pendente' ? undefined : new Date().toISOString(),
      }

      if (etapaEdit.id) {
        const atualizada = await auditoriaService.updateEtapa(etapaEdit.id, payload)
        setEtapas((prev) => prev.map((e) => (e.id === atualizada.id ? atualizada : e)))
      } else {
        const criada = await auditoriaService.createEtapa(payload)
        setEtapas((prev) => [criada, ...prev])
      }
      toast({ title: 'Etapa avaliada e salva!' })
      setEtapaEdit(null)
    } catch (err) {
      console.error(err)
      toast({ title: 'Erro ao salvar a etapa', variant: 'destructive' })
    } finally {
      setSalvando(false)
    }
  }

  const abrirRelatorio = () => {
    setParecerSel(
      resumo.naoConformes > 0 ? 'recomendada_com_ressalvas' : 'certificacao_recomendada',
    )
    setObsGerais('')
    setRelatorioAberto(true)
  }

  const emitirRelatorio = async (imprimirDepois: boolean) => {
    try {
      setGerando(true)
      const criado = await auditoriaService.createRelatorio(
        dadosRelatorio(resumo, lista, parecerSel, obsGerais, user?.id),
      )
      setRelatorios((prev) => [criado, ...prev])
      setRelatorioAberto(false)
      toast({ title: 'Relatório final registrado!' })
      if (imprimirDepois) imprimirRelatorio(criado)
    } catch (err) {
      console.error(err)
      toast({ title: 'Erro ao emitir o relatório', variant: 'destructive' })
    } finally {
      setGerando(false)
    }
  }

  const imprimirRelatorio = (rel: AuditoriaRelatorio) => {
    const janela = window.open('', '_blank')
    if (!janela) {
      toast({
        title: 'Bloqueador de popups ativado',
        description: 'Permita popups para imprimir o relatório.',
        variant: 'destructive',
      })
      return
    }
    janela.document.write(relatorioAuditoriaHtml(rel))
    janela.document.close()
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-700" />
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Cabeçalho */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
          <ClipboardCheck className="w-4 h-4" />
          Certificação • Manual v4.2
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Auditoria da Certificação
        </h2>
        <p className="text-xs text-slate-500">
          {podeEditar
            ? 'Pontue cada parâmetro verificado, registre observações e prorrogue a verificação quando necessário.'
            : 'Visualização somente leitura — apenas o Auditor, Administrador e Gestão pontuam as etapas.'}
        </p>
      </div>

      {/* Resumo geral */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <p className="text-[10px] font-semibold text-slate-500 uppercase">Pontuação geral</p>
            <p className="text-2xl font-bold text-emerald-800">{resumo.percentual}%</p>
            <Progress value={resumo.percentual} className="h-1.5 mt-2" />
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <p className="text-[10px] font-semibold text-slate-500 uppercase">Etapas avaliadas</p>
            <p className="text-2xl font-bold text-slate-900">
              {resumo.avaliadas}
              <span className="text-sm text-slate-400 font-medium">/{resumo.total}</span>
            </p>
            <p className="text-[10px] text-slate-500 mt-1">13 obrigatórias entre os parâmetros</p>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <p className="text-[10px] font-semibold text-slate-500 uppercase">Não conformidades</p>
            <p className="text-2xl font-bold text-red-700">{resumo.naoConformes}</p>
            <p className="text-[10px] text-slate-500 mt-1">
              {resumo.parciais} parcialmente conformes
            </p>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <p className="text-[10px] font-semibold text-slate-500 uppercase">Prorrogações</p>
            <p className="text-2xl font-bold text-amber-700">{resumo.prorrogadas}</p>
            {resumo.prorrogacoesVencidas > 0 && (
              <p className="text-[10px] text-red-700 mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {resumo.prorrogacoesVencidas} prazo(s) vencido(s)
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pontuação por dimensão */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-base font-bold text-slate-900">
            Pontuação por dimensão
          </CardTitle>
          <CardDescription className="text-xs">
            Percentual das etapas avaliadas em cada dimensão do programa.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-0 space-y-3">
          {resumo.porDimensao.map((d) => (
            <div key={d.nome}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700">
                  {d.nome}{' '}
                  <span className="text-slate-400 font-normal">
                    ({d.avaliadas}/{d.total} avaliadas)
                  </span>
                </span>
                <span className="font-bold text-slate-900">{d.percentual}%</span>
              </div>
              <Progress value={d.percentual} className="h-2" />
            </div>
          ))}
          {resumo.total === 0 && (
            <p className="text-xs text-slate-500">Nenhum parâmetro disponível para auditoria.</p>
          )}
        </CardContent>
      </Card>

      {/* Ações */}
      <div className="flex flex-col sm:flex-row gap-2">
        {podeEditar && (
          <Button
            onClick={abrirRelatorio}
            disabled={resumo.avaliadas === 0}
            className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs h-9"
          >
            <FileBarChart2 className="w-4 h-4 mr-2" />
            Emitir Relatório Final
          </Button>
        )}
        <select
          value={dimensaoFiltro}
          onChange={(e) => setDimensaoFiltro(e.target.value)}
          className="w-full sm:w-64 text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
        >
          <option value="todas">Todas as dimensões</option>
          {DIMENSOES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Parâmetros */}
      <div className="space-y-3">
        {visiveis.map((item) => {
          const prazo = situacaoPrazoRegularizacao(item.prazoRegularizacao)
          return (
            <Card key={item.acaoId} className="border-slate-200 shadow-sm">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        className={`text-[10px] px-1.5 py-0 ${
                          item.obrigatoria ? 'bg-emerald-700' : 'bg-slate-500'
                        }`}
                      >
                        {item.acaoNumero}
                      </Badge>
                      {item.obrigatoria && (
                        <Badge className="text-[10px] px-1.5 py-0 bg-red-700">Obrigatória</Badge>
                      )}
                      <span className="text-[10px] text-slate-400">Nível {item.nivelMinimo}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 mt-1 break-words">
                      {item.acaoTitulo}
                    </p>
                    <p className="text-[11px] text-slate-500">{item.dimensao}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[10px] shrink-0 ${CLASSE_STATUS_VERIFICACAO[item.status]}`}
                  >
                    {ROTULO_STATUS_VERIFICACAO[item.status]}
                  </Badge>
                </div>

                {item.nota !== null && (
                  <p className="text-[11px] text-slate-600">
                    <span className="font-semibold">Nota:</span> {item.nota}/10
                    {item.auditorNome && (
                      <span className="text-slate-400"> • por {item.auditorNome}</span>
                    )}
                    {item.avaliadoEm && (
                      <span className="text-slate-400"> em {dataBonita(item.avaliadoEm)}</span>
                    )}
                  </p>
                )}
                {item.observacao && (
                  <p className="text-[11px] text-slate-600 bg-slate-50 rounded-md p-2 border border-slate-100">
                    <span className="font-semibold">Observação:</span> {item.observacao}
                  </p>
                )}
                {prazo && (
                  <p
                    className={`text-[11px] rounded-md p-2 border flex items-center gap-1.5 ${prazo.classe}`}
                  >
                    <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      <span className="font-semibold">
                        Regularização até {dataBonita(item.prazoRegularizacao)}
                      </span>
                      {item.motivoProrrogacao && ` — ${item.motivoProrrogacao}`}
                      {item.prorrogadoPorNome && ` (prorrogado por ${item.prorrogadoPorNome})`}
                      {' — '}
                      {prazo.rotulo}
                    </span>
                  </p>
                )}

                {podeEditar && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => abrirEtapa(item)}
                    className="text-xs h-8 w-full sm:w-auto"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5 mr-1.5" />
                    {item.id ? 'Editar pontuação' : 'Avaliar etapa'}
                  </Button>
                )}
              </CardContent>
            </Card>
          )
        })}
        {visiveis.length === 0 && (
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6 text-center text-xs text-slate-500">
              Nenhum parâmetro nesta dimensão.
            </CardContent>
          </Card>
        )}
      </div>

      {/* Relatórios anteriores */}
      {relatorios.length > 0 && (
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-5 pb-3">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Printer className="w-4 h-4 text-slate-500" />
              Relatórios emitidos
            </CardTitle>
            <CardDescription className="text-xs">
              Impressão/download no mesmo padrão dos anexos do sistema.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-2">
            {relatorios.map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    {dataBonita(r.data_relatorio || '')} • {r.pontuacao_geral ?? 0}% •{' '}
                    {r.parecer ? ROTULO_PARECER[r.parecer] : 'Parecer não informado'}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {r.total_etapas ?? 0} etapas • {r.conformes ?? 0} conformes • {r.parciais ?? 0}{' '}
                    parciais • {r.nao_conformes ?? 0} não conformes
                    {r.expand?.auditor?.name ? ` • Auditor: ${r.expand.auditor.name}` : ''}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => imprimirRelatorio(r)}
                  className="text-xs h-8 shrink-0"
                >
                  <Printer className="w-3.5 h-3.5 mr-1.5" />
                  Imprimir / Baixar
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Modal de pontuação da etapa */}
      <Dialog open={!!etapaEdit} onOpenChange={(abrir) => !abrir && setEtapaEdit(null)}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Avaliar etapa {etapaEdit?.acaoNumero}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {etapaEdit?.acaoTitulo} — {etapaEdit?.dimensao}
              {etapaEdit?.obrigatoria ? ' • Ação obrigatória' : ''}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1">
            <div className="space-y-1">
              <Label className="text-xs">Resultado da verificação *</Label>
              <div className="grid grid-cols-2 gap-2">
                {OPCOES_STATUS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusEdit(s)}
                    className={`text-xs rounded-md border px-2 py-2 font-medium transition-colors ${
                      statusEdit === s
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {ROTULO_STATUS_VERIFICACAO[s]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Nota da etapa (0 a 10)</Label>
              <Input
                type="number"
                min={0}
                max={10}
                step={0.5}
                value={notaEdit}
                onChange={(e) => setNotaEdit(e.target.value)}
                placeholder={
                  statusEdit === 'conforme'
                    ? '10'
                    : statusEdit === 'parcialmente_conforme'
                      ? '5'
                      : statusEdit === 'nao_conforme'
                        ? '0'
                        : ''
                }
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Observações da auditoria</Label>
              <Textarea
                rows={3}
                value={obsEdit}
                onChange={(e) => setObsEdit(e.target.value)}
                placeholder="Evidências conferidas, ressalvas, pendências..."
                className="text-xs"
              />
            </div>

            {statusEdit === 'nao_conforme' && (
              <div className="space-y-3 rounded-md border border-amber-200 bg-amber-50 p-3">
                <p className="text-[11px] font-semibold text-amber-800">
                  Prorrogar a verificação — prazo adicional para regularização
                </p>
                <div className="space-y-1">
                  <Label className="text-xs">Nova data de reavaliação</Label>
                  <Input
                    type="date"
                    value={prazoEdit}
                    onChange={(e) => setPrazoEdit(e.target.value)}
                    min={hojeIso()}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Motivo da prorrogação</Label>
                  <Textarea
                    rows={2}
                    value={motivoEdit}
                    onChange={(e) => setMotivoEdit(e.target.value)}
                    placeholder="Ex.: documentos pendentes de envio pela unidade gestora."
                    className="text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEtapaEdit(null)}
              className="text-xs"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              Cancelar
            </Button>
            <Button
              size="sm"
              disabled={salvando}
              onClick={salvarEtapa}
              className="text-xs bg-emerald-800 hover:bg-emerald-900 text-white"
            >
              <Save className="w-3.5 h-3.5 mr-1" />
              {salvando ? 'Salvando...' : 'Salvar avaliação'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal do relatório final */}
      <Dialog open={relatorioAberto} onOpenChange={setRelatorioAberto}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Relatório Final da Auditoria
            </DialogTitle>
            <DialogDescription className="text-xs">
              Consolida pontuação geral, por dimensão, observações e prorrogações de todas as etapas
              verificadas.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1">
            <div className="space-y-1">
              <Label className="text-xs">Parecer da certificação *</Label>
              <div className="space-y-2">
                {(
                  [
                    'certificacao_recomendada',
                    'recomendada_com_ressalvas',
                    'nao_recomendada',
                  ] as Parecer[]
                ).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setParecerSel(p)}
                    className={`w-full text-left text-xs rounded-md border px-3 py-2 font-medium transition-colors ${
                      parecerSel === p
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {ROTULO_PARECER[p]}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Observações gerais do relatório</Label>
              <Textarea
                rows={3}
                value={obsGerais}
                onChange={(e) => setObsGerais(e.target.value)}
                placeholder="Conclusões, recomendações à unidade gestora..."
                className="text-xs"
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => emitirRelatorio(true)}
              disabled={gerando}
              className="text-xs"
            >
              <Printer className="w-3.5 h-3.5 mr-1" />
              {gerando ? 'Gerando...' : 'Registrar e imprimir'}
            </Button>
            <Button
              size="sm"
              disabled={gerando}
              onClick={() => emitirRelatorio(false)}
              className="text-xs bg-emerald-800 hover:bg-emerald-900 text-white"
            >
              {gerando ? 'Registrando...' : 'Só registrar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
