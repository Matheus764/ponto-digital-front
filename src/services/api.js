import axios from 'axios'
import { getToken, clearAuth } from './auth'


const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
    headers: { 'Content-Type': 'application/json' },
})


// Anexa Bearer token
api.interceptors.request.use((config) => {
    const token = getToken()
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})


// Lida com 401
api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err?.response?.status === 401) {
            clearAuth()
            // opcional: redirecionar para /login
            // window.location.href = '/login'
        }
        return Promise.reject(err)
    }
)


export default api