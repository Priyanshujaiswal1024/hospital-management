import { useState } from 'react';
import api from '../../api/axios';
import { AlertCircle, CheckCircle2, Info, Calendar, Clock, Plus } from 'lucide-react';

export default function SetAvailability() {
    const [form, setForm] = useState({
        date:      '',
        startTime: '09:00',
        endTime:   '13:00',
    });
    const [loading,  setLoading]  = useState(false);
    const [success,  setSuccess]  = useState('');
    const [error,    setError]    = useState('');
    const [slots,    setSlots]    = useState([]);

    const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

    // preview slots — 30 min each
    function getSlotTimes() {
        if (!form.startTime || !form.endTime) return [];
        const [sh, sm] = form.startTime.split(':').map(Number);
        const [eh, em] = form.endTime.split(':').map(Number);
        const result = [];
        let cur = sh * 60 + sm;
        const end = eh * 60 + em;
        while (cur + 30 <= end) {
            const hh = String(Math.floor(cur / 60)).padStart(2, '0');
            const mm = String(cur % 60).padStart(2, '0');
            result.push(`${hh}:${mm}`);
            cur += 30;
        }
        return result;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!form.date) { setError('Please select a date'); return; }
        if (form.startTime >= form.endTime) {
            setError('End time must be after start time'); return;
        }
        setError('');
        setLoading(true);
        try {
            await api.post('/doctors/availability', {
                date:      form.date,
                startTime: form.startTime + ':00',
                endTime:   form.endTime   + ':00',
            });
            setSuccess(`Availability added for ${new Date(form.date)
                .toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })}`);
            setSlots(getSlotTimes());
            setTimeout(() => setSuccess(''), 4000);
        } catch (err) {
            const msg = err.response?.data?.message || '';
            if (msg.includes('already')) {
                setError('Availability already set for this date. Select another date or contact admin.');
            } else {
                setError(msg || 'Failed to add availability');
            }
        } finally {
            setLoading(false);
        }
    }

    const inp = {
        width:'100%', border:'1px solid #e5e7eb', borderRadius:'9px',
        padding:'9px 12px', fontSize:'12px', outline:'none',
        background:'#fafafa', fontFamily:"'DM Sans', 'Inter', sans-serif",
        boxSizing:'border-box',
    };
    const lbl = {
        fontSize:'11px', fontWeight:600, color:'#374151',
        marginBottom:'4px', display:'block',
    };

    const previewSlots = getSlotTimes();

    return (
        <div style={{ display:'flex', flexDirection:'column', height:'100%', background:'#f8fafc', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>

            <div style={{
                background:'#fff', borderBottom:'1px solid #f0f0f0',
                padding:'12px 20px', position:'sticky', top:0, zIndex:10,
                display:'flex', justifyContent:'space-between', alignItems:'center',
            }}>
                <div>
                    <div style={{ fontSize:'15px', fontWeight:600, color:'#111' }}>
                        Set Availability
                    </div>
                    <div style={{ fontSize:'11px', color:'#9ca3af', marginTop:'1px' }}>
                        Add your available dates &amp; time slots
                    </div>
                </div>
            </div>

            <div style={{ flex:1, overflowY:'auto', padding:'18px 20px' }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>

                    {/* LEFT — form */}
                    <div style={{
                        background:'#fff', border:'1px solid #e8edf2',
                        borderRadius:'10px', padding:'16px',
                    }}>
                        <div style={{
                            fontSize:'12px', fontWeight:600, color:'#64748b',
                            marginBottom:'14px',
                        }}>Add availability</div>

                        {error && (
                            <div style={{
                                background:'#fef2f2', border:'1px solid #fecaca',
                                color:'#dc2626', fontSize:'12px', borderRadius:'9px',
                                padding:'10px 14px', marginBottom:'12px',
                                display:'flex', alignItems:'center', gap:'6px',
                            }}><AlertCircle size={14} /> {error}</div>
                        )}
                        {success && (
                            <div style={{
                                background:'#f0fdf4', border:'1px solid #bbf7d0',
                                color:'#166534', fontSize:'12px', borderRadius:'9px',
                                padding:'10px 14px', marginBottom:'12px',
                                display:'flex', alignItems:'center', gap:'6px',
                            }}><CheckCircle2 size={14} /> {success}</div>
                        )}

                        <form onSubmit={handleSubmit}>
                            {/* date */}
                            <div style={{ marginBottom:'12px' }}>
                                <label style={lbl}>Select date</label>
                                <input
                                    type="date"
                                    style={inp}
                                    min={new Date().toISOString().split('T')[0]}
                                    value={form.date}
                                    onChange={set('date')}
                                    onFocus={e => e.target.style.borderColor = '#0d9488'}
                                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                />
                            </div>

                            {/* time range */}
                            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'16px' }}>
                                <div>
                                    <label style={lbl}>Start time</label>
                                    <input
                                        type="time"
                                        style={inp}
                                        value={form.startTime}
                                        onChange={set('startTime')}
                                        onFocus={e => e.target.style.borderColor = '#0d9488'}
                                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                    />
                                </div>
                                <div>
                                    <label style={lbl}>End time</label>
                                    <input
                                        type="time"
                                        style={inp}
                                        value={form.endTime}
                                        onChange={set('endTime')}
                                        onFocus={e => e.target.style.borderColor = '#0d9488'}
                                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                    />
                                </div>
                            </div>

                            {/* slot duration info */}
                            <div style={{
                                background:'#EFF6FF', borderRadius:'8px',
                                padding:'10px 12px', marginBottom:'14px',
                                fontSize:'11px', color:'#1e40af',
                                display:'flex', alignItems:'center', gap:'6px',
                            }}>
                                <Info size={14} style={{ flexShrink:0 }} />
                                <span>
                                    Slots will be created in <strong>30 minute</strong> intervals
                                    {previewSlots.length > 0 && (
                                        <span> — <strong>{previewSlots.length} slots</strong> will be created</span>
                                    )}
                                </span>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#0f766e'; }}
                                onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#0d9488'; }}
                                style={{
                                    width:'100%', padding:'11px', borderRadius:'10px',
                                    border:'none',
                                    background: loading ? '#9ca3af' : '#0d9488',
                                    color:'#fff', fontSize:'13px', fontWeight:600,
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    display:'flex', alignItems:'center',
                                    justifyContent:'center', gap:'6px',
                                }}
                            >
                                {loading ? (
                                    <>
                                        <svg style={{ width:'16px', height:'16px', animation:'spin 1s linear infinite' }}
                                             xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle style={{ opacity:.25 }} cx="12" cy="12" r="10"
                                                    stroke="currentColor" strokeWidth="4"/>
                                            <path style={{ opacity:.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                                        </svg>
                                        Adding...
                                    </>
                                ) : <><Plus size={15} /> Add Availability</>}
                            </button>

                            <button
                                type="button"
                                disabled={loading || !form.date}
                                onClick={async () => {
                                    setError(''); setSuccess('');
                                    try {
                                        await api.delete('/doctors/availability', { params: { date: form.date } });
                                        setSuccess(`Blocked ${form.date} (availability removed)`);
                                    } catch (err) {
                                        setError(err.response?.data?.message || 'Failed to block date');
                                    }
                                }}
                                style={{
                                    width:'100%', padding:'9px', borderRadius:'10px', marginTop:'8px',
                                    border:'1px solid #fecaca', background:'#fef2f2',
                                    color:'#dc2626', fontSize:'12px', fontWeight:600, cursor:'pointer',
                                }}
                            >
                                Block Date / Mark Leave
                            </button>
                        </form>
                    </div>

                    {/* RIGHT — preview */}
                    <div style={{
                        background:'#fff', border:'1px solid #e8edf2',
                        borderRadius:'10px', padding:'16px',
                    }}>
                        <div style={{
                            fontSize:'12px', fontWeight:600, color:'#64748b',
                            marginBottom:'14px',
                        }}>Slot preview</div>

                        {/* summary box */}
                        <div style={{
                            background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:'8px',
                            padding:'12px', marginBottom:'12px',
                        }}>
                            <div style={{ fontSize:'11px', color:'#166534', fontWeight:600, marginBottom:'4px' }}>
                                {form.date
                                    ? new Date(form.date + 'T00:00').toLocaleDateString('en-IN', {
                                        weekday:'long', day:'numeric', month:'long', year:'numeric'
                                    })
                                    : 'Select a date'
                                }
                            </div>
                            <div style={{ fontSize:'11px', color:'#15803d' }}>
                                {form.startTime} – {form.endTime}
                                {previewSlots.length > 0 && (
                                    <span style={{ fontWeight:600 }}>
                                        {' '}· {previewSlots.length} slots × 30 min
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* slots grid */}
                        {previewSlots.length > 0 ? (
                            <div style={{
                                display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'6px',
                            }}>
                                {previewSlots.map((time, i) => (
                                    <div key={i} style={{
                                        padding:'7px 4px', borderRadius:'7px',
                                        fontSize:'11px', fontWeight:500, textAlign:'center',
                                        background:'#f0fdf4', color:'#0f766e',
                                        border:'1px solid #99f6e4',
                                    }}>
                                        {time}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{
                                textAlign:'center', padding:'30px',
                                color:'#9ca3af', fontSize:'12px',
                            }}>
                                Set start &amp; end time to preview slots
                            </div>
                        )}

                        <div style={{
                            marginTop:'12px', padding:'10px', background:'#f8fafc',
                            borderRadius:'8px', fontSize:'11px', color:'#6b7280', lineHeight:1.9,
                        }}>
                            <div style={{ display:'flex', alignItems:'center', gap:'6px' }}><CheckCircle2 size={13} color="#0d9488" /> Patients can book these slots</div>
                            <div style={{ display:'flex', alignItems:'center', gap:'6px' }}><Calendar size={13} color="#0d9488" /> Shown on your public doctor profile</div>
                            <div style={{ display:'flex', alignItems:'center', gap:'6px' }}><Clock size={13} color="#0d9488" /> Add multiple dates separately</div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
