// src/services/viacep.js
import axios from 'axios'

export async function buscarCep(cep) {
  const cepLimpo = cep.replace(/\D/g, '') // remove caracteres não numéricos

  if (cepLimpo.length !== 8) {
    throw new Error('CEP inválido')
  }

  try {
    const { data } = await axios.get(`https://viacep.com.br/ws/${cepLimpo}/json/`)
    if (data.erro) throw new Error('CEP não encontrado')

    return {
      rua: data.logradouro,
      bairro: data.bairro,
      cidade: data.localidade,
      estado: data.uf,
      codMunicipio: data.ibge, // pode ser usado para integração com backend
    }
  } catch (err) {
    throw new Error('Erro ao buscar CEP')
  }
}
