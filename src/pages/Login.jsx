import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, MapPin, Building2, Eye, EyeOff, ArrowRight, Mic, Volume2 } from 'lucide-react';
import { speak, MARATHI_PHRASES } from '../services/voiceService';
import './Auth.css';

// All 36 Districts of Maharashtra with Marathi names
const DISTRICTS = [
    // Konkan Division
    { id: 'mumbai-city', name: 'Mumbai City', nameMarathi: 'मुंबई शहर', division: 'Konkan' },
    { id: 'mumbai-suburban', name: 'Mumbai Suburban', nameMarathi: 'मुंबई उपनगर', division: 'Konkan' },
    { id: 'thane', name: 'Thane', nameMarathi: 'ठाणे', division: 'Konkan' },
    { id: 'palghar', name: 'Palghar', nameMarathi: 'पालघर', division: 'Konkan' },
    { id: 'raigad', name: 'Raigad', nameMarathi: 'रायगड', division: 'Konkan' },
    { id: 'ratnagiri', name: 'Ratnagiri', nameMarathi: 'रत्नागिरी', division: 'Konkan' },
    { id: 'sindhudurg', name: 'Sindhudurg', nameMarathi: 'सिंधुदुर्ग', division: 'Konkan' },

    // Pune Division
    { id: 'pune', name: 'Pune', nameMarathi: 'पुणे', division: 'Pune' },
    { id: 'satara', name: 'Satara', nameMarathi: 'सातारा', division: 'Pune' },
    { id: 'sangli', name: 'Sangli', nameMarathi: 'सांगली', division: 'Pune' },
    { id: 'kolhapur', name: 'Kolhapur', nameMarathi: 'कोल्हापूर', division: 'Pune' },
    { id: 'solapur', name: 'Solapur', nameMarathi: 'सोलापूर', division: 'Pune' },

    // Nashik Division
    { id: 'nashik', name: 'Nashik', nameMarathi: 'नाशिक', division: 'Nashik' },
    { id: 'ahmednagar', name: 'Ahmednagar', nameMarathi: 'अहमदनगर', division: 'Nashik' },
    { id: 'dhule', name: 'Dhule', nameMarathi: 'धुळे', division: 'Nashik' },
    { id: 'jalgaon', name: 'Jalgaon', nameMarathi: 'जळगाव', division: 'Nashik' },
    { id: 'nandurbar', name: 'Nandurbar', nameMarathi: 'नंदुरबार', division: 'Nashik' },

    // Aurangabad Division (Marathwada)
    { id: 'chhatrapati-sambhajinagar', name: 'Chh. Sambhajinagar', nameMarathi: 'छ. संभाजीनगर', division: 'Aurangabad' },
    { id: 'beed', name: 'Beed', nameMarathi: 'बीड', division: 'Aurangabad' },
    { id: 'dharashiv', name: 'Dharashiv', nameMarathi: 'धाराशिव', division: 'Aurangabad' },
    { id: 'jalna', name: 'Jalna', nameMarathi: 'जालना', division: 'Aurangabad' },
    { id: 'latur', name: 'Latur', nameMarathi: 'लातूर', division: 'Aurangabad' },
    { id: 'nanded', name: 'Nanded', nameMarathi: 'नांदेड', division: 'Aurangabad' },
    { id: 'hingoli', name: 'Hingoli', nameMarathi: 'हिंगोली', division: 'Aurangabad' },
    { id: 'parbhani', name: 'Parbhani', nameMarathi: 'परभणी', division: 'Aurangabad' },

    // Amravati Division (Vidarbha)
    { id: 'amravati', name: 'Amravati', nameMarathi: 'अमरावती', division: 'Amravati' },
    { id: 'akola', name: 'Akola', nameMarathi: 'अकोला', division: 'Amravati' },
    { id: 'buldhana', name: 'Buldhana', nameMarathi: 'बुलढाणा', division: 'Amravati' },
    { id: 'washim', name: 'Washim', nameMarathi: 'वाशिम', division: 'Amravati' },
    { id: 'yavatmal', name: 'Yavatmal', nameMarathi: 'यवतमाळ', division: 'Amravati' },

    // Nagpur Division (Vidarbha)
    { id: 'nagpur', name: 'Nagpur', nameMarathi: 'नागपूर', division: 'Nagpur' },
    { id: 'bhandara', name: 'Bhandara', nameMarathi: 'भंडारा', division: 'Nagpur' },
    { id: 'chandrapur', name: 'Chandrapur', nameMarathi: 'चंद्रपूर', division: 'Nagpur' },
    { id: 'gadchiroli', name: 'Gadchiroli', nameMarathi: 'गडचिरोली', division: 'Nagpur' },
    { id: 'gondia', name: 'Gondia', nameMarathi: 'गोंदिया', division: 'Nagpur' },
    { id: 'wardha', name: 'Wardha', nameMarathi: 'वर्धा', division: 'Nagpur' }
];

