import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { ClipboardList, Loader2, AlertCircle, Pill, Calendar } from 'lucide-react';

export default function ViewMedicalRecord() {
    const { recordId } = useParams();
    const navigate = useNavigate();
    const [record,  setRecord]  = useState(null);
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState('');

    useEffect(() => {
        // Fetch all records and find matching one
        // (uses same endpoint as DoctorMedicalRecords page)
        api.get('/doctors/medical-records')
            .then(({ data }) => {
                const found = (data || []).find(r => String(r.id) === String(recordId));
                if (found) setRecord(found);
                else setError('Medical record not found.');
            })
            .catch(() => setError('Failed to load medical record.'))
            .finally(() => setLoading(false));
    }, [recordId]);

    const cardStyle = {
        background: '#fff', borderRadius: '16px', border: '1px solid #e8edf2',
        boxShadow: '0 1px 6px rgba(0,0,0,.05)', padding: '20px 24px', marginBottom: '16px',
    };

    function InfoRow({ label, value, highlight }) {
        if (!value) return null;
        return (
            <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', marginBottom: '5px' }}>{label}</div>
                <div style={{
                    fontSize: '13px', color: '#374151', lineHeight: 1.7,
                    background: highlight ? '#f8fafc' : 'transparent',
                    borderRadius: highlight ? '10px' : 0,
                    padding: highlight ? '10px 12px' : 0,
                    fontWeight: highlight ? 600 : 400,
                }}>
                    {value}
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#f8fafc', fontFamily: "'DM Sans', 'Inter', sans-serif" }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');`}</style>

            {/* Header */}
            <div style={{ background: '#0f172a', padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button onClick={() => navigate(-1)} style={{ background: 'rgba(255,255,255,.15)', border: 'none', color: '#fff', borderRadius: '9px', padding: '6px 14px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                        ← Back
                    </button>
                    <div>
                        <div style={{ fontSize: '18px', fontWeight: 600, color: '#fff', fontFamily: "'DM Sans', 'Inter', sans-serif", display: 'flex', alignItems: 'center', gap: '8px' }}><ClipboardList size={18} /> Medical Record</div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,.55)' }}>
                            MR-{String(recordId).padStart(4, '0')}
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
                {loading && (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                        <Loader2 size={24} color="#94a3b8" />
                        <span>Loading medical record...</span>
                    </div>
                )}
                {error && (
                    <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '10px', padding: '14px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AlertCircle size={15} /> {error}
                    </div>
                )}
                {record && (
                    <>
                        {/* Patient & Meta */}
                        <div style={cardStyle}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Patient</div>
                                    <div style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginTop: '3px' }}>{record.patientName || '—'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Appointment</div>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#374151', marginTop: '3px' }}>#{record.appointmentId}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Visit date</div>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#374151', marginTop: '3px' }}>
                                        {record.visitDate
                                            ? new Date(record.visitDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                                            : '—'}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Record ID</div>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#0d9488', marginTop: '3px' }}>MR-{String(record.id).padStart(4, '0')}</div>
                                </div>
                            </div>

                            {/* Linked prescription badge */}
                            {record.prescriptionId && (
                                <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
                                    <span
                                        onClick={() => navigate(`/doctor/prescriptions/${record.prescriptionId}`)}
                                        style={{ background: '#f0fdf4', color: '#0d9488', padding: '5px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                        <Pill size={12} /> Linked Prescription #{record.prescriptionId} →
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Recorded Vitals */}
                        {(record.bloodPressure || record.heartRate || record.temperature || record.spo2 || record.weight) && (
                            <div style={cardStyle}>
                                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', marginBottom: '12px' }}>Recorded Vitals</div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '10px' }}>
                                    {record.bloodPressure && (
                                        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                                            <div style={{ fontSize: '11px', color: '#64748b' }}>Blood pressure</div>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', fontVariantNumeric: 'tabular-nums' }}>{record.bloodPressure} mmHg</div>
                                        </div>
                                    )}
                                    {record.heartRate != null && (
                                        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                                            <div style={{ fontSize: '11px', color: '#64748b' }}>Heart rate</div>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', fontVariantNumeric: 'tabular-nums' }}>{record.heartRate} bpm</div>
                                        </div>
                                    )}
                                    {record.temperature != null && (
                                        <div style={{ background: record.temperature >= 100.4 ? '#fef2f2' : '#f8fafc', border: `1px solid ${record.temperature >= 100.4 ? '#fecaca' : '#e2e8f0'}`, borderRadius: '10px', padding: '10px 12px' }}>
                                            <div style={{ fontSize: '11px', color: record.temperature >= 100.4 ? '#dc2626' : '#64748b' }}>Temperature</div>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: record.temperature >= 100.4 ? '#dc2626' : '#0f172a', fontVariantNumeric: 'tabular-nums' }}>{record.temperature} °F</div>
                                        </div>
                                    )}
                                    {record.spo2 != null && (
                                        <div style={{ background: record.spo2 < 94 ? '#fef2f2' : '#f8fafc', border: `1px solid ${record.spo2 < 94 ? '#fecaca' : '#e2e8f0'}`, borderRadius: '10px', padding: '10px 12px' }}>
                                            <div style={{ fontSize: '11px', color: record.spo2 < 94 ? '#dc2626' : '#64748b' }}>SpO₂</div>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: record.spo2 < 94 ? '#dc2626' : '#0f172a', fontVariantNumeric: 'tabular-nums' }}>{record.spo2}%</div>
                                        </div>
                                    )}
                                    {record.weight != null && (
                                        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                                            <div style={{ fontSize: '11px', color: '#64748b' }}>Weight</div>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', fontVariantNumeric: 'tabular-nums' }}>{record.weight} kg</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Clinical Details */}
                        <div style={cardStyle}>
                            <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', marginBottom: '18px' }}>Clinical Details</div>
                            <InfoRow label="Diagnosis"        value={record.diagnosis}        highlight />
                            <InfoRow label="Symptoms"         value={record.symptoms} />
                            <InfoRow label="Treatment plan"   value={record.treatmentPlan} />
                            <InfoRow label="Tests recommended" value={record.testsRecommended} />
                            <InfoRow label="Follow-up date"    value={record.followUpDate ? new Date(record.followUpDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : null} />
                            <InfoRow label="Doctor notes"     value={record.notes} />
                        </div>

                        {/* Quick actions */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                onClick={() => navigate('/doctor/appointments')}
                                style={{ padding: '10px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#fff', color: '#374151', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <Calendar size={14} /> Back to Appointments
                            </button>
                            <button
                                onClick={() => navigate('/doctor/records')}
                                onMouseEnter={e => e.currentTarget.style.background = '#0f766e'}
                                onMouseLeave={e => e.currentTarget.style.background = '#0d9488'}
                                style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: '#0d9488', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <ClipboardList size={14} /> All Records
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
