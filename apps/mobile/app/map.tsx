import { View, StyleSheet, TouchableOpacity, Text } from 'react-native'
import { useRunStore } from '../store/runStore'
import { useAuthStore } from '../store/authStore'

export default function MapScreen() {
  const { isRunning, startRun, stopRun } = useRunStore()
  const user = useAuthStore((s) => s.user)

  return (
    <View style={styles.container}>
      <View style={styles.center}>
        <Text style={styles.welcome}>Welcome, {user?.username}!</Text>
        <Text style={styles.sub}>Map loading soon...</Text>
      </View>
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.runButton, isRunning && styles.stopButton]}
          onPress={isRunning ? stopRun : startRun}
        >
          <Text style={styles.runButtonText}>
            {isRunning ? '⏹ STOP' : '▶ RUN'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  welcome: { color: '#fff', fontSize: 24, fontWeight: '700' },
  sub: { color: '#666', fontSize: 14, marginTop: 8 },
  controls: { position: 'absolute', bottom: 48, width: '100%', alignItems: 'center' },
  runButton: { backgroundColor: '#FF5733', paddingHorizontal: 48, paddingVertical: 18, borderRadius: 50 },
  stopButton: { backgroundColor: '#333' },
  runButtonText: { color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 2 }
})
