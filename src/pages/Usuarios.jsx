import { useEffect, useMemo, useState, useRef } from 'react'
import * as usuariosApi from '../services/usuarios'
import '../styles/Usuarios.css'
import { Edit3, Trash2, CheckCircle2, Plus, Search, X, RefreshCw, Image as ImageIcon, Loader2 } from 'lucide-react'

/** Util: debounce simples */
function useDebouncedValue(value, delay = 300) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setV(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return v
}

/** Util: redimensiona/comprime imagem para evitar base64 gigante */
async function fileToDataUrlResized(file, maxSize = 512, quality = 0.82) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
  const img = await new Promise((resolve, reject) => {
    const i = new Image()
    i.onload = () => resolve(i)
    i.onerror = reject
    i.src = dataUrl
  })
  const canvas = document.createElement('canvas')
  const scale = Math.min(maxSize / img.width, maxSize / img.height, 1)
  const w = Math.round(img.width * scale)
  const h = Math.round(img.height * scale)
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, w, h)
  return canvas.toDataURL('image/jpeg', quality) // compressão eficiente
}

/** Modal genérica */
function Modal({ open, onClose, children, title, subtitle }) {
  if (!open) return null
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <h3>{title}</h3>
            {subtitle && <p className="modal-sub">{subtitle}</p>}
          </div>
          <button className="btn-icon ghost" onClick={onClose} aria-label="Fechar"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

export default function Usuarios() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  // busca
  const [filtro, setFiltro] = useState('')
  const filtroDebounced = useDebouncedValue(filtro, 300)

  // modal & form
  const [openModal, setOpenModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const isEdit = useMemo(() => !!editing, [editing])
  const [form, setForm] = useState({
    nome: '', email: '', senha: '', grupo: 'USUARIO', ativo: true, fotoBase64: ''
  })
  const fileInputRef = useRef(null)

  async function fetchData() {
    setLoading(true); setError('')
    try {
      const data = await usuariosApi.listarUsuarios()
      setRows(data || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Erro ao carregar usuários')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [refreshKey])

  // filtro client-side
  const filtered = useMemo(() => {
    const q = (filtroDebounced || '').trim().toLowerCase()
    if (!q) return rows
    return rows.filter((u) =>
      (u.nome || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.grupo || '').toLowerCase().includes(q)
    )
  }, [rows, filtroDebounced])

  function openCreate() {
    setEditing(null)
    setForm({ nome: '', email: '', senha: '', grupo: 'USUARIO', ativo: true, fotoBase64: '' })
    setOpenModal(true)
  }

  function openEdit(row) {
    setEditing(row)
    setForm({
      nome: row.nome,
      email: row.email,
      senha: '',
      grupo: row.grupo,
      ativo: !!row.ativo,
      fotoBase64: row.fotoBase64 || ''
    })
    setOpenModal(true)
  }

  function closeModal() {
    setOpenModal(false)
    setEditing(null)
    setForm({ nome: '', email: '', senha: '', grupo: 'USUARIO', ativo: true, fotoBase64: '' })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function onSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      if (isEdit) {
        await usuariosApi.atualizarUsuario(editing.id, form)
      } else {
        await usuariosApi.criarUsuario(form)
      }
      closeModal()
      setRefreshKey((k) => k + 1)
    } catch (err) {
      alert(err?.response?.data?.message || 'Erro ao salvar usuário')
    } finally {
      setSaving(false)
    }
  }

  async function onDelete(row) {
    if (!confirm(`Excluir usuário "${row.nome}"?`)) return
    try {
      await usuariosApi.excluirUsuario(row.id)
      setRefreshKey((k) => k + 1)
    } catch (err) {
      alert(err?.response?.data?.message || 'Erro ao excluir usuário')
    }
  }

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await fileToDataUrlResized(file, 512, 0.82)
      setForm((f) => ({ ...f, fotoBase64: dataUrl }))
    } catch {
      alert('Falha ao processar imagem. Tente outro arquivo.')
    }
  }

  return (
    <main className="content users-page">
      <div className="header-row">
        <div>
          <h2>Usuários</h2>
          <p className="muted">{filtered.length} {filtered.length === 1 ? 'registro' : 'registros'}</p>
        </div>
        <div className="actions">
          <div className="search">
            <Search size={16} />
            <input
              placeholder="Buscar por nome, e-mail ou grupo"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            />
            {filtro && <button className="btn-icon ghost" onClick={() => setFiltro('')} aria-label="Limpar"><X size={16} /></button>}
          </div>
          <button className="btn ghost" onClick={() => setRefreshKey(k => k + 1)} title="Atualizar">
            <RefreshCw size={16} /> Atualizar
          </button>
          <button className="btn primary" onClick={openCreate}>
            <Plus size={16} /> Novo Usuário
          </button>
        </div>
      </div>

      {!!error && <div className="alert error">{error}</div>}

      {loading ? (
        <div className="card skeleton">
          <div className="sk-row" />
          <div className="sk-row" />
          <div className="sk-row" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card empty">
          <ImageIcon size={36} />
          <h4>Nenhum usuário encontrado</h4>
          <p className="muted">Tente ajustar o filtro ou cadastre um novo usuário.</p>
          <button className="btn primary" onClick={openCreate}><Plus size={16} /> Cadastrar</button>
        </div>
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuário</th>
                <th>Email</th>
                <th>Grupo</th>
                <th>Status</th>
                <th style={{ width: 120 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="id-col">#{u.id}</td>
                  <td className="user-col">
                    <div className="user-cell">
                      <div
                        className="avatar"
                        style={{
                          backgroundImage: `url(${u.fotoBase64?.startsWith('data:image')
                            ? u.fotoBase64
                            : `data:image/jpeg;base64,${u.fotoBase64 || ''}`
                            })`
                        }}
                      />

                      <div>
                        <div className="user-name">{u.nome}</div>
                        <div className="user-sub muted">Criado em {new Date(u.criadoEm || u.criado_em || Date.now()).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td><span className={`badge ${u.grupo?.toLowerCase()}`}>{u.grupo}</span></td>
                  <td><span className={`badge ${u.ativo ? 'ok' : 'warn'}`}>{u.ativo ? 'Ativo' : 'Inativo'}</span></td>
                  <td className="actions-col">
                    <button className="btn-icon" title="Editar" onClick={() => openEdit(u)}><Edit3 size={16} /></button>
                    <button className="btn-icon danger" title="Excluir" onClick={() => onDelete(u)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL */}
      <Modal
        open={openModal}
        onClose={saving ? () => { } : closeModal}
        title={isEdit ? 'Editar Usuário' : 'Novo Usuário'}
        subtitle="Preencha os dados abaixo. A imagem é opcional e será comprimida automaticamente."
      >
        <form onSubmit={onSubmit} className="form-grid" autoComplete="off">
          <div className="avatar-zone">
            <div
              className="avatar big"
              style={{
                backgroundImage: `url(${form.fotoBase64?.startsWith('data:image')
                    ? form.fotoBase64
                    : `data:image/jpeg;base64,${form.fotoBase64 || ''}`
                  })`
              }}
            >

              {!form.fotoBase64 && <ImageIcon size={26} />}
            </div>
            <div className="avatar-actions">
              <label className="btn ghost">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleFile}
                />
                <ImageIcon size={16} /> Carregar foto
              </label>
              {form.fotoBase64 && (
                <button type="button" className="btn ghost" onClick={() => setForm(f => ({ ...f, fotoBase64: '' }))}>
                  <X size={16} /> Remover
                </button>
              )}
            </div>
          </div>

          <div className="field">
            <label>Nome</label>
            <input className="input" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
          </div>

          <div className="field">
            <label>Email</label>
            <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>

          <div className="field">
            <label>Senha {isEdit && <span className="hint">(deixe em branco para manter)</span>}</label>
            <input className="input" type="password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} {...(isEdit ? {} : { required: true })} />
          </div>

          <div className="field">
            <label>Grupo</label>
            <select className="input" value={form.grupo} onChange={(e) => setForm({ ...form, grupo: e.target.value })}>
              <option value="ADMIN">Administrador</option>
              <option value="GERENTE">Gerente</option>
              <option value="USUARIO">Usuário</option>
            </select>
          </div>

          <div className="field inline">
            <label>Status</label>
            <label className="switch">
              <input type="checkbox" checked={form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked })} />
              <span />
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={closeModal} disabled={saving}>Cancelar</button>
            <button type="submit" className="btn primary" disabled={saving}>
              {saving ? <Loader2 size={16} className="spin" /> : <CheckCircle2 size={16} />}
              {isEdit ? 'Salvar' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  )
}
