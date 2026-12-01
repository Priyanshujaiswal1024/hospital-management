import { useEffect, useState } from 'react';
import { downloadPdf }         from '../../utils/downloadPdf';
import api                     from '../../api/axios';
import { ClipboardList, Download, ChevronDown, ChevronUp, Loader2, Activity, Calendar, Stethoscope, FileText } from 'lucide-react';

export default function MedicalRecords() {
    const [records, setRecords]         = useState([]);
    const [loading, setLoading]         = useState(true);
    const [downloading, setDownloading] = useState(null);
    const [expanded, setExpanded]       = useState(null);

    useEffect(() => {
        api.get('/medical-records/my')
            .then(({ data }) => setRecords(data))
            .catch(() => setRecords([]))
            .finally(() => setLoading(false));
    }, []);

    async function handleDownload(id) {
        setDownloading(id);
        await downloadPdf(`/medical-records/${id}/download`, `medical-record-${id}.pdf`);
        setDownloading(null);
    }

    return (
        <div style={{ display:'flex', flexDirection:'column', height:'100%', background:'#f8fafc', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>

            {/* Header */}
            <div style={{ background:'#fff', borderBottom:'1px solid #e2e8f0', padding:'14px 22px', position:'sticky', top:0, zIndex:10, boxShadow:'0 1px 6px rgba(0,0,0,.04)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, justifyContent:'space-between' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div style={{ width:34, height:34, borderRadius:9, background:'#0f172a', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <ClipboardList size={17} color="#fff"/>
                        </div>
                        <div>
                            <div style={{ fontSize:15, fontWeight:600, color:'#0f172a', lineHeight:1.1 }}>Medical Records</div>
                            <div style={{ fontSize:11, color:'#64748b', marginTop:1 }}>Your complete health history</div>
                        </div>
                    </div>
                    {!loading && records.length > 0 && (
                        <div style={{ background:'#f0f9ff', border:'1px solid #bae6fd', color:'#0284c7', fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20 }}>
                            {records.length} Record{records.length !== 1 ? 's' : ''}
                        </div>
                    )}
                </div>
            </div>

            <div style={{ flex:1, overflowY:'auto', padding:'18px 22px' }}>
                {loading ? (
                    <div style={{ textAlign:'center', padding:'60px', display:'flex', flexDirection:'column', alignItems:'center', gap:12 }}>
                        <Loader2 size={28} color="#94a3b8" style={{ animation:'spin 1s linear infinite' }}/>
                        <span style={{ color:'#94a3b8', fontSize:13 }}>Loading medical records...</span>
                    </div>
                ) : records.length === 0 ? (
                    <div style={{ textAlign:'center', padding:'70px', color:'#94a3b8' }}>
                        <ClipboardList size={44} color="#e2e8f0" style={{ marginBottom:14, display:'block', margin:'0 auto 14px' }}/>
                        <div style={{ fontWeight:700, color:'#374151', marginBottom:4, fontSize:14 }}>No medical records found</div>
                        <div style={{ fontSize:12 }}>Your records will appear here after consultations</div>
                    </div>
                ) : (
                    <>
                    {/* Vitals Trend Summary (when 2+ records have vitals) */}
                    {(() => {
                        const withWeight = [...records].reverse().filter(r => r.weight != null);
                        const withSpo2   = [...records].reverse().filter(r => r.spo2 != null);
                        const withTemp   = [...records].reverse().filter(r => r.temperature != null);
                        const metrics = [
                            withWeight.length >= 2 ? { label: 'Weight', unit: 'kg', pts: withWeight.map(r => r.weight), color: '#0d9488' } : null,
                            withSpo2.length >= 2   ? { label: 'SpO₂',   unit: '%',  pts: withSpo2.map(r => r.spo2),     color: '#0284c7' } : null,
                            withTemp.length >= 2   ? { label: 'Temp',   unit: '°F', pts: withTemp.map(r => r.temperature), color: '#b45309' } : null,
                        ].filter(Boolean);
                        if (metrics.length === 0) return null;
                        return (
                            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:12, marginBottom:16 }}>
                                {metrics.map(m => {
                                    const min = Math.min(...m.pts), max = Math.max(...m.pts);
                                    const W = 120, H = 32;
                                    const path = m.pts.map((v, i) => {
                                        const x = (i / (m.pts.length - 1)) * W;
                                        const y = H - 4 - ((v - min) / (max - min || 1)) * (H - 8);
                                        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                                    }).join(' ');
                                    return (
                                        <div key={m.label} style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:'12px 14px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:10 }}>
                                            <div>
                                                <div style={{ fontSize:11, color:'#64748b', fontWeight:500 }}>{m.label} trend</div>
                                                <div style={{ fontSize:18, fontWeight:600, color:'#0f172a', fontVariantNumeric:'tabular-nums' }}>{m.pts[m.pts.length - 1]} {m.unit}</div>
                                            </div>
                                            <svg width={W} height={H} style={{ flexShrink:0 }}>
                                                <path d={path} fill="none" stroke={m.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })()}
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                        {records.map((rec, idx) => {
                            const isOpen = expanded === rec.id;
                            return (
                                <div key={rec.id} style={{ background:'#fff', border:`1px solid ${isOpen ? '#bae6fd' : '#e2e8f0'}`, borderRadius:14, overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,.03)', transition:'all .2s' }}>
                                    {/* Record header */}
                                    <div
                                        onClick={() => setExpanded(isOpen ? null : rec.id)}
                                        style={{ padding:'14px 18px', display:'flex', alignItems:'center', justifyContent:'space-between', cursor:'pointer', transition:'background .12s' }}
                                        onMouseEnter={e => e.currentTarget.style.background='#fafafa'}
                                        onMouseLeave={e => e.currentTarget.style.background='#fff'}
                                    >
                                        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                                            <div style={{ width:42, height:42, borderRadius:11, background: isOpen ? '#0d9488' : '#f0f9ff', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all .2s', border:`1px solid ${isOpen?'#0d9488':'#bae6fd'}` }}>
                                                <Activity size={18} color={isOpen?'#fff':'#0284c7'}/>
                                            </div>
                                            <div>
                                                <div style={{ fontSize:14, fontWeight:600, color:'#0f172a' }}>{rec.diagnosis || 'Medical Record'}</div>
                                                <div style={{ fontSize:11, color:'#64748b', marginTop:2, display:'flex', alignItems:'center', gap:8 }}>
                                                    <Calendar size={10}/>
                                                    {rec.visitDate ? new Date(rec.visitDate).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' }) : '—'}
                                                    {rec.doctorId && <span style={{ display:'flex', alignItems:'center', gap:3 }}><Stethoscope size={10}/> Doctor #{rec.doctorId}</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                                            <button
                                                onClick={e => { e.stopPropagation(); handleDownload(rec.id); }}
                                                disabled={downloading === rec.id}
                                                style={{ padding:'6px 11px', borderRadius:8, border:'1px solid #e2e8f0', background:'#fff', color:'#374151', fontSize:11, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}
                                            >
                                                {downloading === rec.id ? <Loader2 size={11} style={{ animation:'spin 1s linear infinite' }}/> : <Download size={11}/>}
                                                PDF
                                            </button>
                                            {isOpen ? <ChevronUp size={16} color="#94a3b8"/> : <ChevronDown size={16} color="#94a3b8"/>}
                                        </div>
                                    </div>

                                    {/* Expanded details */}
                                    {isOpen && (
                                        <div style={{ borderTop:'1px solid #e0f2fe', padding:'16px 18px', background:'#f0f9ff' }}>
                                            {(rec.bloodPressure || rec.heartRate || rec.temperature || rec.spo2 || rec.weight) && (
                                                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(110px, 1fr))', gap:10, marginBottom:14 }}>
                                                    {rec.bloodPressure && (
                                                        <div style={{ background:'#fff', border:'1px solid #e0f2fe', borderRadius:9, padding:'8px 10px' }}>
                                                            <div style={{ fontSize:10, color:'#64748b' }}>Blood pressure</div>
                                                            <div style={{ fontSize:13, fontWeight:600, color:'#0f172a', fontVariantNumeric:'tabular-nums' }}>{rec.bloodPressure} mmHg</div>
                                                        </div>
                                                    )}
                                                    {rec.heartRate != null && (
                                                        <div style={{ background:'#fff', border:'1px solid #e0f2fe', borderRadius:9, padding:'8px 10px' }}>
                                                            <div style={{ fontSize:10, color:'#64748b' }}>Pulse</div>
                                                            <div style={{ fontSize:13, fontWeight:600, color:'#0f172a', fontVariantNumeric:'tabular-nums' }}>{rec.heartRate} bpm</div>
                                                        </div>
                                                    )}
                                                    {rec.temperature != null && (
                                                        <div style={{ background:'#fff', border:'1px solid #e0f2fe', borderRadius:9, padding:'8px 10px' }}>
                                                            <div style={{ fontSize:10, color:'#64748b' }}>Temperature</div>
                                                            <div style={{ fontSize:13, fontWeight:600, color: rec.temperature >= 100.4 ? '#dc2626' : '#0f172a', fontVariantNumeric:'tabular-nums' }}>{rec.temperature} °F</div>
                                                        </div>
                                                    )}
                                                    {rec.spo2 != null && (
                                                        <div style={{ background:'#fff', border:'1px solid #e0f2fe', borderRadius:9, padding:'8px 10px' }}>
                                                            <div style={{ fontSize:10, color:'#64748b' }}>SpO₂</div>
                                                            <div style={{ fontSize:13, fontWeight:600, color: rec.spo2 < 94 ? '#dc2626' : '#0f172a', fontVariantNumeric:'tabular-nums' }}>{rec.spo2}%</div>
                                                        </div>
                                                    )}
                                                    {rec.weight != null && (
                                                        <div style={{ background:'#fff', border:'1px solid #e0f2fe', borderRadius:9, padding:'8px 10px' }}>
                                                            <div style={{ fontSize:10, color:'#64748b' }}>Weight</div>
                                                            <div style={{ fontSize:13, fontWeight:600, color:'#0f172a', fontVariantNumeric:'tabular-nums' }}>{rec.weight} kg</div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                                                {[
                                                    { label:'Diagnosis',         value:rec.diagnosis },
                                                    { label:'Treatment Plan',    value:rec.treatmentPlan || rec.treatment },
                                                    { label:'Symptoms',          value:rec.symptoms },
                                                    { label:'Medicines',         value:rec.medicines },
                                                    { label:'Tests Recommended', value:rec.testsRecommended },
                                                    { label:'Follow-up Date',    value:rec.followUpDate ? new Date(rec.followUpDate).toLocaleDateString('en-IN') : null },
                                                ].map(f => f.value ? (
                                                    <div key={f.label} style={{ background:'#fff', border:'1px solid #e0f2fe', borderRadius:9, padding:'10px 12px' }}>
                                                        <div style={{ fontSize:10, fontWeight:600, color:'#0284c7', marginBottom:4, display:'flex', alignItems:'center', gap:4 }}>
                                                            <FileText size={10}/>{f.label}
                                                        </div>
                                                        <div style={{ fontSize:12, color:'#374151', lineHeight:1.6 }}>{f.value}</div>
                                                    </div>
                                                ) : null)}

                                                {rec.notes && (
                                                    <div style={{ gridColumn:'1/-1', background:'#fff', border:'1px solid #e0f2fe', borderRadius:9, padding:'12px' }}>
                                                        <div style={{ fontSize:10, fontWeight:600, color:'#0284c7', marginBottom:6 }}>Doctor Notes</div>
                                                        <div style={{ fontSize:12, color:'#374151', lineHeight:1.8 }}>{rec.notes}</div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    </>
                )}
            </div>
            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        </div>
    );
}