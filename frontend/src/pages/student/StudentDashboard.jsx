import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, CalendarCheck, ClipboardList, Bell, ChevronRight, Award, FileText, GraduationCap, X, PartyPopper, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { attendanceApi, assignmentsApi, noticesApi } from '../../api';
import { ROUTES } from '../../lib/constants';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { type: 'spring', damping: 25, stiffness: 120 } 
  }
};

function StatCard({ title, value, subtitle, icon: Icon, color, onClick }) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ 
        y: -10, 
        scale: 1.02,
        rotateX: -5,
        rotateY: 5,
        boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
      }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      style={{
        background: 'var(--card)', padding: '24px', borderRadius: '16px',
        border: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
        boxShadow: 'var(--shadow-sm)', position: 'relative', overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        transformStyle: 'preserve-3d',
        perspective: '1000px',
        transition: 'border-color 0.2s ease'
      }}
    >
      <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`, borderRadius: '50%' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px', transform: 'translateZ(20px)' }}>
        <div style={{ width: 48, height: 48, borderRadius: '12px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
          <Icon size={24} />
        </div>
        <p style={{ fontSize: '15px', color: 'var(--muted-fg)', margin: 0, fontWeight: 600 }}>{title}</p>
      </div>
      <div style={{ transform: 'translateZ(30px)' }}>
        <h3 style={{ fontSize: '32px', color: 'var(--foreground)', margin: '0 0 4px', fontWeight: 800 }}>{value}</h3>
        <p style={{ fontSize: '13px', color: 'var(--muted-fg)', margin: 0 }}>{subtitle}</p>
      </div>
    </motion.div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [showWelcome, setShowWelcome] = useState(false);

  // Fetching data
  const { data: attendanceData } = useQuery({ queryKey: ['myAttendance'], queryFn: attendanceApi.getMy });
  const { data: assignmentsData } = useQuery({ queryKey: ['myAssignments'], queryFn: assignmentsApi.getForStudent });
  const { data: noticesData } = useQuery({ queryKey: ['feedNotices'], queryFn: () => noticesApi.getFeed({ limit: 3 }) });

  useEffect(() => {
    const hasShown = sessionStorage.getItem('welcomeShown');
    if (!hasShown && user && assignmentsData) {
      const timer = setTimeout(() => {
        setShowWelcome(true);
        sessionStorage.setItem('welcomeShown', 'true');
      }, 800); // Slightly longer delay to ensure smooth transition
      return () => clearTimeout(timer);
    }
  }, [user, assignmentsData]);

  // Calculating stats safely
  const subjects = attendanceData?.data?.subjects || [];
  const totalClasses = subjects.reduce((acc, sub) => acc + sub.totalSessions, 0);
  const presentClasses = subjects.reduce((acc, sub) => acc + sub.presentSessions, 0);
  const attendancePercentage = totalClasses === 0 ? 100 : Math.round((presentClasses / totalClasses) * 100);

  const assignments = assignmentsData?.data || [];
  const pendingAssignments = assignments.filter(a => !a.hasSubmitted).length;
  
  // Urgent assignments check (deadline within 48 hours)
  const urgentAssignments = assignments.filter(a => {
    if (a.hasSubmitted) return false;
    const diff = new Date(a.deadline) - new Date();
    return diff > 0 && diff < 48 * 60 * 60 * 1000;
  });

  const notices = noticesData?.data?.notices || [];

  return (
    <motion.div 
      initial="hidden" animate="visible" variants={containerVariants}
      style={{ maxWidth: 1200, margin: '0 auto', position: 'relative' }}
    >
      
      <AnimatePresence>
        {showWelcome && (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: '20px'
          }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.5, rotateX: -30, rotateY: 30 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotateX: 20 }}
              transition={{ type: 'spring', damping: 20, stiffness: 100 }}
              style={{
                width: '100%', maxWidth: '500px', background: 'var(--card)',
                borderRadius: '24px', padding: '40px', textAlign: 'center',
                boxShadow: '0 20px 50px rgba(0,0,0,0.3)', position: 'relative',
                border: '1px solid var(--border)',
                transformStyle: 'preserve-3d', perspective: '1000px'
              }}
            >
              <button 
                onClick={() => setShowWelcome(false)}
                style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--muted-fg)', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
              
              <motion.div
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
                style={{
                  width: '80px', height: '80px', background: 'var(--primary)', 
                  borderRadius: '20px', display: 'flex', alignItems: 'center', 
                  justifyContent: 'center', margin: '0 auto 24px', color: '#fff',
                  boxShadow: '0 10px 20px rgba(29,78,216,0.3)'
                }}
              >
                <PartyPopper size={40} />
              </motion.div>

              <motion.h2 
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}
                style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 12px', color: 'var(--foreground)', letterSpacing: '-0.02em' }}
              >
                Welcome back,<br />
                <span style={{ color: 'var(--primary)' }}>{user?.fullName}</span>!
              </motion.h2>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}
                style={{ fontSize: '1.1rem', color: 'var(--muted-fg)', lineHeight: 1.6, marginBottom: '24px' }}
              >
                You've successfully signed into the CIMDR ERP. Ready to continue your academic journey?
              </motion.p>

              {urgentAssignments.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 }}
                  style={{
                    background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '12px',
                    padding: '12px 16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px',
                    textAlign: 'left'
                  }}
                >
                  <AlertTriangle size={24} color="#f97316" />
                  <div>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#9a3412' }}>Attention Needed!</p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#c2410c' }}>
                      You have {urgentAssignments.length} assignment{urgentAssignments.length > 1 ? 's' : ''} due within 48 hours.
                    </p>
                  </div>
                </motion.div>
              )}

              <motion.button
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => setShowWelcome(false)}
                style={{
                  background: 'var(--primary)', color: '#fff', border: 'none',
                  padding: '16px 40px', borderRadius: '12px', fontSize: '1rem',
                  fontWeight: 700, cursor: 'pointer', boxShadow: '0 8px 20px rgba(29,78,216,0.3)'
                }}
              >
                Get Started
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {/* Header Banner */}
      <motion.div 
        variants={itemVariants}
        style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)',
          borderRadius: '20px', padding: '32px 40px', color: '#fff', marginBottom: '32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          boxShadow: '0 10px 30px rgba(29,78,216,0.2)'
        }}
      >
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.02em' }}>
            Welcome back, {user?.firstName}! 👋
          </h1>
          <p style={{ margin: 0, fontSize: '15px', opacity: 0.9, maxWidth: '500px', lineHeight: 1.5 }}>
            Here is your academic summary for this semester. Keep up the great work and stay on top of your pending assignments!
          </p>
        </div>
        <motion.div 
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          style={{ width: 80, height: 80, background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <GraduationCap size={40} color="#fff" />
        </motion.div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div 
        variants={containerVariants}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '32px' }}
      >
        <StatCard 
          title="Attendance" value={`${attendancePercentage}%`} subtitle={`${presentClasses} of ${totalClasses} classes attended`} 
          icon={CalendarCheck} color="#10b981" 
          onClick={() => navigate(ROUTES.STUDENT_ATTENDANCE)}
        />
        <StatCard 
          title="Pending Assignments" value={pendingAssignments} subtitle="Needs your attention" 
          icon={ClipboardList} color="#f59e0b" 
          onClick={() => navigate(ROUTES.STUDENT_ASSIGNMENTS)}
        />
        <StatCard 
          title="Overall Performance" value="A" subtitle="Current Semester Grade" 
          icon={Award} color="#8b5cf6" 
        />
      </motion.div>

      {/* Two Column Layout for detailed content */}
      <motion.div variants={itemVariants} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Left Column: Assignments & Quick Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Recent Assignments</h3>
              <Link to={ROUTES.STUDENT_ASSIGNMENTS} style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                View All <ChevronRight size={14} />
              </Link>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {assignments.slice(0, 3).map((a, i) => (
                <motion.div 
                  key={i} 
                  whileHover={{ x: 5, backgroundColor: 'rgba(29,78,216,0.02)' }}
                  onClick={() => navigate(`${ROUTES.STUDENT_ASSIGNMENTS}/${a.id || a._id}`)}
                  style={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                    padding: '16px', background: 'var(--background)', border: '1px solid var(--border)', 
                    borderRadius: '12px', transition: 'all 0.2s', cursor: 'pointer' 
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                      <BookOpen size={20} />
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 600 }}>{a.title}</h4>
                      <p style={{ margin: 0, fontSize: '12px', color: 'var(--muted-fg)' }}>
                        Due: {a.deadline ? new Date(a.deadline).toLocaleDateString() : 'No deadline'}
                      </p>
                    </div>
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600, padding: '4px 10px', borderRadius: '20px', background: a.hasSubmitted ? '#10b98120' : '#f59e0b20', color: a.hasSubmitted ? '#10b981' : '#f59e0b' }}>
                    {a.hasSubmitted ? 'Submitted' : 'Pending'}
                  </span>
                </motion.div>
              ))}
              {assignments.length === 0 && (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--muted-fg)' }}>No assignments due right now! 🎉</div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Notices */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Campus Board</h3>
              <Link to={ROUTES.STUDENT_NOTICES} style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 600 }}>All</Link>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {notices.map((notice, i) => (
                <motion.div 
                  key={i} 
                  whileHover={{ x: 5 }}
                  style={{ paddingBottom: i !== notices.length - 1 ? '16px' : 0, borderBottom: i !== notices.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '8px', background: '#3b82f615', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Bell size={16} />
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 4px', fontSize: '14px', fontWeight: 600, lineHeight: 1.4 }}>{notice.title}</h4>
                      <p style={{ margin: 0, fontSize: '12px', color: 'var(--muted-fg)' }}>{new Date(notice.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
              {notices.length === 0 && (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--muted-fg)' }}>No recent notices.</div>
              )}
            </div>
          </div>

          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
             <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 16px' }}>Document Requests</h3>
             <p style={{ fontSize: '13px', color: 'var(--muted-fg)', margin: '0 0 16px', lineHeight: 1.5 }}>
               Need a Bonafide Certificate or Fees Receipt? Request it digitally.
             </p>
             <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
               <Link to={ROUTES.STUDENT_DOCUMENTS} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--foreground)', padding: '10px', borderRadius: '8px', fontWeight: 600, fontSize: '13px', transition: 'all 0.2s', textDecoration: 'none' }}>
                  <FileText size={16} /> Request Document
               </Link>
             </motion.div>
          </div>
          
        </div>
      </motion.div>
    </motion.div>
  );
}
