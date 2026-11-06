import { User } from 'lucide-react'
import type { UserProfile } from '@/services/users'

const CORES_TAG = [
  'bg-emerald-100 text-emerald-800',
  'bg-blue-100 text-blue-800',
  'bg-violet-100 text-violet-800',
  'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-800',
  'bg-cyan-100 text-cyan-800',
]

function corParaNome(nome: string): string {
  let hash = 0
  for (let i = 0; i < nome.length; i++) {
    hash = (hash * 31 + nome.charCodeAt(i)) % 100000
  }
  return CORES_TAG[hash % CORES_TAG.length]
}

interface TagResponsavelProps {
  nome?: string
  responsavelId?: string
  usuarios: UserProfile[]
  className?: string
}

/**
 * Tag de responsabilidade exibida em cada tarefa: nome do membro da equipe
 * (obrigatório quando atribuído) e, quando o usuário é reconhecido na equipe,
 * o cargo dele. Trunca em telas pequenas sem quebrar o layout.
 */
export function TagResponsavel({
  nome,
  responsavelId,
  usuarios,
  className = '',
}: TagResponsavelProps) {
  const usuario = responsavelId
    ? usuarios.find((u) => u.id === responsavelId)
    : nome
      ? usuarios.find((u) => u.name.trim().toLowerCase() === nome.trim().toLowerCase())
      : undefined

  const nomeExibido = (usuario?.name || nome || '').trim()

  if (!nomeExibido) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 min-w-0 rounded-full border border-dashed border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-400 italic ${className}`}
        title="Nenhum responsável designado"
      >
        <User className="h-3 w-3 shrink-0" />
        <span className="truncate">Sem responsável</span>
      </span>
    )
  }

  const iniciais = nomeExibido
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const rotulo = usuario?.position ? `${nomeExibido} · ${usuario.position}` : nomeExibido

  return (
    <span
      className={`inline-flex items-center gap-1.5 min-w-0 max-w-full rounded-full border border-slate-200 bg-white px-2 py-1 shadow-sm ${className}`}
      title={rotulo}
      style={{ justifyContent: 'flex-start' }}
    >
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[8px] font-bold ${corParaNome(nomeExibido)}`}
      >
        {iniciais}
      </span>
      <span className="min-w-0 truncate text-[11px] font-semibold text-slate-800">
        {nomeExibido}
      </span>
      {usuario?.position && (
        <span className="hidden sm:inline min-w-0 truncate text-[10px] font-normal text-slate-500">
          · {usuario.position}
        </span>
      )}
    </span>
  )
}
