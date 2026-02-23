import axios from 'axios'

// Replace with your Codespaces backend URL when running
const BASE_URL = 'http://localhost:3000'

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
})