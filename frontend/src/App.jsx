import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx'; import Footer from './components/Footer.jsx'; import AIAssistant from './components/AIAssistant.jsx';
import Landing from './pages/Landing.jsx'; import Search from './pages/Search.jsx'; import DoctorProfile from './pages/DoctorProfile.jsx';
import { Login, Register } from './pages/AuthPages.jsx'; import Dashboard from './pages/Dashboard.jsx'; import RegisterClinic from './pages/RegisterClinic.jsx';
import Info from './pages/Info.jsx'; import ClinicDashboard from './pages/ClinicDashboard.jsx'; import AdminDashboard from './pages/AdminDashboard.jsx'; import { useAuth } from './auth.jsx';
const AUTH = ['/login', '/register', '/clinic-login', '/register-clinic'];
const Guard = ({ role, children }) => { const { user, loading } = useAuth(); if (loading) return null; return user?.role === role ? children : <Navigate to={role === 'clinic' ? '/clinic-login' : '/login'} />; };
export default function App() {
  const { pathname } = useLocation();
  const isContactPage = pathname === '/info/contact';

  useEffect(() => {
    document.body.classList.toggle('sky', isContactPage);
    document.body.classList.toggle('sky-fixed', isContactPage);
    return () => {
      document.body.classList.remove('sky', 'sky-fixed');
    };
  }, [isContactPage]);

  // React Router keeps the previous scroll position when navigating between routes.
  // Reset it whenever the page changes so footer links open at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return (<><Navbar /><main className={`min-h-[70vh] ${pathname === '/' ? '' : isContactPage ? 'pt-16' : 'pt-24'} ${AUTH.includes(pathname) ? 'sky sky-fixed' : ''}`}><Routes>
    <Route path="/" element={<Landing />} /><Route path="/search" element={<Search />} /><Route path="/doctors/:id" element={<DoctorProfile />} />
    <Route path="/login" element={<Login />} /><Route path="/clinic-login" element={<Login clinic />} /><Route path="/register" element={<Register />} /><Route path="/register-clinic" element={<RegisterClinic />} />
    <Route path="/dashboard" element={<Guard role="patient"><Dashboard /></Guard>} />
    <Route path="/clinic" element={<Guard role="clinic"><ClinicDashboard /></Guard>} />
    <Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
    <Route path="/info/:slug" element={<Info />} /><Route path="*" element={<Navigate to="/" />} />
  </Routes></main><Footer /><AIAssistant /></>);
}
