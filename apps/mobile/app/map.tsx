 import { useEffect, useRef } from 'react'
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native'
import MapView, { Polygon, Polyline, PROVIDER_GOOGLE } from 'react-native-maps'
import { useRunStore } from '../store/runStore'
import { useTerritoryStore } from '../store/territoryStore'
import { useAuthStore } from '../store/authStore'

export default function MapScreen() {
  const mapRef = useRef<MapView>(null)
  const { isRunning, currentPoints, startRun, stopRun } = useRunStore()
  const { territories, fetchTerritories } = useTerritoryStore()
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    fetchTerritories()
  }, [])

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        showsUserLocation
        followsUserLocation={isRunning}
        mapType="satellite"
      >
        {/* Render all territories */}
        {territories.map((t) => (
          <Polygon
            key={t.id}
            coordinates={t.zone.coordinates[0].map(([lng, lat]) => ({ latitude: lat, longitude: lng }))}
            fillColor={t.color + '44'}
            strokeColor={t.color}
            strokeWidth={2}
          />
        ))}

        {/* Render current run path */}
        {currentPoints.length > 1 && (
          <Polyline
            coordinates={currentPoints.map((p) => ({ latitude: p.latitude, longitude: p.longitude }))}
            strokeColor="#FFFFFF"
            strokeWidth={3}
          />
        )}
      </MapView>

      {/* Run button */}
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
  container: { flex: 1 },
  map: { flex: 1 },
  controls: { position: 'absolute', bottom: 48, width: '100%', alignItems: 'center' },
  runButton: { backgroundColor: '#FF5733', paddingHorizontal: 48, paddingVertical: 18, borderRadius: 50 },
  stopButton: { backgroundColor: '#333' },
  runButtonText: { color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 2 }
})