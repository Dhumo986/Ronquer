export interface Coordinate {
  latitude: number
  longitude: number
  altitude?: number
  accuracy?: number
  timestamp: number
}

export interface User {
  id: string
  username: string
  email: string
  color: string
  totalAreaM2: number
  createdAt: string
}

export type RunStatus = 'active' | 'completed' | 'cancelled'

export interface Run {
  id: string
  userId: string
  status: RunStatus
  points: Coordinate[]
  distanceMeters: number
  startedAt: string
  endedAt?: string
}

export interface Territory {
  id: string
  userId: string
  username: string
  color: string
  zone: GeoJSONPolygon
  areaM2: number
  updatedAt: string
}

export interface GeoJSONPolygon {
  type: 'Polygon'
  coordinates: [number, number][][]
}

export interface GeoJSONLineString {
  type: 'LineString'
  coordinates: [number, number][]
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface LeaderboardEntry {
  userId: string
  username: string
  color: string
  totalAreaM2: number
  rank: number
}

export type WSEventType =
  | 'territory_updated'
  | 'territory_stolen'
  | 'run_started'
  | 'run_ended'

export interface WSEvent<T = unknown> {
  type: WSEventType
  payload: T
}