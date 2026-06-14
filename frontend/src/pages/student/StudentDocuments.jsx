import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Clock, CheckCircle2, XCircle, Download, AlertCircle, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import PageTransition from '../../components/blocks/PageTransition';
import { documentsApi } from '../../api';
import useAuthStore from '../../store/authStore';
import { formatDate } from '../../lib/utils';
import { API_BASE } from '../../lib/constants';

const DOC_TYPES = [
  { id: 'BONAFIDE', label: 'Bonafide Certificate' },
  { id: 'LC', label: 'Leaving Certificate (LC)' },
  { id: 'TC', label: 'Transfer Certificate (TC)' },
  { id: 'FEE_RECEIPT', label: 'Fee Receipt' },
  { id: 'EXAM_HALL_TICKET', label: 'Exam Hall Ticket' }
];

export default function StudentDocuments() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ documentType: '', reason: '' });
  const token = useAuthStore(s => s.accessToken);

  const { data: reqsData, isLoading } = useQuery({
    queryKey: ['my-documents'],
    queryFn: documentsApi.getMy
  });
  const requests = reqsData?.data || [];

  const createMut = useMutation({
    mutationFn: documentsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-documents'] });
      toast.success('Request submitted successfully!');
      setShowForm(false);
      setFormData({ documentType: '', reason: '' });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Submission failed')
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.documentType || formData.reason.length < 10) {
      toast.error('Please fill all fields (reason min 10 chars)');
      return;
    }
    createMut.mutate(formData);
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: { bg: '#fef3c7', text: '#d97706', icon: Clock, label: 'Pending' },
      RECEIVED: { bg: '#e0f2fe', text: '#0284c7', icon: AlertCircle, label: 'Received Request' },
      APPROVED: { bg: '#dcfce7', text: '#16a34a', icon: CheckCircle2, label: 'Accepted' },
      REJECTED: { bg: '#fee2e2', text: '#dc2626', icon: XCircle, label: 'Rejected' },
    };
    const s = styles[status] || styles.PENDING;
    const Icon = s.icon;
    return (
      <span style={{ 
        display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', 
        borderRadius: 9999, fontSize: '12px', fontWeight: 600, background: s.bg, color: s.text 
      }}>
        <Icon size={13} /> {s.label}
      </span>
    );
  };

  return (
    <PageTransition>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={24} color="var(--primary)" /> Document Requests
          </h1>
          <p style={{ color: 'var(--muted-fg)', fontSize: '14px', marginTop: 4 }}>Apply for official college documents and track status</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          style={{ 
            display: 'flex', alignItems: 'center', gap: 8, background: 'var(--primary)', 
            color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '10px', 
            fontWeight: 600, cursor: 'pointer', boxShadow: 'var(--shadow-md)' 
          }}
        >
          {showForm ? <XCircle size={18} /> : <Plus size={18} />}
          {showForm ? 'Cancel' : 'New Request'}
        </button>
      </div>

      {showForm && (
        <div style={{ 
          background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', 
          padding: '24px', marginBottom: 32, boxShadow: 'var(--shadow-sm)' 
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: 20 }}>Request New Document</h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: 20, alignItems: 'end' }}>
            <div>
              <label style={labelStyle}>Document Type</label>
              <select 
                value={formData.documentType} 
                onChange={e => setFormData({ ...formData, documentType: e.target.value })}
                style={inputStyle}
              >
                <option value="">Select Document</option>
                {DOC_TYPES.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Reason for Request</label>
              <input 
                type="text" 
                placeholder="e.g. Higher education, Job application, etc." 
                value={formData.reason}
                onChange={e => setFormData({ ...formData, reason: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <button 
                type="submit" 
                disabled={createMut.isPending}
                style={{ 
                  width: '100%', background: 'var(--primary)', color: '#fff', border: 'none', 
                  padding: '12px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' 
                }}
              >
                {createMut.isPending ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted-fg)', fontSize: '12px' }}>
            <Calendar size={12} /> Today's Date: {new Date().toLocaleDateString()}
          </div>
        </div>
      )}

      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>
              {['Document', 'Reason', 'Requested Date', 'Status', 'Action'].map(h => (
                <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted-fg)', textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--muted-fg)' }}>Loading your requests...</td></tr>
            ) : requests.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--muted-fg)' }}>No document requests yet.</td></tr>
            ) : (
              requests.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '16px 20px', fontWeight: 600 }}>{r.documentType.replace(/_/g, ' ')}</td>
                  <td style={{ padding: '16px 20px', color: 'var(--muted-fg)', fontSize: '13px' }}>{r.reason}</td>
                  <td style={{ padding: '16px 20px', fontSize: '13px' }}>{formatDate(r.createdAt)}</td>
                  <td style={{ padding: '16px 20px' }}>{getStatusBadge(r.status)}</td>
                  <td style={{ padding: '16px 20px' }}>
                    {r.status === 'APPROVED' && r.pdfPath ? (
                      <a 
                        href={`${API_BASE}/api/documents/${r.id}/download?token=${token}`} 
                        target="_blank" rel="noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, fontSize: '13px' }}
                      >
                        <Download size={16} /> Download
                      </a>
                    ) : (
                      <span style={{ fontSize: '12px', color: 'var(--muted-fg)' }}>Processing...</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </PageTransition>
  );
}

const labelStyle = { display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--muted-fg)', marginBottom: 8 };
const inputStyle = { 
  width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', 
  background: 'var(--background)', color: 'var(--foreground)', fontSize: '14px', outline: 'none' 
};
