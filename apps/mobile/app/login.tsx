import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useAuthStore } from '../store/authStore'
import { api } from '../lib/api'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const router = useRouter()
  const setAuth = useAuthStore((s) => s.setAuth)

  async function handleSubmit() {
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login'
      const body = isRegister ? { username, email, password } : { email, password }
      const res = await api.post(endpoint, body)
      setAuth(res.data.data.token, res.data.data.user)
      router.replace('/map')
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Something went wrong')
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>RONQUER</Text>
      <Text style={styles.subtitle}>Run. Claim. Conquer.</Text>

      {isRegister && (
        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor="#666"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
      )}
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#666"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#666"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>{isRegister ? 'Create Account' : 'Login'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
        <Text style={styles.toggle}>
          {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
        </Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', padding: 24 },
  title: { color: '#fff', fontSize: 42, fontWeight: '900', textAlign: 'center', letterSpacing: 6 },
  subtitle: { color: '#666', fontSize: 14, textAlign: 'center', marginBottom: 48, letterSpacing: 2 },
  input: { backgroundColor: '#111', color: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, fontSize: 16 },
  button: { backgroundColor: '#FF5733', borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  toggle: { color: '#666', textAlign: 'center', marginTop: 16 }
})