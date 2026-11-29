import { Calendar, Pill, ShieldCheck, CheckCircle2, Lock, Smartphone, KeyRound, Mail, RefreshCw, Clock } from 'lucide-react';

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

const features = {
    login: [
        { icon: Calendar, text: 'Book appointments with top specialists' },
        { icon: Pill, text: 'View prescriptions & medical records' },
        { icon: ShieldCheck, text: 'Insurance & billing management' },
    ],
    signup: [
        { icon: CheckCircle2, text: 'OTP verified secure registration' },
        { icon: Lock, text: 'Your data is private & encrypted' },
        { icon: Smartphone, text: 'Access anywhere, anytime' },
    ],
    otp: [
        { icon: KeyRound, text: 'One-time password — valid for 10 minutes' },
        { icon: Mail, text: 'Check your spam folder if not received' },
        { icon: RefreshCw, text: 'Resend OTP if it expired' },
    ],
    forgot: [
        { icon: Mail, text: 'Reset link sent to your email' },
        { icon: Clock, text: 'Link expires in 15 minutes' },
        { icon: Lock, text: 'Secure — only you can reset' },
    ],
};

const headings = {
    login:  { line1: 'Clinical care,', line2: 'scheduled in ', accent: 'one place' },
    signup: { line1: 'Create your', line2: 'Priyansh Care ', accent: 'account' },
    otp:    { line1: 'Verify your', line2: 'email ', accent: 'address' },
    forgot: { line1: 'Reset your', line2: '', accent: 'password' },
};

export default function AuthLayout({ variant = 'login', children }) {
    const feats = features[variant] || features.login;
    const h     = headings[variant] || headings.login;

    return (
        <div className="min-h-screen flex items-center justify-center p-4"
             style={{ background: '#f8fafc' }}>
            <div className="flex w-full max-w-4xl rounded-2xl overflow-hidden border border-slate-200"
                 style={{ minHeight: '580px', boxShadow: '0 12px 32px rgba(15, 23, 42, 0.08)' }}>

                {/* ── LEFT PANEL ── */}
                <div className="relative flex flex-col justify-between p-10 overflow-hidden"
                     style={{ width: '52%', background: '#0f172a' }}>

                    {/* top section */}
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-12">
                            <Logo size={40} />
                            <div>
                                <div className="text-white font-semibold text-base leading-tight">
                                    Priyansh Care
                                </div>
                                <div className="text-xs mt-0.5"
                                     style={{ color: 'rgba(255,255,255,.55)' }}>
                                    Hospital portal
                                </div>
                            </div>
                        </div>

                        {/* heading */}
                        <h1 className="text-3xl font-semibold leading-tight mb-3 text-white tracking-tight">
                            {h.line1}<br />
                            {h.line2}<span style={{ color: '#2dd4bf' }}>{h.accent}</span>
                        </h1>
                        <p className="text-sm leading-relaxed mb-8 max-w-xs"
                           style={{ color: 'rgba(255,255,255,.65)' }}>
                            Access your medical records, appointments, and prescriptions in one portal.
                        </p>

                        {/* features */}
                        <div className="flex flex-col gap-3.5">
                            {feats.map((f, i) => {
                                const IconComponent = f.icon;
                                return (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                                             style={{ background: 'rgba(255,255,255,.08)',
                                                 border: '1px solid rgba(255,255,255,.12)', color: '#2dd4bf' }}>
                                            <IconComponent size={16} />
                                        </div>
                                        <span className="text-sm font-medium"
                                              style={{ color: 'rgba(255,255,255,.85)' }}>
                                            {f.text}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* bottom hospital facts */}
                    <div className="relative z-10 flex gap-6 pt-6"
                         style={{ borderTop: '1px solid rgba(255,255,255,.12)' }}>
                        {[['8', 'Departments'], ['24/7', 'Emergency'], ['OPD', 'Online booking']].map(([num, lbl]) => (
                            <div key={lbl}>
                                <div className="text-lg font-semibold text-teal-300" style={{ fontVariantNumeric: 'tabular-nums' }}>
                                    {num}
                                </div>
                                <div className="text-xs mt-0.5"
                                     style={{ color: 'rgba(255,255,255,.5)' }}>
                                    {lbl}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── RIGHT PANEL ── */}
                <div className="flex-1 bg-white flex flex-col justify-center px-10 py-10">
                    {children}
                </div>

            </div>
        </div>
    );
}