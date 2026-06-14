import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, Award, Calendar, ArrowLeft, Clock, Users, 
  BookMarked, Layers, Sparkles, AwardIcon, ChevronRight,
  TrendingUp, Activity, CheckCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageTransition from '../../components/blocks/PageTransition';
import { subjectsApi, assignmentsApi } from '../../api';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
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

export default function FacultySubjects() {
  const navigate = useNavigate();
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch live subjects assigned to this faculty member
  const { data: sRes, isLoading } = useQuery({
    queryKey: ['my-subjects'],
    queryFn: () => subjectsApi.getMy()
  });

  // Fetch live assignments for current faculty member
  const { data: aRes } = useQuery({
    queryKey: ['my-assignments'],
    queryFn: () => assignmentsApi.getMy()
  });

  const subjects = sRes?.data || [];
  const assignments = aRes?.data || [];

  // Filter subjects based on query
  const filteredSubjects = subjects.filter(sub => 
    sub.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    sub.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Return standard icon based on subject type
  const getTypeTagColor = (type) => {
    switch (type) {
      case 'core': return { bg: 'rgba(59,130,246,0.1)', fg: '#3b82f6', border: 'rgba(59,130,246,0.2)', label: 'Core Theory' };
      case 'lab': return { bg: 'rgba(16,185,129,0.1)', fg: '#10b981', border: 'rgba(16,185,129,0.2)', label: 'Practical Lab' };
      case 'elective': return { bg: 'rgba(245,158,11,0.1)', fg: '#f59e0b', border: 'rgba(245,158,11,0.2)', label: 'Elective' };
      case 'project': return { bg: 'rgba(139,92,246,0.1)', fg: '#8b5cf6', border: 'rgba(139,92,246,0.2)', label: 'Project Work' };
      default: return { bg: 'rgba(107,114,128,0.1)', fg: '#6b7280', border: 'rgba(107,114,128,0.2)', label: 'General' };
    }
  };

  const subjectAssignments = selectedSubject
    ? assignments.filter(a => a.subjectCode?.toUpperCase() === selectedSubject.code?.toUpperCase())
    : [];

  return (
    <PageTransition>
      <div style={{ padding: '8px 0', fontFamily: "'Inter', sans-serif" }}>
        
        {/* Header Action Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 30
        }}>
          <div>
            <button 
              onClick={() => navigate('/faculty')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: 600,
                fontSize: '13.5px',
                cursor: 'pointer',
                padding: '0 0 8px 0'
              }}
            >
              <ArrowLeft size={16} /> Back to Dashboard
            </button>
            <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--foreground)', letterSpacing: '-0.5px', margin: 0 }}>
              Assigned Subjects & Syllabi
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--muted-fg)', marginTop: 4 }}>
              View evaluation parameters, student capacities, and teaching loads in detail
            </p>
          </div>

          {/* Search box */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '300px' }}>
            <input 
              type="text" 
              placeholder="Search subjects..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--card)',
                color: 'var(--foreground)',
                fontSize: '13.5px',
                outline: 'none'
              }}
            />
          </div>
        </div>

        {isLoading ? (
          /* Loading Skeletal State */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            {[1, 2].map(n => (
              <div key={n} style={{ height: 160, borderRadius: 20, background: 'var(--card)', border: '1px solid var(--border)', opacity: 0.6, animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--card)', borderRadius: 24, border: '1px solid var(--border)' }}>
            <BookMarked size={48} style={{ color: 'var(--muted-fg)', opacity: 0.5, marginBottom: 12 }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--foreground)' }}>No Subjects Found</h3>
            <p style={{ fontSize: '13.5px', color: 'var(--muted-fg)', marginTop: 4 }}>You have no teaching subjects registered under your account matching this query.</p>
          </div>
        ) : (
          /* Split Layout: Left Grid of subjects, Right details panel */
          <div style={{ display: 'grid', gridTemplateColumns: selectedSubject ? '1.2fr 1fr' : '1fr', gap: 24, alignItems: 'start' }}>
            
            {/* Grid of Subject Cards */}
            <motion.div 
              variants={containerVariants} 
              initial="hidden" 
              animate="visible"
              style={{ display: 'grid', gridTemplateColumns: selectedSubject ? '1fr' : 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}
            >
              {filteredSubjects.map(sub => {
                const isSelected = selectedSubject?._id === sub._id;
                const tag = getTypeTagColor(sub.type);
                
                return (
                  <motion.div
                    key={sub._id}
                    variants={itemVariants}
                    onClick={() => setSelectedSubject(sub)}
                    style={{
                      background: 'var(--card)',
                      borderRadius: '20px',
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                      padding: '24px',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: isSelected ? '0 8px 24px rgba(124,58,237,0.1)' : '0 4px 12px rgba(0,0,0,0.01)',
                      transition: 'all 0.2s ease-in-out',
                    }}
                    whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.03)' }}
                  >
                    {/* Background visual detail */}
                    <div style={{ position: 'absolute', top: '-10%', right: '-5%', fontSize: '80px', color: 'var(--border)', opacity: 0.15, pointerEvents: 'none', fontWeight: 900 }}>
                      {sub.code}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <span style={{
                        background: tag.bg,
                        color: tag.fg,
                        border: `1px solid ${tag.border}`,
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: '20px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {tag.label}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--muted-fg)', fontWeight: 600 }}>
                        {sub.credits} Credits
                      </span>
                    </div>

                    <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '8px 0 4px 0', color: 'var(--foreground)' }}>
                      {sub.name}
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--muted-fg)', fontWeight: 500, margin: '0 0 16px 0' }}>
                      Subject Code: {sub.code}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 14, fontSize: '12.5px', color: 'var(--muted-fg)' }}>
                      <span>Course: <strong>{sub.courseId?.code || 'N/A'}</strong> (Sem {sub.semester})</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--primary)', fontWeight: 600 }}>
                        Details <ChevronRight size={14} />
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Right Detailed Panel */}
            <AnimatePresence>
              {selectedSubject && (
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '24px',
                    padding: '30px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.02)',
                    position: 'sticky',
                    top: 20
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: 16, marginBottom: 20 }}>
                    <div>
                      <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.5px', color: 'var(--muted-fg)', textTransform: 'uppercase' }}>
                        Active Curriculum Summary
                      </span>
                      <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '4px 0 0 0', color: 'var(--foreground)' }}>
                        {selectedSubject.name}
                      </h2>
                    </div>
                    <button 
                      onClick={() => setSelectedSubject(null)}
                      style={{ background: 'none', border: 'none', color: 'var(--muted-fg)', cursor: 'pointer' }}
                    >
                      Close Details
                    </button>
                  </div>

                  {/* Syllabus Stats */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                    
                    {/* Stat card 1: Credits */}
                    <div style={{ background: 'var(--secondary)', borderRadius: 16, padding: '16px', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Curriculum Weight</span>
                      <h4 style={{ fontSize: '20px', fontWeight: 800, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Layers size={18} style={{ color: 'var(--primary)' }} /> {selectedSubject.credits} Credits
                      </h4>
                    </div>

                    {/* Stat card 2: Student Strength */}
                    <div 
                      onClick={() => navigate('/faculty/students')}
                      style={{ 
                        background: 'var(--secondary)', 
                        borderRadius: 16, 
                        padding: '16px', 
                        border: '1px solid var(--border)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease-in-out',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = 0.85;
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.opacity = 1;
                        e.currentTarget.style.transform = 'none';
                      }}
                    >
                      <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700 }}>Batch Capacity (Click to View)</span>
                      <h4 style={{ fontSize: '20px', fontWeight: 800, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--foreground)' }}>
                        <Users size={18} style={{ color: 'var(--primary)' }} /> 62 Students
                      </h4>
                    </div>

                  </div>

                  {/* Marking Scheme */}
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 12 }}>
                    🎯 Academic Evaluation Boundaries
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--secondary)', padding: '16px', borderRadius: '16px', border: '1px solid var(--border)', marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                      <span style={{ color: 'var(--muted-fg)', fontWeight: 500 }}>Internal Assessment Limit:</span>
                      <strong style={{ color: 'var(--foreground)' }}>{selectedSubject.maxInternalMarks || 40} Marks</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                      <span style={{ color: 'var(--muted-fg)', fontWeight: 500 }}>Semester External Examination:</span>
                      <strong style={{ color: 'var(--foreground)' }}>{selectedSubject.maxExternalMarks || 60} Marks</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 10, fontSize: '13.5px', fontWeight: 700 }}>
                      <span style={{ color: 'var(--foreground)' }}>Total Subject Marks Value:</span>
                      <span style={{ color: 'var(--primary)' }}>100 Marks</span>
                    </div>
                  </div>

                  {/* Schedule Details */}
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 12 }}>
                    📅 Weekly Lecture Timeslots
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--card)', border: '1px solid var(--border)', padding: '10px 14px', borderRadius: '12px' }}>
                      <Clock size={15} style={{ color: 'var(--primary)' }} />
                      <div style={{ fontSize: '12.5px' }}>
                        <strong>Tuesday</strong> — 11:30 AM to 1:30 PM (Lec 2)
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--card)', border: '1px solid var(--border)', padding: '10px 14px', borderRadius: '12px' }}>
                      <Clock size={15} style={{ color: 'var(--primary)' }} />
                      <div style={{ fontSize: '12.5px' }}>
                        <strong>Thursday</strong> — 9:00 AM to 11:00 AM (Lec 1)
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--card)', border: '1px solid var(--border)', padding: '10px 14px', borderRadius: '12px' }}>
                      <Clock size={15} style={{ color: 'var(--primary)' }} />
                      <div style={{ fontSize: '12.5px' }}>
                        <strong>Friday</strong> — 2:00 PM to 4:00 PM (Lab Session)
                      </div>
                    </div>
                  </div>

                  {/* Subject Linked Assignments */}
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 12, marginTop: 12 }}>
                    📋 Linked Course Assignments ({subjectAssignments.length})
                  </h4>
                  {subjectAssignments.length === 0 ? (
                    <p style={{ 
                      fontSize: '12.5px', 
                      color: 'var(--muted-fg)', 
                      margin: '0 0 24px 0', 
                      padding: '16px', 
                      background: 'rgba(107,114,128,0.02)', 
                      border: '1px dashed var(--border)', 
                      borderRadius: '16px', 
                      textAlign: 'center' 
                    }}>
                      No assignments found for this subject.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                      {subjectAssignments.map(a => (
                        <div 
                          key={a.id || a._id} 
                          onClick={() => navigate(`/faculty/assignments/detail/${a.id || a._id}`)}
                          style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center', 
                            background: 'var(--card)', 
                            border: '1px solid var(--border)', 
                            padding: '12px 16px', 
                            borderRadius: '16px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = 'var(--primary)';
                            e.currentTarget.style.transform = 'translateX(2px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'var(--border)';
                            e.currentTarget.style.transform = 'none';
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--foreground)' }}>{a.title}</div>
                            <div style={{ fontSize: '11px', color: 'var(--muted-fg)', marginTop: 2 }}>
                              Deadline: {new Date(a.deadline).toLocaleDateString()}
                            </div>
                          </div>
                          <span style={{
                            padding: '2px 8px', borderRadius: 9999, fontSize: 10, fontWeight: 700,
                            background: a.status === 'published' ? 'rgba(59,130,246,0.1)' : 'rgba(107,114,128,0.1)',
                            color: a.status === 'published' ? '#3b82f6' : '#6b7280',
                            textTransform: 'uppercase'
                          }}>{a.status}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Subject Syllabus Description */}
                  <div style={{ background: 'rgba(124,58,237,0.04)', border: '1px dashed rgba(124,58,237,0.2)', padding: '16px', borderRadius: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: 6 }}>
                      <Sparkles size={13} /> AI Subject Assistant Summary
                    </div>
                    <p style={{ fontSize: '12.5px', color: 'var(--foreground)', lineHeight: 1.5, margin: 0, opacity: 0.85 }}>
                      This course equips students with core knowledge and advanced industry-standard concepts. Weekly classes are integrated with hand-on assignments, midterm evaluation thresholds, and active student session checks.
                    </p>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>

          </div>
        )}

      </div>
    </PageTransition>
  );
}
