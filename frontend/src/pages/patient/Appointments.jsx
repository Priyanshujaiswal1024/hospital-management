import { useEffect, useState } from 'react';
import { useNavigate }         from 'react-router-dom';
import api                     from '../../api/axios';
import Pagination              from '../../components/Pagination';
import { Clock, CheckCircle2, Check, XCircle, Plus, Calendar, AlertCircle, Bell, FileText } from 'lucide-react';

const statusConfig = {
    BOOKED:    { bg:'#fffbeb', color:'#92400e', border:'#fde68a', label:'Booked',    icon: Clock },
    CONFIRMED: { bg:'#f0fdf4', color:'#166534', border:'#bbf7d0', label:'Confirmed', icon: CheckCircle2 },
    COMPLETED: { bg:'#f8fafc', color:'#334155', border:'#e2e8f0', label:'Completed', icon: Check },
    CANCELLED: { bg:'#fef2f2', color:'#dc2626', border:'#fecaca', label:'Cancelled', icon: XCircle },
};

export default function Appointments() {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading]           = useState(true);
    const [filter, setFilter]             = useState('ALL');
    const [cancelling, setCancelling]     = useState(null);
    const [error, setError]               = useState('');
    const [currentPage, setCurrentPage]   = useState(1);
    const [pageSize, setPageSize]         = useState(10);
    const [reschedAppt, setReschedAppt]   = useState(null);
    const [reschedDate, setReschedDate]   = useState(() => new Date().toISOString().slice(0, 10));
    const [reschedSlots, setReschedSlots] = useState([]);
    const [reschedSlot, setReschedSlot]   = useState(null);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [reschedSaving, setReschedSaving] = useState(false);
    const [rateAppt, setRateAppt]         = useState(null);
    const [rateValue, setRateValue]       = useState(5);
    const [rateFeedback, setRateFeedback] = useState('');
    const [rateSaving, setRateSaving]     = useState(false);

    async function handleRateSubmit() {
        if (!rateAppt) return;
        setRateSaving(true);
        setError('');
        try {
            const { data } = await api.post(`/patient/appointments/${rateAppt.id}/rate`, {
                rating: rateValue,
                feedback: rateFeedback,
            });
            setAppointments(prev => prev.map(a => a.id === rateAppt.id ? { ...a, rating: data.rating, feedback: data.feedback } : a));
            setRateAppt(null);
            setRateFeedback('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit rating');
        } finally {
            setRateSaving(false);
        }
    }

    useEffect(() => {
        if (!reschedAppt?.doctorId || !reschedDate) return;
        setSlotsLoading(true);
        setReschedSlot(null);
        api.get(`/public/doctors/${reschedAppt.doctorId}/slots`, { params: { date: reschedDate } })
            .then(({ data }) => setReschedSlots(data || []))
            .catch(() => setReschedSlots([]))
            .finally(() => setSlotsLoading(false));
    }, [reschedAppt, reschedDate]);

    async function handleReschedule() {
        if (!reschedAppt || !reschedSlot) return;
        setReschedSaving(true);
        setError('');
        try {
            const appointmentTime = `${reschedDate}T${reschedSlot.startTime}`;
            const { data } = await api.patch(`/patient/appointments/${reschedAppt.id}/reschedule`, { appointmentTime });
            setAppointments(prev => prev.map(a => a.id === reschedAppt.id ? { ...a, appointmentTime: data.appointmentTime } : a));
            setReschedAppt(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reschedule appointment');
        } finally {
            setReschedSaving(false);
        }
    }

    useEffect(() => { fetchAppointments(); }, []);

    async function fetchAppointments() {
        setLoading(true);
        try {
            const { data } = await api.get('/patient/appointments', {
                params: { page: 0, size: 50 },
            });
            setAppointments(data);
        } catch {
            setError('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    }

    async function handleCancel(id) {
        if (!window.confirm('Cancel this appointment?')) return;
        setCancelling(id);
        try {
            await api.patch(`/patient/appointments/${id}/cancel`);
            setAppointments(prev =>
                prev.map(a => a.id === id ? { ...a, status: 'CANCELLED' } : a)
            );
        } catch {
            setError('Failed to cancel appointment');
        } finally {
            setCancelling(null);
        }
    }

    const filtered = filter === 'ALL'
        ? appointments
        : filter === 'UPCOMING'
            ? appointments.filter(a => ['BOOKED','CONFIRMED'].includes(a.status))
            : appointments.filter(a => a.status === filter);

    const counts = {
        total:     appointments.length,
        upcoming:  appointments.filter(a => ['BOOKED','CONFIRMED'].includes(a.status)).length,
        completed: appointments.filter(a => a.status === 'COMPLETED').length,
        cancelled: appointments.filter(a => a.status === 'CANCELLED').length,
    };

    // next upcoming appointment
    const nextAppt = appointments
        .filter(a => ['BOOKED','CONFIRMED'].includes(a.status))
        .sort((a,b) => new Date(a.appointmentTime) - new Date(b.appointmentTime))[0];

    return (
        <div style={{ display:'flex', flexDirection:'column', height:'100%', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>

            {/* topbar */}
            <div style={{
                background:'#fff', borderBottom:'1px solid #f0f0f0', padding:'12px 20px',
                display:'flex', alignItems:'center', justifyContent:'space-between',
                position:'sticky', top:0, zIndex:10,
            }}>
                <div>
                    <div style={{ fontSize:'15px', fontWeight:600, color:'#111' }}>My Appointments</div>
                    <div style={{ fontSize:'11px', color:'#9ca3af', marginTop:'1px' }}>All past & upcoming visits</div>
                </div>
                <button
                    onClick={() => navigate('/patient/doctors')}
                    style={{
                        padding:'7px 16px', borderRadius:'8px', border:'none',
                        background:'#0d9488', color:'#fff', fontSize:'12px',
                        fontWeight:600, cursor:'pointer',
                        display:'flex', alignItems:'center', gap:'6px',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#0f766e'}
                    onMouseLeave={e => e.currentTarget.style.background = '#0d9488'}
                >
                    <Plus size={14} /> Book New
                </button>
            </div>

            <div style={{ flex:1, overflowY:'auto', padding:'18px 20px' }}>

                {error && (
                    <div style={{
                        background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626',
                        fontSize:'12px', borderRadius:'9px', padding:'10px 14px', marginBottom:'14px',
                        display:'flex', alignItems:'center', gap:'6px',
                    }}><AlertCircle size={14} /> {error}</div>
                )}

                {/* Next appointment banner */}
                {nextAppt && (
                    <div style={{
                        background:'#0f172a',
                        borderRadius:'12px', padding:'16px 20px', color:'#fff',
                        marginBottom:'14px', position:'relative', overflow:'hidden',
                        display:'flex', alignItems:'center', justifyContent:'space-between',
                    }}>
                        <div style={{ display:'flex', alignItems:'center', gap:'14px' }}>
                            <div style={{
                                width:'44px', height:'44px', borderRadius:'12px',
                                background:'rgba(255,255,255,.15)',
                                display:'flex', alignItems:'center',
                                justifyContent:'center', flexShrink:0,
                            }}>
                                <Calendar size={20} color="#fff" />
                            </div>
                            <div>
                                <div style={{
                                    fontSize:'11px', opacity:.8,
                                    marginBottom:'3px', display:'flex', alignItems:'center', gap:'4px',
                                }}>
                                    <Bell size={11} /> Next Appointment
                                </div>
                                <div style={{ fontSize:'15px', fontWeight:600 }}>
                                    {nextAppt.doctorName}
                                </div>
                                <div style={{ fontSize:'11px', opacity:.8, marginTop:'2px' }}>
                                    {new Date(nextAppt.appointmentTime).toLocaleString('en-IN', {
                                        weekday:'long', day:'numeric', month:'long',
                                        hour:'2-digit', minute:'2-digit',
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* status badge */}
                        <div style={{
                            background:'rgba(255,255,255,.15)',
                            border:'1px solid rgba(255,255,255,.25)',
                            padding:'6px 14px', borderRadius:'20px',
                            fontSize:'11px', fontWeight:600, flexShrink:0,
                            display:'flex', alignItems:'center', gap:'4px',
                        }}>
                            {(() => {
                                const NextIcon = statusConfig[nextAppt.status]?.icon;
                                return NextIcon ? <NextIcon size={12} /> : null;
                            })()}
                            <span>{statusConfig[nextAppt.status]?.label}</span>
                        </div>
                    </div>
                )}

                {/* Stat cards */}
                <div style={{
                    display:'grid', gridTemplateColumns:'repeat(4,1fr)',
                    gap:'10px', marginBottom:'14px',
                }}>
                    {[
                        {
                            label:'Total Visits', value: counts.total,
                            Icon: Calendar, bg:'#0f172a',
                            color:'#fff', sub:'All time',
                        },
                        {
                            label:'Upcoming', value: counts.upcoming,
                            Icon: Clock, bg:'#0284c7',
                            color:'#fff', sub:'Scheduled',
                        },
                        {
                            label:'Completed', value: counts.completed,
                            Icon: CheckCircle2, bg:'#059669',
                            color:'#fff', sub:'Done',
                        },
                        {
                            label:'Cancelled', value: counts.cancelled,
                            Icon: XCircle, bg:'#dc2626',
                            color:'#fff', sub:'Cancelled',
                        },
                    ].map(card => {
                        const CardIcon = card.Icon;
                        return (
                            <div key={card.label} style={{
                                background: card.bg, borderRadius:'12px',
                                padding:'14px 16px',
                            }}>
                                <div style={{
                                    marginBottom:'8px', color: '#fff'
                                }}>
                                    <CardIcon size={22} />
                                </div>
                                <div style={{
                                    fontSize:'26px', fontWeight:600, color:card.color,
                                    lineHeight:1,
                                }}>{card.value}</div>
                                <div style={{
                                    fontSize:'11px', fontWeight:600,
                                    color:'rgba(255,255,255,.9)', marginTop:'4px',
                                }}>{card.label}</div>
                                <div style={{
                                    fontSize:'10px',
                                    color:'rgba(255,255,255,.7)', marginTop:'1px',
                                }}>{card.sub}</div>
                            </div>
                        );
                    })}
                </div>

                {/* Filter tabs */}
                <div style={{
                    display:'flex', gap:'6px', marginBottom:'12px', flexWrap:'wrap',
                }}>
                    {[
                        { key:'ALL',       label:`All (${counts.total})` },
                        { key:'UPCOMING',  label:`Upcoming (${counts.upcoming})` },
                        { key:'BOOKED',    label:'Booked' },
                        { key:'CONFIRMED', label:'Confirmed' },
                        { key:'COMPLETED', label:'Completed' },
                        { key:'CANCELLED', label:'Cancelled' },
                    ].map(f => (
                        <button
                            key={f.key}
                            onClick={() => setFilter(f.key)}
                            style={{
                                padding:'6px 14px', borderRadius:'16px', fontSize:'11px',
                                fontWeight:600, cursor:'pointer', transition:'all .12s',
                                border: filter === f.key ? 'none' : '1px solid #cbd5e1',
                                background: filter === f.key ? '#0d9488' : '#fff',
                                color: filter === f.key ? '#fff' : '#475569',
                            }}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Appointments list */}
                {loading ? (
                    <div style={{
                        display:'flex', flexDirection:'column', gap:'10px',
                    }}>
                        {[...Array(3)].map((_, i) => (
                            <div key={i} style={{
                                background:'#f8fafc', borderRadius:'12px',
                                height:'70px', border:'1px solid #e2e8f0',
                            }}/>
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{
                        background:'#fff', border:'1px solid #e2e8f0',
                        borderRadius:'12px', padding:'50px',
                        textAlign:'center', color:'#64748b',
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom:'12px', color: '#94a3b8' }}>
                            <Calendar size={40} />
                        </div>
                        <div style={{ fontWeight:600, color:'#0f172a', marginBottom:'4px' }}>
                            No appointments found
                        </div>
                        <div style={{ fontSize:'12px', marginBottom:'14px' }}>
                            Book your first appointment today
                        </div>
                        <button
                            onClick={() => navigate('/patient/doctors')}
                            style={{
                                padding:'8px 18px', borderRadius:'8px', border:'none',
                                background:'#0d9488', color:'#fff',
                                fontSize:'12px', fontWeight:600, cursor:'pointer',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = '#0f766e'}
                            onMouseLeave={e => e.currentTarget.style.background = '#0d9488'}
                        >
                            Find Doctors →
                        </button>
                    </div>
                ) : (
                    <>
                        <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                            {filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(appt => {
                                const sc = statusConfig[appt.status] || statusConfig.BOOKED;
                                const StatusIcon = sc.icon;
                                const initials = appt.doctorName
                                    ?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();
                                const isUpcoming = ['BOOKED','CONFIRMED'].includes(appt.status);
                                const apptDate = new Date(appt.appointmentTime);
                                const isToday = new Date().toDateString() === apptDate.toDateString();

                                return (
                                    <div key={appt.id} style={{
                                        background:'#fff',
                                        border: isUpcoming ? '1px solid #99f6e4' : '1px solid #e2e8f0',
                                        borderRadius:'12px', padding:'14px 16px',
                                        display:'flex', alignItems:'center',
                                        gap:'14px', transition:'all .15s',
                                        boxShadow: isUpcoming ? '0 2px 8px rgba(13,148,136,.06)' : 'none',
                                    }}
                                         onMouseEnter={e => {
                                             e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,.06)';
                                         }}
                                         onMouseLeave={e => {
                                             e.currentTarget.style.boxShadow = isUpcoming ? '0 2px 8px rgba(13,148,136,.06)' : 'none';
                                         }}
                                    >
                                        {/* avatar */}
                                        <div style={{
                                            width:'44px', height:'44px', borderRadius:'11px',
                                            background:'#0d9488',
                                            color:'#fff', fontSize:'14px', fontWeight:600,
                                            display:'flex', alignItems:'center',
                                            justifyContent:'center', flexShrink:0,
                                        }}>
                                            {initials}
                                        </div>

                                        {/* doctor + date */}
                                        <div style={{ flex:1, minWidth:0 }}>
                                            <div style={{
                                                display:'flex', alignItems:'center', gap:'8px',
                                                marginBottom:'3px',
                                            }}>
                                                <div style={{
                                                    fontSize:'13px', fontWeight:600, color:'#0f172a',
                                                }}>
                                                    {appt.doctorName}
                                                </div>
                                                {/* Today badge */}
                                                {isToday && (
                                                    <span style={{
                                                        background:'#fef3c7', color:'#92400e',
                                                        fontSize:'10px', fontWeight:600,
                                                        padding:'2px 7px', borderRadius:'6px',
                                                        border:'1px solid #fde68a',
                                                    }}>
                                                        Today
                                                    </span>
                                                )}
                                                {/* Upcoming badge */}
                                                {isUpcoming && !isToday && (
                                                    <span style={{
                                                        background:'#f0fdf4', color:'#0d9488',
                                                        fontSize:'10px', fontWeight:600,
                                                        padding:'2px 7px', borderRadius:'6px',
                                                        border:'1px solid #99f6e4',
                                                    }}>
                                                        Upcoming
                                                    </span>
                                                )}
                                            </div>

                                            <div style={{
                                                fontSize:'11px', color:'#0d9488', fontWeight:600,
                                                marginBottom:'4px',
                                            }}>
                                                {appt.departmentName}
                                            </div>

                                            <div style={{
                                                fontSize:'11px', color:'#64748b',
                                                display:'flex', alignItems:'center', gap:'12px',
                                                flexWrap:'wrap',
                                            }}>
                                                <span style={{ display:'inline-flex', alignItems:'center', gap:'4px' }}><Calendar size={12} /> {appt.appointmentTime ? new Date(appt.appointmentTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}</span>
                                                <span style={{ display:'inline-flex', alignItems:'center', gap:'4px' }}><Clock size={12} /> {appt.appointmentTime ? new Date(appt.appointmentTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'N/A'}</span>
                                                {appt.consultationType === 'ONLINE' && (
                                                    <span style={{ background:'#eff6ff', color:'#0284c7', border:'1px solid #bae6fd', borderRadius:'5px', padding:'1px 6px', fontSize:'10px', fontWeight:600 }}>
                                                        Online Video{appt.meetingPassword ? ` · Passcode: ${appt.meetingPassword}` : ''}
                                                    </span>
                                                )}
                                                {appt.reason && <span style={{ display:'inline-flex', alignItems:'center', gap:'4px' }}><FileText size={12} /> {appt.reason}</span>}
                                            </div>
                                        </div>

                                        {/* status pill */}
                                        <div style={{
                                            display:'flex', alignItems:'center', gap:'4px',
                                            background:sc.bg, color:sc.color,
                                            border:`1px solid ${sc.border}`,
                                            padding:'3px 10px', borderRadius:'20px',
                                            fontSize:'11px', fontWeight:600, flexShrink:0,
                                        }}>
                                            <StatusIcon size={12} />
                                            <span>{sc.label}</span>
                                        </div>

                                        {/* reschedule, video & cancel buttons */}
                                        {isUpcoming && (() => {
                                            const diffMins = (new Date(appt.appointmentTime) - new Date()) / 60000;
                                            const videoOpen = diffMins <= 15 && diffMins >= -60;
                                            return (
                                            <div style={{ display:'flex', gap:'6px', flexShrink:0, alignItems:'center' }}>
                                                {appt.consultationType === 'ONLINE' && appt.meetingLink && (
                                                    videoOpen ? (
                                                        <a
                                                            href={appt.meetingLink}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            style={{
                                                                padding:'5px 11px', borderRadius:'7px',
                                                                border:'none', background:'#0284c7', color:'#fff',
                                                                fontSize:'11px', fontWeight:600, textDecoration:'none',
                                                            }}
                                                        >
                                                            Join Video
                                                        </a>
                                                    ) : (
                                                        <span style={{ padding:'4px 8px', borderRadius:'6px', background:'#f8fafc', border:'1px solid #e2e8f0', color:'#64748b', fontSize:'10px', fontWeight:500 }}>
                                                            {diffMins > 15 ? 'Video opens 15m before' : 'Video closed'}
                                                        </span>
                                                    )
                                                )}
                                                {appt.doctorId && (
                                                    <button
                                                        onClick={() => {
                                                            setReschedAppt(appt);
                                                            setReschedDate(new Date(appt.appointmentTime).toISOString().slice(0, 10));
                                                        }}
                                                        style={{
                                                            padding:'5px 11px', borderRadius:'7px',
                                                            border:'1px solid #cbd5e1',
                                                            background:'#fff', color:'#0f172a',
                                                            fontSize:'11px', fontWeight:600,
                                                            cursor:'pointer',
                                                        }}
                                                    >
                                                        Reschedule
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleCancel(appt.id)}
                                                    disabled={cancelling === appt.id}
                                                    style={{
                                                        padding:'5px 12px', borderRadius:'7px',
                                                        border:'1px solid #fecaca',
                                                        background:'#fef2f2', color:'#dc2626',
                                                        fontSize:'11px', fontWeight:600,
                                                        cursor:'pointer',
                                                        transition:'all .12s',
                                                    }}
                                                    onMouseEnter={e => {
                                                        e.currentTarget.style.background = '#dc2626';
                                                        e.currentTarget.style.color = '#fff';
                                                    }}
                                                    onMouseLeave={e => {
                                                        e.currentTarget.style.background = '#fef2f2';
                                                        e.currentTarget.style.color = '#dc2626';
                                                    }}
                                                >
                                                    {cancelling === appt.id ? '...' : 'Cancel'}
                                                </button>
                                            </div>
                                            );
                                        })()}
                                        {appt.status === 'COMPLETED' && (
                                            appt.rating ? (
                                                <span style={{ fontSize:'11px', fontWeight:600, color:'#b45309', background:'#fefce8', border:'1px solid #fde68a', padding:'4px 9px', borderRadius:'7px', flexShrink:0 }}>
                                                    Rated {appt.rating}/5
                                                </span>
                                            ) : (
                                                <button
                                                    onClick={() => { setRateAppt(appt); setRateValue(5); setRateFeedback(''); }}
                                                    style={{ padding:'5px 11px', borderRadius:'7px', border:'1px solid #cbd5e1', background:'#fff', color:'#0f172a', fontSize:'11px', fontWeight:600, cursor:'pointer', flexShrink:0 }}
                                                >
                                                    Rate Visit
                                                </button>
                                            )
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        <div style={{ marginTop: 16, background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                            <Pagination
                                currentPage={currentPage}
                                totalPages={Math.ceil(filtered.length / pageSize) || 1}
                                totalItems={filtered.length}
                                pageSize={pageSize}
                                onPageChange={setCurrentPage}
                                onPageSizeChange={(sz) => { setPageSize(sz); setCurrentPage(1); }}
                                itemLabel="appointments"
                            />
                        </div>
                    </>
                )}
            </div>

            {/* Reschedule Modal */}
            {reschedAppt && (
                <div
                    onClick={e => { if (e.target === e.currentTarget) setReschedAppt(null); }}
                    style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.55)', backdropFilter:'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:'16px' }}
                >
                    <div style={{ background:'#fff', borderRadius:'14px', width:'100%', maxWidth:'420px', overflow:'hidden', border:'1px solid #e2e8f0' }}>
                        <div style={{ background:'#0f172a', padding:'16px 20px', color:'#fff' }}>
                            <div style={{ fontSize:'15px', fontWeight:600 }}>Reschedule Appointment</div>
                            <div style={{ fontSize:'11px', color:'rgba(255,255,255,0.65)', marginTop:'2px' }}>{reschedAppt.doctorName}</div>
                        </div>
                        <div style={{ padding:'18px 20px', display:'flex', flexDirection:'column', gap:'14px' }}>
                            <div>
                                <label style={{ fontSize:'12px', fontWeight:500, color:'#475569', display:'block', marginBottom:'6px' }}>Select new date</label>
                                <input
                                    type="date"
                                    min={new Date().toISOString().slice(0, 10)}
                                    value={reschedDate}
                                    onChange={e => setReschedDate(e.target.value)}
                                    style={{ width:'100%', border:'1px solid #cbd5e1', borderRadius:'8px', padding:'9px 12px', fontSize:'13px', outline:'none', boxSizing:'border-box' }}
                                />
                            </div>
                            <div>
                                <label style={{ fontSize:'12px', fontWeight:500, color:'#475569', display:'block', marginBottom:'6px' }}>Available slots</label>
                                {slotsLoading ? (
                                    <div style={{ fontSize:'12px', color:'#64748b', padding:'10px 0' }}>Loading slots...</div>
                                ) : reschedSlots.length === 0 ? (
                                    <div style={{ fontSize:'12px', color:'#64748b', background:'#f8fafc', padding:'10px 12px', borderRadius:'8px' }}>No available slots on this date</div>
                                ) : (
                                    <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'6px', maxHeight:'160px', overflowY:'auto' }}>
                                        {reschedSlots.map((sl, idx) => {
                                            const active = reschedSlot?.startTime === sl.startTime;
                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setReschedSlot(sl)}
                                                    style={{
                                                        padding:'7px 6px', borderRadius:'7px', fontSize:'11px', fontWeight:600, cursor:'pointer',
                                                        border: active ? '1.5px solid #0d9488' : '1px solid #cbd5e1',
                                                        background: active ? '#f0fdf4' : '#fff',
                                                        color: active ? '#0d9488' : '#0f172a',
                                                    }}
                                                >
                                                    {sl.startTime?.slice(0, 5)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                            <div style={{ display:'flex', gap:'8px', marginTop:'4px' }}>
                                <button
                                    onClick={handleReschedule}
                                    disabled={!reschedSlot || reschedSaving}
                                    style={{ flex:1, padding:'10px', borderRadius:'8px', border:'none', background: (!reschedSlot || reschedSaving) ? '#94a3b8' : '#0d9488', color:'#fff', fontSize:'12px', fontWeight:600, cursor: (!reschedSlot || reschedSaving) ? 'not-allowed' : 'pointer' }}
                                >
                                    {reschedSaving ? 'Saving...' : 'Confirm Reschedule'}
                                </button>
                                <button
                                    onClick={() => setReschedAppt(null)}
                                    style={{ padding:'10px 16px', borderRadius:'8px', border:'1px solid #cbd5e1', background:'#fff', color:'#334155', fontSize:'12px', fontWeight:500, cursor:'pointer' }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Rate Visit Modal */}
            {rateAppt && (
                <div
                    onClick={e => { if (e.target === e.currentTarget) setRateAppt(null); }}
                    style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.55)', backdropFilter:'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:'16px' }}
                >
                    <div style={{ background:'#fff', borderRadius:'14px', width:'100%', maxWidth:'400px', overflow:'hidden', border:'1px solid #e2e8f0' }}>
                        <div style={{ background:'#0f172a', padding:'16px 20px', color:'#fff' }}>
                            <div style={{ fontSize:'15px', fontWeight:600 }}>Rate Consultation</div>
                            <div style={{ fontSize:'11px', color:'rgba(255,255,255,0.65)', marginTop:'2px' }}>{rateAppt.doctorName}</div>
                        </div>
                        <div style={{ padding:'18px 20px', display:'flex', flexDirection:'column', gap:'14px' }}>
                            <div>
                                <label style={{ fontSize:'12px', fontWeight:500, color:'#475569', display:'block', marginBottom:'8px' }}>Rating (1 to 5)</label>
                                <div style={{ display:'flex', gap:'8px' }}>
                                    {[1, 2, 3, 4, 5].map(n => (
                                        <button
                                            key={n}
                                            type="button"
                                            onClick={() => setRateValue(n)}
                                            style={{
                                                flex:1, padding:'8px', borderRadius:'8px', fontSize:'13px', fontWeight:600, cursor:'pointer',
                                                border: rateValue === n ? '1.5px solid #0d9488' : '1px solid #cbd5e1',
                                                background: rateValue === n ? '#f0fdf4' : '#fff',
                                                color: rateValue === n ? '#0d9488' : '#0f172a',
                                            }}
                                        >
                                            {n}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label style={{ fontSize:'12px', fontWeight:500, color:'#475569', display:'block', marginBottom:'6px' }}>Feedback (optional)</label>
                                <textarea
                                    rows={3}
                                    value={rateFeedback}
                                    onChange={e => setRateFeedback(e.target.value)}
                                    placeholder="Share your visit experience..."
                                    style={{ width:'100%', border:'1px solid #cbd5e1', borderRadius:'8px', padding:'9px 12px', fontSize:'12px', outline:'none', resize:'none', boxSizing:'border-box' }}
                                />
                            </div>
                            <div style={{ display:'flex', gap:'8px' }}>
                                <button
                                    onClick={handleRateSubmit}
                                    disabled={rateSaving}
                                    style={{ flex:1, padding:'10px', borderRadius:'8px', border:'none', background: rateSaving ? '#94a3b8' : '#0d9488', color:'#fff', fontSize:'12px', fontWeight:600, cursor: rateSaving ? 'not-allowed' : 'pointer' }}
                                >
                                    {rateSaving ? 'Submitting...' : 'Submit Rating'}
                                </button>
                                <button
                                    onClick={() => setRateAppt(null)}
                                    style={{ padding:'10px 16px', borderRadius:'8px', border:'1px solid #cbd5e1', background:'#fff', color:'#334155', fontSize:'12px', fontWeight:500, cursor:'pointer' }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}