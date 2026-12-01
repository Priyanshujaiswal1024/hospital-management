import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { CheckCircle2, AlertCircle, Info, ClipboardList } from 'lucide-react';

export default function CreateMedicalRecord() {
    const { appointmentId } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        diagnosis: '', notes: '', symptoms: '',
        treatmentPlan: '', testsRecommended: '', prescriptionId: '',
        bloodPressure: '', heartRate: '', temperature: '', spo2: '', weight: '', followUpDate: '',
    });
    const [loading,  setLoading]  = useState(false);
    const [success,  setSuccess]  = useState(false);
    const [error,    setError]    = useState('');
    const [rxAutoFilled, setRxAutoFilled] = useState(false);
    const [apptInfo, setApptInfo] = useState(null);

    // ── AUTO-FETCH prescription ID & appointment safety info ──
    useEffect(() => {
        api.get('/doctors/prescriptions')
            .then(r => {
                const match = (r.data || []).find(
                    p => String(p.appointmentId) === String(appointmentId)
                );
                if (match) {
                    setForm(f => ({ ...f, prescriptionId: match.id }));
                    setRxAutoFilled(true);
                }
            })
            .catch(() => {});
        api.get('/doctors/appointments')
            .then(r => {
                const match = (r.data || []).find(a => String(a.id) === String(appointmentId));
                if (match) setApptInfo(match);
            })
            .catch(() => {});
    }, [appointmentId]);

    const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        if (!form.diagnosis.trim()) { setError('Diagnosis is required'); return; }
        setError(''); setLoading(true);
        try {
            await api.post('/medical-records', {
                appointmentId:    Number(appointmentId),
                prescriptionId:   form.prescriptionId ? Number(form.prescriptionId) : null,
                diagnosis:        form.diagnosis,
                notes:            form.notes,
                symptoms:         form.symptoms,
                treatmentPlan:    form.treatmentPlan,
                testsRecommended: form.testsRecommended,
                bloodPressure:    form.bloodPressure || null,
                heartRate:        form.heartRate ? Number(form.heartRate) : null,
                temperature:      form.temperature ? Number(form.temperature) : null,
                spo2:             form.spo2 ? Number(form.spo2) : null,
                weight:           form.weight ? Number(form.weight) : null,
                followUpDate:     form.followUpDate || null,
            });
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create medical record');
        } finally { setLoading(false); }
    }

    const inp = {
        width:'100%', border:'1px solid #e5e7eb', borderRadius:'9px',
        padding:'9px 12px', fontSize:'12px', outline:'none',
        background:'#fafafa', fontFamily:"'DM Sans', 'Inter', sans-serif",
        boxSizing:'border-box',
    };

    const lbl = {
        fontSize:'12px', fontWeight:600, color:'#374151',
        marginBottom:'4px', display:'block',
    };

    if (success) return (
        <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'24px', background:'#f8fafc', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>
            <div style={{ background:'#fff', borderRadius:'16px', padding:'40px', maxWidth:'400px', width:'100%', textAlign:'center', border:'1px solid #f0f0f0' }}>
                <div style={{ width:'64px', height:'64px', borderRadius:'50%', background:'#f0fdf4', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px', border:'2px solid #bbf7d0' }}><CheckCircle2 size={28} color="#16a34a"/></div>
                <div style={{ fontSize:'18px', fontWeight:600, color:'#166534', marginBottom:'8px' }}>Medical Record Created</div>
                <p style={{ fontSize:'12px', color:'#6b7280', marginBottom:'20px', lineHeight:1.7 }}>
                    Record saved for appointment #{appointmentId}.
                    {form.prescriptionId && <><br/>Linked to Prescription #{form.prescriptionId}.</>}
                </p>
                <button onClick={() => navigate('/doctor/appointments')}
                        onMouseEnter={e => e.currentTarget.style.background = '#0f766e'}
                        onMouseLeave={e => e.currentTarget.style.background = '#0d9488'}
                        style={{ width:'100%', padding:'11px', borderRadius:'10px', border:'none', background:'#0d9488', color:'#fff', fontSize:'13px', fontWeight:600, cursor:'pointer' }}>
                    Back to Appointments
                </button>
            </div>
        </div>
    );

    return (
        <div style={{ display:'flex', flexDirection:'column', height:'100%', background:'#f8fafc', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>
            <div style={{ background:'#0f172a', padding:'14px 20px', display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:10 }}>
                <div>
                    <div style={{ fontSize:'16px', fontWeight:600, color:'#fff' }}>Create Medical Record</div>
                    <div style={{ fontSize:'11px', color:'rgba(255,255,255,.6)' }}>Appointment #{appointmentId}</div>
                </div>
                <button onClick={() => navigate('/doctor/appointments')}
                        style={{ padding:'7px 14px', borderRadius:'8px', border:'1px solid rgba(255,255,255,.25)', background:'rgba(255,255,255,.12)', color:'#fff', fontSize:'12px', fontWeight:600, cursor:'pointer' }}>
                    ← Back
                </button>
            </div>

            <div style={{ flex:1, overflowY:'auto', padding:'18px 20px' }}>
                <div style={{ maxWidth:'600px' }}>
                    {error && (
                        <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', fontSize:'12px', borderRadius:'9px', padding:'10px 14px', marginBottom:'14px', display:'flex', alignItems:'center', gap:'8px' }}>
                            <AlertCircle size={14} /> {error}
                        </div>
                    )}

                    {(apptInfo?.patientAllergies || apptInfo?.patientChronicConditions) && (
                        <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', padding:'11px 14px', marginBottom:'14px', display:'flex', alignItems:'flex-start', gap:'10px', flexWrap:'wrap' }}>
                            <AlertCircle size={16} color="#dc2626" style={{ flexShrink:0, marginTop:1 }} />
                            <div style={{ fontSize:'12px', color:'#7f1d1d', display:'flex', gap:'14px', flexWrap:'wrap' }}>
                                {apptInfo.patientAllergies && <span><strong>Allergies:</strong> {apptInfo.patientAllergies}</span>}
                                {apptInfo.patientChronicConditions && <span><strong>Chronic conditions:</strong> {apptInfo.patientChronicConditions}</span>}
                            </div>
                        </div>
                    )}

                    <div style={{ background:'#fff', border:'1px solid #e8edf2', borderRadius:'12px', padding:'20px' }}>
                        <div style={{ fontSize:'12px', fontWeight:600, color:'#64748b', marginBottom:'16px' }}>
                            SOAP clinical notes &amp; vitals
                        </div>
                        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>

                            {/* Objective Vitals */}
                            <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:'10px', padding:'12px 14px' }}>
                                <div style={{ fontSize:'11px', fontWeight:600, color:'#475569', marginBottom:'10px' }}>Objective vitals (optional)</div>
                                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(105px, 1fr))', gap:'8px' }}>
                                    <div>
                                        <label style={{ fontSize:'10px', color:'#64748b', display:'block', marginBottom:3 }}>BP (mmHg)</label>
                                        <input style={{ ...inp, padding:'7px 9px', background:'#fff' }} placeholder="120/80" value={form.bloodPressure} onChange={set('bloodPressure')} />
                                    </div>
                                    <div>
                                        <label style={{ fontSize:'10px', color: (form.heartRate && (Number(form.heartRate) > 100 || Number(form.heartRate) < 50)) ? '#dc2626' : '#64748b', display:'block', marginBottom:3 }}>Pulse (bpm)</label>
                                        <input type="number" style={{ ...inp, padding:'7px 9px', background:'#fff' }} placeholder="72" value={form.heartRate} onChange={set('heartRate')} />
                                    </div>
                                    <div>
                                        <label style={{ fontSize:'10px', color: (form.temperature && Number(form.temperature) >= 100.4) ? '#dc2626' : '#64748b', display:'block', marginBottom:3 }}>Temp (°F)</label>
                                        <input type="number" step="0.1" style={{ ...inp, padding:'7px 9px', background:'#fff' }} placeholder="98.6" value={form.temperature} onChange={set('temperature')} />
                                    </div>
                                    <div>
                                        <label style={{ fontSize:'10px', color: (form.spo2 && Number(form.spo2) < 94) ? '#dc2626' : '#64748b', display:'block', marginBottom:3 }}>SpO₂ (%)</label>
                                        <input type="number" style={{ ...inp, padding:'7px 9px', background:'#fff' }} placeholder="98" value={form.spo2} onChange={set('spo2')} />
                                    </div>
                                    <div>
                                        <label style={{ fontSize:'10px', color:'#64748b', display:'block', marginBottom:3 }}>Weight (kg)</label>
                                        <input type="number" step="0.1" style={{ ...inp, padding:'7px 9px', background:'#fff' }} placeholder="68" value={form.weight} onChange={set('weight')} />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label style={lbl}>Diagnosis *</label>
                                <input style={inp} placeholder="e.g. Acute Viral Fever..." value={form.diagnosis} onChange={set('diagnosis')} required />
                            </div>

                            <div>
                                <label style={lbl}>Symptoms</label>
                                <input style={inp} placeholder="e.g. Headache, fever, fatigue..." value={form.symptoms} onChange={set('symptoms')} />
                            </div>

                            <div>
                                <label style={lbl}>Treatment plan</label>
                                <textarea style={{ ...inp, resize:'none', minHeight:'80px' }} placeholder="e.g. Rest, hydration..." value={form.treatmentPlan} onChange={set('treatmentPlan')} />
                            </div>

                            <div>
                                <label style={lbl}>Tests recommended</label>
                                <input style={inp} placeholder="e.g. CBC, Lipid profile..." value={form.testsRecommended} onChange={set('testsRecommended')} />
                            </div>

                            <div>
                                <label style={lbl}>Follow-up date (optional)</label>
                                <input type="date" min={new Date().toISOString().slice(0, 10)} style={inp} value={form.followUpDate} onChange={set('followUpDate')} />
                            </div>

                            <div>
                                <label style={lbl}>Doctor notes</label>
                                <textarea style={{ ...inp, resize:'none', minHeight:'80px' }} placeholder="Additional notes..." value={form.notes} onChange={set('notes')} />
                            </div>

                            {/* Prescription ID — auto-filled, read-only if found */}
                            <div>
                                <label style={{ ...lbl, display:'flex', alignItems:'center', gap:'8px' }}>
                                    Prescription ID
                                    {rxAutoFilled && (
                                        <span style={{ background:'#dcfce7', color:'#15803d', padding:'2px 8px', borderRadius:'10px', fontSize:'10px', fontWeight:600, display:'inline-flex', alignItems:'center', gap:'4px' }}>
                                            <CheckCircle2 size={11} /> Auto-linked
                                        </span>
                                    )}
                                </label>
                                <input
                                    type="number" style={{
                                    ...inp,
                                    background: rxAutoFilled ? '#f0fdf4' : '#fafafa',
                                    border: rxAutoFilled ? '1px solid #bbf7d0' : '1px solid #e5e7eb',
                                    cursor: rxAutoFilled ? 'not-allowed' : 'text',
                                }}
                                    placeholder="Auto-filled if prescription exists"
                                    value={form.prescriptionId}
                                    onChange={rxAutoFilled ? undefined : set('prescriptionId')}
                                    readOnly={rxAutoFilled}
                                />
                                <div style={{ fontSize:'10px', color:'#9ca3af', marginTop:'3px' }}>
                                    {rxAutoFilled
                                        ? `Prescription #${form.prescriptionId} auto-linked from this appointment`
                                        : 'Leave blank if no prescription was created'
                                    }
                                </div>
                            </div>

                            <div style={{ background:'#EFF6FF', borderRadius:'9px', padding:'12px', fontSize:'11px', color:'#1e40af', lineHeight:1.7 }}>
                                <div style={{ fontWeight:600, marginBottom:'3px', display:'flex', alignItems:'center', gap:'5px' }}><Info size={13} /> Appointment #{appointmentId}</div>
                                <div>This record will be visible to the patient and downloadable as PDF.</div>
                            </div>

                            <button type="submit" disabled={loading}
                                    onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#0f766e'; }}
                                    onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#0d9488'; }}
                                    style={{ width:'100%', padding:'12px', borderRadius:'10px', border:'none', background: loading ? '#9ca3af' : '#0d9488', color:'#fff', fontSize:'13px', fontWeight:600, cursor: loading ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' }}>
                                {loading ? 'Saving...' : <><ClipboardList size={15} /> Save Medical Record</>}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
