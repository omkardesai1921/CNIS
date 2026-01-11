import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Camera, MapPin, BarChart3, Users, AlertTriangle,
    Wifi, WifiOff, Plus, ChevronRight, Mic, Volume2,
    TrendingUp, Clock, CheckCircle2, XCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardStats, getDistrictAlerts, SAPCCHH_DATA } from '../services/sapchhService';
import { getAllRecords, getUnsyncedCount } from '../services/indexedDB';
import { speak, MARATHI_PHRASES, startListening, getListeningStatus } from '../services/voiceService';
import './Dashboard.css';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, userProfile, logout } = useAuth();

    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [isListening, setIsListening] = useState(false);
    const [stats, setStats] = useState(null);
    const [recentScreenings, setRecentScreenings] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [unsyncedCount, setUnsyncedCount] = useState(0);

    // Monitor online status
    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Load dashboard data
    useEffect(() => {
        const loadData = async () => {
            // Get SAPCCHH stats
            const dashStats = getDashboardStats();
            setStats(dashStats);

            // Get district alerts
            if (userProfile?.district) {
                const districtAlerts = getDistrictAlerts(userProfile.district);
                setAlerts(districtAlerts);
            }

            // Get recent screenings from IndexedDB
            try {
                const screenings = await getAllRecords('screenings');
                setRecentScreenings(screenings.slice(-5).reverse());

                const unsynced = await getUnsyncedCount();
                setUnsyncedCount(unsynced);
            } catch (err) {
                console.error('Error loading screenings:', err);
            }
        };

        loadData();
    }, [userProfile]);

    // Voice command handler
    const handleVoiceCommand = () => {
        setIsListening(true);
        speak(MARATHI_PHRASES.listening);

        startListening((result) => {
            setIsListening(false);

            if (result.command) {
                switch (result.command.action) {
                    case 'navigate':
                        navigate(result.command.target);
                        break;
                    case 'help':
                        speak(MARATHI_PHRASES.voiceHelp);
                        break;
                    default:
                        speak(MARATHI_PHRASES.notUnderstood);
                }
            } else if (result.error) {
                speak(MARATHI_PHRASES.error);
            }
        });
    };

    // Quick actions
    const quickActions = [
        {
            id: 'scan',
            icon: Camera,
            label: 'New Screening',
            labelMarathi: 'नवीन तपासणी',
            path: '/scan',
            color: '#22c55e'
        },
        {
            id: 'vulnerability',
            icon: MapPin,
            label: 'Vulnerability Map',
            labelMarathi: 'जोखीम नकाशा',
            path: '/vulnerability',
            color: '#f59e0b'
        },
        {
            id: 'reports',
            icon: BarChart3,
            label: 'Reports',
            labelMarathi: 'अहवाल',
            path: '/reports',
            color: '#6366f1'
        },
        {
            id: 'children',
            icon: Users,
            label: 'Children List',
            labelMarathi: 'मुलांची यादी',
            path: '/children',
            color: '#ec4899'
        }
    ];

    return (
        <div className="dashboard-container">
            {/* Header */}
            <header className="dashboard-header">
                <div className="header-left">
                    <h1 className="app-title">CNIS</h1>
                    <span className="app-subtitle">Climate-Nutrition Intelligence</span>
                </div>

                <div className="header-right">
                    {/* Online Status */}
                    <div className={`online-status ${isOnline ? 'online' : 'offline'}`}>
                        {isOnline ? <Wifi size={16} /> : <WifiOff size={16} />}
                        <span>{isOnline ? 'Online' : 'Offline'}</span>
                    </div>

                    {/* Voice Button */}
                    <button
                        className={`voice-btn ${isListening ? 'listening' : ''}`}
                        onClick={handleVoiceCommand}
                    >
                        <Mic size={20} />
                    </button>
                </div>
            </header>

            {/* Welcome Section */}
            <section className="welcome-section">
                <motion.div
                    className="welcome-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="welcome-text">
                        <h2>Welcome, {userProfile?.name || 'ASHA Worker'}</h2>
                        <p className="marathi">स्वागत, {userProfile?.name || 'आशा कार्यकर्ता'}</p>
                        <p className="location">
                            <MapPin size={14} />
                            {userProfile?.village || 'Village'}, {SAPCCHH_DATA.districts[userProfile?.district]?.name || 'District'}
                        </p>
                    </div>

                    {unsyncedCount > 0 && (
                        <div className="sync-warning">
                            <WifiOff size={16} />
                            <span>{unsyncedCount} records pending sync</span>
                        </div>
                    )}
                </motion.div>
            </section>

            {/* Quick Actions */}
            <section className="quick-actions-section">
                <h3 className="section-title">Quick Actions / जलद कृती</h3>

                <div className="quick-actions-grid">
                    {quickActions.map((action, index) => (
                        <motion.div
                            key={action.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Link to={action.path} className="quick-action-card">
                                <div
                                    className="action-icon"
                                    style={{ backgroundColor: `${action.color}20`, color: action.color }}
                                >
                                    <action.icon size={24} />
                                </div>
                                <div className="action-text">
                                    <span className="action-label">{action.label}</span>
                                    <span className="action-marathi">{action.labelMarathi}</span>
                                </div>
                                <ChevronRight size={18} className="action-arrow" />
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Stats Overview */}
            <section className="stats-section">
                <h3 className="section-title">
                    <TrendingUp size={18} />
                    Today's Overview / आजचा आढावा
                </h3>

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-value">
                            {recentScreenings.filter(s =>
                                new Date(s.createdAt).toDateString() === new Date().toDateString()
                            ).length}
                        </div>
                        <div className="stat-label">Screenings Today</div>
                        <div className="stat-marathi">आजच्या तपासण्या</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-value text-warning">
                            {alerts.filter(a => a.type === 'critical').length}
                        </div>
                        <div className="stat-label">Critical Alerts</div>
                        <div className="stat-marathi">गंभीर सूचना</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-value text-success">
                            {stats?.currentSeason || '-'}
                        </div>
                        <div className="stat-label">Current Season</div>
                        <div className="stat-marathi">सध्याचा हंगाम</div>
                    </div>
                </div>
            </section>

            {/* Recent Screenings */}
            <section className="recent-section">
                <div className="section-header">
                    <h3 className="section-title">
                        <Clock size={18} />
                        Recent Screenings / अलीकडील तपासण्या
                    </h3>
                    <Link to="/screenings" className="view-all-link">
                        View All <ChevronRight size={16} />
                    </Link>
                </div>

                <div className="screenings-list">
                    {recentScreenings.length > 0 ? (
                        recentScreenings.map((screening, index) => (
                            <motion.div
                                key={screening.id || index}
                                className="screening-card"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <div className="screening-avatar">
                                    {screening.childName?.charAt(0) || 'C'}
                                </div>
                                <div className="screening-info">
                                    <span className="screening-name">{screening.childName || 'Child'}</span>
                                    <span className="screening-date">
                                        {new Date(screening.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className={`screening-status ${screening.result?.toLowerCase() || 'pending'}`}>
                                    {screening.result === 'Normal' ? (
                                        <CheckCircle2 size={18} />
                                    ) : screening.result ? (
                                        <AlertTriangle size={18} />
                                    ) : (
                                        <Clock size={18} />
                                    )}
                                    <span>{screening.result || 'Pending'}</span>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="empty-state">
                            <Camera size={40} />
                            <p>No screenings yet</p>
                            <p className="marathi">अद्याप कोणतीही तपासणी नाही</p>
                            <Link to="/scan" className="start-btn">
                                <Plus size={18} />
                                Start First Screening
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {/* FAB for new screening */}
            <Link to="/scan" className="fab">
                <Plus size={24} />
            </Link>
        </div>
    );
};

export default Dashboard;
