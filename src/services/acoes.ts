import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export interface ProgestaoAcao extends RecordModel {
  numero: string
  dimensao: 'Controles Internos' | 'Governança Corporativa' | 'Educação Previdenciária'
  titulo: string
  descricao?: string
  obrigatoria: boolean
  nivel_minimo: 'I' | 'II' | 'III' | 'IV'
  status: 'nao_iniciado' | 'em_andamento' | 'em_revisao' | 'concluido'
  progresso: number
  pontuacao_obtida: number
  responsavel_nome?: string
  notas_orientacoes?: string
  anexo_vinculado?: string
}

export const acoesService = {
  async getAll(): Promise<ProgestaoAcao[]> {
    return await pb.collection('progestao_acoes').getFullList<ProgestaoAcao>({
      sort: 'numero',
    })
  },

  async getById(id: string): Promise<ProgestaoAcao> {
    return await pb.collection('progestao_acoes').getOne<ProgestaoAcao>(id)
  },

  async update(id: string, data: Partial<ProgestaoAcao>): Promise<ProgestaoAcao> {
    return await pb.collection('progestao_acoes').update<ProgestaoAcao>(id, data)
  },

  async create(data: Partial<ProgestaoAcao>): Promise<ProgestaoAcao> {
    return await pb.collection('progestao_acoes').create<ProgestaoAcao>(data)
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('progestao_acoes').delete(id)
  },
}
