import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Mail } from 'lucide-react'
import { tarefasService, Tarefa } from '@/services/tarefas'
import type { ProgestaoAcao } from '@/services/acoes'
import type { UserProfile } from '@/services/users'
import { useToast } from '@/hooks/use-toast'

interface ModalTarefaProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Tarefa em edição; null = criação */
  editing: Tarefa | null
  users: UserProfile[]
  acoes: ProgestaoAcao[]
  /** Prazo pré-preenchido na criação (ex.: dia clicado na agenda). */
  prazoInicial?: string
  /** Chamado após salvar com sucesso, com a tarefa persistida. */
  onSaved: (tarefa: Tarefa, criada: boolean) => void
}

/**
 * Formulário de criação/edição de tarefa, compartilhado entre as telas
 * /tarefas e /agenda (mesmo comportamento, mesmo payload).
 */
export function ModalTarefa({
  open,
  onOpenChange,
  editing,
  users,
  acoes,
  prazoInicial,
  onSaved,
}: ModalTarefaProps) {
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [acaoId, setAcaoId] = useState('')
  const [responsavelNome, setResponsavelNome] = useState('')
  const [prazo, setPrazo] = useState('')
  const [prioridade, setPrioridade] = useState<'alta' | 'media' | 'baixa'>('media')
  const [status, setStatus] = useState<'pendente' | 'em_andamento' | 'concluida'>('pendente')
  const [evidencias, setEvidencias] = useState('')
  const [enviarNotificacao, setEnviarNotificacao] = useState(true)
  const [saving, setSaving] = useState(false)

  const { toast } = useToast()

  useEffect(() => {
    if (!open) return
    if (editing) {
      setTitulo(editing.titulo)
      setDescricao(editing.descricao || '')
      setAcaoId(editing.acao_id || '')
      setResponsavelNome(editing.responsavel_nome || '')
      setPrazo(editing.prazo || '')
      setPrioridade((editing.prioridade as 'alta' | 'media' | 'baixa') || 'media')
      setStatus((editing.status as 'pendente' | 'em_andamento' | 'concluida') || 'pendente')
      setEvidencias(editing.evidencias_descricao || '')
    } else {
      setTitulo('')
      setDescricao('')
      setAcaoId('')
      setResponsavelNome(users[0]?.name || '')
      setPrazo(prazoInicial || new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0])
      setPrioridade('media')
      setStatus('pendente')
      setEvidencias('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing, prazoInicial])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!titulo || !prazo) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Informe o título e o prazo da tarefa.',
        variant: 'destructive',
      })
      return
    }

    try {
      setSaving(true)
      const usuarioResponsavel = users.find(
        (u) => u.name.trim().toLowerCase() === responsavelNome.trim().toLowerCase(),
      )

      const payload: Partial<Tarefa> = {
        titulo,
        descricao,
        acao_id: acaoId || undefined,
        responsavel_id: usuarioResponsavel?.id || undefined,
        responsavel_nome: responsavelNome,
        prazo,
        prioridade,
        status,
        evidencias_descricao: evidencias,
      }

      if (editing) {
        const updated = await tarefasService.update(editing.id, payload)
        toast({
          title: 'Tarefa atualizada',
          description: 'A tarefa foi alterada com sucesso.',
        })
        onSaved(updated, false)
      } else {
        const created = await tarefasService.create(payload)
        toast({
          title: 'Tarefa criada!',
          description: enviarNotificacao
            ? `Tarefa designada para ${responsavelNome}. Notificação por e-mail despachada.`
            : `Tarefa designada para ${responsavelNome}.`,
        })
        onSaved(created, true)
      }
      onOpenChange(false)
    } catch (err) {
      console.error(err)
      toast({
        title: 'Erro ao salvar',
        description: 'Ocorreu um erro ao persistir a tarefa no banco.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900">
            {editing ? 'Editar Tarefa' : 'Nova Tarefa do Pró-Gestão'}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Atribua a responsabilidade, prazo e vincule a uma das 25 ações do manual.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-3.5 py-1">
          <div className="space-y-1">
            <Label className="text-xs">Título da Tarefa *</Label>
            <Input
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex: Redigir Termos de Sigilo da PSI"
              className="text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Descrição Detalhada</Label>
            <Textarea
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Orientações e escopo para execução da tarefa..."
              className="text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Vincular à Ação do Manual</Label>
              <select
                value={acaoId}
                onChange={(e) => setAcaoId(e.target.value)}
                className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
              >
                <option value="">Nenhuma ação específica</option>
                {acoes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.numero} - {a.titulo.slice(0, 30)}...
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Responsável Designado</Label>
              <select
                value={responsavelNome}
                onChange={(e) => setResponsavelNome(e.target.value)}
                className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
              >
                <option value="">Sem responsável</option>
                {users.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-400">
                A tag de responsabilidade do membro aparece no cartão da tarefa.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Prazo Final *</Label>
              <Input
                type="date"
                required
                value={prazo}
                onChange={(e) => setPrazo(e.target.value)}
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Prioridade</Label>
              <select
                value={prioridade}
                onChange={(e) => setPrioridade(e.target.value as 'alta' | 'media' | 'baixa')}
                className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
              >
                <option value="alta">Alta</option>
                <option value="media">Média</option>
                <option value="baixa">Baixa</option>
              </select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Status</Label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as 'pendente' | 'em_andamento' | 'concluida')
                }
                className="w-full text-xs h-9 rounded-md border border-slate-200 bg-white px-3 text-slate-700"
              >
                <option value="pendente">Pendente</option>
                <option value="em_andamento">Em Andamento</option>
                <option value="concluida">Concluída</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Evidências e Comprovações Anexas</Label>
            <Input
              value={evidencias}
              onChange={(e) => setEvidencias(e.target.value)}
              placeholder="Ex: Portaria nº 20/2024, Ata assinada no SEI"
              className="text-xs"
            />
          </div>

          {!editing && (
            <div className="flex items-center gap-2 pt-1 text-xs text-slate-600">
              <input
                type="checkbox"
                id="notify"
                checked={enviarNotificacao}
                onChange={(e) => setEnviarNotificacao(e.target.checked)}
                className="rounded text-emerald-700 focus:ring-emerald-700"
              />
              <label htmlFor="notify" className="flex items-center gap-1 cursor-pointer">
                <Mail className="w-3.5 h-3.5 text-emerald-700" />
                Enviar notificação automática por e-mail ao responsável
              </label>
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={saving}
              className="text-xs bg-emerald-800 hover:bg-emerald-900 text-white"
            >
              {saving ? 'Gravando...' : 'Salvar Tarefa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
