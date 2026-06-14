import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, LogIn, GraduationCap, BookOpen, ShieldCheck, Mail, AlertCircle, X, ChevronRight } from 'lucide-react';
import { authApi } from '../../api';
import useAuthStore from '../../store/authStore';
import { ROLES } from '../../lib/constants';
import { Toaster, toast } from 'sonner';

const roleRedirect = { [ROLES.STUDENT]: '/student', [ROLES.FACULTY]: '/faculty', [ROLES.ADMIN]: '/admin' };

const roleOptions = [
  { value: 'STUDENT', label: 'Student', icon: GraduationCap },
  { value: 'FACULTY', label: 'Faculty', icon: BookOpen },
  { value: 'ADMIN', label: 'Admin', icon: ShieldCheck },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorPopup, setErrorPopup] = useState(null);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  useEffect(() => {
    if (!errorPopup) return;
    const timer = setTimeout(() => setErrorPopup(null), 5000);
    return () => clearTimeout(timer);
  }, [errorPopup]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      const { user, accessToken, refreshToken } = res.data;
      if (user.role !== role) {
        setErrorPopup(`This account is registered as ${user.role}. Please select the correct role.`);
        setLoading(false);
        return;
      }
      setAuth(user, { accessToken, refreshToken });
      toast.success('Login successful!');
      navigate(roleRedirect[user.role] || '/student');
    } catch (err) {
      const status = err.response?.status;
      const detail = err.response?.data?.detail || err.response?.data?.message;
      if (status === 401) {
        setErrorPopup(detail || 'Wrong credentials! Please check your email and password.');
      } else if (status === 403) {
        setErrorPopup(detail || 'Your account has been deactivated. Contact admin.');
      } else if (!err.response) {
        setErrorPopup('Unable to connect to server. Please check your internet connection.');
      } else {
        setErrorPopup(detail || 'Login failed. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '14px 16px 14px 40px', borderRadius: '12px',
    border: '1px solid var(--border)', background: 'var(--background)',
    color: 'var(--foreground)', fontSize: '15px', outline: 'none',
    transition: 'all 0.2s ease',
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <Toaster position="top-right" richColors />
      
      {/* Left Panel (Branding) */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        background: 'linear-gradient(135deg, rgba(15,23,42,0.85) 0%, rgba(30,41,59,0.9) 100%), url("/cimdrbg.png") center/cover no-repeat', 
        color: '#fff', padding: '3rem 4rem', position: 'relative', overflow: 'hidden'
      }}>
        {/* Background decorative elements */}
        <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(29,78,216,0.15) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-20%', left: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', borderRadius: '50%' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', zIndex: 1 }}>
          <div style={{
            background: '#fff', width: '44px', height: '44px',
            borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            overflow: 'hidden'
          }}>
            <img src="/logo.jpg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>CIMDR ERP</span>
        </div>

        <div style={{ zIndex: 1, maxWidth: '520px', marginTop: 'auto', marginBottom: 'auto' }}>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1.5rem', letterSpacing: '-0.03em' }}
          >
            Manage Your <span style={{ color: '#60a5fa' }}>Academic</span> Journey.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            style={{ fontSize: '1.25rem', color: '#94a3b8', lineHeight: 1.6 }}
          >
            A unified, intelligent platform for students, faculty, and administrators. Track assignments, monitor attendance, and streamline operations.
          </motion.p>
        </div>

        <div style={{ zIndex: 1, color: '#64748b', fontSize: '0.9rem' }}>
          &copy; {new Date().getFullYear()} CIMDR. All rights reserved.
        </div>
      </div>

      {/* Right Panel (Form) */}
      <div style={{
        flex: 1, background: 'var(--card)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '2rem', position: 'relative'
      }}>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{ width: '100%', maxWidth: '440px' }}
        >
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--foreground)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
              Welcome back
            </h2>
            <p style={{ color: 'var(--muted-fg)', fontSize: '1.05rem' }}>Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.75rem' }}>
                Login as
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--background)', borderRadius: '14px', padding: '6px', border: '1px solid var(--border)' }}>
                {roleOptions.map((opt) => {
                  const isActive = role === opt.value;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.value} type="button" onClick={() => setRole(opt.value)}
                      style={{
                        flex: 1, padding: '10px 8px', borderRadius: '10px',
                        border: 'none', cursor: 'pointer',
                        background: isActive ? 'var(--primary)' : 'transparent',
                        color: isActive ? '#fff' : 'var(--muted-fg)',
                        fontSize: '0.9rem', fontWeight: isActive ? 600 : 500,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                        transition: 'all 0.2s ease', boxShadow: isActive ? '0 4px 12px rgba(29,78,216,0.3)' : 'none'
                      }}
                    >
                      <Icon size={16} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.5rem' }}>
                Email address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-fg)' }} />
                <input 
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)} 
                  placeholder="name@cimdr.ac.in" 
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--foreground)' }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
                  Forgot password?
                </Link>
              </div>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '4px' }}>
                   {/* Using small dots to simulate password icon like a lock without adding another import */}
                   <ShieldCheck size={18} color="var(--muted-fg)" />
                </div>
                <input 
                  type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} 
                  placeholder="••••••••" 
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: 'var(--muted-fg)', cursor: 'pointer', padding: 0
                }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {errorPopup && (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -10, height: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{
                    display: 'flex', alignItems: 'flex-start', gap: '12px',
                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: '12px', padding: '14px'
                  }}>
                    <AlertCircle size={20} style={{ color: '#ef4444', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: '#b91c1c' }}>Login Failed</p>
                      <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: '#dc2626' }}>{errorPopup}</p>
                    </div>
                    <button type="button" onClick={() => setErrorPopup(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}>
                      <X size={16} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit" disabled={loading} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              style={{
                width: '100%', padding: '14px', borderRadius: '12px', border: 'none',
                background: '#1d4ed8', color: '#fff', fontSize: '1rem', fontWeight: 600,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer', marginTop: '0.5rem',
                boxShadow: '0 4px 12px rgba(29,78,216,0.3)', transition: 'all 0.2s'
              }}
            >
              {loading ? 'Signing in...' : 'Sign In'} <ChevronRight size={18} />
            </motion.button>
            
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <span style={{ fontSize: '0.95rem', color: 'var(--muted-fg)' }}>Don't have an account? </span>
              <Link to="/register" style={{ fontSize: '0.95rem', color: '#1d4ed8', fontWeight: 600, textDecoration: 'none' }}>
                Register here
              </Link>
            </div>
          </form>
        </motion.div>
      </div>

      {/* Responsive adjustments - simple media query handling via inline style logic is tricky, 
          so we let index.css handle global if needed, but since it's inline we use flex-wrap logic implicitly 
          by hiding left panel on small screens. For brevity, assuming desktop first view as per standard split screens. */}
    </div>
  );
}
