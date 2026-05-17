import axios from 'axios';
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore.js';

const Login = () => {
    const navigate = useNavigate();
    const setAuthUser = useAuthStore((state) => state.setAuthUser);

    const [isLogin, setIsLogin] = useState(false);
    const [userInput, setUserInput] = useState({});
    const [loading, setLoading] = useState(false);
    const [isHoveringButton, setIsHoveringButton] = useState(false);

    const handleInput = (e) => {
        setUserInput({ ...userInput, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isLogin) {
            if (!userInput.email || !userInput.password) {
                toast.error('Please fill in all fields');
                return;
            }
            setLoading(true);
            try {
                const res = await axios.post('/api/auth/login', userInput);
                const data = res.data;
                toast.success(data.message || 'Login successful');
                localStorage.setItem('chatapp', JSON.stringify(data));
                setAuthUser(data);
                navigate('/');
            } catch (error) {
                const errData = error?.response?.data;
                // FIX: Handle unverified-email case — redirect back to OTP page
                if (errData?.requiresVerification) {
                    toast.info('Please verify your email first');
                    sessionStorage.setItem('otpEmail', errData.email);
                    navigate('/verify-otp');
                } else {
                    toast.error(errData?.message || 'Login failed');
                }
            } finally {
                setLoading(false);
            }
        } else {
            if (!userInput.fullname || !userInput.username || !userInput.email ||
                !userInput.password || !userInput.confirmPassword || !userInput.gender) {
                toast.error('Please fill in all fields');
                return;
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(userInput.email)) {
                toast.error('Please enter a valid email address');
                return;
            }
            if (userInput.password.length < 6) {
                toast.error('Password must be at least 6 characters');
                return;
            }
            if (userInput.password !== userInput.confirmPassword) {
                toast.error('Passwords do not match');
                return;
            }
            setLoading(true);
            try {
                const res = await axios.post('/api/auth/register', userInput);
                const data = res.data;
                toast.success(data.message || 'Registration successful. Check your email!');
                sessionStorage.setItem('otpEmail', data.email);
                navigate('/verify-otp');
            } catch (error) {
                toast.error(error?.response?.data?.message || 'Registration failed');
            } finally {
                setLoading(false);
            }
        }
    };

    const inputStyle = {
        width: '100%', boxSizing: 'border-box', borderRadius: 12,
        border: '0.5px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.06)',
        padding: '13px 16px', fontSize: 15, color: 'white', outline: 'none',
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
                {/* LOGO */}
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

                {/* TAB SWITCHER */}
                <div style={{
                    display:'flex', gap:6, marginBottom:28, padding:5,
                    background:'rgba(255,255,255,0.04)', borderRadius:13,
                    border:'0.5px solid rgba(255,255,255,0.08)',
                }}>
                    <button onClick={() => { setIsLogin(false); setUserInput({}); }} style={{
                        flex:1, padding:'10px', borderRadius:10, border:'none', cursor:'pointer',
                        fontWeight:600, fontSize:13,
                        background: !isLogin ? 'rgba(124,111,255,0.3)' : 'transparent',
                        color: !isLogin ? 'white' : 'rgba(255,255,255,0.35)',
                    }}>Sign Up</button>
                    <button onClick={() => { setIsLogin(true); setUserInput({}); }} style={{
                        flex:1, padding:'10px', borderRadius:10, border:'none', cursor:'pointer',
                        fontWeight:600, fontSize:13,
                        background: isLogin ? 'rgba(124,111,255,0.3)' : 'transparent',
                        color: isLogin ? 'white' : 'rgba(255,255,255,0.35)',
                    }}>Sign In</button>
                </div>

                <h1 style={{ fontSize:26, fontWeight:700, color:'white', margin:'0 0 6px' }}>
                    {isLogin ? 'Welcome back' : 'Create account'}
                </h1>
                <p style={{ fontSize:14, color:'rgba(255,255,255,0.45)', margin:'0 0 28px' }}>
                    {isLogin ? 'Pick up where you left off' : 'Join the conversation today'}
                </p>

                {!isLogin && (<div style={{ marginBottom:16 }}>
                    <label style={labelStyle}>Full Name</label>
                    <input type="text" id="fullname" placeholder="John Doe"
                        value={userInput.fullname || ''} onChange={handleInput} style={inputStyle} />
                </div>)}
                {!isLogin && (<div style={{ marginBottom:16 }}>
                    <label style={labelStyle}>Username</label>
                    <input type="text" id="username" placeholder="johndoe"
                        value={userInput.username || ''} onChange={handleInput} style={inputStyle} />
                </div>)}
                <div style={{ marginBottom:16 }}>
                    <label style={labelStyle}>Email</label>
                    <input type="email" id="email" placeholder="you@example.com"
                        value={userInput.email || ''} onChange={handleInput} style={inputStyle} />
                </div>
                <div style={{ marginBottom:16 }}>
                    <label style={labelStyle}>Password</label>
                    <input type="password" id="password" placeholder="••••••••"
                        value={userInput.password || ''} onChange={handleInput} style={inputStyle} />
                </div>
                {!isLogin && (<div style={{ marginBottom:16 }}>
                    <label style={labelStyle}>Confirm Password</label>
                    <input type="password" id="confirmPassword" placeholder="••••••••"
                        value={userInput.confirmPassword || ''} onChange={handleInput} style={inputStyle} />
                </div>)}
                {!isLogin && (
                    <div style={{ marginBottom:24 }}>
                        <label style={labelStyle}>Gender</label>
                        <div style={{ display:'flex', gap:12 }}>
                            {['male', 'female'].map((g) => (
                                <label key={g} style={{
                                    flex:1, display:'flex', alignItems:'center',
                                    justifyContent:'center', gap:8, padding:'12px 16px',
                                    borderRadius:12, cursor:'pointer',
                                    border: userInput.gender === g
                                        ? '1px solid rgba(124,111,255,0.7)'
                                        : '0.5px solid rgba(255,255,255,0.1)',
                                    background: userInput.gender === g
                                        ? 'rgba(124,111,255,0.15)' : 'rgba(255,255,255,0.06)',
                                }}>
                                    <input type="radio" name="gender" value={g}
                                        checked={userInput.gender === g}
                                        onChange={() => setUserInput({ ...userInput, gender: g })}
                                        style={{ display:'none' }} />
                                    <span>{g === 'male' ? '👨' : '👩'}</span>
                                    <span style={{ fontSize:13, fontWeight:500, textTransform:'capitalize', color:'white' }}>
                                        {g}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                <button onClick={handleSubmit}
                    onMouseEnter={() => setIsHoveringButton(true)}
                    onMouseLeave={() => setIsHoveringButton(false)}
                    disabled={loading}
                    style={{
                        width:'100%', padding:'14px', borderRadius:12, border:'none',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        fontWeight:700, fontSize:14, color:'white',
                        background: isHoveringButton
                            ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)'
                            : 'linear-gradient(135deg, #7c6fff 0%, #4facfe 100%)',
                        opacity: loading ? 0.7 : 1,
                    }}>
                    {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
                </button>
            </div>
        </div>
    );
};

export default Login;