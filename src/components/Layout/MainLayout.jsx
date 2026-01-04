import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import './MainLayout.css';

/**
 * 主布局组件
 * REQ-UI-004: One-Screen Dashboard 布局
 */
export default function MainLayout() {
    return (
        <div className="main-layout">
            <Navbar />
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}
