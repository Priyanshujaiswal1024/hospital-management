import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Download, Loader2, Pill } from 'lucide-react';

export default function DoctorPrescriptions() {
    const navigate = useNavigate();
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading,        setLoading]       = useState(true);
    const [search,         setSearch]        = useState('');

    useEffect(() => {
        api.get('/doctors/prescriptions')
            .then(r => setPrescriptions(r.data || []))
            .catch(() => setPrescriptions([]))
            .finally(() => setLoading(false));
    }, []);

    const filtered = prescriptions.filter(p =>
        !search ||
        p.patientName?.toLowerCase().includes(search.toLowerCase())
    );

    const bgColors = ['#EFF6FF','#FDF4FF','#FFF7ED','#F0FDF4','#FEF2F2'];
    const txColors = ['#185FA5','#7e22ce','#c2410c','#15803d','#dc2626'];

    return (
        <div style={{ display:'flex', flexDirection:'column', height:'100%', background:'#f8fafc', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>
            <style>{`
                .prx-row:hover { background:#f8fafc!important; cursor:pointer; }
            `}</style>

            {/* Hero */}
            <div style={{ background:'#0f172a', padding:'20px 28px 24px', flexShrink:0 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <div>
                        <div style={{ fontSize:'11px', color:'rgba(255,255,255,.6)', fontWeight:500, marginBottom:'4px' }}>Patient care</div>
                        <div style={{ fontSize:'20px', fontWeight:600, color:'#fff', fontFamily:"'DM Sans', 'Inter', sans-serif", display:'flex', alignItems:'center', gap:8 }}><Pill size={20}/>Prescriptions</div>
                        <div style={{ fontSize:'11px', color:'rgba(255,255,255,.55)', marginTop:'3px' }}>
                            {loading ? 'Loading...' : `${prescriptions.length} prescriptions written`}
                        </div>
                    </div>
                    <button onClick={() => navigate('/doctor/dashboard')} style={{ padding:'8px 16px', borderRadius:'9px', border:'1px solid rgba(255,255,255,.25)', background:'rgba(255,255,255,.12)', color:'#fff', fontSize:'12px', fontWeight:600, cursor:'pointer' }}>← Dashboard</button>
                </div>
            </div>

            <div style={{ flex:1, overflowY:'auto', padding:'20px 28px' }}>
                <input value={search} onChange={e => setSearch(e.target.value)}
                       placeholder="Search by patient name..."
                       style={{ width:'100%', maxWidth:'420px', border:'1px solid #e2e8f0', borderRadius:'10px', padding:'10px 14px', fontSize:'12px', background:'#fff', boxSizing:'border-box', marginBottom:'16px', outline:'none', fontFamily:"'DM Sans', 'Inter', sans-serif" }}
                />

                <div style={{ background:'#fff', borderRadius:'16px', border:'1px solid #e8edf2', boxShadow:'0 1px 6px rgba(0,0,0,.04)', overflow:'hidden' }}>
                    {/* Header */}
                    <div style={{ display:'grid', gridTemplateColumns:'2.2fr 1.5fr 1.1fr 1.3fr 1fr', padding:'11px 20px', background:'#f8fafc', borderBottom:'2px solid #f1f5f9' }}>
                        {['Patient','Medicines','Count','Date','Download'].map(h => (
                            <div key={h} style={{ fontSize:'11px', fontWeight:600, color:'#64748b' }}>{h}</div>
                        ))}
                    </div>

                    {loading ? (
                        <div style={{ padding:'60px', textAlign:'center', color:'#94a3b8', display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}><Loader2 size={22} color="#94a3b8" style={{ animation:'spin 1s linear infinite' }}/><span style={{ fontSize:13 }}>Loading prescriptions...</span></div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding:'70px 20px', textAlign:'center' }}>
                            <Pill size={40} color="#e2e8f0" style={{ display:'block', margin:'0 auto 12px' }}/>
                            <div style={{ fontSize:'15px', fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                                {search ? `No results for "${search}"` : 'No prescriptions yet'}
                            </div>
                            <div style={{ fontSize:'12px', color:'#94a3b8' }}>Prescriptions are created from appointment actions</div>
                        </div>
                    ) : filtered.map((p, idx) => {
                        const ini = p.patientName?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || '??';
                        const medCount = p.medicines?.length ?? 0;
                        const dateStr = p.createdAt
                            ? new Date(p.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
                            : '—';
                        const medPreview = p.medicines?.slice(0,2).map(m => m.medicineName).join(', ') || '—';

                        async function downloadPdf(e) {
                            e.stopPropagation(); // prevent row click
                            try {
                                const res = await api.get(`/prescriptions/${p.id}/download`, { responseType:'blob' });
                                const url = URL.createObjectURL(new Blob([res.data],{type:'application/pdf'}));
                                const a = document.createElement('a');
                                a.href = url; a.download = `prescription-${p.id}.pdf`; a.click();
                                URL.revokeObjectURL(url);
                            } catch { alert('Download failed'); }
                        }

                        return (
                            <div
                                key={p.id || idx}
                                className="prx-row"
                                onClick={() => navigate(`/doctor/prescriptions/${p.id}`)}
                                style={{ display:'grid', gridTemplateColumns:'2.2fr 1.5fr 1.1fr 1.3fr 1fr', padding:'13px 20px', borderBottom:'1px solid #f8fafc', alignItems:'center' }}
                            >
                                <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                                    <div style={{ width:'34px', height:'34px', borderRadius:'10px', background:bgColors[idx%bgColors.length], color:txColors[idx%txColors.length], fontSize:'11px', fontWeight:600, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{ini}</div>
                                    <div>
                                        <div style={{ fontSize:'12px', fontWeight:600, color:'#0f172a' }}>{p.patientName || 'Unknown'}</div>
                                        <div style={{ fontSize:'10px', color:'#94a3b8' }}>Rx #{p.id} · Appt #{p.appointmentId}</div>
                                    </div>
                                </div>
                                <div style={{ fontSize:'11px', color:'#374151', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', paddingRight:'12px' }}>
                                    {medPreview}{medCount > 2 ? ` +${medCount-2} more` : ''}
                                </div>
                                <span style={{ background: medCount > 0 ? '#f0fdf4' : '#f3f4f6', color: medCount > 0 ? '#0d9488' : '#6b7280', padding:'3px 10px', borderRadius:'20px', fontSize:'11px', fontWeight:600 }}>
                                    {medCount} {medCount===1?'med':'meds'}
                                </span>
                                <div style={{ fontSize:'11px', color:'#6b7280', fontWeight:500 }}>{dateStr}</div>
                                <button onClick={downloadPdf} style={{ padding:'6px 13px', borderRadius:'8px', border:'1px solid #e2e8f0', background:'#fff', color:'#0d9488', fontSize:'11px', fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}><Download size={12}/>PDF</button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
