/**
 * Paleta de status de tarefa — mesma usada nos cartões de /tarefas
 * (pendente = âmbar, em andamento = azul, concluída = esmeralda),
 * estendida com a variante "bloqueada".
 */
export const CORES_STATUS: Record<
  string,
  { badge: string; chip: string; dot: string; rotulo: string }
> = {
  pendente: {
    badge: 'bg-amber-100 text-amber-900',
    chip: 'bg-amber-100 text-amber-900 border border-amber-200',
    dot: 'bg-amber-400',
    rotulo: 'Pendente',
  },
  em_andamento: {
    badge: 'bg-blue-600 text-white',
    chip: 'bg-blue-600 text-white',
    dot: 'bg-blue-600',
    rotulo: 'Em Andamento',
  },
  concluida: {
    badge: 'bg-emerald-700 text-white',
    chip: 'bg-emerald-700 text-white',
    dot: 'bg-emerald-600',
    rotulo: 'Concluída',
  },
  bloqueada: {
    badge: 'bg-rose-100 text-rose-900',
    chip: 'bg-rose-100 text-rose-900 border border-rose-200',
    dot: 'bg-rose-500',
    rotulo: 'Bloqueada',
  },
}

export function coresStatus(status?: string) {
  return CORES_STATUS[status || ''] || CORES_STATUS.pendente
}

/** Rótulo de prioridade no mesmo padrão dos cartões de /tarefas. */
export function classePrioridade(prioridade?: string) {
  if (prioridade === 'alta') return 'text-red-700 border-red-200 bg-red-50'
  if (prioridade === 'media') return 'text-amber-700 border-amber-200 bg-amber-50'
  return 'text-slate-600'
}
