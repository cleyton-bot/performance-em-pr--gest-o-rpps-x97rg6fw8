import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export type StatusVerificacao = 'pendente' | 'conforme' | 'parcialmente_conforme' | 'nao_conforme'

export interface AuditoriaEtapa extends RecordModel {
  acao: string
  parametro: string
  status_verificacao: StatusVerificacao
  nota?: number
  nivel_aderencia?: string
  observacao?: string
  prazo_regularizacao?: string
  motivo_prorrogacao?: string
  prorrogado_por?: string
  auditor?: string
  avaliado_em?: string
  expand?: {
    acao?: {
      numero: string
      titulo: string
      dimensao: string
      obrigatoria: boolean
      nivel_minimo: string
    }
    auditor?: { name: string }
    prorrogado_por?: { name: string }
  }
}

export type Parecer = 'certificacao_recomendada' | 'recomendada_com_ressalvas' | 'nao_recomendada'

export interface AuditoriaRelatorio extends RecordModel {
  auditor?: string
  data_relatorio?: string
  parecer?: Parecer
  pontuacao_geral?: number
  total_etapas?: number
  conformes?: number
  parciais?: number
  nao_conformes?: number
  por_dimensao?: string
  resumo_etapas?: string
  observacoes_gerais?: string
  expand?: {
    auditor?: { name: string }
  }
}

export const auditoriaService = {
  async getEtapas(): Promise<AuditoriaEtapa[]> {
    return await pb.collection('auditoria_etapas').getFullList<AuditoriaEtapa>({
      sort: '-updated',
      expand: 'acao,auditor,prorrogado_por',
    })
  },

  async createEtapa(data: Partial<AuditoriaEtapa>): Promise<AuditoriaEtapa> {
    return await pb.collection('auditoria_etapas').create<AuditoriaEtapa>(data)
  },

  async updateEtapa(id: string, data: Partial<AuditoriaEtapa>): Promise<AuditoriaEtapa> {
    return await pb.collection('auditoria_etapas').update<AuditoriaEtapa>(id, data)
  },

  async deleteEtapa(id: string): Promise<boolean> {
    return await pb.collection('auditoria_etapas').delete(id)
  },

  async getRelatorios(): Promise<AuditoriaRelatorio[]> {
    return await pb.collection('auditoria_relatorios').getFullList<AuditoriaRelatorio>({
      sort: '-created',
      expand: 'auditor',
    })
  },

  async createRelatorio(data: Partial<AuditoriaRelatorio>): Promise<AuditoriaRelatorio> {
    return await pb.collection('auditoria_relatorios').create<AuditoriaRelatorio>(data)
  },

  async updateRelatorio(
    id: string,
    data: Partial<AuditoriaRelatorio>,
  ): Promise<AuditoriaRelatorio> {
    return await pb.collection('auditoria_relatorios').update<AuditoriaRelatorio>(id, data)
  },

  async deleteRelatorio(id: string): Promise<boolean> {
    return await pb.collection('auditoria_relatorios').delete(id)
  },
}
