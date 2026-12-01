import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';

export default function CommandSearch({ items = [], placeholder = 'Jump to page...' }) {
    const [open, setOpen]   = useState(false);
    const [query, setQuery] = useState('');
    const inputRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        function onKeyDown(e) {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setOpen(v => !v);
            } else if (e.key === 'Escape') {
                setOpen(false);
            }
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    useEffect(() => {
        if (open) {
            setQuery('');
            setTimeout(() => inputRef.current?.focus(), 30);
        }
    }, [open]);

    const filtered = items.filter(it =>
        !query.trim() || it.label.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    width: '100%', padding: '7px 10px', borderRadius: 8,
                    border: '1px solid #e2e8f0', background: '#f8fafc',
                    color: '#64748b', fontSize: 12, cursor: 'pointer',
                }}
            >
                <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Search size={13} />
                    <span>Quick jump</span>
                </span>
                <kbd style={{
                    fontSize: 10, fontFamily: 'monospace', background: '#fff',
                    border: '1px solid #cbd5e1', borderRadius: 4, padding: '1px 5px', color: '#475569',
                }}>
                    Ctrl+K
                </kbd>
            </button>

            {open && (
                <div
                    onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}
                    style={{
                        position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)',
                        backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'flex-start',
                        justifyContent: 'center', paddingTop: '14vh', zIndex: 1200, paddingLeft: 16, paddingRight: 16,
                    }}
                >
                    <div style={{
                        width: '100%', maxWidth: 440, background: '#fff', borderRadius: 12,
                        border: '1px solid #e2e8f0', boxShadow: '0 20px 50px rgba(15,23,42,0.18)',
                        overflow: 'hidden', fontFamily: "'Inter', system-ui, sans-serif",
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderBottom: '1px solid #f1f5f9' }}>
                            <Search size={16} color="#64748b" />
                            <input
                                ref={inputRef}
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                onKeyDown={e => {
                                    if (e.key === 'Enter' && filtered[0]) {
                                        navigate(filtered[0].to);
                                        setOpen(false);
                                    }
                                }}
                                placeholder={placeholder}
                                style={{
                                    flex: 1, border: 'none', outline: 'none', fontSize: 13,
                                    color: '#0f172a', background: 'transparent',
                                }}
                            />
                            <kbd style={{ fontSize: 10, color: '#94a3b8', border: '1px solid #e2e8f0', borderRadius: 4, padding: '1px 5px' }}>ESC</kbd>
                        </div>
                        <div style={{ maxHeight: 280, overflowY: 'auto', padding: 6 }}>
                            {filtered.length === 0 ? (
                                <div style={{ padding: 20, textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>No matching pages</div>
                            ) : (
                                filtered.map(it => {
                                    const IconComp = it.icon;
                                    return (
                                        <button
                                            key={it.to}
                                            type="button"
                                            onClick={() => { navigate(it.to); setOpen(false); }}
                                            style={{
                                                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                                                padding: '9px 10px', borderRadius: 8, border: 'none',
                                                background: 'transparent', cursor: 'pointer', textAlign: 'left',
                                                color: '#0f172a', fontSize: 13,
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = '#f0fdf4'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                        >
                                            {IconComp && <IconComp size={15} color="#0d9488" />}
                                            <span style={{ flex: 1, fontWeight: 500 }}>{it.label}</span>
                                            <ArrowRight size={13} color="#94a3b8" />
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
