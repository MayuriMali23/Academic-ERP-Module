import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Clock, CheckCircle2, XCircle, Download, AlertCircle, Eye, Search, Filter } from 'lucide-react';
import { toast } from 'sonner';
import PageTransition from '../../components/blocks/PageTransition';
import { documentsApi } from '../../api';
import useAuthStore from '../../store/authStore';
import { formatDate } from '../../lib/utils';
import { API_BASE } from '../../lib/constants';

export default function AdminDocuments() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('');
  const [selectedReq, setSelectedReq] = useState(null);
  const [note, setNote] = useState('');
  const token = useAuthStore(s => s.accessToken);

  const { data: reqsData, isLoading } = useQuery({
    queryKey: ['admin-documents', filter],
    queryFn: () => documentsApi.getAll(filter)
  });
  const requests = reqsData?.data || [];

  const receiveMut = useMutation({
    mutationFn: (id) => documentsApi.receive(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-documents'] });
      toast.success('Marked as received');
    }
  });

  const processMut = useMutation({
    mutationFn: ({ id, data }) => documentsApi.process(id, data),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['admin-documents'] });
      toast.success(res.message || 'Processed successfully');
      setSelectedReq(null);
      setNote('');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Processing failed')
  });

  const handleAction = (action) => {
    if (!selectedReq) return;
    processMut.mutate({ id: selectedReq.id, data: { action, adminNote: note } });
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
        borderRadius: 9999, fontSize: '11px', fontWeight: 600, background: s.bg, color: s.text 
      }}>
        <Icon size={12} /> {s.label}
      </span>
    );
  };

  return (
    <PageTransition>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={24} color="var(--primary)" /> Document Management
          </h1>
          <p style={{ color: 'var(--muted-fg)', fontSize: '14px', marginTop: 4 }}>Review and approve student document requests</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
           <select 
             value={filter} 
             onChange={e => setFilter(e.target.value)}
             style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--card)', fontSize: '13px', outline: 'none' }}
           >
             <option value="">All Status</option>
             <option value="PENDING">Pending</option>
             <option value="RECEIVED">Received</option>
             <option value="APPROVED">Accepted</option>
             <option value="REJECTED">Rejected</option>
           </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedReq ? '1fr 380px' : '1fr', gap: 24, transition: 'all 0.3s' }}>
        
        {/* Main List */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>
                {['Student', 'Document', 'Date', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted-fg)', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--muted-fg)' }}>Loading requests...</td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--muted-fg)' }}>No document requests found.</td></tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border)', background: selectedReq?.id === r.id ? 'var(--muted)' : 'transparent' }}>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontWeight: 600 }}>{r.studentId?.fullName}</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted-fg)' }}>ID: {r.studentId?.studentId}</div>
                    </td>
                    <td style={{ padding: '16px 20px', fontWeight: 500 }}>{r.documentType.replace(/_/g, ' ')}</td>
                    <td style={{ padding: '16px 20px', fontSize: '13px' }}>{formatDate(r.createdAt)}</td>
                    <td style={{ padding: '16px 20px' }}>{getStatusBadge(r.status)}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button 
                          onClick={() => { setSelectedReq(r); setNote(r.adminNote || ''); }}
                          style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--background)', color: 'var(--primary)', cursor: 'pointer' }}
                        >
                          <Eye size={16} />
                        </button>
                        {r.status === 'PENDING' && (
                          <button 
                            onClick={() => receiveMut.mutate(r.id)}
                            style={{ padding: '6px', borderRadius: '6px', border: '1px solid #0284c7', background: '#e0f2fe', color: '#0284c7', cursor: 'pointer' }}
                            title="Mark as Received"
                          >
                            <AlertCircle size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Action Panel */}
        {selectedReq && (
          <div style={{ 
            background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', 
            padding: '24px', position: 'sticky', top: 24, height: 'fit-content', boxShadow: 'var(--shadow-lg)' 
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Review Request</h3>
              <button onClick={() => setSelectedReq(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-fg)' }}><XCircle size={20} /></button>
            </div>

            <div style={{ marginBottom: 20, padding: 16, background: 'var(--muted)', borderRadius: 12 }}>
              <p style={{ fontSize: 12, color: 'var(--muted-fg)', margin: '0 0 4px' }}>Document Type</p>
              <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 12px' }}>{selectedReq.documentType.replace(/_/g, ' ')}</p>
              
              <p style={{ fontSize: 12, color: 'var(--muted-fg)', margin: '0 0 4px' }}>Student Reason</p>
              <p style={{ fontSize: 14, color: 'var(--foreground)', margin: 0, fontStyle: 'italic' }}>"{selectedReq.reason}"</p>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--muted-fg)', marginBottom: 8 }}>Admin Note / Rejection Reason</label>
              <textarea 
                value={note}
                onChange={e => setNote(e.target.value)}
                style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--background)', fontSize: 14, outline: 'none', minHeight: 100, resize: 'none' }}
                placeholder="Add a note or reason for rejection..."
              />
            </div>

            {selectedReq.status === 'APPROVED' ? (
               <div style={{ textAlign: 'center' }}>
                 <p style={{ color: '#16a34a', fontWeight: 600, fontSize: 14, marginBottom: 12 }}>✓ This request has been approved.</p>
                 <a 
                   href={`${API_BASE}/api/documents/${selectedReq.id}/download?token=${token}`} 
                   target="_blank" rel="noreferrer"
                   style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#16a34a', color: '#fff', textDecoration: 'none', padding: '12px', borderRadius: 8, fontWeight: 600 }}
                 >
                   <Download size={18} /> Download Generated PDF
                 </a>
               </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <button 
                  onClick={() => handleAction('REJECTED')}
                  disabled={processMut.isPending}
                  style={{ padding: '12px', borderRadius: 8, border: '1px solid #dc2626', background: '#fee2e2', color: '#dc2626', fontWeight: 700, cursor: 'pointer' }}
                >
                  Reject
                </button>
                <button 
                  onClick={() => handleAction('APPROVED')}
                  disabled={processMut.isPending}
                  style={{ padding: '12px', borderRadius: 8, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
                >
                  {processMut.isPending ? 'Generating...' : 'Approve & Generate'}
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </PageTransition>
  );
}
