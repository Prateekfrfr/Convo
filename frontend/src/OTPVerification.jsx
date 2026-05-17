import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore.js';

const OTPVerification = () => {
    const navigate = useNavigate();
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);
    const [email, setEmail] = useState('');
    const setAuthUser = useAuthStore((state) => state.setAuthUser);

    useEffect(() => {
        const storedEmail = sessionStorage.getItem('otpEmail');
        if (!storedEmail) {
            navigate('/login');
            return;
        }
        setEmail(storedEmail);
    }, [navigate]);

    useEffect(() => {
        if (resendTimer > 0) {
            const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendTimer]);

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        if (!otp.trim()) { toast.error('Please enter OTP'); return; }
        if (otp.length !== 6) { toast.error('OTP must be 6 digits'); return; }

        setLoading(true);
        try {
            const res = await axios.post('/api/auth/verify-otp', { email, otp });
            const data = res.data;
            toast.success(data.message || 'Email verified successfully');
            localStorage.setItem('chatapp', JSON.stringify(data));
            sessionStorage.removeItem('otpEmail');
            setAuthUser(data);
            navigate('/');
        } catch (error) {
            toast.error(error?.response?.data?.message || 'OTP verification failed');
            // FIX: clear OTP input on failure so user doesn't retry the same wrong code
            setOtp('');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        if (resendTimer > 0) return;
        setLoading(true);
        try {
            await axios.post('/api/auth/resend-otp', { email });
            toast.success('New OTP sent to your email');
            setResendTimer(30);
            setOtp(''); // FIX: clear old OTP input when resending
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to resend OTP');
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = {
        width: '100%', boxSizing: 'border-box', borderRadius: 12,
        border: '0.5px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.06)',
        padding: '13px 16px', fontSize: 20, color: 'white', outline: 'none',
        letterSpacing: '8px', textAlign: 'center',
    };
    const labelStyle = {
        display: 'block', fontSize: 11, fontWeight: 500,
        letterSpacing: '0.8px', textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.4)', marginBottom: 8,
    };

    return (
        <div style={{
            minHeight: '100vh', width: '100%', display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '1rem',
            background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)',
            position: 'relative', overflow: 'hidden', fontFamily: "'DM Sans', sans-serif",
        }}>
            <div style={{ position:'absolute', width:300, height:300, borderRadius:'50%',
                background:'white', opacity:0.05, top:-80, left:-80, pointerEvents:'none' }} />
            <div style={{ position:'absolute', width:200, height:200, borderRadius:'50%',
                background:'white', opacity:0.05, bottom:-40, right:-40, pointerEvents:'none' }} />

            <div style={{
                position:'relative', zIndex:10, width:'100%', maxWidth:400,
                borderRadius:20, border:'0.5px solid rgba(255,255,255,0.1)',
                background:'rgba(255,255,255,0.04)', backdropFilter:'blur(20px)', padding:'2rem',
            }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:32 }}>
                    <div style={{
                        width:36, height:36, borderRadius:10, flexShrink:0,
                        background:'linear-gradient(135deg, #7c6fff, #4facfe)',
                        display:'flex', alignItems:'center', justifyContent:'center',
                    }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                            <path d="M20 2H4C2.9 2 2 2.9 2 4v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                        </svg>
                    </div>
                    <span style={{ fontWeight:700, fontSize:16, color:'white', letterSpacing:'0.5px' }}>
                        Convo
                    </span>
                </div>

                <h1 style={{ fontSize:26, fontWeight:700, color:'white', margin:'0 0 6px' }}>
                    Verify Email
                </h1>
                <p style={{ fontSize:14, color:'rgba(255,255,255,0.45)', margin:'0 0 28px' }}>
                    Enter the 6-digit code sent to <strong style={{ color:'rgba(255,255,255,0.7)' }}>{email}</strong>
                </p>

                <form onSubmit={handleVerifyOTP}>
                    <div style={{ marginBottom:24 }}>
                        <label style={labelStyle}>OTP Code</label>
                        <input
                            type="text" maxLength="6" placeholder="000000"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            style={inputStyle} disabled={loading} autoFocus
                        />
                    </div>

                    <button type="submit" disabled={loading} style={{
                        width:'100%', padding:'12px 16px', borderRadius:12, border:'none',
                        background:'linear-gradient(135deg, #7c6fff, #4facfe)',
                        color:'white', fontWeight:600, fontSize:14,
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.6 : 1, marginBottom:12, transition:'all 0.3s ease',
                    }}>
                        {loading ? 'Verifying...' : 'Verify OTP'}
                    </button>

                    <button type="button" onClick={handleResendOTP}
                        disabled={resendTimer > 0 || loading} style={{
                        width:'100%', padding:'12px 16px', borderRadius:12,
                        border:'0.5px solid rgba(255,255,255,0.2)', background:'transparent',
                        color: resendTimer > 0 ? 'rgba(255,255,255,0.3)' : 'rgba(124,111,255,0.9)',
                        fontWeight:600, fontSize:14,
                        cursor: resendTimer > 0 ? 'not-allowed' : 'pointer',
                        transition:'all 0.3s ease',
                    }}>
                        {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
                    </button>
                </form>

                <button onClick={() => navigate('/login')} style={{
                    width:'100%', marginTop:12, padding:'10px', border:'none',
                    background:'transparent', color:'rgba(255,255,255,0.3)',
                    fontSize:13, cursor:'pointer',
                }}>
                    ← Back to login
                </button>
            </div>
        </div>
    );
};

export default OTPVerification;