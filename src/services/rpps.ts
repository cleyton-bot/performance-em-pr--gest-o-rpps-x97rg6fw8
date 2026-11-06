import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export interface RppsInfo extends RecordModel {
  ente_federativo: string
  unidade_gestora: string
  cnpj: string
  natureza_juridica?: string
  endereco?: string
  bairro?: string
  cidade?: string
  uf?: string
  cep?: string
  telefone?: string
  email_institucional?: string
  site?: string
  responsavel_legal?: string
  cargo_responsavel?: string
  cpf_responsavel?: string
  nivel_aderencia_pretendido?: 'I' | 'II' | 'III' | 'IV'
  data_inicio_preparacao?: string
  previsao_auditoria?: string
}

export const rppsService = {
  async getInfo(): Promise<RppsInfo | null> {
    try {
      const records = await pb.collection('rpps_info').getList<RppsInfo>(1, 1)
      return records.items[0] || null
    } catch (error) {
      console.error('Erro ao buscar dados do RPPS:', error)
      return null
    }
  },

  async updateInfo(id: string, data: Partial<RppsInfo>): Promise<RppsInfo> {
    return await pb.collection('rpps_info').update<RppsInfo>(id, data)
  },

  async createInfo(data: Partial<RppsInfo>): Promise<RppsInfo> {
    return await pb.collection('rpps_info').create<RppsInfo>(data)
  },
}
