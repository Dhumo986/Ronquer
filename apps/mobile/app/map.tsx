import { useEffect, useRef, useState } from 'react'
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native'
import MapView, { Polygon, Polyline } from 'react-native-maps'
import * as Location from 'expo-location'
import { useRunStore } from '../store/runStore'
import { useTerritoryStore } from '../store/territoryStore'

export default function MapScreen() {
  const mapRef = useRef<MapView>(null)
  const { isRunning, currentPoints, startRun, stopRun } = useRunStore()
  const { territories, fetchTerritories } = useTerritoryStore()
  const [region, setRegion] = useState<any>(null)

  useEffect(() => {
    fetchTerritories()
    ;(async () => {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') return
      const loc = await Location.getCurrentPositionAsync({})
      setRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      })
    })()
  }, [])

  return (
    <View style={styles.container}>
      {region ? (
        <MapView
          ref={mapRef}
          style={styles.map}
          showsUserLocation
          followsUserLocation={isRunning}
          initialRegion={region}
        >
          {territories.map((t) => (
            <Polygon
              key={t.id}
              coordinates={t.zone.coordinates[0].map(([lng, lat]: number[]) => ({
                latitude: lat,
                longitude: lng,
              }))}
              fillColor={(t.color || '#FF5733') + '44'}
              strokeColor={t.color || '#FF5733'}
              strokeWidth={2}
            />
          ))}
          {currentPoints.length > 1 && (
            <Polyline
              coordinates={currentPoints.map((p) => ({
                latitude: p.latitude,
                longitude: p.longitude,
              }))}
              strokeColor="#FFFFFF"
              strokeWidth={4}
            />
          )}
        </MapView>
      ) : (
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Getting your location…</Text>
        </View>
      )}

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.runButton, isRunning && styles.stopButton]}
          onPress={isRunning ? stopRun : startRun}
        >
          <Text style={styles.runButtonText}>{isRunning ? '⏹ STOP' : '▶ RUN'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  map: { flex: 1 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
  loadingText: { color: '#666', fontSize: 16 },
  controls: { position: 'absolute', bottom: 48, width: '100%', alignItems: 'center' },
  runButton: { backgroundColor: '#FF5733', paddingHorizontal: 48, paddingVertical: 18, borderRadius: 50 },
  stopButton: { backgroundColor: '#333' },
  runButtonText: { color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 2 },
})
