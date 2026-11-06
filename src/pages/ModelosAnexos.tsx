import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import { FileText, Download, Edit3, CheckCircle2, Clock, Printer, Sparkles } from 'lucide-react'
import { anexosService, AnexoDocumento } from '@/services/anexos'
import { rppsService, RppsInfo } from '@/services/rpps'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'

export default function ModelosAnexosPage() {
  const [anexos, setAnexos] = useState<AnexoDocumento[]>([])
  const [rpps, setRpps] = useState<RppsInfo | null>(null)
  const [loading, setLoading] = useState(true)

  // Modal de preenchimento e visualização do Anexo
  const [selectedAnexo, setSelectedAnexo] = useState<AnexoDocumento | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState<any>({})
  const [saving, setSaving] = useState(false)

  const { user } = useAuth()
  const { toast } = useToast()

  const loadData = async () => {
    try {
      setLoading(true)
      const [aList, rData] = await Promise.all([anexosService.getAll(), rppsService.getInfo()])
      setAnexos(aList)
      setRpps(rData)
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao carregar anexos',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenAnexo = (anexo: AnexoDocumento) => {
    setSelectedAnexo(anexo)
    let parsed: any = {}
    try {
      if (typeof anexo.dados_formulario === 'string') {
        parsed = JSON.parse(anexo.dados_formulario)
      } else if (anexo.dados_formulario) {
        parsed = anexo.dados_formulario
      }
    } catch {
      /* intentionally ignored */
    }

    // Pré-preenchimento automático com os dados cadastrados do RPPS
    if (rpps) {
      if (!parsed.ente) parsed.ente = rpps.ente_federativo
      if (!parsed.unidade) parsed.unidade = rpps.unidade_gestora
      if (!parsed.cnpj) parsed.cnpj = rpps.cnpj
      if (!parsed.dirigente_rpps) parsed.dirigente_rpps = rpps.responsavel_legal
      if (!parsed.nivel_pretendido)
        parsed.nivel_pretendido = rpps.nivel_aderencia_pretendido || 'II'
    }

    setFormData(parsed)
    setIsModalOpen(true)
  }

  const handleSaveAnexo = async () => {
    if (!selectedAnexo) return
    try {
      setSaving(true)
      const updated = await anexosService.update(selectedAnexo.id, {
        dados_formulario: formData,
        status_documento: 'preenchido',
        responsavel_preenchimento: user?.name || 'Comissão Pró-Gestão',
        data_conclusao: new Date().toISOString().split('T')[0],
      })

      setAnexos((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      toast({
        title: 'Anexo salvo e atualizado!',
        description: 'Os dados foram persistidos com sucesso.',
      })
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao salvar documento',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDownloadDoc = (anexo: AnexoDocumento) => {
    // Gerar documento oficial formatado para impressão / download
    const printableWindow = window.open('', '_blank')
    if (!printableWindow) {
      toast({
        title: 'Bloqueador de popups ativado',
        description: 'Permita popups para baixar o documento formatado.',
        variant: 'destructive',
      })
      return
    }

    const docContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="utf-8">
        <title>${anexo.titulo}</title>
        <style>
          body { font-family: 'Times New Roman', serif; padding: 40px; color: #111; line-height: 1.6; }
          .header { text-align: center; border-bottom: 2px solid #222; padding-bottom: 15px; margin-bottom: 30px; }
          .title { font-size: 18px; font-weight: bold; text-transform: uppercase; margin-top: 10px; }
          .subtitle { font-size: 14px; color: #444; }
          .content { margin-top: 20px; font-size: 14px; }
          .field-group { margin-bottom: 12px; }
          .label { font-weight: bold; }
          .signatures { margin-top: 80px; display: flex; justify-content: space-around; text-align: center; }
          .sign-line { border-top: 1px solid #111; width: 250px; padding-top: 5px; font-size: 12px; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h3>MINISTÉRIO DA PREVIDÊNCIA SOCIAL • SECRETARIA DE REGIME PRÓPRIO (SPREV)</h3>
          <div class="title">${anexo.titulo}</div>
          <div class="subtitle">Manual do Pró-Gestão RPPS • Versão 4.2</div>
        </div>
        <div class="content">
          <div class="field-group"><span class="label">Ente Federativo:</span> ${rpps?.ente_federativo || 'Município de Boa Esperança'}</div>
          <div class="field-group"><span class="label">Unidade Gestora:</span> ${rpps?.unidade_gestora || 'IPREM'}</div>
          <div class="field-group"><span class="label">CNPJ:</span> ${rpps?.cnpj || '12.345.678/0001-90'}</div>
          <div class="field-group"><span class="label">Responsável Legal:</span> ${rpps?.responsavel_legal || 'Diretora Presidente'}</div>
          <div class="field-group"><span class="label">Nível de Aderência Pretendido:</span> Nível ${rpps?.nivel_aderencia_pretendido || 'II'}</div>
          <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">
          <h4>Dados Declaratórios e de Cumprimento:</h4>
          <pre style="background: #f9f9f9; padding: 15px; border: 1px solid #eee; font-family: monospace; white-space: pre-wrap;">${JSON.stringify(
            typeof anexo.dados_formulario === 'string'
              ? JSON.parse(anexo.dados_formulario || '{}')
              : anexo.dados_formulario || {},
            null,
            2,
          )}</pre>
        </div>
        <div class="signatures">
          <div>
            <div class="sign-line">Chefe do Poder Executivo Municipal</div>
          </div>
          <div>
            <div class="sign-line">Dirigente da Unidade Gestora do RPPS</div>
          </div>
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `

    printableWindow.document.write(docContent)
    printableWindow.document.close()
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
          <FileText className="w-4 h-4" />
          Documentação do Programa
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Modelos e Anexos do Manual 4.2
        </h2>
        <p className="text-xs text-slate-500">
          Biblioteca de anexos oficiais preenchidos automaticamente com os dados do RPPS para
          download e assinatura.
        </p>
      </div>

      {/* Grid de Anexos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {anexos.map((anexo) => (
          <Card
            key={anexo.id}
            className="border-slate-200 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all"
          >
            <CardHeader className="p-5 pb-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {anexo.codigo_anexo.replace('_', ' ')}
                </span>
                <Badge
                  className={`text-[10px] ${
                    anexo.status_documento === 'preenchido'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {anexo.status_documento === 'preenchido' ? 'Preenchido' : 'Rascunho'}
                </Badge>
              </div>

              <CardTitle className="text-sm font-bold text-slate-900 leading-snug">
                {anexo.titulo}
              </CardTitle>

              <CardDescription className="text-xs text-slate-600 line-clamp-3">
                {anexo.descricao}
              </CardDescription>
            </CardHeader>

            <CardContent className="p-5 pt-0 space-y-3">
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Versão: {anexo.versao_manual || 'Manual 4.2'}</span>
                {anexo.data_conclusao && <span>Data: {anexo.data_conclusao}</span>}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleOpenAnexo(anexo)}
                  className="flex-1 text-xs h-8"
                >
                  <Edit3 className="w-3.5 h-3.5 mr-1" />
                  Preencher
                </Button>

                <Button
                  size="sm"
                  onClick={() => handleDownloadDoc(anexo)}
                  className="flex-1 text-xs h-8 bg-emerald-800 hover:bg-emerald-900 text-white"
                >
                  <Download className="w-3.5 h-3.5 mr-1" />
                  Baixar Doc
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modal Preenchimento do Anexo */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              {selectedAnexo?.titulo}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Revise os campos declaratórios vinculados aos dados do RPPS.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 max-h-[400px] overflow-y-auto">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Ente / Município:</span>
                <span className="font-bold text-slate-800">{rpps?.ente_federativo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Unidade Gestora:</span>
                <span className="font-bold text-slate-800">{rpps?.unidade_gestora}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">CNPJ:</span>
                <span className="font-mono font-bold text-slate-800">{rpps?.cnpj}</span>
              </div>
            </div>

            {selectedAnexo?.codigo_anexo === 'ANEXO_II' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs">Prefeito / Chefe do Executivo</Label>
                  <Input
                    value={formData.prefeito || ''}
                    onChange={(e) => setFormData({ ...formData, prefeito: e.target.value })}
                    placeholder="Nome completo do prefeito"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Data da Assinatura do Termo</Label>
                  <Input
                    type="date"
                    value={formData.data_assinatura || ''}
                    onChange={(e) => setFormData({ ...formData, data_assinatura: e.target.value })}
                    className="text-xs"
                  />
                </div>
              </div>
            )}

            {selectedAnexo?.codigo_anexo === 'ANEXO_III' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Pontos Controles Internos</Label>
                    <Input
                      type="number"
                      value={formData.total_pontos_controles || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, total_pontos_controles: e.target.value })
                      }
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Pontos Governança</Label>
                    <Input
                      type="number"
                      value={formData.total_pontos_governanca || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, total_pontos_governanca: e.target.value })
                      }
                      className="text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Nível de Aderência Pretendido</Label>
                  <Input
                    value={formData.nivel_alcancavel || 'Nível II'}
                    onChange={(e) => setFormData({ ...formData, nivel_alcancavel: e.target.value })}
                    className="text-xs"
                  />
                </div>
              </div>
            )}

            {selectedAnexo?.codigo_anexo === 'ANEXO_X' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Total de Dirigentes</Label>
                    <Input
                      type="number"
                      value={formData.total_dirigentes || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, total_dirigentes: e.target.value })
                      }
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Dirigentes Certificados</Label>
                    <Input
                      type="number"
                      value={formData.total_certificados || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, total_certificados: e.target.value })
                      }
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {selectedAnexo?.codigo_anexo === 'ANEXO_XI' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs">Ato de Criação do Controle Interno</Label>
                  <Input
                    value={formData.ato_criacao_ci || ''}
                    onChange={(e) => setFormData({ ...formData, ato_criacao_ci: e.target.value })}
                    placeholder="Ex: Portaria nº 142/2023"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Responsável pelo Controle Interno</Label>
                  <Input
                    value={formData.responsavel_ci || ''}
                    onChange={(e) => setFormData({ ...formData, responsavel_ci: e.target.value })}
                    placeholder="Nome do Auditor / Controlador"
                    className="text-xs"
                  />
                </div>
              </div>
            )}

            {selectedAnexo?.codigo_anexo === 'ANEXO_XII' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs">Local e Data da Declaração</Label>
                  <Input
                    value={formData.local_data || ''}
                    onChange={(e) => setFormData({ ...formData, local_data: e.target.value })}
                    placeholder="Ex: Boa Esperança, SP, 10 de Fevereiro de 2025"
                    className="text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
              className="text-xs"
            >
              Cancelar
            </Button>
            <Button
              size="sm"
              disabled={saving}
              onClick={handleSaveAnexo}
              className="text-xs bg-emerald-800 hover:bg-emerald-900 text-white"
            >
              {saving ? 'Gravando...' : 'Salvar Documento'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
