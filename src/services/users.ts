import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export interface UserProfile extends RecordModel {
  email: string
  name: string
  role?: 'admin' | 'gestao' | 'tecnico' | 'conselheiro' | 'auditor'
  position?: string
  vinculo?:
    | 'diretoria'
    | 'conselho_deliberativo'
    | 'conselho_fiscal'
    | 'comite_investimentos'
    | 'colaborador'
  phone?: string
  avatar?: string
}

export const usersService = {
  async getAll(): Promise<UserProfile[]> {
    return await pb.collection('users').getFullList<UserProfile>({
      sort: 'name',
    })
  },

  async getById(id: string): Promise<UserProfile> {
    return await pb.collection('users').getOne<UserProfile>(id)
  },

  async update(id: string, data: Partial<UserProfile>): Promise<UserProfile> {
    return await pb.collection('users').update<UserProfile>(id, data)
  },

  async create(data: Record<string, any>): Promise<UserProfile> {
    return await pb.collection('users').create<UserProfile>(data)
  },

  async delete(id: string): Promise<boolean> {
    return await pb.collection('users').delete(id)
  },
}
