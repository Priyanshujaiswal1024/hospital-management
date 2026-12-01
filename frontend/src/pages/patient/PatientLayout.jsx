import { useState, useEffect } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import api from '../../api/axios';
import CommandSearch from '../../components/CommandSearch';
import { 
    User, 
    Calendar, 
    Search, 
    Building2, 
    FileText, 
    Pill, 
    Receipt, 
    ShieldCheck, 
    ClipboardList, 
    LogOut, 
    Menu, 
    X,
    ChevronRight
} from 'lucide-react';

/* ── Logo ── */
function Logo({ size = 36, radius = 9 }) {
    return (
        <div style={{
            width: size, height: size,
            background: '#0d9488',
            borderRadius: radius, display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0,
            color: '#ffffff', fontWeight: 700, fontSize: size * 0.46,
            fontFamily: "'Inter', system-ui, sans-serif"
        }}>
            P
        </div>
    );
}

const navItems = [
    {
        section: 'Main',
        items: [
            { to: '/patient/profile',      icon: User,          label: 'My Profile' },
            { to: '/patient/appointments', icon: Calendar,      label: 'Appointments', badge: 'appt' },
            { to: '/patient/doctors',      icon: Search,        label: 'Find Doctors' },
            { to: '/patient/departments',  icon: Building2,     label: 'Departments' },
        ],
    },
    {
        section: 'Medical',
        items: [
            { to: '/patient/prescriptions',   icon: FileText,     label: 'Prescriptions' },
            { to: '/patient/medicines',       icon: Pill,         label: 'Medicines' },
            { to: '/patient/bills',           icon: Receipt,      label: 'Bills',           badge: 'bills' },
            { to: '/patient/insurance',       icon: ShieldCheck,  label: 'Insurance' },
            { to: '/patient/medical-records', icon: ClipboardList,label: 'Medical Records' },
        ],
    },
];

