import '../styles/Sidebar.css'
import { FaHome, FaSignOutAlt, FaUsers } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { logout, getUser } from '../services/auth'

export default function Sidebar() {
  const nav = useNavigate()
  const user = getUser()

  function handleLogout() {
    logout()
    nav('/login')
  }

  return (
    <aside className="sidebar">
      <nav>
        <ul>
          <li onClick={() => nav('/')}> <FaHome /> <span>Início</span> </li>
          <li onClick={() => nav('/usuarios')}> <FaUsers /> <span>Usuários</span> </li>
          <li onClick={() => nav('/colaboradores')}> <FaUsers /> <span>Colaboradores</span> </li>
          <li onClick={handleLogout} className="logout"> <FaSignOutAlt /> <span>Sair</span> </li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">{user?.nome || 'Usuário'}</div>
        <div className="version">v1.0.0</div>
      </div>
    </aside>
  )
}
