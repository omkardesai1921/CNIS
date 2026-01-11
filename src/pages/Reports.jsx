import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ChevronLeft, BarChart3, TrendingUp, Users,
    AlertTriangle, CheckCircle2, Calendar, Download
} from 'lucide-react';
import { getAllRecords } from '../services/indexedDB';
import { SAPCCHH_DATA, getCurrentSeason } from '../services/sapchhService';
import { useAuth } from '../context/AuthContext';
import './Reports.css';

const Reports = () => {
    const navigate = useNavigate();
    const { userProfile } = useAuth();

    const [screenings, setScreenings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0, normal: 0, mam: 0, sam: 0,
        maleCount: 0, femaleCount: 0,
        avgAge: 0, todayCount: 0
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await getAllRecords('screenings');
                setScreenings(data);

                // Calculate stats
                const today = new Date().toDateString();
                const normal = data.filter(s => s.result?.includes('Normal')).length;
                const sam = data.filter(s => s.result?.includes('Severe')).length;
                const mam = data.filter(s => s.result?.includes('Mild') || s.result?.includes('Moderate')).length;
                const males = data.filter(s => s.childGender === 'male').length;
                const females = data.filter(s => s.childGender === 'female').length;
                const todayScreenings = data.filter(s => new Date(s.createdAt).toDateString() === today).length;
                const avgAge = data.length > 0
                    ? Math.round(data.reduce((sum, s) => sum + (parseInt(s.childAge) || 0), 0) / data.length)
                    : 0;

                setStats({
                    total: data.length,
                    normal, mam, sam,
                    maleCount: males, femaleCount: females,
                    avgAge, todayCount: todayScreenings
                });
            } catch (err) {
                console.error('Error loading data:', err);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    const districtData = SAPCCHH_DATA.districts[userProfile?.district];
    const currentSeason = getCurrentSeason();

    return (
        <div className="reports-container">
            {/* Header */}
            <header className="reports-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <h1>Reports / अहवाल</h1>
                <button className="download-btn">
                    <Download size={20} />
                </button>
            </header>

            {isLoading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading reports...</p>
                </div>
            ) : (
                <div className="reports-content">
                    {/* Summary Cards */}
                    <section className="summary-section">
                        <h3 className="section-title">
                            <BarChart3 size={18} />
                            Screening Summary / तपासणी सारांश
                        </h3>

                        <div className="summary-grid">
                            <motion.div
                                className="summary-card total"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <span className="card-value">{stats.total}</span>
                                <span className="card-label">Total Screenings</span>
                                <span className="card-marathi">एकूण तपासण्या</span>
                            </motion.div>

                            <motion.div
                                className="summary-card normal"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                            >
                                <CheckCircle2 size={24} />
                                <span className="card-value">{stats.normal}</span>
                                <span className="card-label">Normal</span>
                            </motion.div>

                            <motion.div
                                className="summary-card mam"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <AlertTriangle size={24} />
                                <span className="card-value">{stats.mam}</span>
                                <span className="card-label">MAM</span>
                            </motion.div>

                            <motion.div
                                className="summary-card sam"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <AlertTriangle size={24} />
                                <span className="card-value">{stats.sam}</span>
                                <span className="card-label">SAM</span>
                            </motion.div>
                        </div>
                    </section>

                    {/* Progress Bars */}
                    <section className="progress-section">
                        <h3 className="section-title">
                            <TrendingUp size={18} />
                            Distribution / वितरण
                        </h3>

                        <div className="progress-card">
                            <div className="progress-item">
                                <div className="progress-header">
                                    <span>Normal / सामान्य</span>
                                    <span>{stats.total > 0 ? Math.round(stats.normal / stats.total * 100) : 0}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill normal"
                                        style={{ width: `${stats.total > 0 ? (stats.normal / stats.total * 100) : 0}%` }}
                                    />
                                </div>
                            </div>

                            <div className="progress-item">
                                <div className="progress-header">
                                    <span>MAM (Mild/Moderate)</span>
                                    <span>{stats.total > 0 ? Math.round(stats.mam / stats.total * 100) : 0}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill mam"
                                        style={{ width: `${stats.total > 0 ? (stats.mam / stats.total * 100) : 0}%` }}
                                    />
                                </div>
                            </div>

                            <div className="progress-item">
                                <div className="progress-header">
                                    <span>SAM (Severe)</span>
                                    <span>{stats.total > 0 ? Math.round(stats.sam / stats.total * 100) : 0}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill sam"
                                        style={{ width: `${stats.total > 0 ? (stats.sam / stats.total * 100) : 0}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Demographics */}
                    <section className="demographics-section">
                        <h3 className="section-title">
                            <Users size={18} />
                            Demographics / लोकसंख्याशास्त्र
                        </h3>

                        <div className="demo-grid">
                            <div className="demo-card">
                                <div className="demo-row">
                                    <span className="demo-label">Boys / मुले</span>
                                    <span className="demo-value">{stats.maleCount}</span>
                                </div>
                                <div className="demo-row">
                                    <span className="demo-label">Girls / मुली</span>
                                    <span className="demo-value">{stats.femaleCount}</span>
                                </div>
                                <div className="demo-row">
                                    <span className="demo-label">Avg Age / सरासरी वय</span>
                                    <span className="demo-value">{stats.avgAge} mo</span>
                                </div>
                            </div>

                            <div className="demo-card">
                                <div className="demo-row">
                                    <span className="demo-label">Today / आज</span>
                                    <span className="demo-value highlight">{stats.todayCount}</span>
                                </div>
                                <div className="demo-row">
                                    <span className="demo-label">Season / हंगाम</span>
                                    <span className="demo-value">{currentSeason}</span>
                                </div>
                                <div className="demo-row">
                                    <span className="demo-label">District / जिल्हा</span>
                                    <span className="demo-value">{districtData?.nameMarathi || '-'}</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* District Info */}
                    {districtData && (
                        <section className="district-section">
                            <h3 className="section-title">
                                <Calendar size={18} />
                                District Nutritional Data / जिल्हा पोषण डेटा
                            </h3>

                            <div className="district-card">
                                <div className="district-stat">
                                    <span className="stat-label">Stunting</span>
                                    <span className="stat-value">{districtData.nutritionalRisks.stunting}%</span>
                                </div>
                                <div className="district-stat">
                                    <span className="stat-label">Wasting</span>
                                    <span className="stat-value">{districtData.nutritionalRisks.wasting}%</span>
                                </div>
                                <div className="district-stat">
                                    <span className="stat-label">Underweight</span>
                                    <span className="stat-value">{districtData.nutritionalRisks.underweight}%</span>
                                </div>
                                <div className="district-stat">
                                    <span className="stat-label">Anemia</span>
                                    <span className="stat-value">{districtData.nutritionalRisks.anemia}%</span>
                                </div>
                            </div>
                        </section>
                    )}
                </div>
            )}
        </div>
    );
};

export default Reports;
