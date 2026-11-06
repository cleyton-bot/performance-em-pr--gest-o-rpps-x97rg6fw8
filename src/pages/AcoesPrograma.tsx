import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Target,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  Search,
  Filter,
  Sparkles,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react'
import { acoesService, ProgestaoAcao } from '@/services/acoes'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'

export default function AcoesPrograma() {
  const [acoes, setAcoes] = useState<ProgestaoAcao[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDimensao, setSelectedDimensao] = useState<string>('todas')
  const [selectedNivel, setSelectedNivel] = useState<string>('todos')
  const [filterObrigatorias, setFilterObrigatorias] = useState(false)

  // Modal de edição da ação
  const [selectedAcao, setSelectedAcao] = useState<ProgestaoAcao | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editStatus, setEditStatus] = useState<string>('')
  const [editProgresso, setEditProgresso] = useState<number>(0)
  const [editNotas, setEditNotas] = useState<string>('')
  const [editResponsavel, setEditResponsavel] = useState<string>('')
  const [saving, setSaving] = useState(false)

  const { user } = useAuth()
  const { toast } = useToast()
  const canEdit = user?.role === 'admin' || user?.role === 'gestao'

  const loadAcoes = async () => {
    try {
      setLoading(true)
      const data = await acoesService.getAll()
      setAcoes(data)
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao carregar ações',
        description: 'Não foi possível carregar as ações do banco de dados.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAcoes()
  }, [])

  const handleOpenEdit = (acao: ProgestaoAcao) => {
    setSelectedAcao(acao)
    setEditStatus(acao.status)
    setEditProgresso(acao.progresso)
    setEditNotas(acao.notas_orientacoes || '')
    setEditResponsavel(acao.responsavel_nome || '')
    setIsModalOpen(true)
  }

  const handleSaveAcao = async () => {
    if (!selectedAcao) return
    try {
      setSaving(true)
      const updated = await acoesService.update(selectedAcao.id, {
        status: editStatus as any,
        progresso: Number(editProgresso),
        pontuacao_obtida: Number(editProgresso),
        notas_orientacoes: editNotas,
        responsavel_nome: editResponsavel,
      })

      setAcoes((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      setIsModalOpen(false)
      toast({
        title: 'Ação atualizada!',
        description: `Ação ${updated.numero} atualizada com sucesso.`,
      })
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao salvar',
        description: 'Verifique os dados e tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  // Filtros combinados
  const filteredAcoes = acoes.filter((acao) => {
    const matchSearch =
      acao.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acao.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (acao.descricao && acao.descricao.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchDimensao = selectedDimensao === 'todas' || acao.dimensao === selectedDimensao
    const matchNivel = selectedNivel === 'todos' || acao.nivel_minimo === selectedNivel
    const matchObrig = !filterObrigatorias || acao.obrigatoria

    return matchSearch && matchDimensao && matchNivel && matchObrig
  })

  // Contadores
  const totalObrigatorias = acoes.filter((a) => a.obrigatoria).length
  const obrigConcluidas = acoes.filter((a) => a.obrigatoria && a.status === 'concluido').length

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
            <Target className="w-4 h-4" />
            Manual do Pró-Gestão RPPS v4.2
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            As 25 Ações do Programa
          </h2>
          <p className="text-xs text-slate-500">
            Acompanhe o cumprimento das ações nas 3 dimensões, níveis de aderência (I a IV) e as 13
            obrigatórias.
          </p>
        </div>

        {/* Banner de resumo das obrigatórias */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-center gap-3 shrink-0">
          <div className="p-2 bg-amber-500 text-white rounded-lg">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-amber-900">13 Ações Obrigatórias</div>
            <div className="text-[11px] text-amber-700">
              {obrigConcluidas} de {totalObrigatorias} cumpridas (
              {Math.round((obrigConcluidas / (totalObrigatorias || 1)) * 100)}%)
            </div>
          </div>
        </div>
      </div>

      {/* Barra de Filtros e Busca */}
      <Card className="border-slate-200 shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <Input
              placeholder="Buscar por número ou título..."
              className="pl-9 text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div>
            <select
              value={selectedDimensao}
              onChange={(e) => setSelectedDimensao(e.target.value)}
              className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="todas">Todas as Dimensões</option>
              <option value="Controles Internos">1. Controles Internos (8 ações)</option>
              <option value="Governança Corporativa">2. Governança Corporativa (12 ações)</option>
              <option value="Educação Previdenciária">3. Educação Previdenciária (5 ações)</option>
            </select>
          </div>

          <div>
            <select
              value={selectedNivel}
              onChange={(e) => setSelectedNivel(e.target.value)}
              className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="todos">Todos os Níveis de Aderência</option>
              <option value="I">Nível I</option>
              <option value="II">Nível II</option>
              <option value="III">Nível III</option>
              <option value="IV">Nível IV</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={filterObrigatorias ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterObrigatorias(!filterObrigatorias)}
              className={`w-full text-xs h-9 ${
                filterObrigatorias ? 'bg-amber-600 hover:bg-amber-700 text-white' : ''
              }`}
            >
              <Filter className="w-3.5 h-3.5 mr-1" />
              {filterObrigatorias ? 'Apenas Obrigatórias (Ativo)' : 'Filtrar 13 Obrigatórias'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Lista das Ações */}
      {loading ? (
        <div className="p-12 text-center text-slate-500">Carregando ações...</div>
      ) : filteredAcoes.length === 0 ? (
        <Card className="p-8 text-center text-slate-500">
          Nenhuma ação encontrada com os filtros selecionados.
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredAcoes.map((acao) => (
            <Card
              key={acao.id}
              className="border-slate-200 hover:border-slate-300 transition-all shadow-sm overflow-hidden"
            >
              <div className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                      Ação {acao.numero}
                    </span>
                    <Badge variant="outline" className="text-[11px] font-medium text-slate-600">
                      {acao.dimensao}
                    </Badge>
                    <Badge
                      className={`text-[11px] ${
                        acao.nivel_minimo === 'I'
                          ? 'bg-blue-100 text-blue-800'
                          : acao.nivel_minimo === 'II'
                            ? 'bg-emerald-100 text-emerald-800'
                            : acao.nivel_minimo === 'III'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      Nível Mínimo: {acao.nivel_minimo}
                    </Badge>
                    {acao.obrigatoria && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                        <Sparkles className="w-3 h-3 text-amber-600" />
                        Obrigatória
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{acao.titulo}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{acao.descricao}</p>

                  {acao.notas_orientacoes && (
                    <div className="mt-2 text-[11px] bg-slate-50 p-2 rounded border border-slate-100 text-slate-700">
                      <strong>Evidências & Orientações:</strong> {acao.notas_orientacoes}
                    </div>
                  )}
                </div>

                {/* Status, Barra e Botão */}
                <div className="flex md:flex-col items-end justify-between md:justify-center gap-3 shrink-0 md:min-w-[180px] border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <div className="w-full space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-medium">Cumprimento:</span>
                      <span className="font-bold text-slate-800">{acao.progresso}%</span>
                    </div>
                    <Progress value={acao.progresso} className="h-2 w-full bg-slate-100" />
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge
                      className={`text-xs ${
                        acao.status === 'concluido'
                          ? 'bg-emerald-700 text-white'
                          : acao.status === 'em_andamento'
                            ? 'bg-blue-600 text-white'
                            : acao.status === 'em_revisao'
                              ? 'bg-purple-600 text-white'
                              : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {acao.status === 'concluido'
                        ? 'Concluído'
                        : acao.status === 'em_andamento'
                          ? 'Em Andamento'
                          : acao.status === 'em_revisao'
                            ? 'Em Revisão'
                            : 'Não Iniciado'}
                    </Badge>

                    {canEdit && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-7"
                        onClick={() => handleOpenEdit(acao)}
                      >
                        Atualizar
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal de Atualização da Ação */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Atualizar Ação {selectedAcao?.numero}
            </DialogTitle>
            <DialogDescription className="text-xs">{selectedAcao?.titulo}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Situação / Status</Label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
              >
                <option value="nao_iniciado">Não Iniciado</option>
                <option value="em_andamento">Em Andamento</option>
                <option value="em_revisao">Em Revisão</option>
                <option value="concluido">Concluído</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label className="text-xs">Percentual de Cumprimento (%)</Label>
                <span className="text-xs font-bold text-emerald-800">{editProgresso}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={editProgresso}
                onChange={(e) => setEditProgresso(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Responsável</Label>
              <Input
                value={editResponsavel}
                onChange={(e) => setEditResponsavel(e.target.value)}
                placeholder="Ex: Carlos Mendes / Comissão"
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Notas, Orientações e Evidências</Label>
              <Textarea
                rows={3}
                value={editNotas}
                onChange={(e) => setEditNotas(e.target.value)}
                placeholder="Descreva portarias, relatórios ou anexos que comprovam a ação..."
                className="text-xs"
              />
            </div>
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
              onClick={handleSaveAcao}
              disabled={saving}
              className="text-xs bg-emerald-800 hover:bg-emerald-900 text-white"
            >
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
