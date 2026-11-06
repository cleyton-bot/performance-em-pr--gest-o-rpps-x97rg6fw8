import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export interface CadprevChecklistItem extends RecordModel {
  item_numero: string
  categoria:
    | 'Documentos Institucionais'
    | 'Controles Internos'
    | 'Governança Corporativa'
    | 'Educação Previdenciária'
    | 'Certificações'
  descricao_exigencia: string
  acao_relacionada?: string
  anexo_referencia?: string
  obrigatorio: boolean
  status_envio: 'pendente' | 'pronto_para_envio' | 'enviado_cadprev' | 'deferido' | 'com_pendencia'
  arquivo_evidencia?: string
  notas_envio?: string
  data_envio?: string
}

export const cadprevService = {
  async getAll(): Promise<CadprevChecklistItem[]> {
    return await pb.collection('cadprev_checklist').getFullList<CadprevChecklistItem>({
      sort: 'item_numero',
    })
  },

  async update(id: string, data: Partial<CadprevChecklistItem>): Promise<CadprevChecklistItem> {
    return await pb.collection('cadprev_checklist').update<CadprevChecklistItem>(id, data)
  },

  async create(data: Partial<CadprevChecklistItem>): Promise<CadprevChecklistItem> {
    return await pb.collection('cadprev_checklist').create<CadprevChecklistItem>(data)
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('cadprev_checklist').delete(id)
  },
}
