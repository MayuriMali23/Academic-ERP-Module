import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Users, BookOpen, X, PartyPopper, Search, Award, CheckCircle2, AlertTriangle, XCircle, Phone, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '../../components/blocks/PageTransition';
import StatsCard from '../../components/blocks/StatsCard';
import useAuthStore from '../../store/authStore';
import { assignmentsApi, subjectsApi, usersApi } from '../../api';
import { toast } from 'sonner';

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

export default function FacultyDashboard() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [showWelcome, setShowWelcome] = useState(false);

  // Student Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    const hasShown = sessionStorage.getItem('welcomeShown');
    if (!hasShown && user) {
      const timer = setTimeout(() => {
        setShowWelcome(true);
        sessionStorage.setItem('welcomeShown', 'true');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const { data: aData } = useQuery({ queryKey: ['my-assignments'], queryFn: () => assignmentsApi.getMy() });
  const { data: sData } = useQuery({ queryKey: ['my-subjects'], queryFn: () => subjectsApi.getMy() });

  const assignments = aData?.data || [];
  const subjects = sData?.data || [];
  const pendingSubs = assignments.reduce((acc, a) => acc + (a.pendingSubmissions || 0), 0);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await usersApi.getAll({ role: 'STUDENT', search: searchQuery });
      const matches = res.data || [];
      setSearchResults(matches);
      if (matches.length === 0) {
        toast.error('No students found matching your search query');
      }
    } catch (err) {
      toast.error('Failed to search students');
    } finally {
      setSearching(false);
    }
  };

  const handleSelectStudent = async (studentId) => {
    setReportLoading(true);
    try {
      const res = await usersApi.getStudentReport(studentId);
      setSelectedReport(res.data);
      setShowReportModal(true);
      setSearchResults([]); 
      setSearchQuery(''); 
    } catch (err) {
      toast.error('Failed to retrieve student academic details');
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <PageTransition>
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
                style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 12px', color: 'var(--foreground)', letterSpacing: '-0.02em' }}
              >
                Welcome back,<br />
                <span style={{ color: 'var(--primary)' }}>Prof. {user?.fullName?.split(' ')[0]}</span>!
              </motion.h2>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}
                style={{ fontSize: '1.1rem', color: 'var(--muted-fg)', lineHeight: 1.6, marginBottom: '32px' }}
              >
                You've successfully signed into the faculty portal. Ready to manage your subjects and assignments?
              </motion.p>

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
                Access Dashboard
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={itemVariants} style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: 16,
          marginBottom: 24 
        }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Welcome back, Prof. {user?.fullName?.split(' ')[0]} 👋</h1>
            <p style={{ fontSize: '14px', color: 'var(--muted-fg)', marginTop: 4 }}>Here's your teaching overview</p>
          </div>

          {/* Student Search bar */}
          <form onSubmit={handleSearch} style={{ position: 'relative', display: 'flex', gap: 8, width: '100%', maxWidth: '400px', zIndex: 50 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-fg)' }} />
              <input 
                type="text" 
                placeholder="Search student by Name, ID, or Email..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 38px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'var(--card)',
                  color: 'var(--foreground)',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
            <button 
              type="submit" 
              disabled={searching || reportLoading}
              style={{
                background: 'var(--primary)',
                color: '#fff',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'opacity 0.2s',
                opacity: searching ? 0.7 : 1
              }}
            >
              {searching ? 'Searching...' : 'Search'}
            </button>

            {/* Float Dropdown Popover */}
            {searchResults.length > 0 && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                marginTop: 6,
                zIndex: 100,
                maxHeight: '260px',
                overflowY: 'auto',
                padding: 6
              }}>
                <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--muted-fg)', textTransform: 'uppercase', padding: '6px 8px 4px' }}>
                  Matching Students ({searchResults.length})
                </div>
                {searchResults.map(student => (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => handleSelectStudent(student.id)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: 'none',
                      border: 'none',
                      color: 'var(--foreground)',
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--secondary)'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{student.fullName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>{student.email}</div>
                    </div>
                    <span style={{ fontSize: '11px', background: 'rgba(29,78,216,0.08)', color: 'var(--primary)', padding: '2px 6px', borderRadius: 6, fontWeight: 600 }}>
                      ID: {student.studentId || 'N/A'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </form>
        </motion.div>
        
        <motion.div variants={containerVariants} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
          <motion.div variants={itemVariants}><StatsCard title="My Assignments" value={assignments.length} icon={ClipboardList} onClick={() => navigate('/faculty/assignments')} /></motion.div>
          <motion.div variants={itemVariants}><StatsCard title="Pending Submissions" value={pendingSubs} icon={Users} onClick={() => navigate('/faculty/assignments')} /></motion.div>
          <motion.div variants={itemVariants}><StatsCard title="Subjects Teaching" value={subjects.length} icon={BookOpen} onClick={() => navigate('/faculty/subjects')} /></motion.div>
        </motion.div>

        <motion.div variants={itemVariants} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>Recent Assignments</h3>
            <button onClick={() => navigate('/faculty/assignments')} style={{ fontSize: 12, color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>View All →</button>
          </div>
          {assignments.length === 0 ? (
            <p style={{ color: 'var(--muted-fg)', fontSize: '13px' }}>No assignments created yet.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Title', 'Subject', 'Status', 'Submissions', 'Deadline'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontWeight: 600, color: 'var(--muted-fg)', fontSize: '11px', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {assignments.slice(0, 10).map(a => (
                  <motion.tr 
                    key={a.id} 
                    whileHover={{ backgroundColor: 'rgba(29,78,216,0.02)' }}
                    style={{ borderBottom: '1px solid var(--border)', transition: 'background-color 0.2s' }}
                  >
                    <td style={{ padding: '10px 12px', fontWeight: 500 }}>{a.title}</td>
                    <td style={{ padding: '10px 12px' }}>{a.subjectCode}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{
                        padding: '2px 8px', borderRadius: 9999, fontSize: 11, fontWeight: 600,
                        background: a.status === 'published' ? '#3b82f622' : a.status === 'draft' ? '#6b728022' : '#ef444422',
                        color: a.status === 'published' ? '#3b82f6' : a.status === 'draft' ? '#6b7280' : '#ef4444',
                      }}>{a.status}</span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>{a.totalSubmissions || 0}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--muted-fg)' }}>{new Date(a.deadline).toLocaleDateString()}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      </motion.div>

      {/* Student Report Modal Popup */}
      <AnimatePresence>
        {showReportModal && selectedReport && (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: '20px'
          }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 20, stiffness: 120 }}
              style={{
                width: '100%', maxWidth: '560px', background: 'var(--card)',
                borderRadius: '24px', padding: '30px', position: 'relative',
                boxShadow: '0 20px 50px rgba(0,0,0,0.25)', border: '1px solid var(--border)'
              }}
            >
              {/* Close Button */}
              <button 
                onClick={() => setShowReportModal(false)}
                style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--muted-fg)', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>

              {/* Title & Profile Header */}
              <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '18px', marginBottom: '20px' }}>
                <span style={{ 
                  fontSize: '10px', 
                  fontWeight: 700, 
                  letterSpacing: '1px', 
                  textTransform: 'uppercase', 
                  background: 'rgba(29,78,216,0.08)', 
                  color: 'var(--primary)',
                  padding: '4px 10px', 
                  borderRadius: '20px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6
                }}>
                  <Award size={10} /> CIMDR Academic Profile
                </span>
                <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '10px 0 4px', color: 'var(--foreground)' }}>
                  {selectedReport.student.fullName}
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '12px', color: 'var(--muted-fg)' }}>
                  <span><strong>Student ID:</strong> {selectedReport.student.studentId}</span>
                  <span>•</span>
                  <span><strong>Course:</strong> {selectedReport.student.courseCode} ({selectedReport.student.courseName})</span>
                  <span>•</span>
                  <span><strong>Sem:</strong> {selectedReport.student.currentSemester}</span>
                </div>
              </div>

              {/* Grid of Report summaries */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                
                {/* Contact and details */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, background: 'var(--secondary)', padding: 14, borderRadius: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '13px' }}>
                    <Mail size={14} style={{ color: 'var(--primary)' }} />
                    <span style={{ color: 'var(--foreground)', wordBreak: 'break-all' }}>{selectedReport.student.email}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '13px' }}>
                    <Phone size={14} style={{ color: 'var(--primary)' }} />
                    <span style={{ color: 'var(--foreground)' }}>{selectedReport.student.phone}</span>
                  </div>
                </div>

                {/* Academic Metrics Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  
                  {/* Attendance card */}
                  <div style={{ 
                    border: '1px solid var(--border)', 
                    borderRadius: '16px', 
                    padding: '16px', 
                    background: 'var(--card)' 
                  }}>
                    <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Attendance Standing</span>
                    <h3 style={{ fontSize: '28px', fontWeight: 800, margin: '6px 0 4px 0', color: selectedReport.academics.attendancePercentage >= 75 ? '#22c55e' : '#ef4444' }}>
                      {selectedReport.academics.attendancePercentage}%
                    </h3>
                    <div style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>
                      Attended {selectedReport.academics.attendedClasses} of {selectedReport.academics.totalClasses} classes
                    </div>
                    {/* Status badge */}
                    <div style={{ 
                      marginTop: 8, 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: 4, 
                      fontSize: '10px', 
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '8px',
                      background: selectedReport.academics.attendancePercentage >= 75 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                      color: selectedReport.academics.attendancePercentage >= 75 ? '#22c55e' : '#ef4444'
                    }}>
                      {selectedReport.academics.attendancePercentage >= 75 ? (
                        <>
                          <CheckCircle2 size={10} /> Eligible
                        </>
                      ) : (
                        <>
                          <XCircle size={10} /> Shortage Alert ⚠️
                        </>
                      )}
                    </div>
                  </div>

                  {/* Assignments burden card */}
                  <div style={{ 
                    border: '1px solid var(--border)', 
                    borderRadius: '16px', 
                    padding: '16px', 
                    background: 'var(--card)' 
                  }}>
                    <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Assignments Summary</span>
                    <h3 style={{ fontSize: '28px', fontWeight: 800, margin: '6px 0 4px 0', color: selectedReport.academics.pendingAssignments > 2 ? '#f59e0b' : '#22c55e' }}>
                      {selectedReport.academics.submittedAssignments} / {selectedReport.academics.totalAssignments}
                    </h3>
                    <div style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>
                      {selectedReport.academics.pendingAssignments} pending assignments
                    </div>
                    {/* Status badge */}
                    <div style={{ 
                      marginTop: 8, 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: 4, 
                      fontSize: '10px', 
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '8px',
                      background: selectedReport.academics.pendingAssignments > 2 ? 'rgba(245,158,11,0.1)' : 'rgba(34,197,94,0.1)',
                      color: selectedReport.academics.pendingAssignments > 2 ? '#f59e0b' : '#22c55e'
                    }}>
                      {selectedReport.academics.pendingAssignments > 2 ? (
                        <>
                          <AlertTriangle size={10} /> Backlog Alert
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={10} /> Up to Date
                        </>
                      )}
                    </div>
                  </div>

                </div>

              </div>

              {/* Footer action */}
              <div style={{ display: 'flex', gap: 12, marginTop: 28, justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setShowReportModal(false)}
                  style={{
                    background: 'var(--secondary)',
                    color: 'var(--foreground)',
                    border: 'none',
                    padding: '10px 24px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Close Report
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
