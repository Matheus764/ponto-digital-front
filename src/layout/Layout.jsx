import Topbar from './Topbar'
import Sidebar from './Sidebar'
import '../styles/Layout.css'


export default function Layout({ children }) {
    return (
        <div className="layout">
            <Topbar />
            <div className="layout-body">
                <Sidebar />
                <main className="layout-main">{children}</main>
            </div>
        </div>
    )
}