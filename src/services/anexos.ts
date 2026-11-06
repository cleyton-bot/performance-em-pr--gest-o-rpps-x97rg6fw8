import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export interface AnexoDocumento extends RecordModel {
  codigo_anexo: string
  titulo: string
  descricao?: string
  versao_manual?: string
  dados_formulario?: any
  status_documento?: 'rascunho' | 'preenchido' | 'aprovado' | 'assinado'
  responsavel_preenchimento?: string
  data_conclusao?: string
  arquivo_gerado?: string
}

export const anexosService = {
  async getAll(): Promise<AnexoDocumento[]> {
    return await pb.collection('anexos_documentos').getFullList<AnexoDocumento>({
      sort: 'codigo_anexo',
    })
  },

  async getById(id: string): Promise<AnexoDocumento> {
    return await pb.collection('anexos_documentos').getOne<AnexoDocumento>(id)
  },

  async update(id: string, data: Partial<AnexoDocumento>): Promise<AnexoDocumento> {
    return await pb.collection('anexos_documentos').update<AnexoDocumento>(id, data)
  },

  async create(data: Partial<AnexoDocumento>): Promise<AnexoDocumento> {
    return await pb.collection('anexos_documentos').create<AnexoDocumento>(data)
  },
}
