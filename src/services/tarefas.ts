import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export interface Tarefa extends RecordModel {
  titulo: string
  descricao?: string
  acao_id?: string
  responsavel_id?: string
  responsavel_nome?: string
  prazo: string
  prioridade?: 'alta' | 'media' | 'baixa'
  status: 'pendente' | 'em_andamento' | 'concluida' | 'bloqueada'
  evidencias_descricao?: string
  anexos_arquivos?: string[]
  expand?: {
    acao_id?: {
      numero: string
      titulo: string
      dimensao: string
    }
  }
}

export const tarefasService = {
  async getAll(): Promise<Tarefa[]> {
    return await pb.collection('tarefas').getFullList<Tarefa>({
      sort: 'prazo',
      expand: 'acao_id',
    })
  },

  async getById(id: string): Promise<Tarefa> {
    return await pb.collection('tarefas').getOne<Tarefa>(id, {
      expand: 'acao_id',
    })
  },

  async create(data: Partial<Tarefa>): Promise<Tarefa> {
    return await pb.collection('tarefas').create<Tarefa>(data)
  },

  async update(id: string, data: Partial<Tarefa>): Promise<Tarefa> {
    return await pb.collection('tarefas').update<Tarefa>(id, data)
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('tarefas').delete(id)
  },
}