const Login = () => {
    const navigate = useNavigate();
    const { login, register, resetPassword, error: authError } = useAuth();

    const [mode, setMode] = useState('login'); // login, register, forgot
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Form data
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        district: '',
        village: ''
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setMessage({ type: '', text: '' });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });

        const result = await login(formData.email, formData.password);

        if (result.success) {
            speak(MARATHI_PHRASES.loginSuccess);
            navigate('/dashboard');
        } else {
            setMessage({ type: 'error', text: result.error });
            speak(MARATHI_PHRASES.loginFailed);
        }
        setIsLoading(false);
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });

        // Validate
        if (formData.password !== formData.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            setIsLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
            setIsLoading(false);
            return;
        }

        const result = await register(
            formData.email,
            formData.password,
            formData.name,
            formData.district,
            formData.village
        );

        if (result.success) {
            setMessage({ type: 'success', text: 'Account created successfully! Redirecting...' });
            speak('खाते यशस्वीरित्या तयार झाले');
            setTimeout(() => navigate('/dashboard'), 1500);
        } else {
            setMessage({ type: 'error', text: result.error });
        }
        setIsLoading(false);
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });

        const result = await resetPassword(formData.email);

        if (result.success) {
            setMessage({ type: 'success', text: 'Password reset email sent! Check your inbox.' });
        } else {
            setMessage({ type: 'error', text: result.error });
        }
        setIsLoading(false);
    };

    const speakInstructions = () => {
        if (mode === 'login') {
            speak(MARATHI_PHRASES.loginPrompt);
        } else if (mode === 'register') {
            speak('कृपया आपली माहिती भरा');
        }
    };

    return (
        <div className="auth-container">
            {/* Background decoration */}
            <div className="auth-bg-decoration">
                <div className="auth-bg-circle circle-1"></div>
                <div className="auth-bg-circle circle-2"></div>
                <div className="auth-bg-circle circle-3"></div>
            </div>

            <motion.div
                className="auth-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                {/* Logo & Title */}
                <div className="auth-header">
                    <div className="auth-logo">
                        <img src="/logo.svg" alt="CNIS" />
                    </div>
                    <h1 className="auth-title">
                        {mode === 'login' && 'Welcome Back'}
                        {mode === 'register' && 'Create Account'}
                        {mode === 'forgot' && 'Reset Password'}
                    </h1>
                    <p className="auth-subtitle">
                        {mode === 'login' && 'Climate-Nutrition Intelligence System'}
                        {mode === 'register' && 'Join the ASHA worker network'}
                        {mode === 'forgot' && 'Enter your email to receive reset link'}
                    </p>

                    {/* Voice Help Button */}
                    <button className="voice-help-btn" onClick={speakInstructions}>
                        <Volume2 size={18} />
                        <span>सूचना ऐका</span>
                    </button>
                </div>

                {/* Message Display */}
                <AnimatePresence>
                    {message.text && (
                        <motion.div
                            className={`auth-message ${message.type}`}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            {message.text}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Login Form */}
                {mode === 'login' && (
                    <motion.form
                        className="auth-form"
                        onSubmit={handleLogin}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="form-group">
                            <label htmlFor="email">Email / ईमेल</label>
                            <div className="input-wrapper">
                                <Mail className="input-icon" size={18} />
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password / पासवर्ड</label>
                            <div className="input-wrapper">
                                <Lock className="input-icon" size={18} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="Enter your password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-btn primary"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <span className="loading-spinner"></span>
                            ) : (
                                <>
                                    <span>Login / लॉगिन</span>
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                        <div className="auth-links">
                            <button
                                type="button"
                                className="link-btn"
                                onClick={() => setMode('forgot')}
                            >
                                Forgot Password? / पासवर्ड विसरलात?
                            </button>
                        </div>

                        <div className="auth-divider">
                            <span>OR</span>
                        </div>

                        <button
                            type="button"
                            className="auth-btn secondary"
                            onClick={() => setMode('register')}
                        >
                            Create New Account / नवीन खाते तयार करा
                        </button>
                    </motion.form>
                )}

                {/* Register Form */}
                {mode === 'register' && (
                    <motion.form
                        className="auth-form"
                        onSubmit={handleRegister}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="form-group">
                            <label htmlFor="name">Full Name / पूर्ण नाव</label>
                            <div className="input-wrapper">
                                <User className="input-icon" size={18} />
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Enter your full name"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email / ईमेल</label>
                            <div className="input-wrapper">
                                <Mail className="input-icon" size={18} />
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="district">District / जिल्हा</label>
                                <div className="input-wrapper">
                                    <Building2 className="input-icon" size={18} />
                                    <select
                                        id="district"
                                        name="district"
                                        value={formData.district}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select District</option>
                                        {DISTRICTS.map(d => (
                                            <option key={d.id} value={d.id}>
                                                {d.name} ({d.nameMarathi})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="village">Village / गाव</label>
                                <div className="input-wrapper">
                                    <MapPin className="input-icon" size={18} />
                                    <input
                                        type="text"
                                        id="village"
                                        name="village"
                                        value={formData.village}
                                        onChange={handleInputChange}
                                        placeholder="Enter village name"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password / पासवर्ड</label>
                            <div className="input-wrapper">
                                <Lock className="input-icon" size={18} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="Create password (min 6 chars)"
                                    required
                                    minLength={6}
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password / पासवर्ड पुष्टी</label>
                            <div className="input-wrapper">
                                <Lock className="input-icon" size={18} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleInputChange}
                                    placeholder="Confirm your password"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-btn primary"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <span className="loading-spinner"></span>
                            ) : (
                                <>
                                    <span>Create Account / खाते तयार करा</span>
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                        <div className="auth-links">
                            <button
                                type="button"
                                className="link-btn"
                                onClick={() => setMode('login')}
                            >
                                Already have an account? Login / आधीच खाते आहे? लॉगिन करा
                            </button>
                        </div>
                    </motion.form>
                )}

                {/* Forgot Password Form */}
                {mode === 'forgot' && (
                    <motion.form
                        className="auth-form"
                        onSubmit={handleForgotPassword}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="form-group">
                            <label htmlFor="email">Email / ईमेल</label>
                            <div className="input-wrapper">
                                <Mail className="input-icon" size={18} />
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Enter your registered email"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-btn primary"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <span className="loading-spinner"></span>
                            ) : (
                                <>
                                    <span>Send Reset Link / रीसेट लिंक पाठवा</span>
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                        <div className="auth-links">
                            <button
                                type="button"
                                className="link-btn"
                                onClick={() => setMode('login')}
                            >
                                Back to Login / लॉगिन वर परत
                            </button>
                        </div>
                    </motion.form>
                )}

                {/* Footer */}
                <div className="auth-footer">
                    <p>Powered by ASHA Worker Network</p>
                    <p className="marathi">आशा कार्यकर्ता नेटवर्क</p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
