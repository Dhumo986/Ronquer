import { useEffect } from 'react'
import { useRouter } from 'expo-router'
import { useAuthStore } from '../store/authStore'
import { View, ActivityIndicator } from 'react-native'

export default function Index() {
  const router = useRouter()
  const token = useAuthStore((s) => s.token)

  useEffect(() => {
    if (token) {
      router.replace('/map')
    } else {
      router.replace('/login')
    }
  }, [token])

  return (
    <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color="#fff" />
    </View>
  )
}