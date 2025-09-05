import api from './api'
import { getToken } from './auth'

function authHeader() {
  const token = getToken()
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
}

export async function listarUsuarios() {
  const { data } = await api.get('/usuarios', authHeader())
  return data
}
export async function buscarUsuario(id) {
  const { data } = await api.get(`/usuarios/${id}`, authHeader())
  return data
}

export async function criarUsuario(payload) {
  const { data } = await api.post('/usuarios', payload, authHeader())
  return data
}

export async function atualizarUsuario(id, payload) {
  const { data } = await api.put(`/usuarios/${id}`, payload, authHeader())
  return data
}

export async function excluirUsuario(id) {
  return await api.delete(`/usuarios/${id}`, authHeader())
}
