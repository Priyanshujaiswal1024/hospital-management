import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import api from '../../api/axios';
import { Calendar, Clock, CheckCircle2, XCircle, Hourglass, FileText, ClipboardList, Pill, Stethoscope, Loader2 } from 'lucide-react';

function WeeklyChart({ data, color = '#0d9488' }) {
    const ref = useRef();
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas || !data?.length) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        const max = Math.max(...data.map(d => d.value), 1);
        const barW = (W - 20) / data.length;
        data.forEach((d, i) => {
            const bh = ((d.value / max) * (H - 30)) || 4;
            const x = 10 + i * barW + barW * .18;
            const y = H - 20 - bh;
            const bwActual = barW * .64;
            const radius = Math.min(4, bwActual / 2);
            const isToday = i === data.length - 1;
            ctx.fillStyle = isToday ? color : '#cbd5e1';
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.lineTo(x + bwActual - radius, y);
            ctx.quadraticCurveTo(x + bwActual, y, x + bwActual, y + radius);
            ctx.lineTo(x + bwActual, H - 20);
            ctx.lineTo(x, H - 20);
            ctx.lineTo(x, y + radius);
            ctx.quadraticCurveTo(x, y, x + radius, y);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = isToday ? '#0f172a' : '#64748b';
            ctx.font = `${isToday ? '600 ' : ''}9px DM Sans, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(d.label, x + bwActual / 2, H - 6);
            if (d.value > 0) {
                ctx.fillStyle = isToday ? color : '#475569';
                ctx.font = '600 9px DM Sans, sans-serif';
                ctx.fillText(d.value, x + bwActual / 2, y - 4);
            }
        });
    }, [data, color]);
    return <canvas ref={ref} width={320} height={110} style={{ width:'100%', height:'110px' }} />;
}

export default function DoctorDashboard() {
    const navigate = useNavigate();
    const { user }  = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [upcoming,     setUpcoming]     = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [time,         setTime]         = useState(new Date());
    const [doctor,       setDoctor]       = useState(null);

    useEffect(() => {
        const t = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    useEffect(() => {
        Promise.all([
            api.get('/doctors/appointments'),
            api.get('/doctors/appointments/upcoming'),
            api.get('/doctors/profile'),
        ]).then(([all, up, prof]) => {
            setAppointments(all.data || []);
            setUpcoming(up.data || []);
            setDoctor(prof.data || null);
        }).catch(() => {}).finally(() => setLoading(false));
    }, []);

    // ✅ Strip any existing "Dr." so we never get "Dr. Dr."
    const rawName        = doctor?.name?.replace(/^Dr\.?\s*/i, '').trim() || '';
    const doctorFullName = rawName || user?.sub?.split('@')[0] || 'Doctor';

    const today     = appointments.filter(a => a.appointmentTime &&
        new Date(a.appointmentTime).toDateString() === new Date().toDateString());
    const completed = appointments.filter(a => a.status === 'COMPLETED');
    const cancelled = appointments.filter(a => a.status === 'CANCELLED');
    const pending   = appointments.filter(a => ['BOOKED','CONFIRMED'].includes(a.status));

    const weekData = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const ds = d.toDateString();
        return {
            label: d.toLocaleDateString('en-IN', { weekday:'short' }).slice(0,2),
            value: appointments.filter(a =>
                a.appointmentTime && new Date(a.appointmentTime).toDateString() === ds).length,
        };
    });

    const statusData = [
        { label:'Completed', value: completed.length, color:'#34d399' },
        { label:'Pending',   value: pending.length,   color:'#fbbf24' },
        { label:'Cancelled', value: cancelled.length, color:'#f87171' },
    ];
    const totalForPie = statusData.reduce((s,d) => s + d.value, 0) || 1;

    const hour = time.getHours();
    const greeting = hour < 5 ? 'Night shift' : hour < 12 ? 'Morning shift' : hour < 17 ? 'Afternoon shift' : 'Evening shift';

    const statusStyle = {
        BOOKED:    { bg:'#fef9c3', color:'#854d0e', dot:'#eab308' },
        CONFIRMED: { bg:'#dcfce7', color:'#14532d', dot:'#22c55e' },
        COMPLETED: { bg:'#f1f5f9', color:'#374151', dot:'#94a3b8' },
        CANCELLED: { bg:'#fee2e2', color:'#7f1d1d', dot:'#ef4444' },
    };

    const statCards = [
        { icon: Calendar,     label:'Today',     value: today.length,      color:'#0d9488', border:'rgba(13,148,136,.25)', bg:'#f0fdf4' },
        { icon: Clock,        label:'Upcoming',  value: upcoming.length,   color:'#0284c7', border:'rgba(2,132,199,.25)',  bg:'#eff6ff' },
        { icon: Hourglass,    label:'Pending',   value: pending.length,    color:'#b45309', border:'rgba(180,83,9,.25)',   bg:'#fefce8' },
        { icon: CheckCircle2, label:'Completed', value: completed.length,  color:'#059669', border:'rgba(5,150,105,.25)',  bg:'#f0fdf4' },
        { icon: XCircle,      label:'Cancelled', value: cancelled.length,  color:'#dc2626', border:'rgba(220,38,38,.25)',  bg:'#fef2f2' },
    ];

    const recentAppts = [...appointments]
        .sort((a,b) => new Date(b.appointmentTime) - new Date(a.appointmentTime))
        .slice(0, 8);

    const avatarPalette = [
        ['#EFF6FF','#185FA5'], ['#FDF4FF','#7e22ce'], ['#FFF7ED','#c2410c'],
        ['#F0FDF4','#15803d'], ['#FEF2F2','#dc2626'], ['#F0F9FF','#0369a1'],
    ];

    return (
        <div style={{ display:'flex', flexDirection:'column', minHeight:'100%', background:'#f8fafc', fontFamily:"'DM Sans',sans-serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
                @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
                @keyframes fadeIn { from{opacity:0} to{opacity:1} }
                .sc { animation:fadeUp .35s ease both }
                .sc:nth-child(1){animation-delay:.04s}
                .sc:nth-child(2){animation-delay:.08s}
                .sc:nth-child(3){animation-delay:.12s}
                .sc:nth-child(4){animation-delay:.16s}
                .sc:nth-child(5){animation-delay:.20s}
                .qa:hover      { background:#f8fafc!important; border-color:#cbd5e1!important; }
                .appt-tr:hover { background:#f8fafc!important; cursor:pointer; }
                .hbtn:hover    { background:rgba(255,255,255,.16)!important; }
            `}</style>

            {/* ══════════ HERO ══════════ */}
            <div style={{
                background:'#0f172a',
                padding:'24px 32px 28px',
                position:'relative', flexShrink:0,
            }}>

                {/* top row */}
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', position:'relative', marginBottom:'24px', animation:'fadeIn .4s ease' }}>
                    <div>
                        <div style={{ fontSize:'11px', color:'rgba(255,255,255,.5)', fontWeight:500, marginBottom:'4px' }}>
                            {greeting}
                        </div>
                        <div style={{ fontSize:'24px', fontWeight:600, color:'#fff', lineHeight:1.15, marginBottom:'6px' }}>
                            Dr. {doctorFullName}
                        </div>
                        <div style={{ fontSize:'11px', color:'rgba(255,255,255,.45)', display:'flex', alignItems:'center', gap:'8px', fontVariantNumeric:'tabular-nums' }}>
                            <span>{time.toLocaleDateString('en-IN',{ weekday:'long', day:'numeric', month:'long', year:'numeric' })}</span>
                            <span style={{ opacity:.4 }}>·</span>
                            <span>{time.toLocaleTimeString('en-IN',{ hour:'2-digit', minute:'2-digit', second:'2-digit' })}</span>
                        </div>
                        {(doctor?.specialization || doctor?.departments?.[0]) && (
                            <div style={{ marginTop:'10px', display:'inline-flex', alignItems:'center', gap:'6px', background:'rgba(255,255,255,.08)', border:'1px solid rgba(255,255,255,.12)', padding:'4px 12px', borderRadius:'8px', fontSize:'11px', color:'rgba(255,255,255,.8)', fontWeight:500 }}>
                                <Stethoscope size={12} color="#2dd4bf" />
                                {doctor.specialization}{doctor?.departments?.[0] ? ` · ${doctor.departments[0]}` : ''}
                            </div>
                        )}
                    </div>
                    <div style={{ display:'flex', gap:'8px', flexShrink:0 }}>
                        <button className="hbtn" onClick={() => navigate('/doctor/availability')} style={{ padding:'8px 16px', borderRadius:'8px', border:'1px solid rgba(255,255,255,.2)', background:'rgba(255,255,255,.08)', color:'#fff', fontSize:'12px', fontWeight:500, cursor:'pointer', transition:'background .15s', display:'inline-flex', alignItems:'center', gap:6 }}>
                            <Clock size={13} /> Availability
                        </button>
                        <button className="hbtn" onClick={() => navigate('/doctor/appointments')} style={{ padding:'8px 16px', borderRadius:'8px', border:'none', background:'#0d9488', color:'#fff', fontSize:'12px', fontWeight:600, cursor:'pointer', transition:'background .15s', display:'inline-flex', alignItems:'center', gap:6 }}>
                            <Calendar size={13} /> Appointments
                        </button>
                    </div>
                </div>

                {/* stat cards */}
                <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:'12px', position:'relative' }}>
                    {statCards.map(c => {
                        const CardIcon = c.icon;
                        return (
                        <div key={c.label} className="sc" style={{
                            background:'rgba(255,255,255,.06)',
                            border:`1px solid rgba(255,255,255,.1)`,
                            borderRadius:'12px', padding:'14px 16px',
                        }}>
                            <div style={{ width:30, height:30, borderRadius:8, background:c.bg, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'10px' }}>
                                <CardIcon size={15} color={c.color} />
                            </div>
                            <div style={{ fontSize:'24px', fontWeight:700, color:'#fff', lineHeight:1, fontVariantNumeric:'tabular-nums' }}>
                                {loading ? '—' : c.value}
                            </div>
                            <div style={{ fontSize:'11px', color:'rgba(255,255,255,.5)', marginTop:'5px', fontWeight:400 }}>
                                {c.label}
                            </div>
                        </div>
                    )})}
                </div>
            </div>

            {/* ══════════ BODY ══════════ */}
            <div style={{ flex:1, padding:'20px 32px', display:'flex', flexDirection:'column', gap:'16px' }}>

                {/* Quick Actions */}
                <div>
                    <div style={{ fontSize:'12px', fontWeight:600, color:'#64748b', marginBottom:'10px' }}>Quick actions</div>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'10px' }}>
                        {[
                            { icon: FileText,      label:'Prescriptions',   sub:'Write & manage',  to:'/doctor/prescriptions', bg:'#eff6ff', color:'#0284c7' },
                            { icon: ClipboardList, label:'Medical records', sub:'Patient history', to:'/doctor/records',       bg:'#f5f3ff', color:'#7c3aed' },
                            { icon: Clock,         label:'Availability',    sub:'Set your slots',  to:'/doctor/availability',  bg:'#fefce8', color:'#b45309' },
                            { icon: Pill,          label:'Medicines',       sub:'Drug database',   to:'/doctor/medicines',     bg:'#f0fdf4', color:'#0d9488' },
                        ].map(q => {
                            const QIcon = q.icon;
                            return (
                            <button key={q.label} className="qa" onClick={() => navigate(q.to)} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'14px 16px', borderRadius:'12px', border:'1px solid #e2e8f0', background:'#fff', cursor:'pointer', transition:'background .15s, border-color .15s', textAlign:'left' }}>
                                <div style={{ width:'36px', height:'36px', borderRadius:'8px', background:q.bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                                    <QIcon size={17} color={q.color} />
                                </div>
                                <div>
                                    <div style={{ fontSize:'13px', fontWeight:600, color:'#0f172a' }}>{q.label}</div>
                                    <div style={{ fontSize:'11px', color:'#64748b', marginTop:'2px' }}>{q.sub}</div>
                                </div>
                            </button>
                        )})}
                    </div>
                </div>

                {/* Chart + Status */}
                <div style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr', gap:'14px' }}>
                    <div style={{ background:'#fff', borderRadius:'14px', padding:'20px 24px', border:'1px solid #e2e8f0' }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' }}>
                            <div>
                                <div style={{ fontSize:'14px', fontWeight:600, color:'#0f172a', marginBottom:'2px' }}>Weekly appointments</div>
                                <div style={{ fontSize:'11px', color:'#64748b' }}>Last 7 days activity</div>
                            </div>
                            <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:'8px', padding:'4px 10px', fontSize:'12px', fontWeight:600, color:'#0d9488', fontVariantNumeric:'tabular-nums' }}>
                                Total: {weekData.reduce((s,d)=>s+d.value,0)}
                            </div>
                        </div>
                        <WeeklyChart data={weekData} color="#0d9488"/>
                    </div>

                    <div style={{ background:'#fff', borderRadius:'18px', padding:'22px 24px', border:'1px solid #e8edf2', boxShadow:'0 1px 6px rgba(0,0,0,.04)' }}>
                        <div style={{ fontSize:'15px', fontWeight:700, color:'#0f172a', marginBottom:'3px' }}>Appointment Status</div>
                        <div style={{ fontSize:'11px', color:'#94a3b8', marginBottom:'20px' }}>All-time breakdown</div>
                        {statusData.map(d => (
                            <div key={d.label} style={{ marginBottom:'16px' }}>
                                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
                                    <span style={{ fontSize:'12px', fontWeight:600, color:'#374151', display:'flex', alignItems:'center', gap:'7px' }}>
                                        <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:d.color, display:'inline-block' }}/>
                                        {d.label}
                                    </span>
                                    <span style={{ fontSize:'12px', fontWeight:700, color:'#0f172a' }}>{d.value}</span>
                                </div>
                                <div style={{ background:'#f1f5f9', borderRadius:'99px', height:'8px', overflow:'hidden' }}>
                                    <div style={{ height:'100%', borderRadius:'99px', background:d.color, width:`${(d.value/totalForPie)*100}%`, transition:'width .7s ease', minWidth: d.value > 0 ? '8px' : '0' }}/>
                                </div>
                            </div>
                        ))}
                        <div style={{ marginTop:'20px', paddingTop:'16px', borderTop:'1px dashed #f1f5f9', display:'grid', gridTemplateColumns:'1fr 1fr 1fr', textAlign:'center' }}>
                            {[
                                { val: appointments.length, label:'Total',        color:'#0f172a' },
                                { val: `${appointments.length ? Math.round((completed.length/appointments.length)*100) : 0}%`, label:'Completion', color:'#0d9488' },
                                { val: doctor?.consultationFee ? `₹${(completed.length * doctor.consultationFee).toLocaleString('en-IN')}` : upcoming.length, label: doctor?.consultationFee ? 'Est. fees' : 'Upcoming', color:'#0f172a' },
                            ].map(s => (
                                <div key={s.label}>
                                    <div style={{ fontSize:'20px', fontWeight:700, color:s.color, fontVariantNumeric:'tabular-nums' }}>{s.val}</div>
                                    <div style={{ fontSize:'11px', color:'#64748b', marginTop:'2px' }}>{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Today's OPD Queue */}
                <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #e2e8f0', overflow:'hidden' }}>
                    <div style={{ padding:'14px 20px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <span style={{ width:7, height:7, borderRadius:'50%', background:'#0d9488' }} />
                            <span style={{ fontSize:'14px', fontWeight:600, color:'#0f172a' }}>Today's OPD Queue</span>
                        </div>
                        <span style={{ fontSize:'11px', fontWeight:600, color:'#64748b', fontVariantNumeric:'tabular-nums' }}>
                            {today.filter(a => ['BOOKED','CONFIRMED'].includes(a.status)).length} waiting · {today.filter(a => a.status === 'COMPLETED').length} completed
                        </span>
                    </div>
                    {today.length === 0 ? (
                        <div style={{ padding:'24px', textAlign:'center', fontSize:'12px', color:'#64748b' }}>
                            No appointments scheduled for today
                        </div>
                    ) : (
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:'10px', padding:'14px 20px' }}>
                            {today.map((appt, i) => {
                                const sc = statusStyle[appt.status] || statusStyle.BOOKED;
                                return (
                                    <div key={appt.id} style={{ border:'1px solid #e2e8f0', borderRadius:'10px', padding:'12px 14px', background:'#f8fafc', display:'flex', flexDirection:'column', gap:'8px' }}>
                                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                                            <span style={{ fontSize:'11px', fontWeight:600, color:'#64748b', fontFamily:'monospace' }}>Token #{i + 1} · {new Date(appt.appointmentTime).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span>
                                            <span style={{ background:sc.bg, color:sc.color, padding:'2px 8px', borderRadius:'6px', fontSize:'10px', fontWeight:600 }}>{appt.status}</span>
                                        </div>
                                        <div style={{ fontSize:'13px', fontWeight:600, color:'#0f172a' }}>{appt.patientName || 'Patient'}</div>
                                        {appt.patientAllergies && (
                                            <div style={{ fontSize:'10px', color:'#dc2626', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'6px', padding:'3px 7px' }}>
                                                Allergy: {appt.patientAllergies}
                                            </div>
                                        )}
                                        <div style={{ fontSize:'11px', color:'#64748b', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{appt.reason || 'General consultation'}</div>
                                        {['BOOKED','CONFIRMED'].includes(appt.status) && (
                                            <div style={{ display:'flex', gap:'6px', marginTop:'2px' }}>
                                                <button onClick={() => navigate(`/doctor/appointments/${appt.id}/prescription`)}
                                                        style={{ flex:1, padding:'6px 8px', borderRadius:'7px', border:'none', background:'#0d9488', color:'#fff', fontSize:'11px', fontWeight:600, cursor:'pointer' }}>
                                                    Write Rx
                                                </button>
                                                <button onClick={() => navigate(`/doctor/appointments/${appt.id}/record`)}
                                                        style={{ flex:1, padding:'6px 8px', borderRadius:'7px', border:'1px solid #cbd5e1', background:'#fff', color:'#0f172a', fontSize:'11px', fontWeight:500, cursor:'pointer' }}>
                                                    Add Record
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Recent Appointments Table */}
                <div style={{ background:'#fff', borderRadius:'18px', border:'1px solid #e8edf2', boxShadow:'0 1px 6px rgba(0,0,0,.04)', overflow:'hidden', animation:'fadeUp .4s .3s ease both' }}>
                    <div style={{ padding:'16px 24px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <div>
                            <div style={{ fontSize:'15px', fontWeight:700, color:'#0f172a' }}>Recent Appointments</div>
                            <div style={{ fontSize:'11px', color:'#94a3b8', marginTop:'2px' }}>Latest patient visits</div>
                        </div>
                        <button onClick={() => navigate('/doctor/appointments')} style={{ padding:'8px 16px', borderRadius:'9px', border:'1px solid #e2e8f0', background:'#f8fafc', color:'#185FA5', fontSize:'11px', fontWeight:600, cursor:'pointer' }}>
                            View All →
                        </button>
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:'2fr 2fr 1.5fr 1fr 1fr', padding:'9px 24px', background:'#f8fafc', borderBottom:'1px solid #f1f5f9' }}>
                        {['Patient','Reason','Date & Time','Status','Action'].map(h => (
                            <div key={h} style={{ fontSize:'11px', fontWeight:600, color:'#64748b' }}>{h}</div>
                        ))}
                    </div>
                    {loading ? (
                        <div style={{ padding:'48px', textAlign:'center', color:'#94a3b8', display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
                            <Loader2 size={22} color="#94a3b8" style={{ animation:'spin 1s linear infinite' }}/><span style={{ fontSize:13 }}>Loading appointments...</span>
                        </div>
                    ) : recentAppts.length === 0 ? (
                        <div style={{ padding:'56px 20px', textAlign:'center' }}>
                            <Calendar size={34} color="#e2e8f0" style={{ marginBottom:10, display:'block', margin:'0 auto 10px' }}/>
                            <div style={{ fontSize:'13px', fontWeight:600, color:'#374151' }}>No appointments yet</div>
                        </div>
                    ) : recentAppts.map((appt, idx) => {
                        const sc  = statusStyle[appt.status] || statusStyle.BOOKED;
                        const [bg, tc] = avatarPalette[idx % avatarPalette.length];
                        const ini = appt.patientName?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || '??';
                        const dt  = new Date(appt.appointmentTime);
                        return (
                            <div key={appt.id} className="appt-tr"
                                 style={{ display:'grid', gridTemplateColumns:'2fr 2fr 1.5fr 1fr 1fr', padding:'12px 24px', borderBottom:'1px solid #f8fafc', alignItems:'center', transition:'background .12s' }}
                                 onClick={() => navigate(`/doctor/appointments/${appt.id}`)}
                            >
                                <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                                    <div style={{ width:'34px', height:'34px', borderRadius:'10px', background:bg, color:tc, fontSize:'11px', fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{ini}</div>
                                    <div>
                                        <div style={{ fontSize:'12px', fontWeight:600, color:'#0f172a' }}>{appt.patientName || '—'}</div>
                                        <div style={{ fontSize:'10px', color:'#94a3b8' }}>#{appt.id}</div>
                                    </div>
                                </div>
                                <div style={{ fontSize:'12px', color:'#475569', paddingRight:'12px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                                    {appt.reason || 'General Consultation'}
                                </div>
                                <div>
                                    <div style={{ fontSize:'12px', fontWeight:600, color:'#0f172a' }}>
                                        {dt.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                                    </div>
                                    <div style={{ fontSize:'10px', color:'#94a3b8', marginTop:'1px' }}>
                                        {dt.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
                                    </div>
                                </div>
                                <span style={{ display:'inline-flex', alignItems:'center', gap:'4px', background:sc.bg, color:sc.color, padding:'3px 10px', borderRadius:'20px', fontSize:'10px', fontWeight:600, width:'fit-content' }}>
                                    <span style={{ width:'5px', height:'5px', borderRadius:'50%', background:sc.dot, flexShrink:0 }}/>
                                    {appt.status}
                                </span>
                                <div>
                                    {(appt.status === 'BOOKED' || appt.status === 'CONFIRMED') && (
                                        <button onClick={e => { e.stopPropagation(); navigate(`/doctor/appointments/${appt.id}/prescription`); }}
                                                style={{ padding:'5px 11px', borderRadius:'7px', border:'none', background:'#f0fdf4', color:'#0d9488', fontSize:'11px', fontWeight:600, cursor:'pointer', display:'inline-flex', alignItems:'center', gap:4 }}>
                                            <Pill size={12} /> Prescribe
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

            </div>
        </div>
    );
}