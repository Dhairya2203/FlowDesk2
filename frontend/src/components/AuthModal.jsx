import { useEffect } from 'react'; import { useLocation, useNavigate } from 'react-router-dom'; import { X } from 'lucide-react';
// Popup shell for login / sign up / clinic login / register clinic. Closing returns to the page underneath.
export default function AuthModal({ children }) {
  const loc = useLocation(); const nav = useNavigate(); const wide = loc.pathname === '/register-clinic';
  const close = () => nav(loc.state?.bg ? loc.state.bg.pathname + (loc.state.bg.search || '') : '/', { replace: true });
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close(); const prev = document.body.style.overflow;
    document.addEventListener('keydown', onKey); document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [loc.pathname]);
  return (<div className="auth-modal-backdrop fixed inset-0 z-[3000] flex items-center justify-center bg-navy/25 p-4 backdrop-blur-md" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && close()}>
    <div className={`auth-modal-panel mirror w-full ${wide ? 'max-w-3xl overflow-hidden' : 'max-w-md'}`}>
      <button onClick={close} aria-label="Close" className="absolute right-4 top-4 z-10 rounded-full p-1.5 transition hover:bg-flow-blue hover:text-white"><X size={18} /></button>
      <div className={`max-h-[90vh] overflow-y-auto overflow-x-hidden p-6 pt-12 sm:p-8 sm:pt-12 ${wide ? 'clinic-register-scroll' : ''}`}><div key={loc.pathname} className="auth-view-transition">{children}</div></div>
    </div></div>);
}
