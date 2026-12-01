import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Pill, Search, Info, AlertCircle, CheckCircle2, ClipboardList, SkipForward, Loader2, Check } from 'lucide-react';

export default function AddPrescription() {
    const { appointmentId } = useParams();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchRes,   setSearchRes]   = useState([]);
    const [selected,    setSelected]    = useState([]);
    const [loading,     setLoading]     = useState(false);
    const [success,     setSuccess]     = useState(false);
    const [error,       setError]       = useState('');
    const [apptInfo,    setApptInfo]    = useState(null);

    useEffect(() => {
        api.get('/doctors/appointments')
            .then(r => {
                const match = (r.data || []).find(a => String(a.id) === String(appointmentId));
                if (match) setApptInfo(match);
            })
            .catch(() => {});
    }, [appointmentId]);

    const clinicalTemplates = [
        { name: 'Viral Fever',         query: 'Paracetamol', frequency: 'Three times daily', durationDays: 5, instructions: 'After meals', quantity: 15 },
        { name: 'Upper Resp. Infect.', query: 'Azithromycin', frequency: 'Once daily', durationDays: 5, instructions: 'After meals', quantity: 5 },
        { name: 'Gastritis / Acidity', query: 'Pantoprazole', frequency: 'Once daily', durationDays: 14, instructions: 'Before breakfast', quantity: 14 },
        { name: 'Hypertension',        query: 'Amlodipine', frequency: 'Once daily', durationDays: 30, instructions: 'Morning after food', quantity: 30 },
    ];

    async function applyTemplate(tpl) {
        try {
            const { data } = await api.get('/medicines/search', { params: { name: tpl.query } });
            if (data && data.length > 0) {
                const med = data[0];
                if (!selected.find(m => m.medicineId === med.id)) {
                    setSelected(prev => [...prev, {
                        medicineId: med.id, medicineName: med.name, type: med.type, stock: med.stock,
                        frequency: tpl.frequency, durationDays: tpl.durationDays,
                        instructions: tpl.instructions, quantity: tpl.quantity,
                    }]);
                }
            } else {
                setSearchQuery(tpl.query);
            }
        } catch {
            setSearchQuery(tpl.query);
        }
    }

    useEffect(() => {
        if (!searchQuery.trim()) { setSearchRes([]); return; }
        const t = setTimeout(async () => {
            try {
                const { data } = await api.get('/medicines/search', { params: { name: searchQuery } });
                setSearchRes(data);
            } catch { setSearchRes([]); }
        }, 400);
        return () => clearTimeout(t);
    }, [searchQuery]);

    function addMedicine(med) {
        if (selected.find(m => m.medicineId === med.id)) return;
        setSelected(prev => [...prev, {
            medicineId: med.id, medicineName: med.name, type: med.type, stock: med.stock,
            frequency: 'Twice daily', durationDays: 7,
            instructions: 'After meals', quantity: 14,
        }]);
        setSearchQuery(''); setSearchRes([]);
    }

    function removeMedicine(id) {
        setSelected(prev => prev.filter(m => m.medicineId !== id));
    }

    function updateMed(id, key, value) {
        setSelected(prev => prev.map(m => m.medicineId === id ? { ...m, [key]: value } : m));
    }

    async function handleSubmit() {
        if (!selected.length) { setError('Add at least one medicine'); return; }
        setLoading(true); setError('');
        try {
            // FIX: correct endpoint, NO diagnosis/notes (those go in MedicalRecord)
            await api.post(`/doctors/appointments/${appointmentId}/prescription`, {
                medicines: selected.map(m => ({
                    medicineId:   m.medicineId,
                    frequency:    m.frequency,
                    durationDays: Number(m.durationDays),
                    instructions: m.instructions,
                    quantity:     Number(m.quantity),
                })),
            });
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create prescription');
        } finally { setLoading(false); }
    }

    const inp = {
        width: '100%', border: '1px solid #e2e8f0', borderRadius: '9px',
        padding: '9px 12px', fontSize: '12px', outline: 'none',
        background: '#fafbfc', fontFamily: "'DM Sans', 'Inter', sans-serif",
        transition: 'border .15s', boxSizing: 'border-box',
    };

    const frequencyOptions = [
        'Once daily','Twice daily','Three times daily','Four times daily',
        'Every 6 hours','Every 8 hours','At bedtime','Before meals','After meals','As needed',
    ];

    if (success) return (
        <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'24px', background:'#f8fafc', minHeight:'100%', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>
            <div style={{ background:'#fff', borderRadius:'20px', padding:'40px 36px', maxWidth:'440px', width:'100%', textAlign:'center', boxShadow:'0 8px 40px rgba(0,0,0,.10)', border:'1px solid #e8edf2' }}>
                <div style={{ width:'72px', height:'72px', borderRadius:'50%', background:'#f0fdf4', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 18px', border:'2px solid #bbf7d0' }}>
                    <CheckCircle2 size={32} color="#16a34a" />
                </div>
                <div style={{ fontSize:'22px', fontWeight:600, color:'#166534', marginBottom:'6px', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>Prescription Created</div>
                <p style={{ fontSize:'12px', color:'#6b7280', marginBottom:'28px', lineHeight:1.8 }}>
                    Prescription saved for <strong>Appointment #{appointmentId}</strong>.<br/>
                    Now add the medical record with diagnosis and notes.
                </p>
                <button
                    onClick={() => navigate(`/doctor/appointments/${appointmentId}/record`)}
                    onMouseEnter={e => e.currentTarget.style.background = '#0f766e'}
                    onMouseLeave={e => e.currentTarget.style.background = '#0d9488'}
                    style={{ width:'100%', padding:'13px', borderRadius:'11px', border:'none', background:'#0d9488', color:'#fff', fontSize:'13px', fontWeight:600, cursor:'pointer', marginBottom:'9px', display:'flex', alignItems:'center', justifyContent:'center', gap:'7px' }}>
                    <ClipboardList size={15} /> Add Medical Record Now
                </button>
                <button
                    onClick={() => navigate('/doctor/appointments')}
                    style={{ width:'100%', padding:'13px', borderRadius:'11px', border:'1.5px solid #e2e8f0', background:'#fff', color:'#374151', fontSize:'13px', fontWeight:600, cursor:'pointer', marginBottom:'9px', display:'flex', alignItems:'center', justifyContent:'center', gap:'7px' }}>
                    <SkipForward size={15} /> Skip — Do it Later
                </button>
                <button
                    onClick={() => navigate('/doctor/prescriptions')}
                    style={{ width:'100%', padding:'11px', borderRadius:'11px', border:'none', background:'#f8fafc', color:'#64748b', fontSize:'12px', fontWeight:500, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'7px' }}>
                    <Pill size={14} /> View All Prescriptions
                </button>
                <div style={{ marginTop:'20px', padding:'12px 14px', background:'#eff6ff', borderRadius:'10px', fontSize:'11px', color:'#1e40af', lineHeight:1.7, textAlign:'left', display:'flex', alignItems:'flex-start', gap:'8px' }}>
                    <Info size={14} style={{ flexShrink:0, marginTop:'2px' }} />
                    <div>
                        Diagnosis &amp; notes go in <strong>Medical Record</strong>, not prescription.<br/>
                        Add it now or from <strong>Appointments → Add Record</strong>.
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div style={{ display:'flex', flexDirection:'column', height:'100%', background:'#f8fafc', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
                .med-inp:focus { border-color:#0d9488!important; }
                .search-item:hover { background:#f0fdf4!important; }
                .remove-btn:hover { background:#fee2e2!important; }
            `}</style>

            {/* Topbar */}
            <div style={{ background:'#0f172a', padding:'16px 24px', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
                <div>
                    <div style={{ fontSize:'11px', color:'rgba(255,255,255,.6)', fontWeight:500, marginBottom:'3px' }}>Patient care</div>
                    <div style={{ fontSize:'18px', fontWeight:600, color:'#fff', fontFamily:"'DM Sans', 'Inter', sans-serif", display:'flex', alignItems:'center', gap:8 }}><Pill size={18}/>Write Prescription</div>
                    <div style={{ fontSize:'11px', color:'rgba(255,255,255,.55)', marginTop:'2px' }}>Appointment #{appointmentId}</div>
                </div>
                <button onClick={() => navigate('/doctor/appointments')} style={{ padding:'8px 18px', borderRadius:'9px', border:'1px solid rgba(255,255,255,.25)', background:'rgba(255,255,255,.12)', color:'#fff', fontSize:'12px', fontWeight:600, cursor:'pointer' }}>← Back</button>
            </div>

            <div style={{ flex:1, overflowY:'auto', padding:'20px 24px' }}>
                {error && (
                    <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', fontSize:'12px', borderRadius:'10px', padding:'10px 14px', marginBottom:'14px', display:'flex', alignItems:'center', gap:'8px' }}><AlertCircle size={14}/>{error}</div>
                )}

                {/* Patient Allergy & Chronic Condition Safety Banner */}
                {(apptInfo?.patientAllergies || apptInfo?.patientChronicConditions) && (
                    <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', padding:'11px 14px', marginBottom:'14px', display:'flex', alignItems:'flex-start', gap:'10px', flexWrap:'wrap' }}>
                        <AlertCircle size={16} color="#dc2626" style={{ flexShrink:0, marginTop:1 }} />
                        <div style={{ fontSize:'12px', color:'#7f1d1d', display:'flex', gap:'16px', flexWrap:'wrap' }}>
                            {apptInfo.patientAllergies && (
                                <span><strong>Allergies:</strong> {apptInfo.patientAllergies}</span>
                            )}
                            {apptInfo.patientChronicConditions && (
                                <span><strong>Chronic conditions:</strong> {apptInfo.patientChronicConditions}</span>
                            )}
                        </div>
                    </div>
                )}

                {/* Info banner — remind doctor diagnosis goes in medical record */}
                <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:'10px', padding:'10px 14px', marginBottom:'14px', fontSize:'11px', color:'#92400e', display:'flex', alignItems:'center', gap:'8px' }}>
                    <Info size={14}/> <span>Only add <strong>medicines</strong> here. Diagnosis &amp; notes go in the <strong>Medical Record</strong>.</span>
                </div>

                {/* Quick Clinical Templates */}
                <div style={{ display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap', marginBottom:'14px' }}>
                    <span style={{ fontSize:'11px', fontWeight:600, color:'#64748b' }}>Quick templates:</span>
                    {clinicalTemplates.map(tpl => (
                        <button
                            key={tpl.name}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            style={{ padding:'4px 10px', borderRadius:'7px', border:'1px solid #cbd5e1', background:'#fff', color:'#0f172a', fontSize:'11px', fontWeight:500, cursor:'pointer' }}
                        >
                            + {tpl.name}
                        </button>
                    ))}
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', height:'calc(100% - 80px)' }}>

                    {/* LEFT — Medicine Search */}
                    <div style={{ background:'#fff', border:'1px solid #e8edf2', borderRadius:'14px', padding:'18px', boxShadow:'0 1px 4px rgba(0,0,0,.04)' }}>
                        <div style={{ fontSize:'12px', fontWeight:600, color:'#64748b', marginBottom:'14px', display:'flex', alignItems:'center', gap:6 }}><Search size={13}/>Search and add medicines</div>
                        <div style={{ position:'relative' }}>
                            <input
                                className="med-inp" style={inp}
                                placeholder="Type medicine name... e.g. Paracetamol"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                            {searchRes.length > 0 && (
                                <div style={{ position:'absolute', top:'100%', left:0, right:0, background:'#fff', border:'1px solid #e2e8f0', borderRadius:'10px', zIndex:50, marginTop:'4px', boxShadow:'0 8px 24px rgba(0,0,0,.12)', maxHeight:'220px', overflowY:'auto' }}>
                                    {searchRes.map(med => (
                                        <div key={med.id} className="search-item" onClick={() => addMedicine(med)}
                                             style={{ padding:'10px 14px', cursor:'pointer', borderBottom:'1px solid #f8fafc', display:'flex', justifyContent:'space-between', alignItems:'center', transition:'background .12s' }}>
                                            <div>
                                                <div style={{ fontSize:'12px', fontWeight:600, color:'#0f172a' }}>{med.name}</div>
                                                <div style={{ fontSize:'10px', color:'#94a3b8', marginTop:'1px' }}>{med.type} · ₹{med.price}</div>
                                            </div>
                                            <span style={{ background:'#f0fdf4', color:'#0d9488', padding:'3px 10px', borderRadius:'6px', fontSize:'10px', fontWeight:600, flexShrink:0 }}>+ Add</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {selected.length === 0 && (
                            <div style={{ textAlign:'center', padding:'20px', color:'#cbd5e1', fontSize:'12px', marginTop:'8px' }}>Search above to add medicines</div>
                        )}
                    </div>

                    {/* RIGHT — Selected Medicines */}
                    <div style={{ background:'#fff', border:'1px solid #e8edf2', borderRadius:'14px', padding:'18px', display:'flex', flexDirection:'column', boxShadow:'0 1px 4px rgba(0,0,0,.04)' }}>
                        <div style={{ fontSize:'12px', fontWeight:600, color:'#64748b', marginBottom:'14px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                            Selected medicines
                            {selected.length > 0 && (
                                <span style={{ background:'#0d9488', color:'#fff', padding:'2px 10px', borderRadius:'20px', fontSize:'10px', fontWeight:600 }}>{selected.length}</span>
                            )}
                        </div>

                        {selected.length === 0 ? (
                            <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'8px', color:'#cbd5e1', fontSize:'12px', textAlign:'center', padding:'20px' }}>
                                <Pill size={36} color="#e2e8f0" style={{ marginBottom:8 }}/>
                                <div style={{ fontWeight:600, color:'#94a3b8' }}>No medicines added yet</div>
                                <div style={{ fontSize:'11px' }}>Search and add from the left panel</div>
                            </div>
                        ) : (
                            <div style={{ display:'flex', flexDirection:'column', gap:'10px', flex:1, overflowY:'auto', marginBottom:'12px' }}>
                                {selected.map(med => (
                                    <div key={med.medicineId} style={{ background:'#f8fafc', borderRadius:'12px', padding:'13px', border:'1px solid #f1f5f9' }}>
                                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px' }}>
                                            <div>
                                                <div style={{ fontSize:'13px', fontWeight:600, color:'#0f172a', display:'flex', alignItems:'center', gap:6 }}>
                                                    {med.medicineName}
                                                    {med.stock != null && med.stock <= 10 && (
                                                        <span style={{ background:'#fef2f2', color:'#dc2626', padding:'1px 6px', borderRadius:'5px', fontSize:'10px', fontWeight:600 }}>
                                                            Low stock ({med.stock})
                                                        </span>
                                                    )}
                                                </div>
                                                <div style={{ fontSize:'10px', color:'#94a3b8', marginTop:'1px' }}>{med.type}</div>
                                            </div>
                                            <button className="remove-btn" onClick={() => removeMedicine(med.medicineId)}
                                                    style={{ background:'#fef2f2', border:'none', borderRadius:'7px', padding:'4px 10px', color:'#dc2626', fontSize:'11px', fontWeight:600, cursor:'pointer', transition:'background .12s' }}>
                                                Remove
                                            </button>
                                        </div>
                                        {/* Quick Dosage & Duration Macros */}
                                        <div style={{ display:'flex', gap:'5px', flexWrap:'wrap', marginBottom:'8px' }}>
                                            {[
                                                { label:'1-0-1', freq:'Twice daily', mult:2 },
                                                { label:'1-0-0', freq:'Once daily', mult:1 },
                                                { label:'1-1-1', freq:'Three times daily', mult:3 },
                                                { label:'SOS',   freq:'As needed', mult:1 },
                                            ].map(macro => (
                                                <button
                                                    key={macro.label}
                                                    type="button"
                                                    onClick={() => {
                                                        updateMed(med.medicineId, 'frequency', macro.freq);
                                                        updateMed(med.medicineId, 'quantity', Math.max(1, Number(med.durationDays || 5) * macro.mult));
                                                    }}
                                                    style={{
                                                        padding:'2px 7px', borderRadius:'5px', fontSize:'10px', fontWeight:600, cursor:'pointer',
                                                        border: med.frequency === macro.freq ? '1px solid #0d9488' : '1px solid #cbd5e1',
                                                        background: med.frequency === macro.freq ? '#f0fdf4' : '#fff',
                                                        color: med.frequency === macro.freq ? '#0d9488' : '#475569',
                                                    }}
                                                >
                                                    {macro.label}
                                                </button>
                                            ))}
                                            {[3, 5, 7, 15].map(d => (
                                                <button
                                                    key={d}
                                                    type="button"
                                                    onClick={() => updateMed(med.medicineId, 'durationDays', d)}
                                                    style={{
                                                        padding:'2px 7px', borderRadius:'5px', fontSize:'10px', fontWeight:600, cursor:'pointer',
                                                        border: Number(med.durationDays) === d ? '1px solid #0d9488' : '1px solid #cbd5e1',
                                                        background: Number(med.durationDays) === d ? '#f0fdf4' : '#fff',
                                                        color: Number(med.durationDays) === d ? '#0d9488' : '#475569',
                                                    }}
                                                >
                                                    {d}d
                                                </button>
                                            ))}
                                        </div>
                                        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px' }}>
                                            <div>
                                                <label style={{ fontSize:'11px', fontWeight:500, color:'#64748b', display:'block', marginBottom:'3px' }}>Frequency</label>
                                                <select className="med-inp" style={{ ...inp, padding:'6px 9px' }} value={med.frequency} onChange={e => updateMed(med.medicineId,'frequency',e.target.value)}>
                                                    {frequencyOptions.map(f => <option key={f}>{f}</option>)}
                                                </select>
                                            </div>
                                            <div>
                                                <label style={{ fontSize:'11px', fontWeight:500, color:'#64748b', display:'block', marginBottom:'3px' }}>Duration (days)</label>
                                                <input type="number" className="med-inp" style={{ ...inp, padding:'6px 9px' }} value={med.durationDays} min="1" onChange={e => updateMed(med.medicineId,'durationDays',e.target.value)} />
                                            </div>
                                            <div>
                                                <label style={{ fontSize:'11px', fontWeight:500, color:'#64748b', display:'block', marginBottom:'3px' }}>Quantity</label>
                                                <input type="number" className="med-inp" style={{ ...inp, padding:'6px 9px' }} value={med.quantity} min="1" onChange={e => updateMed(med.medicineId,'quantity',e.target.value)} />
                                            </div>
                                            <div>
                                                <label style={{ fontSize:'11px', fontWeight:500, color:'#64748b', display:'block', marginBottom:'3px' }}>Instructions</label>
                                                <input className="med-inp" style={{ ...inp, padding:'6px 9px' }} value={med.instructions} placeholder="e.g. After meals" onChange={e => updateMed(med.medicineId,'instructions',e.target.value)} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {selected.length > 0 && (
                            <button onClick={handleSubmit} disabled={loading}
                                    onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#0f766e'; }}
                                    onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#0d9488'; }}
                                    style={{ width:'100%', padding:'13px', borderRadius:'11px', border:'none', background: loading ? '#9ca3af' : '#0d9488', color:'#fff', fontSize:'13px', fontWeight:600, cursor: loading ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'7px', transition:'background .15s' }}>
                                {loading ? <><Loader2 size={15} /> Creating...</> : <><Check size={15} /> Create Prescription ({selected.length} medicine{selected.length > 1 ? 's' : ''})</>}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
