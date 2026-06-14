import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, UserPlus, GraduationCap, BookOpen, User, Mail, ShieldCheck, AlertCircle, X, ChevronRight, Phone } from 'lucide-react';
import { authApi } from '../../api';
import useAuthStore from '../../store/authStore';
import { Toaster, toast } from 'sonner';
import { ROLES } from '../../lib/constants';

const roleOptions = [
  { value: 'STUDENT', label: 'Student', icon: GraduationCap },
  { value: 'FACULTY', label: 'Faculty', icon: BookOpen },
];

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '', course: '', password: 'student123', confirmPassword: 'student123'
  });
  const [role, setRole] = useState('STUDENT');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorPopup, setErrorPopup] = useState(null);

  useEffect(() => {
    if (role === 'STUDENT') {
      setFormData(prev => ({ ...prev, password: 'student123', confirmPassword: 'student123' }));
    } else {
      setFormData(prev => ({ ...prev, password: 'faculty123', confirmPassword: 'faculty123' }));
    }
  }, [role]);

  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  useEffect(() => {
    if (!errorPopup) return;
    const timer = setTimeout(() => setErrorPopup(null), 5000);
    return () => clearTimeout(timer);
  }, [errorPopup]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Limit phone to 10 digits
    if (name === 'phone') {
      const onlyNums = value.replace(/[^0-9]/g, '');
      if (onlyNums.length <= 10) {
        setFormData({ ...formData, [name]: onlyNums });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password || !formData.phone) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (formData.phone.length !== 10) {
      setErrorPopup("Phone number must be exactly 10 digits");
      return;
    }
    if (role === 'STUDENT' && !formData.course) {
      setErrorPopup("Please select a course");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorPopup("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const username = formData.email.split('@')[0];
      const fullName = `${formData.firstName} ${formData.lastName}`.trim();

      const res = await authApi.register({
        fullName: fullName,
        username: username,
        email: formData.email,
        phone: formData.phone,
        courseCode: formData.course,
        password: formData.password,
        role: role
      });
      const { user, accessToken, refreshToken } = res.data;
      setAuth(user, { accessToken, refreshToken });
      toast.success('Registration successful! Your Student ID is ' + (user.studentId || 'generated'));
      navigate(role === 'STUDENT' ? '/student' : '/faculty');
    } catch (err) {
      const detail = err.response?.data?.detail || err.response?.data?.message;
      setErrorPopup(detail || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 14px 12px 36px', borderRadius: '10px',
    border: '1px solid var(--border)', background: 'var(--background)',
    color: 'var(--foreground)', fontSize: '14px', outline: 'none',
    transition: 'all 0.2s ease',
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <Toaster position="top-right" richColors />

      {/* Left Panel */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        background: 'linear-gradient(135deg, rgba(15,23,42,0.85) 0%, rgba(30,41,59,0.9) 100%), url("/cimdrbg.png") center/cover no-repeat',
        color: '#fff', padding: '3rem 4rem', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(29,78,216,0.15) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-20%', left: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', borderRadius: '50%' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', zIndex: 1 }}>
          <div style={{ 
            background: '#fff', width: '40px', height: '40px', 
            borderRadius: '10px', display: 'flex', alignItems: 'center', 
            justifyContent: 'center', overflow: 'hidden' 
          }}>
            <img src="/logo.jpg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>CIMDR ERP</span>
        </div>

        <div style={{ zIndex: 1, maxWidth: '520px', marginTop: 'auto', marginBottom: 'auto' }}>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1.5rem', letterSpacing: '-0.03em' }}>
            Start Your <span style={{ color: '#60a5fa' }}>Journey</span> Here.
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} style={{ fontSize: '1.25rem', color: '#94a3b8', lineHeight: 1.6 }}>
            Create an account to access your courses, track your assignments, and participate seamlessly in college operations.
          </motion.p>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{
        flex: 1, background: 'var(--card)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '2rem', position: 'relative', overflowY: 'auto'
      }}>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }} style={{ width: '100%', maxWidth: '480px', margin: 'auto' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--foreground)', marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>
              Create an Account
            </h2>
            <p style={{ color: 'var(--muted-fg)', fontSize: '1rem' }}>Join the CIMDR ERP today</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--background)', borderRadius: '12px', padding: '4px', border: '1px solid var(--border)' }}>
                {roleOptions.map((opt) => {
                  const isActive = role === opt.value;
                  const Icon = opt.icon;
                  return (
                    <button key={opt.value} type="button" onClick={() => setRole(opt.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: isActive ? 'var(--primary)' : 'transparent', color: isActive ? '#fff' : 'var(--muted-fg)', fontSize: '0.9rem', fontWeight: isActive ? 600 : 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s ease', boxShadow: isActive ? '0 2px 8px rgba(29,78,216,0.2)' : 'none' }}>
                      <Icon size={14} /> {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.4rem' }}>First Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-fg)' }} />
                  <input name="firstName" value={formData.firstName} onChange={handleChange} placeholder="John" style={inputStyle} onFocus={(e) => e.target.style.borderColor = 'var(--primary)'} onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.4rem' }}>Last Name</label>
                <input name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Doe" style={{ ...inputStyle, paddingLeft: '14px' }} onFocus={(e) => e.target.style.borderColor = 'var(--primary)'} onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.4rem' }}>Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-fg)' }} />
                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="name@cimdr.ac.in" style={inputStyle} onFocus={(e) => e.target.style.borderColor = 'var(--primary)'} onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
              </div>
            </div>

            {role === 'STUDENT' && (
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.4rem' }}>Student ID</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-fg)' }} />
                  <input type="text" value="Auto-generated (starts from 101)" readOnly disabled style={{ ...inputStyle, background: 'var(--card-alt)', color: 'var(--muted-fg)', cursor: 'not-allowed' }} />
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: role === 'STUDENT' ? '1fr 1fr' : '1fr', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.4rem' }}>Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-fg)' }} />
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="10 digit number" style={inputStyle} onFocus={(e) => e.target.style.borderColor = 'var(--primary)'} onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>
              {role === 'STUDENT' && (
                <div>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.4rem' }}>Course</label>
                  <select name="course" value={formData.course} onChange={handleChange} style={{ ...inputStyle, paddingLeft: '14px', appearance: 'none', cursor: 'pointer' }} onFocus={(e) => e.target.style.borderColor = 'var(--primary)'} onBlur={(e) => e.target.style.borderColor = 'var(--border)'}>
                    <option value="" disabled>Select Course</option>
                    <option value="BCA">BCA</option>
                    <option value="BBA">BBA</option>
                    <option value="MCA">MCA</option>
                    <option value="MBA">MBA</option>
                  </select>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.4rem' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <ShieldCheck size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-fg)' }} />
                  <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" style={inputStyle} onFocus={(e) => e.target.style.borderColor = 'var(--primary)'} onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground)', display: 'block', marginBottom: '0.4rem' }}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPassword ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" style={{ ...inputStyle, paddingLeft: '14px' }} onFocus={(e) => e.target.style.borderColor = 'var(--primary)'} onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--muted-fg)', cursor: 'pointer', padding: 0 }}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {errorPopup && (
                <motion.div initial={{ opacity: 0, y: -10, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -10, height: 0 }} style={{ overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '12px' }}>
                    <AlertCircle size={18} style={{ color: '#ef4444', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: '#b91c1c' }}>Registration Failed</p>
                      <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#dc2626' }}>{errorPopup}</p>
                    </div>
                    <button type="button" onClick={() => setErrorPopup(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><X size={14} /></button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: 'none', background: '#1d4ed8', color: '#fff', fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer', marginTop: '0.5rem', boxShadow: '0 4px 12px rgba(29,78,216,0.3)', transition: 'all 0.2s' }}>
              {loading ? 'Creating account...' : 'Create Account'} <UserPlus size={16} />
            </motion.button>

            <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--muted-fg)' }}>Already have an account? </span>
              <Link to="/login" style={{ fontSize: '0.9rem', color: '#1d4ed8', fontWeight: 600, textDecoration: 'none' }}>Sign in here</Link>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
