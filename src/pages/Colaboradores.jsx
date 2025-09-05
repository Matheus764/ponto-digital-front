import { useEffect, useMemo, useRef, useState } from "react"
import {
    Edit3, Trash2, CheckCircle2, Plus, Search, X,
    RefreshCw, Image as ImageIcon, Loader2
} from "lucide-react"
import * as colaboradoresApi from "../services/colaboradores"
import { buscarCep } from "../services/viacep"
import "../styles/Colaboradores.css"

function Modal({ open, onClose, children, title, subtitle }) {
    if (!open) return null
    return (
        <div className="modal-backdrop" onMouseDown={onClose}>
            <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
                <div className="modal-head">
                    <div>
                        <h3>{title}</h3>
                        {subtitle && <p className="modal-sub">{subtitle}</p>}
                    </div>
                    <button className="btn-icon ghost" onClick={onClose}><X size={18} /></button>
                </div>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    )
}

function useDebounced(value, delay = 300) {
    const [v, setV] = useState(value)
    useEffect(() => {
        const id = setTimeout(() => setV(value), delay)
        return () => clearTimeout(id)
    }, [value])
    return v
}

async function resizeImage(file, maxSize = 512, quality = 0.8) {
    const reader = new FileReader()
    const result = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
    })

    const img = new Image()
    await new Promise((res, rej) => {
        img.onload = res
        img.onerror = rej
        img.src = result
    })

    const canvas = document.createElement("canvas")
    const scale = Math.min(maxSize / img.width, maxSize / img.height, 1)
    canvas.width = img.width * scale
    canvas.height = img.height * scale
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/jpeg", quality)
}

