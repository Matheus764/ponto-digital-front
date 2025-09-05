// src/services/colaboradores.js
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

export async function listar() {
  const { data } = await api.get('/colaboradores')
  return data
}

export async function criar(payload) {
  const { data } = await api.post('/colaboradores', payload)
  return data
}

export async function atualizar(id, payload) {
  const { data } = await api.put(`/colaboradores/${id}`, payload)
  return data
}

export async function excluir(id) {
  return await api.delete(`/colaboradores/${id}`)
}
