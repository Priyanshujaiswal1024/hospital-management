import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Pagination from '../../components/Pagination';
import { Stethoscope, Pencil, Trash2, Building2, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const inp = {
    width:'100%', border:'1px solid #e2e8f0', borderRadius:'9px',
    padding:'9px 12px', fontSize:'12px', outline:'none',
    background:'#fafbfc', fontFamily:"'DM Sans', 'Inter', sans-serif", boxSizing:'border-box',
};
const lbl = { fontSize:'11px', fontWeight:600, color:'#374151', marginBottom:'4px', display:'block' };
const errStyle = { fontSize:'10px', color:'#ef4444', marginTop:'3px', display:'flex', alignItems:'center', gap:'4px' };

function validate(form, isAdd) {
    const e = {};
    if (!form.name?.trim())       e.name = 'Full name is required';
    if (!form.email?.trim())      e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (isAdd && !form.password)  e.password = 'Password is required';
    else if (form.password && form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.consultationFee && isNaN(Number(form.consultationFee))) e.consultationFee = 'Must be a valid number';
    if (form.consultationFee && Number(form.consultationFee) < 0)    e.consultationFee = 'Fee cannot be negative';
    if (form.experienceYears && isNaN(Number(form.experienceYears))) e.experienceYears = 'Must be a valid number';
    if (form.phoneNumber && !/^[6-9]\d{9}$/.test(form.phoneNumber.replace(/[\s\-+]/g, ''))) e.phoneNumber = 'Enter a valid 10-digit mobile number';
    return e;
}

// ── Mobile Doctor Card ────────────────────────────────────────────
function DoctorCard({ doc, idx, onEdit, onDelete, safeName, safeDepts }) {
    const colors = [['#EFF6FF','#2563eb'],['#F5F3FF','#7c3aed'],['#FFF7ED','#c2410c'],['#F0FDF4','#15803d'],['#FEF2F2','#dc2626']];
    const [bg, tc] = colors[idx % colors.length];
    const ini = doc.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??';

    return (
        <div style={{ background:'#fff', borderRadius:14, border:'1px solid #e8edf2', padding:'16px', boxShadow:'0 1px 4px rgba(0,0,0,.04)', display:'flex', flexDirection:'column', gap:12 }}>
            {/* Header */}
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                {doc.profileImageUrl
                    ? <img src={doc.profileImageUrl} alt="" style={{ width:44, height:44, borderRadius:12, objectFit:'cover', flexShrink:0 }}/>
                    : <div style={{ width:44, height:44, borderRadius:12, background:bg, color:tc, fontSize:14, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{ini}</div>
                }
                <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:14, fontWeight:600, color:'#0f172a', marginBottom:2 }}>{safeName(doc.name)}</div>
                    <div style={{ fontSize:11, color:'#94a3b8', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{doc.email}</div>
                </div>
                <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                    <button onClick={() => onEdit(doc)} style={{ padding:'6px 12px', borderRadius:8, border:'none', background:'#eff6ff', color:'#2563eb', fontSize:11, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}><Pencil size={12}/> Edit</button>
                    <button onClick={() => onDelete(doc)} style={{ padding:'6px 10px', borderRadius:8, border:'none', background:'#fef2f2', color:'#dc2626', fontSize:11, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}><Trash2 size={13}/></button>
                </div>
            </div>

            {/* Details grid */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8 }}>
                <div style={{ background:'#f8fafc', borderRadius:8, padding:'8px 10px' }}>
                    <div style={{ fontSize:9, color:'#94a3b8', fontWeight:600, marginBottom:3 }}>Specialization</div>
                    <div style={{ fontSize:11, fontWeight:600, color:'#374151' }}>{doc.specialization || '—'}</div>
                </div>
                <div style={{ background:'#f0fdf4', borderRadius:8, padding:'8px 10px' }}>
                    <div style={{ fontSize:9, color:'#94a3b8', fontWeight:600, marginBottom:3 }}>Fee</div>
                    <div style={{ fontSize:12, fontWeight:600, color:'#059669' }}>{doc.consultationFee ? `₹${doc.consultationFee}` : '—'}</div>
                </div>
                <div style={{ background:'#eff6ff', borderRadius:8, padding:'8px 10px' }}>
                    <div style={{ fontSize:9, color:'#94a3b8', fontWeight:600, marginBottom:3 }}>Experience</div>
                    <div style={{ fontSize:11, fontWeight:600, color:'#2563eb' }}>{doc.experienceYears ? `${doc.experienceYears} yrs` : '—'}</div>
                </div>
            </div>

            <div style={{ fontSize:11, color:'#64748b', display:'flex', alignItems:'center', gap:6 }}>
                <Building2 size={13} color="#64748b"/>
                {safeDepts(doc.departments)}
            </div>
        </div>
    );
}

export default function AdminDoctors() {
    const [doctors,     setDoctors]     = useState([]);
    const [depts,       setDepts]       = useState([]);
    const [loading,     setLoading]     = useState(true);
    const [search,      setSearch]      = useState('');
    const [modal,       setModal]       = useState(null);
    const [deleting,    setDeleting]    = useState(null);
    const [form,        setForm]        = useState({});
    const [fieldErrors, setFieldErrors] = useState({});
    const [saving,      setSaving]      = useState(false);
    const [error,       setError]       = useState('');
    const [success,     setSuccess]     = useState('');
    const [isMobile,    setIsMobile]    = useState(window.innerWidth < 768);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize,    setPageSize]    = useState(10);

    useEffect(() => {
        const handler = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handler);
        return () => window.removeEventListener('resize', handler);
    }, []);

    useEffect(() => { fetchAll(); }, []);

    async function fetchAll() {
        setLoading(true);
        try {
            const [d, de] = await Promise.all([
                api.get('/admin/doctors', { params:{ page:0, size:100 } }),
                api.get('/public/departments'),
            ]);
            setDoctors(d.data || []);
            setDepts(de.data || []);
        } catch {}
        finally { setLoading(false); }
    }

    function openAdd() {
        setForm({ name:'', email:'', password:'', specialization:'', consultationFee:'', experienceYears:'', departmentId:'', phoneNumber:'', profileImageUrl:'', bio:'' });
        setFieldErrors({});
        setModal('add');
        setError('');
    }

    function openEdit(doc) {
        setForm({ ...doc, password:'' });
        setFieldErrors({});
        setModal(doc);
        setError('');
    }

    function handleEmailChange(val) {
        setForm(p => ({ ...p, email:val, username:val }));
        setFieldErrors(e => { const n = { ...e }; delete n.email; return n; });
    }

    async function handleSave() {
        const isAdd = modal === 'add';
        const errs  = validate(form, isAdd);
        if (Object.keys(errs).length > 0) { setFieldErrors(errs); return; }
        setSaving(true); setError(''); setFieldErrors({});
        try {
            const payload = {
                ...form, username: form.email,
                consultationFee: form.consultationFee ? Number(form.consultationFee) : null,
                experienceYears: form.experienceYears ? Number(form.experienceYears) : null,
            };
            if (!isAdd && !form.password) delete payload.password;
            if (isAdd) await api.post('/admin/doctors', payload);
            else       await api.put(`/admin/doctors/${modal.id}`, payload);
            setSuccess(isAdd ? 'Doctor created successfully.' : 'Doctor updated successfully.');
            setModal(null); fetchAll();
            setTimeout(() => setSuccess(''), 3000);
        } catch (e) {
            setError(e.response?.data?.message || 'Operation failed. Please try again.');
        } finally { setSaving(false); }
    }

    async function handleDelete(id) {
        try {
            await api.delete(`/admin/doctors/${id}`);
            setSuccess('Doctor deleted.');
            setDeleting(null); fetchAll();
            setTimeout(() => setSuccess(''), 3000);
        } catch (e) { setError(e.response?.data?.message || 'Delete failed'); }
    }

    function safeName(name) {
        if (!name) return '—';
        return name.toLowerCase().startsWith('dr') ? name : `Dr. ${name}`;
    }
    function safeDepts(departments) {
        if (!departments) return '—';
        const arr = [...departments].filter(d => typeof d === 'string' && !d.includes('@') && !d.includes('.'));
        return arr.length > 0 ? arr.join(', ') : '—';
    }

    const filtered = doctors.filter(d =>
        !search ||
        d.name?.toLowerCase().includes(search.toLowerCase()) ||
        d.specialization?.toLowerCase().includes(search.toLowerCase()) ||
        d.email?.toLowerCase().includes(search.toLowerCase())
    );

    function FieldErr({ k }) {
        return fieldErrors[k] ? <span style={errStyle}><AlertTriangle size={11}/> {fieldErrors[k]}</span> : null;
    }

    function inpStyle(key) {
        return { ...inp, border: fieldErrors[key] ? '1px solid #fca5a5' : '1px solid #e2e8f0', background: fieldErrors[key] ? '#fff5f5' : '#fafbfc' };
    }

    return (
        <div style={{ display:'flex', flexDirection:'column', height:'100%', background:'#f8fafc', fontFamily:"'DM Sans', 'Inter', sans-serif" }}>
            <style>{`
                @keyframes fadeUp{from{opacity:0}to{opacity:1}}
                @keyframes modalIn{from{opacity:0}to{opacity:1}}
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
                .drow:hover{background:#f8fafc!important;}
                .inp-f:focus{border-color:#0d9488!important;outline:none;}
                .btn-teal:hover{background:#0f766e!important;}

                /* Desktop table */
                .doc-table { display:block; }
                .doc-cards { display:none; }

                /* Mobile: hide table, show cards */
                @media (max-width:768px) {
                    .doc-table { display:none!important; }
                    .doc-cards { display:flex!important; flex-direction:column; gap:12px; }
                    .doc-hero-pad { padding:16px!important; }
                    .doc-body-pad { padding:16px!important; }
                    .doc-search-row { flex-direction:column!important; align-items:stretch!important; }
                    .doc-modal-grid { grid-template-columns:1fr!important; }
                }
                @media (max-width:480px) {
                    .doc-modal { padding:20px!important; width:calc(100vw - 32px)!important; }
                }
            `}</style>

            {/* Hero */}
            <div className="doc-hero-pad" style={{ background:'#0f172a', padding:'18px 28px', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0, gap:12, flexWrap:'wrap' }}>
                <div>
                    <div style={{ fontSize:'11px', color:'rgba(255,255,255,.55)', fontWeight:500, marginBottom:'3px' }}>Management</div>
                    <div style={{ fontSize:'20px', fontWeight:600, color:'#fff', display:'flex', alignItems:'center', gap:'8px' }}><Stethoscope size={20}/> Doctors</div>
                    <div style={{ fontSize:'11px', color:'rgba(255,255,255,.55)', marginTop:'2px' }}>
                        {loading ? 'Loading...' : `${doctors.length} doctors registered`}
                    </div>
                </div>
                <button className="btn-teal" onClick={openAdd} style={{ padding:'9px 20px', borderRadius:'10px', border:'none', background:'#0d9488', color:'#fff', fontSize:'12px', fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:'6px', whiteSpace:'nowrap' }}>
                    + Add Doctor
                </button>
            </div>

            <div className="doc-body-pad" style={{ flex:1, overflowY:'auto', padding:'20px 28px' }}>
                {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', color:'#166534', fontSize:'12px', borderRadius:'9px', padding:'10px 14px', marginBottom:'14px', display:'flex', alignItems:'center', gap:'6px' }}><CheckCircle2 size={14}/> {success}</div>}
                {error && !modal && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', fontSize:'12px', borderRadius:'9px', padding:'10px 14px', marginBottom:'14px', display:'flex', alignItems:'center', gap:'6px' }}><AlertTriangle size={14}/> {error}</div>}

                {/* Search row */}
                <div className="doc-search-row" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:10, marginBottom:'16px', flexWrap:'wrap' }}>
                    <input value={search} onChange={e => setSearch(e.target.value)}
                           placeholder="Search by name, specialization, email..."
                           style={{ ...inp, maxWidth:'400px', flex:1, boxShadow:'0 1px 3px rgba(0,0,0,.04)' }}/>
                    <div style={{ fontSize:11, color:'#94a3b8', whiteSpace:'nowrap' }}>
                        {filtered.length} result{filtered.length !== 1 ? 's' : ''}
                    </div>
                </div>

                {/* ── DESKTOP TABLE ── */}
                <div className="doc-table" style={{ background:'#fff', borderRadius:'16px', border:'1px solid #e8edf2', boxShadow:'0 1px 6px rgba(0,0,0,.04)', overflow:'hidden', animation:'fadeUp .3s ease' }}>
                    <div style={{ display:'grid', gridTemplateColumns:'2.5fr 1.5fr 1fr 1fr 1fr 1.2fr', padding:'10px 20px', background:'#f8fafc', borderBottom:'2px solid #f1f5f9' }}>
                        {['Doctor','Specialization','Fee','Exp','Department','Actions'].map(h => (
                            <div key={h} style={{ fontSize:'11px', fontWeight:600, color:'#64748b' }}>{h}</div>
                        ))}
                    </div>

                    {loading ? (
                        <div style={{ padding:'60px', textAlign:'center', color:'#94a3b8' }}>Loading doctors...</div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding:'60px 20px', textAlign:'center' }}>
                            <div style={{ marginBottom:'10px', display:'flex', justifyContent:'center' }}><Stethoscope size={36} color="#cbd5e1"/></div>
                            <div style={{ fontSize:'14px', fontWeight:600, color:'#374151' }}>
                                {search ? `No results for "${search}"` : 'No doctors yet'}
                            </div>
                        </div>
                    ) : filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((doc, idx) => {
                        const colors = [['#EFF6FF','#2563eb'],['#F5F3FF','#7c3aed'],['#FFF7ED','#c2410c'],['#F0FDF4','#15803d'],['#FEF2F2','#dc2626']];
                        const [bg, tc] = colors[idx % colors.length];
                        const ini = doc.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??';
                        return (
                            <div key={doc.id} className="drow" style={{ display:'grid', gridTemplateColumns:'2.5fr 1.5fr 1fr 1fr 1fr 1.2fr', padding:'12px 20px', borderBottom:'1px solid #f8fafc', alignItems:'center', transition:'background .12s' }}>
                                <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                                    {doc.profileImageUrl
                                        ? <img src={doc.profileImageUrl} alt="" style={{ width:'34px', height:'34px', borderRadius:'10px', objectFit:'cover', flexShrink:0 }}/>
                                        : <div style={{ width:'34px', height:'34px', borderRadius:'10px', background:bg, color:tc, fontSize:'11px', fontWeight:600, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{ini}</div>
                                    }
                                    <div>
                                        <div style={{ fontSize:'12px', fontWeight:600, color:'#0f172a' }}>{safeName(doc.name)}</div>
                                        <div style={{ fontSize:'10px', color:'#94a3b8' }}>{doc.email}</div>
                                    </div>
                                </div>
                                <div style={{ fontSize:'12px', color:'#475569' }}>{doc.specialization || '—'}</div>
                                <div style={{ fontSize:'12px', fontWeight:600, color:'#059669' }}>{doc.consultationFee ? `₹${doc.consultationFee}` : '—'}</div>
                                <div style={{ fontSize:'12px', color:'#475569' }}>{doc.experienceYears ? `${doc.experienceYears} yrs` : '—'}</div>
                                <div style={{ fontSize:'11px', color:'#374151' }}>{safeDepts(doc.departments)}</div>
                                <div style={{ display:'flex', gap:'5px' }}>
                                    <button onClick={() => openEdit(doc)} style={{ padding:'5px 10px', borderRadius:'7px', border:'none', background:'#eff6ff', color:'#2563eb', fontSize:'11px', fontWeight:600, cursor:'pointer' }}>Edit</button>
                                    <button onClick={() => setDeleting(doc)} style={{ padding:'5px 10px', borderRadius:'7px', border:'none', background:'#fef2f2', color:'#dc2626', fontSize:'11px', fontWeight:600, cursor:'pointer' }}>Delete</button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* ── MOBILE CARDS ── */}
                <div className="doc-cards">
                    {loading ? (
                        <div style={{ padding:'40px', textAlign:'center', color:'#94a3b8' }}>Loading doctors...</div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding:'40px 20px', textAlign:'center' }}>
                            <div style={{ marginBottom:'10px', display:'flex', justifyContent:'center' }}><Stethoscope size={36} color="#cbd5e1"/></div>
                            <div style={{ fontSize:'14px', fontWeight:600, color:'#374151' }}>{search ? `No results for "${search}"` : 'No doctors yet'}</div>
                        </div>
                    ) : filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((doc, idx) => (
                        <DoctorCard key={doc.id} doc={doc} idx={idx} onEdit={openEdit} onDelete={setDeleting} safeName={safeName} safeDepts={safeDepts}/>
                    ))}
                </div>

                <div style={{ marginTop: 16, background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <Pagination
                        currentPage={currentPage}
                        totalPages={Math.ceil(filtered.length / pageSize) || 1}
                        totalItems={filtered.length}
                        pageSize={pageSize}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={(sz) => { setPageSize(sz); setCurrentPage(1); }}
                        itemLabel="doctors"
                    />
                </div>
            </div>

            {/* ── ADD/EDIT MODAL ── */}
            {modal !== null && (
                <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, backdropFilter:'blur(4px)', padding:'16px', overflowY:'auto' }}>
                    <div className="doc-modal" style={{ background:'#fff', borderRadius:'20px', padding:'28px', width:'560px', maxWidth:'100%', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,.2)', animation:'modalIn .2s ease', position:'relative' }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
                            <div style={{ fontSize:'18px', fontWeight:600, color:'#0f172a' }}>
                                {modal === 'add' ? 'Add New Doctor' : `Edit ${safeName(modal.name)}`}
                            </div>
                            <button onClick={() => { setModal(null); setFieldErrors({}); }} style={{ width:'30px', height:'30px', borderRadius:'8px', border:'none', background:'#f1f5f9', color:'#64748b', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}><X size={16}/></button>
                        </div>

                        {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', fontSize:'12px', borderRadius:'8px', padding:'10px', marginBottom:'14px', display:'flex', alignItems:'center', gap:'6px' }}><AlertTriangle size={13}/> {error}</div>}

                        <div className="doc-modal-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                            <div>
                                <label style={lbl}>Full Name *</label>
                                <input className="inp-f" style={inpStyle('name')} placeholder="Priya Mehta" value={form.name || ''}
                                       onChange={e => { setForm(p => ({ ...p, name:e.target.value })); setFieldErrors(er => { const n={...er}; delete n.name; return n; }); }}/>
                                <FieldErr k="name"/>
                            </div>
                            <div>
                                <label style={lbl}>Email * <span style={{ marginLeft:'6px', background:'#eff6ff', color:'#2563eb', padding:'1px 7px', borderRadius:'10px', fontSize:'9px', fontWeight:600 }}>login</span></label>
                                <input className="inp-f" type="email" style={inpStyle('email')} placeholder="doctor@hospital.com" value={form.email || ''}
                                       onChange={e => handleEmailChange(e.target.value)}/>
                                <FieldErr k="email"/>
                            </div>
                            <div>
                                <label style={lbl}>{modal === 'add' ? 'Password *' : 'New Password'}</label>
                                <input className="inp-f" type="password" style={inpStyle('password')} placeholder={modal === 'add' ? '••••••••' : 'Leave blank to keep'} value={form.password || ''}
                                       onChange={e => { setForm(p => ({ ...p, password:e.target.value })); setFieldErrors(er => { const n={...er}; delete n.password; return n; }); }}/>
                                <FieldErr k="password"/>
                            </div>
                            <div>
                                <label style={lbl}>Phone Number</label>
                                <input className="inp-f" type="tel" style={inpStyle('phoneNumber')} placeholder="9876543210" value={form.phoneNumber || ''} maxLength={10}
                                       onChange={e => { setForm(p => ({ ...p, phoneNumber:e.target.value.replace(/\D/g,'') })); setFieldErrors(er => { const n={...er}; delete n.phoneNumber; return n; }); }}/>
                                <FieldErr k="phoneNumber"/>
                            </div>
                            <div>
                                <label style={lbl}>Specialization</label>
                                <input className="inp-f" style={inp} placeholder="e.g. Interventional Cardiology" value={form.specialization || ''}
                                       onChange={e => setForm(p => ({ ...p, specialization:e.target.value }))}/>
                            </div>
                            <div>
                                <label style={lbl}>Department</label>
                                <select className="inp-f" style={inp} value={form.departmentId || ''} onChange={e => setForm(p => ({ ...p, departmentId:e.target.value }))}>
                                    <option value="">Select department...</option>
                                    {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={lbl}>Consultation Fee (₹)</label>
                                <input className="inp-f" type="number" style={inpStyle('consultationFee')} placeholder="500" min="0" value={form.consultationFee || ''}
                                       onChange={e => { setForm(p => ({ ...p, consultationFee:e.target.value })); setFieldErrors(er => { const n={...er}; delete n.consultationFee; return n; }); }}/>
                                <FieldErr k="consultationFee"/>
                            </div>
                            <div>
                                <label style={lbl}>Experience (years)</label>
                                <input className="inp-f" type="number" style={inpStyle('experienceYears')} placeholder="5" min="0" max="60" value={form.experienceYears || ''}
                                       onChange={e => { setForm(p => ({ ...p, experienceYears:e.target.value })); setFieldErrors(er => { const n={...er}; delete n.experienceYears; return n; }); }}/>
                                <FieldErr k="experienceYears"/>
                            </div>
                            <div style={{ gridColumn:'1 / -1' }}>
                                <label style={lbl}>Profile Image URL (optional)</label>
                                <input className="inp-f" style={inp} placeholder="https://example.com/photo.jpg" value={form.profileImageUrl || ''}
                                       onChange={e => setForm(p => ({ ...p, profileImageUrl:e.target.value }))}/>
                            </div>
                            <div style={{ gridColumn:'1 / -1' }}>
                                <label style={lbl}>Bio (optional)</label>
                                <textarea className="inp-f" style={{ ...inp, resize:'none', minHeight:'72px', lineHeight:1.6 }} placeholder="Short description..." value={form.bio || ''}
                                          onChange={e => setForm(p => ({ ...p, bio:e.target.value }))}/>
                            </div>
                        </div>

                        <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:'9px', padding:'10px 12px', fontSize:'11px', color:'#1e40af', marginTop:'12px', lineHeight:1.6, display:'flex', alignItems:'center', gap:'6px' }}>
                            <Info size={14} style={{ flexShrink:0 }}/> The email address will be used as the doctor's login username.
                        </div>

                        <div style={{ display:'flex', gap:'8px', marginTop:'16px' }}>
                            <button className="btn-teal" onClick={handleSave} disabled={saving} style={{ flex:1, padding:'12px', borderRadius:'10px', border:'none', background: saving ? '#9ca3af' : '#0d9488', color:'#fff', fontSize:'13px', fontWeight:600, cursor: saving ? 'not-allowed' : 'pointer' }}>
                                {saving ? 'Saving...' : modal === 'add' ? 'Create Doctor' : 'Save Changes'}
                            </button>
                            <button onClick={() => { setModal(null); setFieldErrors({}); }} style={{ padding:'12px 20px', borderRadius:'10px', border:'1px solid #e2e8f0', background:'#fff', color:'#374151', fontSize:'13px', fontWeight:600, cursor:'pointer' }}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── DELETE CONFIRM ── */}
            {deleting && (
                <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, backdropFilter:'blur(4px)', padding:'16px' }}>
                    <div style={{ background:'#fff', borderRadius:'16px', padding:'28px', maxWidth:'380px', width:'100%', textAlign:'center', boxShadow:'0 20px 60px rgba(0,0,0,.2)', animation:'modalIn .2s ease' }}>
                        <div style={{ marginBottom:'12px', display:'flex', justifyContent:'center' }}><Trash2 size={32} color="#dc2626"/></div>
                        <div style={{ fontSize:'16px', fontWeight:600, color:'#0f172a', marginBottom:'8px' }}>Delete {safeName(deleting.name)}?</div>
                        <p style={{ fontSize:'12px', color:'#6b7280', marginBottom:'20px', lineHeight:1.7 }}>This will permanently delete the doctor and all their data. This cannot be undone.</p>
                        <div style={{ display:'flex', gap:'8px' }}>
                            <button onClick={() => handleDelete(deleting.id)} style={{ flex:1, padding:'11px', borderRadius:'10px', border:'none', background:'#dc2626', color:'#fff', fontSize:'13px', fontWeight:600, cursor:'pointer' }}>Yes, Delete</button>
                            <button onClick={() => setDeleting(null)} style={{ flex:1, padding:'11px', borderRadius:'10px', border:'1px solid #e2e8f0', background:'#fff', color:'#374151', fontSize:'13px', fontWeight:600, cursor:'pointer' }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}