export default function Colaboradores() {
    const [dados, setDados] = useState([])
    const [filtro, setFiltro] = useState("")
    const [modalAberto, setModalAberto] = useState(false)
    const [form, setForm] = useState({
        nome: "", cpf: "", email: "", telefone: "", dataNascimento: "",
        cargo: "", cargaHoraria: "", salario: "",
        rua: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "", cep: "",
        ativo: true, fotoBase64: "", codMunicipio: ""
    })
    const [editando, setEditando] = useState(null)
    const [carregando, setCarregando] = useState(false)
    const [salvando, setSalvando] = useState(false)
    const fileRef = useRef(null)
    const debounced = useDebounced(filtro)

    useEffect(() => {
        carregar()
    }, [])

    async function carregar() {
        setCarregando(true)
        try {
            const res = await colaboradoresApi.listar()
            setDados(res || [])
        } catch (err) {
            console.error('Erro ao carregar colaboradores:', err)
            alert(err?.response?.data?.message || 'Erro ao carregar colaboradores.')
        } finally {
            setCarregando(false)
        }
    }

    const filtrados = useMemo(() => {
        const q = debounced.toLowerCase().trim()
        return dados.filter(c =>
            c.nome.toLowerCase().includes(q) ||
            c.cargo.toLowerCase().includes(q)
        )
    }, [dados, debounced])

    function abrirNovo() {
        setEditando(null)
        setForm({
            nome: "", cpf: "", email: "", telefone: "", dataNascimento: "",
            cargo: "", cargaHoraria: "", salario: "",
            rua: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "", cep: "",
            ativo: true, fotoBase64: "", codMunicipio: ""
        })
        setModalAberto(true)
    }

    function editar(col) {
    setEditando(col)
    setForm({
        nome: col.nome || "",
        cpf: col.cpf || "",
        email: col.email || "",
        telefone: col.telefone || "",
        dataNascimento: col.dataNascimento || "",
        cargo: col.cargo || "",
        cargaHoraria: col.cargaHoraria || "",
        salario: col.salario || "",
        rua: col.rua || "",
        numero: col.numero || "",
        complemento: col.complemento || "",
        bairro: col.bairro || "",
        cidade: col.cidade || "",
        estado: col.estado || "",
        cep: col.cep || "",
        ativo: col.ativo ?? true, // mantém booleano
        fotoBase64: col.fotoBase64 || "",
        codMunicipio: col.codMunicipio || ""
    })
    setModalAberto(true)
}


    async function salvar(e) {
        e.preventDefault()
        setSalvando(true)
        try {
            if (editando) await colaboradoresApi.atualizar(editando.id, form)
            else await colaboradoresApi.criar(form)
            setModalAberto(false)
            carregar()
        } catch {
            alert("Erro ao salvar")
        } finally {
            setSalvando(false)
        }
    }

    async function excluir(col) {
        if (!confirm(`Excluir colaborador ${col.nome}?`)) return
        await colaboradoresApi.excluir(col.id)
        carregar()
    }

    async function tratarImagem(e) {
        const file = e.target.files[0]
        if (file) {
            const img = await resizeImage(file)
            setForm(f => ({ ...f, fotoBase64: img }))
        }
    }

    // 🔍 Busca de endereço automática via CEP
    useEffect(() => {
        const cep = form.cep.replace(/\D/g, '')
        if (cep.length === 8) {
            buscarEndereco()
        }
    }, [form.cep])

    async function buscarEndereco() {
        try {
            const res = await buscarCep(form.cep)
            setForm(f => ({
                ...f,
                rua: res.rua,
                bairro: res.bairro,
                cidade: res.cidade,
                estado: res.estado,
                codMunicipio: res.codMunicipio
            }))
        } catch (err) {
            console.warn("Erro ao buscar CEP:", err.message)
        }
    }

    return (
        <main className="content users-page">
            <div className="header-row">
                <div>
                    <h2>Colaboradores</h2>
                    <p className="muted">{filtrados.length} registros</p>
                </div>
                <div className="actions">
                    <div className="search">
                        <Search size={16} />
                        <input placeholder="Buscar por nome ou cargo" value={filtro} onChange={e => setFiltro(e.target.value)} />
                        {filtro && <button className="btn-icon ghost" onClick={() => setFiltro("")}><X size={16} /></button>}
                    </div>
                    <button className="btn ghost" onClick={carregar}><RefreshCw size={16} /> Atualizar</button>
                    <button className="btn primary" onClick={abrirNovo}><Plus size={16} /> Novo</button>
                </div>
            </div>

            <div className="card table-card">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Colaborador</th>
                            <th>CPF</th>
                            <th>Cargo</th>
                            <th>Status</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {filtrados.map(c => (
                            <tr key={c.id}>
                                <td className="id-col">#{c.id}</td>
                                <td className="user-col">
                                    <div className="user-cell">
                                        <div className="avatar" style={{ backgroundImage: `url(${c.fotoBase64?.startsWith("data:image") ? c.fotoBase64 : `data:image/jpeg;base64,${c.fotoBase64}`})` }}>
                                            {!c.fotoBase64 && <ImageIcon size={20} />}
                                        </div>
                                        <div>
                                            <div className="user-name">{c.nome}</div>
                                            <div className="user-sub muted">{c.cidade}, {c.estado}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>{c.cpf}</td>
                                <td>{c.cargo}</td>
                                <td><span className={`badge ${c.ativo ? "ok" : "warn"}`}>{c.ativo ? "Ativo" : "Inativo"}</span></td>
                                <td className="actions-col">
                                    <button className="btn-icon" onClick={() => editar(c)}><Edit3 size={16} /></button>
                                    <button className="btn-icon danger" onClick={() => excluir(c)}><Trash2 size={16} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal open={modalAberto} onClose={() => !salvando && setModalAberto(false)} title={editando ? "Editar Colaborador" : "Novo Colaborador"}>
                <form onSubmit={salvar} className="form-grid">
                    <div className="avatar-zone">
                        <div className="avatar big" style={{ backgroundImage: `url(${form.fotoBase64?.startsWith("data:image") ? form.fotoBase64 : `data:image/jpeg;base64,${form.fotoBase64}`})` }}>
                            {!form.fotoBase64 && <ImageIcon size={26} />}
                        </div>
                        <div className="avatar-actions">
                            <label className="btn ghost">
                                <input type="file" hidden ref={fileRef} accept="image/*" onChange={tratarImagem} />
                                <ImageIcon size={16} /> Foto
                            </label>
                            {form.fotoBase64 && <button type="button" className="btn ghost" onClick={() => setForm(f => ({ ...f, fotoBase64: "" }))}><X size={16} /> Remover</button>}
                        </div>
                    </div>

                    <div className="field"><label>Nome</label><input className="input" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} required /></div>
                    <div className="field"><label>CPF</label><input className="input" value={form.cpf} onChange={e => setForm({ ...form, cpf: e.target.value })} required /></div>
                    <div className="field"><label>Email</label><input className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                    <div className="field"><label>Telefone</label><input className="input" value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} /></div>
                    <div className="field"><label>Data de Nascimento</label><input className="input" type="date" value={form.dataNascimento} onChange={e => setForm({ ...form, dataNascimento: e.target.value })} /></div>

                    <div className="field"><label>Cargo</label><input className="input" value={form.cargo} onChange={e => setForm({ ...form, cargo: e.target.value })} /></div>
                    <div className="field"><label>Carga Horária</label><input className="input" value={form.cargaHoraria} onChange={e => setForm({ ...form, cargaHoraria: e.target.value })} /></div>
                    <div className="field"><label>Salário</label><input className="input" value={form.salario} onChange={e => setForm({ ...form, salario: e.target.value })} /></div>

                    <div className="field"><label>CEP</label><input className="input" value={form.cep} onChange={e => setForm({ ...form, cep: e.target.value })} /></div>
                    <div className="field"><label>Rua</label><input className="input" value={form.rua} onChange={e => setForm({ ...form, rua: e.target.value })} /></div>
                    <div className="field"><label>Número</label><input className="input" value={form.numero} onChange={e => setForm({ ...form, numero: e.target.value })} /></div>
                    <div className="field"><label>Complemento</label><input className="input" value={form.complemento} onChange={e => setForm({ ...form, complemento: e.target.value })} /></div>
                    <div className="field"><label>Bairro</label><input className="input" value={form.bairro} onChange={e => setForm({ ...form, bairro: e.target.value })} /></div>
                    <div className="field"><label>Cidade</label><input className="input" value={form.cidade} onChange={e => setForm({ ...form, cidade: e.target.value })} /></div>
                    <div className="field"><label>Estado</label><input className="input" value={form.estado} onChange={e => setForm({ ...form, estado: e.target.value })} /></div>

                    {/* Campo oculto para codMunicipio */}
                    <input type="hidden" value={form.codMunicipio} />

                    <div className="field inline">
                        <label>Status</label>
                        <label className="switch">
                            <input type="checkbox" checked={form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked })} />
                            <span />
                        </label>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn ghost" onClick={() => setModalAberto(false)} disabled={salvando}>Cancelar</button>
                        <button className="btn primary" disabled={salvando}>
                            {salvando ? <Loader2 size={16} className="spin" /> : <CheckCircle2 size={16} />}
                            {editando ? "Salvar" : "Cadastrar"}
                        </button>
                    </div>
                </form>
            </Modal>
        </main>
    )
}
