import { create } from 'zustand'
import * as Location from 'expo-location'
import { Coordinate } from '@ronquer/shared'
import { api } from '../lib/api'
import { useAuthStore } from './authStore'
import { useTerritoryStore } from './territoryStore'

interface RunState {
  isRunning: boolean
  runId: string | null
  currentPoints: Coordinate[]
  startRun: () => Promise<void>
  stopRun: () => Promise<void>
  addPoint: (coord: Coordinate) => void
}

let locationSubscription: Location.LocationSubscription | null = null

export const useRunStore = create<RunState>((set, get) => ({
  isRunning: false,
  runId: null,
  currentPoints: [],

  startRun: async () => {
    const user = useAuthStore.getState().user
    if (!user) return

    const { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== 'granted') return

    const res = await api.post('/runs/start', { userId: user.id })
    const runId = res.data.data.id

    set({ isRunning: true, runId, currentPoints: [] })

    locationSubscription = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5 },
      (loc) => {
        const coord: Coordinate = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          altitude: loc.coords.altitude ?? undefined,
          accuracy: loc.coords.accuracy ?? undefined,
          timestamp: loc.timestamp,
        }
        get().addPoint(coord)
        api.post('/runs/point', { runId, userId: user.id, ...coord })
      }
    )
  },

  stopRun: async () => {
    const { runId } = get()
    const user = useAuthStore.getState().user
    if (!runId || !user) return

    locationSubscription?.remove()
    locationSubscription = null

    await api.post('/runs/end', { runId })
    await api.post('/territory/claim', { runId, userId: user.id })
    await useTerritoryStore.getState().fetchTerritories()

    set({ isRunning: false, runId: null, currentPoints: [] })
  },

  addPoint: (coord) =>
    set((state) => ({ currentPoints: [...state.currentPoints, coord] })),
}))