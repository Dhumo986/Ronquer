import { create } from 'zustand'
import { Territory } from '@ronquer/shared'
import { api } from '../lib/api'

interface TerritoryState {
  territories: Territory[]
  fetchTerritories: () => Promise<void>
}

export const useTerritoryStore = create<TerritoryState>((set) => ({
  territories: [],
  fetchTerritories: async () => {
    const res = await api.get('/territory')
    set({ territories: res.data.data })
  },
}))