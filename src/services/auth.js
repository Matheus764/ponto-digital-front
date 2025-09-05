import api from './api'
import { saveItem, getItem, removeItem } from '../utils/storage'


const TOKEN_KEY = 'token'
const USER_KEY = 'user'


export async function login(email, senha) {
    const { data } = await api.post('/auth/login', { email, senha })
    // API retorna: { token, nome, email, grupo }
    saveItem(TOKEN_KEY, data.token)
    saveItem(USER_KEY, JSON.stringify({ nome: data.nome, email: data.email, grupo: data.grupo }))
    return data
}


export function logout() {
    clearAuth()
}


export function clearAuth() {
    removeItem(TOKEN_KEY)
    removeItem(USER_KEY)
}


export function getToken() {
    return getItem(TOKEN_KEY)
}


export function getUser() {
    const u = getItem(USER_KEY)
    try { return u ? JSON.parse(u) : null } catch { return null }
}


export function isAuthenticated() {
    return !!getToken()
}