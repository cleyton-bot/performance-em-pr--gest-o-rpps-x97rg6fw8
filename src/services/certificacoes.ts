import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export interface CertificacaoDirigente extends RecordModel {
  nome_dirigente: string
  cargo: string
  orgao_vinculo:
    | 'Diretoria Executiva'
    | 'Conselho Deliberativo'
    | 'Conselho Fiscal'
    | 'Comitê de Investimentos'
  tipo_certificacao: string
  entidade_certificadora?: string
  status: 'certificado' | 'em_processo' | 'vencido' | 'nao_certificado'
  data_emissao?: string
  data_validade?: string
  numero_registro?: string
  nivel_exigido?: string
  observacoes?: string
  comprovante?: string
}

export const certificacoesService = {
  async getAll(): Promise<CertificacaoDirigente[]> {
    return await pb.collection('certificacoes_dirigentes').getFullList<CertificacaoDirigente>({
      sort: 'nome_dirigente',
    })
  },

  async getById(id: string): Promise<CertificacaoDirigente> {
    return await pb.collection('certificacoes_dirigentes').getOne<CertificacaoDirigente>(id)
  },

  async create(data: Partial<CertificacaoDirigente>): Promise<CertificacaoDirigente> {
    return await pb.collection('certificacoes_dirigentes').create<CertificacaoDirigente>(data)
  },

  async update(id: string, data: Partial<CertificacaoDirigente>): Promise<CertificacaoDirigente> {
    return await pb.collection('certificacoes_dirigentes').update<CertificacaoDirigente>(id, data)
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('certificacoes_dirigentes').delete(id)
  },
}
