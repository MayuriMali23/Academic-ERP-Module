import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Sparkles, ShieldAlert, CheckCircle, AlertTriangle, 
  TrendingUp, Award, Clock, DollarSign, BookOpen, Activity 
} from 'lucide-react';

export default function StudentPerformance() {
  // Simulator State
  const [attendance, setAttendance] = useState(78);
  const [marks, setMarks] = useState(72);
  const [assignmentsDone, setAssignmentsDone] = useState(true);
  const [feesRegular, setFeesRegular] = useState(true);

  // Computed AI Metrics
  const [riskLevel, setRiskLevel] = useState('moderate'); // safe, moderate, high
  const [riskScore, setRiskScore] = useState(40); // 0 to 100
  const [predictedPerformance, setPredictedPerformance] = useState('Average Performer');
  const [predictions, setPredictions] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  // Mock historical data (linked with active sliders for visual responsiveness)
  const [subjectData, setSubjectData] = useState([]);
  const [attVsMarksData, setAttVsMarksData] = useState([]);
  const [semImprovementData, setSemImprovementData] = useState([]);
  const [riskFactors, setRiskFactors] = useState([]);

  useEffect(() => {
    // Dynamic Prediction Engine
    let score = 0;
    
    // Attendance Score weight
    if (attendance < 75) score += 35;
    else if (attendance < 85) score += 15;
    else score += 2;

    // Marks Score weight
    if (marks < 50) score += 35;
    else if (marks < 75) score += 15;
    else score += 2;

    // Assignment Weight
    if (!assignmentsDone) score += 20;

    // Fees Weight
    if (!feesRegular) score += 10;

    // Bound score
    if (score > 100) score = 100;
    if (score < 5) score = 5;
    
    setRiskScore(score);

    // Categories
    let level = 'safe';
    let category = 'High Performer';
    if (score > 60) {
      level = 'high';
      category = 'At Risk';
    } else if (score > 25) {
      level = 'moderate';
      category = 'Average Performer';
    }

    setRiskLevel(level);
    setPredictedPerformance(category);

    // Contextual Predictions
    const preds = [];
    const recs = [];

    if (attendance < 75) {
      preds.push({ text: '⚠️ Attendance trend indicates risk of exam ineligibility in Web Tech & Data Structures.', type: 'danger' });
      recs.push('Increase your attendance percentage to above 75% immediately to prevent exam registration block.');
    } else {
      preds.push({ text: '✅ Attendance trend is safe and conforms to university eligibility norms.', type: 'success' });
    }

    if (marks < 50) {
      preds.push({ text: '⚠️ Student may fail or score below average in Data Structures internal assessment.', type: 'danger' });
      recs.push('Attend specialized extra coaching classes on Tuesdays at 4 PM in Block B.');
    } else if (marks < 70) {
      preds.push({ text: '💡 Student requires additional academic support in weak subject sectors to boost grade points.', type: 'warning' });
      recs.push('Focus on clearing core doubt areas in Software Engineering with your assigned mentor.');
    } else {
      preds.push({ text: '🚀 Performance in Digital Marketing and Web Tech is improving gradually and consistently.', type: 'success' });
      recs.push('Maintain excellent standards! Consider peer tutoring or applying for college technical projects.');
    }

    if (!assignmentsDone) {
      preds.push({ text: '📢 Two or more pending lab submissions are lowering the assignment completion average.', type: 'warning' });
      recs.push('Complete and submit pending MCA course assignments before the upcoming weekend deadline.');
    }

    if (!feesRegular) {
      preds.push({ text: '💸 Unpaid Semester Tuition fees may lead to portal access suspension or fine accruals.', type: 'danger' });
      recs.push('Settle the overdue Semester Fees in the finance portal or upload your fee receipt for admin approval.');
    }

    // Fallback recommendation if empty
    if (recs.length === 0) {
      recs.push('Keep up the brilliant momentum! Prepare for early placement workshops and certifications.');
    }

    setPredictions(preds);
    setRecommendations(recs);

    // Subject data matching dynamic inputs
    setSubjectData([
      { name: 'Data Structure', Marks: marks, Attendance: attendance, minRequired: 75 },
      { name: 'Big Data', Marks: Math.min(marks + 8, 100), Attendance: Math.min(attendance + 5, 100), minRequired: 75 },
      { name: 'Web Tech', Marks: Math.max(marks - 5, 20), Attendance: attendance, minRequired: 75 },
      { name: 'Software Eng.', Marks: Math.min(marks + 12, 100), Attendance: Math.min(attendance + 4, 100), minRequired: 75 },
      { name: 'Digital Mktg', Marks: Math.min(marks + 18, 100), Attendance: Math.min(attendance + 9, 100), minRequired: 75 }
    ]);

    setAttVsMarksData([
      { subject: 'Data Structure', Attendance: attendance, Marks: marks },
      { subject: 'Big Data', Attendance: Math.min(attendance + 5, 100), Marks: Math.min(marks + 8, 100) },
      { subject: 'Web Tech', Attendance: attendance, Marks: Math.max(marks - 5, 20) },
      { subject: 'Software Eng.', Attendance: Math.min(attendance + 4, 100), Marks: Math.min(marks + 12, 100) },
      { subject: 'Digital Mktg', Attendance: Math.min(attendance + 9, 100), Marks: Math.min(marks + 18, 100) }
    ]);

    setSemImprovementData([
      { sem: 'Sem I', SGPA: 7.2 },
      { sem: 'Sem II', SGPA: 7.8 },
      { sem: 'Sem III (Mid)', SGPA: Number((5.0 + (marks / 20)).toFixed(1)) }
    ]);

    setRiskFactors([
      { name: 'Attendance short', value: attendance < 75 ? 35 : 5 },
      { name: 'Low Marks', value: marks < 60 ? 30 : 5 },
      { name: 'Pending Labs', value: !assignmentsDone ? 20 : 2 },
      { name: 'Fee Dues', value: !feesRegular ? 15 : 2 }
    ]);

  }, [attendance, marks, assignmentsDone, feesRegular]);

  const getLevelColor = () => {
    if (riskLevel === 'high') return '#ef4444'; // Red
    if (riskLevel === 'moderate') return '#f59e0b'; // Yellow
    return '#22c55e'; // Green
  };

  const getLevelBanner = () => {
    if (riskLevel === 'high') {
      return {
        bg: 'rgba(239, 68, 68, 0.08)',
        border: '1px solid rgba(239, 68, 68, 0.2)',
        text: '#ef4444',
        icon: <ShieldAlert size={28} className="text-red-500 animate-pulse" />,
        desc: 'Academic Risk is HIGH. Critical issues require immediate focus (attendance/assessment scores).'
      };
    }
    if (riskLevel === 'moderate') {
      return {
        bg: 'rgba(245, 158, 11, 0.08)',
        border: '1px solid rgba(245, 158, 11, 0.2)',
        text: '#f59e0b',
        icon: <AlertTriangle size={28} className="text-amber-500" />,
        desc: 'Academic Risk is MODERATE. Small improvements in attendance or homework completion will restore Safe status.'
      };
    }
    return {
      bg: 'rgba(34, 197, 94, 0.08)',
      border: '1px solid rgba(34, 197, 94, 0.2)',
      text: '#22c55e',
      icon: <CheckCircle size={28} className="text-green-500 animate-bounce" />,
      desc: 'Academic Risk is SAFE. Continue your excellent learning routines and explore placement profiles.'
    };
  };

  const banner = getLevelBanner();

  return (
    <div style={{ padding: '4px 0', fontFamily: "'Inter', sans-serif" }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, hsl(221, 83%, 53%) 0%, hsl(262, 83%, 58%) 100%)',
        borderRadius: '24px',
        padding: '30px 40px',
        color: '#fff',
        boxShadow: '0 10px 30px rgba(37, 99, 235, 0.15)',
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
            <Sparkles size={11} /> AI Prediction Engine Active
          </span>
          <h2 style={{ fontSize: '28px', fontWeight: 800, margin: '12px 0 6px 0', letterSpacing: '-0.5px' }}>
            CIMDR Academic Performance & Risk Analysis
          </h2>
          <p style={{ opacity: 0.85, fontSize: '13.5px', maxWidth: '600px', lineHeight: 1.5 }}>
            This smart monitor continuously parses your attendance, internal marks, and class metrics to predict learning trajectories, exam eligibility, and diagnostic study plans.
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

      {/* Main Grid: Left is Dynamic simulator, Right is AI diagnosis lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Dynamic Simulator Inputs Column */}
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
              ⚡ AI Prediction Simulator
            </h3>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>Adjust sliders to simulate different performance outcomes</span>
          </div>

          {/* Attendance Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '13px' }}>
              <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>Attendance Rate:</span>
              <strong style={{ color: attendance < 75 ? 'var(--destructive)' : 'var(--foreground)' }}>{attendance}%</strong>
            </div>
            <input 
              type="range" 
              min="30" 
              max="100" 
              value={attendance}
              onChange={(e) => setAttendance(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'hsl(221, 83%, 53%)', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--muted-fg)', marginTop: 4 }}>
              <span>30%</span>
              <span style={{ color: 'var(--destructive)', fontWeight: 600 }}>75% Threshold</span>
              <span>100%</span>
            </div>
          </div>

          {/* Internal Marks Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '13px' }}>
              <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>Internal Assessment Marks:</span>
              <strong style={{ color: marks < 50 ? 'var(--destructive)' : 'var(--foreground)' }}>{marks}%</strong>
            </div>
            <input 
              type="range" 
              min="10" 
              max="100" 
              value={marks}
              onChange={(e) => setMarks(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'hsl(262, 83%, 58%)', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--muted-fg)', marginTop: 4 }}>
              <span>10%</span>
              <span style={{ color: 'var(--destructive)', fontWeight: 600 }}>50% passing</span>
              <span>100%</span>
            </div>
          </div>

          {/* Assignment Status Checkbox */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '13px', color: 'var(--foreground)' }}>
            <input 
              type="checkbox" 
              checked={assignmentsDone}
              onChange={(e) => setAssignmentsDone(e.target.checked)}
              style={{ width: 17, height: 17, accentColor: 'hsl(221, 83%, 53%)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 600 }}>All Labs & Assignments Done</span>
              <span style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>No pending lab submissions</span>
            </div>
          </label>

          {/* Fee Payment Regularity */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '13px', color: 'var(--foreground)' }}>
            <input 
              type="checkbox" 
              checked={feesRegular}
              onChange={(e) => setFeesRegular(e.target.checked)}
              style={{ width: 17, height: 17, accentColor: 'hsl(221, 83%, 53%)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 600 }}>Fee Payment Status Regular</span>
              <span style={{ fontSize: '11px', color: 'var(--muted-fg)' }}>No overdue fee balances</span>
            </div>
          </label>
        </div>

        {/* AI Prediction Diagnostics Panel Column (takes 2 widths on large screen) */}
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
          {/* Top banner displaying calculated risk level category */}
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
                  Predicted Status:
                </span>
                <span style={{ fontSize: '18px', fontWeight: 800, color: banner.text }}>
                  {predictedPerformance}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--muted-fg)', marginLeft: 8 }}>
                  (AI Risk Score: {riskScore}%)
                </span>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--foreground)', marginTop: 4, opacity: 0.8 }}>
                {banner.desc}
              </p>
            </div>
          </div>

          {/* Predictions and recommendations split list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Predictions Column */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--foreground)', borderBottom: '1px solid var(--border)', paddingBottom: 6, marginBottom: 10 }}>
                💡 Predicted Trends & Alerts
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {predictions.map((p, idx) => (
                  <div key={idx} style={{ 
                    fontSize: '12.5px', 
                    color: 'var(--foreground)',
                    background: 'var(--secondary)', 
                    padding: '8px 12px', 
                    borderRadius: '10px',
                    lineHeight: 1.4
                  }}>
                    {p.text}
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations Column */}
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--foreground)', borderBottom: '1px solid var(--border)', paddingBottom: 6, marginBottom: 10 }}>
                📌 Dynamic Mentorship Prescriptions
              </h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 16, margin: 0 }}>
                {recommendations.map((r, idx) => (
                  <li key={idx} style={{ fontSize: '12.5px', color: 'var(--foreground)', lineHeight: 1.4, listStyleType: 'disc' }}>
                    {r}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

      </div>

      {/* Grid of evaluated historical parameter cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        
        {/* Param 1: Attendance */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Attendance</span>
            <Activity size={14} style={{ color: 'hsl(221, 83%, 53%)' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{attendance}%</h4>
          <span style={{ fontSize: '10px', color: attendance < 75 ? '#ef4444' : '#22c55e', fontWeight: 600 }}>
            {attendance < 75 ? '⚠️ Below 75% Min' : '✅ Eligible'}
          </span>
        </div>

        {/* Param 2: Internal Marks */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Internal Marks</span>
            <Award size={14} style={{ color: 'hsl(262, 83%, 58%)' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{marks}%</h4>
          <span style={{ fontSize: '10px', color: marks < 50 ? '#ef4444' : '#22c55e', fontWeight: 600 }}>
            {marks < 50 ? '⚠️ Poor Marks' : '✅ Passing'}
          </span>
        </div>

        {/* Param 3: Assignment Completion */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Assignment Done</span>
            <Clock size={14} style={{ color: '#22c55e' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{assignmentsDone ? '100%' : '60%'}</h4>
          <span style={{ fontSize: '10px', color: assignmentsDone ? '#22c55e' : '#f59e0b', fontWeight: 600 }}>
            {assignmentsDone ? '✅ Complete' : '⚠️ Pending Labs'}
          </span>
        </div>

        {/* Param 4: Previous semester results */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Prev Sem SGPA</span>
            <BookOpen size={14} style={{ color: 'hsl(221, 83%, 53%)' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>7.8 SGPA</h4>
          <span style={{ fontSize: '10px', color: '#22c55e', fontWeight: 600 }}>
            ✅ Cleared Sem II
          </span>
        </div>

        {/* Param 5: Class participation */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Participation</span>
            <TrendingUp size={14} style={{ color: 'hsl(262, 83%, 58%)' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>Active</h4>
          <span style={{ fontSize: '10px', color: '#22c55e', fontWeight: 600 }}>
            ✅ Good engagement
          </span>
        </div>

        {/* Param 6: Fee payment regularity */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 600 }}>Fee Status</span>
            <DollarSign size={14} style={{ color: '#22c55e' }} />
          </div>
          <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: 6 }}>{feesRegular ? 'Regular' : 'Overdue'}</h4>
          <span style={{ fontSize: '10px', color: feesRegular ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
            {feesRegular ? '✅ No Dues' : '⚠️ Balance Pending'}
          </span>
        </div>

      </div>

      {/* Visual Graphical Dashboards Section (Recharts charts) */}
      <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 20 }}>
        📊 Predictive Academic Analytics Dashboards
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Subject-wise Performance Trends */}
        <div style={{
          background: 'var(--card)',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 18 }}>
            📈 Area Chart: Subject-wise Marks vs Attendance
          </h4>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={subjectData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMarks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-fg)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--muted-fg)" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '10px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: 10 }} />
                <Area type="monotone" dataKey="Marks" stroke="hsl(221, 83%, 53%)" fillOpacity={1} fill="url(#colorMarks)" strokeWidth={2} />
                <Area type="monotone" dataKey="Attendance" stroke="hsl(262, 83%, 58%)" fillOpacity={1} fill="url(#colorAttendance)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Attendance vs Marks Comparison */}
        <div style={{
          background: 'var(--card)',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 18 }}>
            📊 Bar Chart: Attendance percentage vs Internal Marks
          </h4>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={attVsMarksData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="subject" stroke="var(--muted-fg)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--muted-fg)" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '10px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: 10 }} />
                <Bar dataKey="Attendance" fill="hsl(221, 83%, 53%)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Marks" fill="hsl(262, 83%, 58%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Semester-wise Improvement Analysis */}
        <div style={{
          background: 'var(--card)',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 18 }}>
            📈 Line Chart: SGPA Improvement & Projection Trajectory
          </h4>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={semImprovementData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="sem" stroke="var(--muted-fg)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--muted-fg)" fontSize={11} tickLine={false} domain={[0, 10]} />
                <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '10px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: 10 }} />
                <Line type="monotone" dataKey="SGPA" stroke="hsl(262, 83%, 58%)" strokeWidth={3} activeDot={{ r: 8 }} dot={{ strokeWidth: 2, r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Risk Prediction Charts */}
        <div style={{
          background: 'var(--card)',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          padding: '24px 28px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--foreground)', marginBottom: 18 }}>
            🍩 Pie Chart: Weighted AI Risk Factor Contributors
          </h4>
          <div style={{ width: '100%', height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '60%', height: '100%' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={riskFactors}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {riskFactors.map((entry, index) => {
                      const colorsList = ['hsl(221, 83%, 53%)', 'hsl(262, 83%, 58%)', '#f59e0b', '#ef4444'];
                      return <Cell key={`cell-${index}`} fill={colorsList[index % colorsList.length]} />;
                    })}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Custom Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '40%' }}>
              {riskFactors.map((entry, index) => {
                const colorsList = ['hsl(221, 83%, 53%)', 'hsl(262, 83%, 58%)', '#f59e0b', '#ef4444'];
                return (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '11px' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: colorsList[index] }} />
                    <span style={{ color: 'var(--foreground)', fontWeight: 500 }}>{entry.name}: {entry.value}%</span>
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
