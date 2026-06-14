import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '../../api';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Sparkles, ShieldAlert, CheckCircle, AlertTriangle, 
  TrendingUp, Award, Calendar, BookOpen, Activity, 
  Clock, Users, FileText 
} from 'lucide-react';

export default function FacultyWorkload() {
  // Fetch actual database workload statistics
  const { data: workloadRes, isLoading } = useQuery({
    queryKey: ['faculty-workload'],
    queryFn: () => usersApi.getWorkload()
  });

  // Simulator State (pre-populated on load with actual real database metrics)
  const [subjectsCount, setSubjectsCount] = useState(3);
  const [lecturesCompleted, setLecturesCompleted] = useState(18);
  const [pendingAttendance, setPendingAttendance] = useState(40);
  const [evaluationPending, setEvaluationPending] = useState(true);
  const [examDutyActive, setExamDutyActive] = useState(false);
  const [mentoringCount, setMentoringCount] = useState(true); // True means > 25 students

  // Synchronize state with real database records when they load
  useEffect(() => {
    if (workloadRes?.data) {
      const d = workloadRes.data;
      setSubjectsCount(d.subjectsCount);
      setLecturesCompleted(d.lecturesCompleted);
      setPendingAttendance(d.pendingAttendance);
      setEvaluationPending(d.evaluationPending);
      setExamDutyActive(d.examDutyActive);
      setMentoringCount(d.mentoringCount >= 20 || d.mentoringCount === true);
    }
  }, [workloadRes]);

  // AI Computed Workload Metrics
  const [workloadScore, setWorkloadScore] = useState(45); // 0 to 100
  const [workloadLevel, setWorkloadLevel] = useState('moderate'); // low, moderate, high
  const [reasons, setReasons] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  // Graphs mock data linked dynamically to the simulator variables
  const [deptWorkloadData, setDeptWorkloadData] = useState([]);
  const [weeklyTrendData, setWeeklyTrendData] = useState([]);
  const [lectureCountData, setLectureCountData] = useState([]);
  const [dutyBreakdownData, setDutyBreakdownData] = useState([]);

  useEffect(() => {
    // Dynamic Workload Score Calculation Logic
    let score = 0;

    // Subjects assigned weight
    score += subjectsCount * 12; // e.g., 3 subjects = 36%

    // Lectures conducted weight
    if (lecturesCompleted > 25) score += 25;
    else if (lecturesCompleted > 15) score += 12;
    else score += 4;

    // Pending attendance workload weight
    if (pendingAttendance > 100) score += 18;
    else if (pendingAttendance > 50) score += 9;
    else score += 2;

    // Evaluation task burden weight
    if (evaluationPending) score += 12;

    // Examination duties weight
    if (examDutyActive) score += 10;

    // Mentoring burden weight
    if (mentoringCount) score += 8;

    // Upper/Lower bounds
    if (score > 100) score = 100;
    if (score < 10) score = 10;

    setWorkloadScore(score);

    // Set Level
    let level = 'moderate';
    if (score > 70) level = 'high';
    else if (score < 40) level = 'low';
    setWorkloadLevel(level);

    // AI dynamic outputs
    const activeReasons = [];
    const activeSuggestions = [];

    if (subjectsCount >= 5) {
      activeReasons.push(`• **${subjectsCount} subjects assigned** is significantly above the departmental benchmark.`);
      activeSuggestions.push('Reassign one subject to an available co-faculty member to balance basic hours.');
    }
    
    if (lecturesCompleted > 25) {
      activeReasons.push(`• **${lecturesCompleted} lectures completed this week** indicating a saturated timetable.`);
      activeSuggestions.push('Adjust weekly lecture scheduling or distribute class timings evenly for next week.');
    }

    if (pendingAttendance > 100) {
      activeReasons.push(`• **${pendingAttendance} pending attendance records** detected requiring manual input.`);
      activeSuggestions.push('Log pending student session attendance records immediately or request automated QR registration.');
    }

    if (evaluationPending) {
      activeReasons.push('• **Active assignment evaluations pending** creating grading backlogs.');
      activeSuggestions.push('Distribute student evaluation tasks evenly across grading assistants or peer-assessments.');
    }

    if (examDutyActive) {
      activeReasons.push('• **Proctoring and exam invigilation duties** are active this week.');
      activeSuggestions.push('Coordinate with exam cell to minimize overlapping invigilation slot allocations.');
    }

    // Default safe reason if empty
    if (activeReasons.length === 0) {
      activeReasons.push('• Workload distribution parameters are fully optimal and balanced.');
      activeSuggestions.push('Workload is balanced! No optimization suggestions needed. Maintain standard timetables.');
    }

    setReasons(activeReasons);
    setSuggestions(activeSuggestions);

    // Dynamic Chart Data mapping
    setDeptWorkloadData([
      { name: 'Computer App', AvgWorkload: Math.min(score + 8, 100) },
      { name: 'Management', AvgWorkload: 55 },
      { name: 'Commerce', AvgWorkload: 48 },
      { name: 'Science & Hum', AvgWorkload: 40 }
    ]);

    setWeeklyTrendData([
      { name: 'Week 1', Workload: Math.max(score - 15, 20) },
      { name: 'Week 2', Workload: Math.max(score - 5, 25) },
      { name: 'Week 3', Workload: Math.min(score + 5, 100) },
      { name: 'Week 4 (Current)', Workload: score }
    ]);

    setLectureCountData([
      { name: 'Mon', Scheduled: 4, Conducted: Math.min(Math.ceil(lecturesCompleted / 5), 4) },
      { name: 'Tue', Scheduled: 5, Conducted: Math.min(Math.ceil(lecturesCompleted / 4.5), 5) },
      { name: 'Wed', Scheduled: 4, Conducted: Math.min(Math.ceil(lecturesCompleted / 4.8), 4) },
      { name: 'Thu', Scheduled: 5, Conducted: Math.min(Math.ceil(lecturesCompleted / 4.5), 5) },
      { name: 'Fri', Scheduled: 4, Conducted: Math.min(Math.ceil(lecturesCompleted / 5.2), 4) },
      { name: 'Sat', Scheduled: 2, Conducted: Math.min(Math.ceil(lecturesCompleted / 8), 2) }
    ]);

    setDutyBreakdownData([
      { name: 'Subject Lectures', value: subjectsCount * 12 },
      { name: 'Evaluation tasks', value: evaluationPending ? 15 : 2 },
      { name: 'Attendance checks', value: Math.min(Math.round(pendingAttendance / 4), 25) },
      { name: 'Exam Proctoring', value: examDutyActive ? 15 : 0 },
      { name: 'Mentorship', value: mentoringCount ? 10 : 2 }
    ]);

  }, [subjectsCount, lecturesCompleted, pendingAttendance, evaluationPending, examDutyActive, mentoringCount]);

  const getBannerConfig = () => {
    if (workloadLevel === 'high') {
      return {
        bg: 'rgba(239, 68, 68, 0.08)',
        border: '1px solid rgba(239, 68, 68, 0.2)',
        text: '#ef4444',
        icon: <ShieldAlert size={28} className="text-red-500 animate-pulse" />,
        status: 'High Workload ⚠️',
        desc: 'Workload exceeds normal department limits. Reallocation of basic tasks is recommended to prevent faculty burnout.'
      };
    }
    if (workloadLevel === 'moderate') {
      return {
        bg: 'rgba(245, 158, 11, 0.08)',
        border: '1px solid rgba(245, 158, 11, 0.2)',
        text: '#f59e0b',
        icon: <AlertTriangle size={28} className="text-amber-500" />,
        status: 'Moderate Workload',
        desc: 'Workload is comfortable but close to maximum limits. Monitor pending evaluation and attendance logs.'
      };
    }
    return {
      bg: 'rgba(34, 197, 94, 0.08)',
      border: '1px solid rgba(34, 197, 94, 0.2)',
      text: '#22c55e',
      icon: <CheckCircle size={28} className="text-green-500 animate-bounce" />,
      status: 'Balanced Workload ✅',
      desc: 'Workload metrics are in safe zones. Excellent distribution of teaching sessions, admin tasks, and mentoring hours.'
    };
  };

  const banner = getBannerConfig();

  return (
    <div style={{ padding: '4px 0', fontFamily: "'Inter', sans-serif" }}>
      
      {/* Header Info Box */}
      <div style={{
        background: 'linear-gradient(135deg, hsl(262, 83%, 58%) 0%, hsl(221, 83%, 53%) 100%)',
        borderRadius: '24px',
        padding: '30px 40px',
        color: '#fff',
        boxShadow: '0 10px 30px rgba(124, 58, 237, 0.15)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 20,
        marginBottom: 30
      }}>
        <div>
          <span style={{ 
            fontSize: '11px', 
            fontWeight: 700, 
            letterSpacing: '1px', 
            textTransform: 'uppercase', 
            background: 'rgba(255,255,255,0.18)', 
            padding: '4px 10px', 
            borderRadius: '20px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6
          }}>
            <Sparkles size={11} /> AI Admin Optimizer
          </span>
          <h2 style={{ fontSize: '28px', fontWeight: 800, margin: '12px 0 6px 0', letterSpacing: '-0.5px' }}>
            AI Faculty Workload Analyzer
          </h2>
          <p style={{ opacity: 0.85, fontSize: '13.5px', maxWidth: '650px', lineHeight: 1.5 }}>
            This intelligent monitor tracks, calculates, and optimizes academic and administrative burden distributions for CIMDR faculty to support balanced schedules and high institutional output.
          </p>
        </div>
        <div style={{
          width: 80,
          height: 80,
          borderRadius: '20px',
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Activity size={40} className="text-white animate-pulse" />
        </div>
      </div>

      {/* Grid: Left Simulator, Right AI Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Simulator Column */}
        <div style={{
          background: 'var(--card)',
          borderRadius: '24px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          gap: 20
        }}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--foreground)' }}>
              ⚡ AI Burden Simulator
            </h3>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>Simulate workload metrics to calculate intensity levels</span>
          </div>

          {/* Subjects Count Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '13px' }}>
              <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>Subjects Assigned:</span>
              <strong style={{ color: subjectsCount >= 5 ? 'var(--destructive)' : 'var(--foreground)' }}>{subjectsCount} Subjects</strong>
            </div>
            <input 
              type="range" 
              min="1" 
              max="8" 
              value={subjectsCount}
              onChange={(e) => setSubjectsCount(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'hsl(262, 83%, 58%)', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--muted-fg)', marginTop: 4 }}>
              <span>1 Course</span>
              <span style={{ color: 'var(--destructive)', fontWeight: 600 }}>5 Max Benchmark</span>
              <span>8 Courses</span>
            </div>
          </div>

          {/* Lectures Conducted Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '13px' }}>
              <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>Weekly Lectures:</span>
              <strong style={{ color: lecturesCompleted > 25 ? 'var(--destructive)' : 'var(--foreground)' }}>{lecturesCompleted} Sessions</strong>
            </div>
            <input 
              type="range" 
              min="5" 
              max="45" 
              value={lecturesCompleted}
              onChange={(e) => setLecturesCompleted(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'hsl(221, 83%, 53%)', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--muted-fg)', marginTop: 4 }}>
              <span>5 hrs</span>
              <span style={{ color: 'var(--destructive)', fontWeight: 600 }}>25 hrs Benchmark</span>
              <span>45 hrs</span>
            </div>
          </div>

          {/* Pending Attendance Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '13px' }}>
              <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>Pending Attendance Logs:</span>
              <strong style={{ color: pendingAttendance > 100 ? 'var(--destructive)' : 'var(--foreground)' }}>{pendingAttendance} Records</strong>
            </div>
            <input 
              type="range" 
              min="0" 
              max="300" 
              value={pendingAttendance}
              onChange={(e) => setPendingAttendance(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'hsl(262, 83%, 58%)', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--muted-fg)', marginTop: 4 }}>
              <span>0 (Clear)</span>
              <span style={{ color: 'var(--destructive)', fontWeight: 600 }}>100 Record limit</span>
              <span>300 logs</span>
            </div>
          </div>

          {/* Evaluation Task Checkbox */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '13px', color: 'var(--foreground)' }}>
            <input 
              type="checkbox" 
              checked={evaluationPending}
              onChange={(e) => setEvaluationPending(e.target.checked)}
              style={{ width: 17, height: 17, accentColor: 'hsl(262, 83%, 58%)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 600 }}>Evaluation Backlogs Pending</span>
              <span style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>Active ungraded assignments</span>
            </div>
          </label>

          {/* Exam Duty Active Checkbox */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '13px', color: 'var(--foreground)' }}>
            <input 
              type="checkbox" 
              checked={examDutyActive}
              onChange={(e) => setExamDutyActive(e.target.checked)}
              style={{ width: 17, height: 17, accentColor: 'hsl(262, 83%, 58%)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 600 }}>Exam Proctoring Duties</span>
              <span style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>Active invigilation sessions</span>
            </div>
          </label>

          {/* Student Mentoring burden */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '13px', color: 'var(--foreground)' }}>
            <input 
              type="checkbox" 
              checked={mentoringCount}
              onChange={(e) => setMentoringCount(e.target.checked)}
              style={{ width: 17, height: 17, accentColor: 'hsl(262, 83%, 58%)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 600 }}>Mentoring Active Responsibilities</span>
              <span style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>&gt; 25 active students mentored</span>
            </div>
          </label>
        </div>

        {/* AI Diagnostics Column */}
        <div className="lg:col-span-2" style={{
          background: 'var(--card)',
          borderRadius: '24px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 20
        }}>
          {/* Output Banner displaying calculated metrics */}
          <div style={{
            background: banner.bg,
            border: banner.border,
            borderRadius: '16px',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}>
            {banner.icon}
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: banner.text, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  AI Workload Level:
                </span>
                <span style={{ fontSize: '18px', fontWeight: 800, color: banner.text }}>
                  {banner.status}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--muted-fg)', marginLeft: 8 }}>
                  (Burdens Intensity Index: {workloadScore}%)
                </span>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--foreground)', marginTop: 4, opacity: 0.8 }}>
                {banner.desc}
              </p>
            </div>
          </div>

          {/* Dynamic dynamic reasons and recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Reason output */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--foreground)', borderBottom: '1px solid var(--border)', paddingBottom: 6, marginBottom: 10 }}>
                📢 Workload Reason Diagnostics
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {reasons.map((r, idx) => (
                  <div key={idx} style={{ 
                    fontSize: '12.5px', 
                    color: 'var(--foreground)',
                    background: 'var(--secondary)', 
                    padding: '8px 12px', 
                    borderRadius: '10px',
                    lineHeight: 1.4
                  }} dangerouslySetInnerHTML={{ __html: r }} />
                ))}
              </div>
            </div>

            {/* Suggestions output */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--foreground)', borderBottom: '1px solid var(--border)', paddingBottom: 6, marginBottom: 10 }}>
                💡 Optimization Recommendations
              </h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 16, margin: 0 }}>
                {suggestions.map((s, idx) => (
                  <li key={idx} style={{ fontSize: '12.5px', color: 'var(--foreground)', lineHeight: 1.4, listStyleType: 'disc' }}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

      </div>

      {/* Grid of parameter widgets */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        
        {/* Param 1: Assigned Subjects */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Subjects Assigned</span>
            <BookOpen size={14} style={{ color: 'hsl(262, 83%, 58%)' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{subjectsCount} Courses</h4>
          <span style={{ fontSize: '10px', color: subjectsCount >= 5 ? '#ef4444' : '#22c55e', fontWeight: 600 }}>
            {subjectsCount >= 5 ? '⚠️ High burden' : '✅ Optimal'}
          </span>
        </div>

        {/* Param 2: Lectures conducted */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Weekly Lectures</span>
            <Calendar size={14} style={{ color: 'hsl(221, 83%, 53%)' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{lecturesCompleted} hrs</h4>
          <span style={{ fontSize: '10px', color: lecturesCompleted > 25 ? '#ef4444' : '#22c55e', fontWeight: 600 }}>
            {lecturesCompleted > 25 ? '⚠️ Timetable saturated' : '✅ Balanced'}
          </span>
        </div>

        {/* Param 3: Pending Attendance */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Pending Attendance</span>
            <Clock size={14} style={{ color: 'hsl(262, 83%, 58%)' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{pendingAttendance} logs</h4>
          <span style={{ fontSize: '10px', color: pendingAttendance > 100 ? '#ef4444' : '#22c55e', fontWeight: 600 }}>
            {pendingAttendance > 100 ? '⚠️ High backlog' : '✅ Clear'}
          </span>
        </div>

        {/* Param 4: Evaluation backlogs */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Evaluation Task</span>
            <FileText size={14} style={{ color: 'hsl(221, 83%, 53%)' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{evaluationPending ? 'Ungraded' : 'Graded'}</h4>
          <span style={{ fontSize: '10px', color: evaluationPending ? '#f59e0b' : '#22c55e', fontWeight: 600 }}>
            {evaluationPending ? '⚠️ Submissions pending' : '✅ All Done'}
          </span>
        </div>

        {/* Param 5: Mentored students */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Student Mentoring</span>
            <Users size={14} style={{ color: '#22c55e' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{mentoringCount ? '> 25' : '15'} stds</h4>
          <span style={{ fontSize: '10px', color: '#22c55e', fontWeight: 600 }}>
            ✅ Mentor active
          </span>
        </div>

        {/* Param 6: Invigilation exam duties */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Exam Duties</span>
            <Activity size={14} style={{ color: '#22c55e' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{examDutyActive ? 'Active' : 'None'}</h4>
          <span style={{ fontSize: '10px', color: examDutyActive ? '#f59e0b' : '#22c55e', fontWeight: 600 }}>
            {examDutyActive ? '⚠️ Invigilating' : '✅ Free'}
          </span>
        </div>

      </div>

      {/* Graphical Analytics section */}
      <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 20 }}>
        📊 Workload Distribution & Optimization Charts
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Department-wise comparison */}
        <div style={{
          background: 'var(--card)',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 18 }}>
            📊 Bar Chart: Department-wise Average Workload Comparison (%)
          </h4>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={deptWorkloadData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-fg)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--muted-fg)" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '10px' }} />
                <Bar dataKey="AvgWorkload" fill="hsl(262, 83%, 58%)" radius={[6, 6, 0, 0]}>
                  {deptWorkloadData.map((entry, index) => {
                    const colorsList = ['hsl(262, 83%, 58%)', 'hsl(221, 83%, 53%)', '#f59e0b', '#22c55e'];
                    return <Cell key={`cell-${index}`} fill={colorsList[index % colorsList.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Weekly workload trends */}
        <div style={{
          background: 'var(--card)',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 18 }}>
            📈 Area Chart: Weekly Workload Trend Progression (%)
          </h4>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={weeklyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-fg)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--muted-fg)" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '10px' }} />
                <Area type="monotone" dataKey="Workload" stroke="hsl(221, 83%, 53%)" fillOpacity={1} fill="url(#colorTrend)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Scheduled vs Conducted lectures */}
        <div style={{
          background: 'var(--card)',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 18 }}>
            📊 Bar Chart: Scheduled vs Conducted Lectures Daily Count
          </h4>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={lectureCountData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-fg)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--muted-fg)" fontSize={11} tickLine={false} domain={[0, 6]} />
                <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '10px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: 10 }} />
                <Bar dataKey="Scheduled" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Conducted" fill="hsl(262, 83%, 58%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Allocation weight breakdown */}
        <div style={{
          background: 'var(--card)',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 18 }}>
            🍩 Pie Chart: Active Burden Allocations Weightage
          </h4>
          <div style={{ width: '100%', height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '60%', height: '100%' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={dutyBreakdownData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {dutyBreakdownData.map((entry, index) => {
                      const colorsList = ['hsl(262, 83%, 58%)', 'hsl(221, 83%, 53%)', '#f59e0b', '#ef4444', '#22c55e'];
                      return <Cell key={`cell-${index}`} fill={colorsList[index % colorsList.length]} />;
                    })}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '40%' }}>
              {dutyBreakdownData.map((entry, index) => {
                const colorsList = ['hsl(262, 83%, 58%)', 'hsl(221, 83%, 53%)', '#f59e0b', '#ef4444', '#22c55e'];
                return (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '10.5px' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: colorsList[index], flexShrink: 0 }} />
                    <span style={{ color: 'var(--foreground)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {entry.name}: {entry.value}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
