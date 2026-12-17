import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import PatientProfile from './pages/PatientProfile.jsx';
import DoctorPatients from './pages/DoctorPatients.jsx';
import DoctorAvailability from './pages/DoctorAvailability.jsx';
import DoctorAppointments from './pages/DoctorAppointments.jsx';
import DoctorSection from './pages/DoctorSection.jsx';
import Navbar from './components/Navbar.jsx'; import Footer from './components/Footer.jsx'; import AIAssistant from './components/AIAssistant.jsx'; import AuthModal from './components/AuthModal.jsx';
import Landing from './pages/Landing.jsx'; import Search from './pages/Search.jsx'; import DoctorProfile from './pages/DoctorProfile.jsx'; import Info from './pages/Info.jsx';
import { Login, Register, AdminLogin } from './pages/AuthPages.jsx'; import Dashboard from './pages/Dashboard.jsx'; import RegisterClinic from './pages/RegisterClinic.jsx';
import ClinicDashboard from './pages/ClinicDashboard.jsx'; import DoctorDashboard from './pages/DoctorDashboard.jsx'; import AdminDashboard from './pages/AdminDashboard.jsx'; import { useAuth } from './auth.jsx';
const Guard = ({ role, children }) => {
  const { user, loading } = useAuth();

  if (loading) return null;

  const loginRoutes = {
    patient: '/login',
    clinic: '/clinic-login',
    doctor: '/doctor-login',
    admin: '/login'
  };

  return user?.role === role
    ? children
    : <Navigate to={loginRoutes[role] || '/login'} replace />;
};
const AUTH = {
  '/login': <Login />,
  '/register': <Register />,
  '/clinic-login': <Login clinic />,
  '/doctor-login': <Login doctor />,
  '/register-clinic': <RegisterClinic />,
  '/admin-login': <AdminLogin />
};

export default function App() {
  const location = useLocation();
  const popup = AUTH[location.pathname];
  const isAuthPopup = Boolean(popup);

  const previousPath = useRef(location.pathname);

  useEffect(() => {
    const wasAuthPopup = Boolean(AUTH[previousPath.current]);

    // Don't reset scroll when opening or closing an auth popup.
    if (!isAuthPopup && !wasAuthPopup) {
      window.scrollTo(0, 0);
    }

    previousPath.current = location.pathname;
  }, [location.pathname, isAuthPopup]);

  // While a popup is open, keep rendering the page it was opened from.
  const page = popup
    ? (location.state?.bg || { pathname: '/' })
    : location;

  return (
  <div
  className={
    page.pathname.startsWith('/doctor')
      ? 'min-h-screen bg-gradient-to-b from-[#8fd0ff] via-sky-100 to-white'
      : page.pathname === '/search' || page.pathname.startsWith('/doctors/')
  ? 'min-h-screen bg-gradient-to-b from-[#8fd0ff] via-sky-100 to-white'
        : ''
  }
>
    <Navbar />

    <main className={`min-h-[70vh] ${page.pathname === '/' || page.pathname === '/info/contact' ? '' : 'pt-24'}`}>
        <Routes location={page}>
          <Route path="/" element={<Landing />} />
          <Route path="/search" element={<Search />} />
          <Route path="/doctors/:id" element={<DoctorProfile />} />
          <Route path="/dashboard" element={<Guard role="patient"><Dashboard /></Guard>} />
          <Route
             path="/patient/profile"
             element={
                <Guard role="patient">
                <PatientProfile />
                </Guard>
             }
          />
          <Route path="/clinic/*" element={<Guard role="clinic"><ClinicDashboard /></Guard>} />
          <Route path="/doctor" element={<Guard role="doctor"><DoctorDashboard /></Guard>} />
          <Route path="/doctor/appointments" element={<Guard role="doctor"><DoctorAppointments /></Guard>} />
          <Route path="/doctor/availability" element={<Guard role="doctor"><DoctorAvailability /></Guard>} />
          <Route path="/doctor/patients" element={<Guard role="doctor"><DoctorPatients /></Guard>} />
          <Route path="/doctor/profile" element={<Guard role="doctor"><DoctorSection /></Guard>} />
          <Route path="/admin/*" element={<Guard role="admin"><AdminDashboard /></Guard>} />
          <Route path="/info/:slug" element={<Info />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      <Footer />
      <AIAssistant />

      {popup && <AuthModal>{popup}</AuthModal>}
    </div>
  );
}
