import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Send,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileCheck2,
  FolderArchive,
  ExternalLink,
} from 'lucide-react'
import { cadprevService, CadprevChecklistItem } from '@/services/cadprev'
import { rppsService, RppsInfo } from '@/services/rpps'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'

export default function EnvioCadprevPage() {
  const [items, setItems] = useState<CadprevChecklistItem[]>([])
  const [rpps, setRpps] = useState<RppsInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [filterCat, setFilterCat] = useState('todas')

  const { user } = useAuth()
  const { toast } = useToast()
  const canEdit = user?.role === 'admin' || user?.role === 'gestao'

  const loadData = async () => {
    try {
      setLoading(true)
      const [cList, rData] = await Promise.all([cadprevService.getAll(), rppsService.getInfo()])
      setItems(cList)
      setRpps(rData)
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao carregar checklist Cadprev',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleUpdateStatus = async (item: CadprevChecklistItem, newStatus: any) => {
    try {
      const updated = await cadprevService.update(item.id, {
        status_envio: newStatus,
        data_envio:
          newStatus === 'enviado_cadprev'
            ? new Date().toISOString().split('T')[0]
            : item.data_envio,
      })
      setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)))
      toast({
        title: 'Status do Cadprev atualizado!',
        description: `Item ${item.item_numero} marcado como ${newStatus}.`,
      })
    } catch (err) {
      toast({
        title: 'Erro ao atualizar status',
        variant: 'destructive',
      })
    }
  }

  const handleExportarPacote = () => {
    // Gerar relatório consolidado do pacote de envio para o Cadprev
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      toast({
        title: 'Bloqueador de popups ativado',
        description: 'Permita popups para exportar o relatório.',
        variant: 'destructive',
      })
      return
    }

    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="utf-8">
        <title>Pacote de Documentos para Envio ao Cadprev</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; font-size: 13px; line-height: 1.5; }
          h1 { font-size: 18px; margin-bottom: 5px; }
          .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
          th { background: #eee; }
          .badge { padding: 3px 6px; border-radius: 4px; font-weight: bold; font-size: 11px; }
          .pronto { background: #d1fae5; color: #065f46; }
          .enviado { background: #e0f2fe; color: #0369a1; }
          .pendente { background: #fef3c7; color: #92400e; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>PACOTE DE EVIDÊNCIAS E DOCUMENTOS • CADPREV / SPREV</h1>
          <p><strong>Ente:</strong> ${rpps?.ente_federativo || 'Boa Esperança'} • <strong>Unidade:</strong> ${rpps?.unidade_gestora || 'IPREM'}</p>
          <p><strong>Nível de Aderência Pretendido:</strong> Nível ${rpps?.nivel_aderencia_pretendido || 'II'} • <strong>Data:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
        </div>
        <h3>Checklist de Documentos para Transmissão no Módulo Pró-Gestão:</h3>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Categoria</th>
              <th>Exigência / Documento</th>
              <th>Ação / Anexo</th>
              <th>Status Atual</th>
              <th>Notas e Arquivos</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map(
                (it) => `
              <tr>
                <td><strong>${it.item_numero}</strong></td>
                <td>${it.categoria}</td>
                <td>${it.descricao_exigencia}</td>
                <td>${it.anexo_referencia || it.acao_relacionada || '-'}</td>
                <td><span class="badge ${it.status_envio}">${it.status_envio.toUpperCase()}</span></td>
                <td>${it.notas_envio || '-'}</td>
              </tr>
            `,
              )
              .join('')}
          </tbody>
        </table>
        <div style="margin-top: 40px; font-size: 11px; color: #666;">
          Instrução: Os arquivos devem ser enviados manualmente pelo gestor credenciado no Sistema Cadprev (Ministério da Previdência Social).
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `

    printWindow.document.write(html)
    printWindow.document.close()
  }

  // Estatísticas
  const total = items.length
  const prontos = items.filter((i) => i.status_envio === 'pronto_para_envio').length
  const enviados = items.filter((i) => i.status_envio === 'enviado_cadprev').length
  const pendentes = items.filter(
    (i) => i.status_envio === 'pendente' || i.status_envio === 'com_pendencia',
  ).length

  const filteredItems = items.filter((i) => {
    if (filterCat === 'todas') return true
    return i.categoria === filterCat
  })

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
            <Send className="w-4 h-4" />
            Transmissão de Evidências • SPREV / Cadprev
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Módulo de Envio ao Cadprev
          </h2>
          <p className="text-xs text-slate-500">
            Checklist completo dos documentos e evidências exigidos, controle de pendências e
            exportação do pacote oficial.
          </p>
        </div>

        <Button
          onClick={handleExportarPacote}
          className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs h-9 shrink-0"
        >
          <FolderArchive className="w-4 h-4 mr-1.5" />
          Exportar Pacote para Envio
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm p-4">
          <p className="text-xs text-slate-500 font-medium">Exigências no Checklist</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{total}</p>
        </Card>

        <Card className="border-slate-200 shadow-sm p-4">
          <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
            <FileCheck2 className="w-3.5 h-3.5" /> Prontos para Envio
          </p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">{prontos}</p>
        </Card>

        <Card className="border-slate-200 shadow-sm p-4">
          <p className="text-xs text-blue-600 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Transmitidos no Cadprev
          </p>
          <p className="text-2xl font-bold text-blue-800 mt-1">{enviados}</p>
        </Card>

        <Card className="border-slate-200 shadow-sm p-4">
          <p className="text-xs text-amber-600 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Pendências a Sanar
          </p>
          <p className="text-2xl font-bold text-amber-800 mt-1">{pendentes}</p>
        </Card>
      </div>

      {/* Orientações sobre o envio manual */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <div className="p-2 bg-blue-600 text-white rounded-lg shrink-0">
          <ExternalLink className="w-5 h-5" />
        </div>
        <div className="space-y-1 text-xs text-blue-900">
          <p className="font-bold">Como funciona a transmissão oficial ao Cadprev:</p>
          <p className="text-blue-800 leading-relaxed">
            O Pró-Gestão RPPS exige que os documentos e anexos sejam organizados e anexados pelo
            gestor habilitado diretamente no portal do Cadprev (Ministério da Previdência Social).
            Este módulo valida todas as 10 exigências, aponta pendências e gera o relatório
            consolidado de conformidade.
          </p>
        </div>
      </div>

      {/* Tabela do Checklist */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-sm font-bold text-slate-900">
            Itens do Checklist de Documentos
          </CardTitle>

          <div className="flex items-center gap-2">
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="text-xs h-8 rounded-md border border-slate-200 bg-white px-2.5 text-slate-700"
            >
              <option value="todas">Todas as Categorias</option>
              <option value="Documentos Institucionais">Documentos Institucionais</option>
              <option value="Controles Internos">Controles Internos</option>
              <option value="Governança Corporativa">Governança Corporativa</option>
              <option value="Educação Previdenciária">Educação Previdenciária</option>
              <option value="Certificações">Certificações</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-3.5 w-16">Item</th>
                <th className="p-3.5">Categoria</th>
                <th className="p-3.5">Exigência / Documento</th>
                <th className="p-3.5">Referência</th>
                <th className="p-3.5">Status no Cadprev</th>
                <th className="p-3.5">Anotações</th>
                {canEdit && <th className="p-3.5 text-right">Alterar Status</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    Carregando checklist...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    Nenhum item encontrado.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-slate-900">{item.item_numero}</td>

                    <td className="p-3.5">
                      <span className="font-medium text-slate-700">{item.categoria}</span>
                    </td>

                    <td className="p-3.5 max-w-xs">
                      <p className="font-semibold text-slate-900 leading-snug">
                        {item.descricao_exigencia}
                      </p>
                      {item.acao_relacionada && (
                        <p className="text-[10px] text-emerald-800 font-medium mt-0.5">
                          {item.acao_relacionada}
                        </p>
                      )}
                    </td>

                    <td className="p-3.5 font-mono text-[11px] text-slate-600">
                      {item.anexo_referencia || '-'}
                    </td>

                    <td className="p-3.5">
                      <Badge
                        className={`text-[10px] ${
                          item.status_envio === 'enviado_cadprev'
                            ? 'bg-blue-700 text-white'
                            : item.status_envio === 'pronto_para_envio'
                              ? 'bg-emerald-700 text-white'
                              : item.status_envio === 'deferido'
                                ? 'bg-purple-700 text-white'
                                : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {item.status_envio === 'enviado_cadprev'
                          ? 'Enviado Cadprev'
                          : item.status_envio === 'pronto_para_envio'
                            ? 'Pronto para Envio'
                            : item.status_envio === 'deferido'
                              ? 'Deferido'
                              : 'Pendente'}
                      </Badge>
                      {item.data_envio && (
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Envio: {item.data_envio}
                        </p>
                      )}
                    </td>

                    <td className="p-3.5 text-slate-600 max-w-xs">{item.notas_envio || '-'}</td>

                    {canEdit && (
                      <td className="p-3.5 text-right">
                        <select
                          value={item.status_envio}
                          onChange={(e) => handleUpdateStatus(item, e.target.value)}
                          className="text-[11px] h-7 rounded border border-slate-200 bg-white px-2 text-slate-700"
                        >
                          <option value="pendente">Pendente</option>
                          <option value="pronto_para_envio">Pronto p/ Envio</option>
                          <option value="enviado_cadprev">Enviado Cadprev</option>
                          <option value="deferido">Deferido</option>
                          <option value="com_pendencia">Com Pendência</option>
                        </select>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