function SidebarContent({ user, initials, savedAvatar, getBadge, onLogout, onClose }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

            {/* Top accent bar */}
            <div style={{ height: 2, background: '#0d9488', flexShrink: 0 }} />

            {/* Brand */}
            <div style={{ padding: '16px 14px 12px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                <Logo size={34} />
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', lineHeight: 1.1 }}>Priyansh Care</div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>Patient portal</div>
                </div>
            </div>

            {/* User card */}
            <div style={{ margin: '10px 10px 0', padding: '10px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                {savedAvatar ? (
                    <img src={savedAvatar} alt="av" style={{ width: 34, height: 34, borderRadius: 9, objectFit: 'cover', border: '1px solid #0d9488', flexShrink: 0 }} />
                ) : (
                    <div style={{ width: 34, height: 34, borderRadius: 9, background: '#0d9488', color: '#fff', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {initials}
                    </div>
                )}
                <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#0f172a', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.sub || 'Patient'}</div>
                    <div style={{ fontSize: 10, color: '#64748b', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#0d9488', display: 'inline-block' }}/>
                        Verified patient
                    </div>
                </div>
            </div>

            {/* Quick jump */}
            <div style={{ padding: '10px 10px 0', flexShrink: 0 }}>
                <CommandSearch items={navItems.flatMap(g => g.items)} placeholder="Jump to patient page..." />
            </div>

            {/* Nav */}
            <div style={{ padding: '12px 8px', flex: 1, overflowY: 'auto' }}>
                {navItems.map(group => (
                    <div key={group.section} style={{ marginBottom: 8 }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', padding: '12px 10px 6px' }}>
                            {group.section}
                        </div>
                        {group.items.map(item => {
                            const badge = item.badge ? getBadge(item.badge) : null;
                            const IconComp = item.icon;
                            return (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    onClick={onClose}
                                    style={({ isActive }) => ({
                                        display: 'flex', alignItems: 'center', gap: 10,
                                        padding: '8px 10px', borderRadius: 8,
                                        fontSize: 13, fontWeight: isActive ? 600 : 400,
                                        color: isActive ? '#0d9488' : '#475569',
                                        background: isActive ? '#f0fdf4' : 'transparent',
                                        textDecoration: 'none', marginBottom: 2,
                                        borderLeft: isActive ? '2px solid #0d9488' : '2px solid transparent',
                                        transition: 'background .15s, color .15s',
                                    })}
                                >
                                    <IconComp size={16} style={{ flexShrink: 0 }} />
                                    <span style={{ flex: 1 }}>{item.label}</span>
                                    {badge && (
                                        <span style={{ background: item.badge === 'bills' ? '#fee2e2' : '#0d9488', color: item.badge === 'bills' ? '#dc2626' : '#fff', fontSize: 9, padding: '2px 6px', borderRadius: 6, fontWeight: 700 }}>
                                            {badge}
                                        </span>
                                    )}
                                </NavLink>
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* Logout */}
            <div style={{ padding: '8px 8px 14px', borderTop: '1px solid #f1f5f9', flexShrink: 0 }}>
                <button
                    onClick={onLogout}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 10px', borderRadius: 9, fontSize: 12.5, fontWeight: 600, color: '#ef4444', cursor: 'pointer', border: 'none', background: 'none', width: '100%', transition: 'background .15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                    <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: .5 }} />
                </button>
            </div>
        </div>
    );
}

export default function PatientLayout({ upcomingCount = 0, unpaidCount = 0 }) {
    const { user, logout } = useAuth();
    const navigate         = useNavigate();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [isMobile,   setIsMobile]   = useState(() => window.innerWidth <= 768);

    useEffect(() => {
        const fn = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener('resize', fn);
        return () => window.removeEventListener('resize', fn);
    }, []);

    const initials    = user?.sub ? user.sub.slice(0, 2).toUpperCase() : 'PT';
    const savedAvatar = localStorage.getItem(`avatar_${user?.sub}`);

    async function handleLogout() {
        try {
            const token = localStorage.getItem('token');
            await api.post('/auth/logout', null, { headers: { Authorization: `Bearer ${token}` } });
        } catch {}
        logout();
        navigate('/login');
    }

    function getBadge(key) {
        if (key === 'appt')  return upcomingCount > 0 ? upcomingCount : null;
        if (key === 'bills') return unpaidCount   > 0 ? unpaidCount   : null;
        return null;
    }

    const sidebarProps = {
        user, initials, savedAvatar, getBadge,
        onLogout: handleLogout,
        onClose: () => setDrawerOpen(false),
    };

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f1f5f9', fontFamily: "'Inter', system-ui, sans-serif" }}>

            {/* Desktop sidebar */}
            {!isMobile && (
                <div style={{ width: 228, background: '#fff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0, height: '100vh', overflowY: 'auto', boxShadow: '4px 0 20px rgba(0,0,0,.04)' }}>
                    <SidebarContent {...sidebarProps} />
                </div>
            )}

            {/* Mobile backdrop */}
            {isMobile && drawerOpen && (
                <div onClick={() => setDrawerOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(3px)', zIndex: 200 }} />
            )}

            {/* Mobile drawer */}
            {isMobile && (
                <div style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: 244, background: '#fff', zIndex: 201, transform: drawerOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform .25s ease', boxShadow: '8px 0 32px rgba(0,0,0,.18)', overflowY: 'auto' }}>
                    <SidebarContent {...sidebarProps} />
                </div>
            )}

            {/* Main */}
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

                {/* Mobile topbar */}
                {isMobile && (
                    <div style={{ display: 'flex', alignItems: 'center', padding: '10px 16px', background: '#fff', borderBottom: '1px solid #e2e8f0', gap: 12, flexShrink: 0, boxShadow: '0 1px 10px rgba(0,0,0,.05)' }}>
                        <button onClick={() => setDrawerOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: '#334155', flexShrink: 0, borderRadius: 8 }}>
                            <Menu size={22} />
                        </button>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 9, flex: 1 }}>
                            <Logo size={28} />
                            <div>
                                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', lineHeight: 1 }}>Priyansh Care</div>
                                <div style={{ fontSize: 10, color: '#64748b' }}>Patient portal</div>
                            </div>
                        </div>
                        {savedAvatar ? (
                            <img src={savedAvatar} alt="av" style={{ width: 30, height: 30, borderRadius: 8, objectFit: 'cover', border: '1px solid #0d9488', flexShrink: 0 }} />
                        ) : (
                            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#0d9488', color: '#fff', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                {initials}
                            </div>
                        )}
                    </div>
                )}

                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
}