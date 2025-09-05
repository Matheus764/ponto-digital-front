import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { login, isAuthenticated } from '../services/auth'
import '../styles/Login.css'

export default function Login() {
    const nav = useNavigate()
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [loading, setLoading] = useState(false)
    const [erro, setErro] = useState('')

    useEffect(() => {
        if (isAuthenticated()) {
            nav('/')
        }
    }, [nav])

    async function onSubmit(e) {
        e.preventDefault()
        setErro('')
        setLoading(true)
        try {
            await login(email, senha)
            nav('/')
        } catch (err) {
            const msg = err?.response?.data?.message || 'Usuário ou senha inválidos.'
            setErro(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="login-container">
            <form className="login-card" onSubmit={onSubmit}>
                <h1>Ponto Auto Peças</h1>
                <p className="subtitle">Acesse sua conta</p>

                {!!erro && <div className="error">{erro}</div>}

                <label>E-mail</label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    required
                />

                <label>Senha</label>
                <input
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="••••••"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Entrando…' : 'Entrar'}
                </button>
            </form>
        </div>
    )
}
