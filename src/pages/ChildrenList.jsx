import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ChevronLeft, Search, User, Calendar, AlertTriangle,
    CheckCircle2, Clock, Filter, Plus
} from 'lucide-react';
import { getAllRecords } from '../services/indexedDB';
import { useAuth } from '../context/AuthContext';
import './ChildrenList.css';

const ChildrenList = () => {
    const navigate = useNavigate();
    const { userProfile } = useAuth();

    const [screenings, setScreenings] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('all'); // all, normal, mam, sam
    const [isLoading, setIsLoading] = useState(true);

    // Load screenings
    useEffect(() => {
        const loadScreenings = async () => {
            try {
                const data = await getAllRecords('screenings');
                setScreenings(data.reverse());
            } catch (err) {
                console.error('Error loading screenings:', err);
            } finally {
                setIsLoading(false);
            }
        };
        loadScreenings();
    }, []);

    // Filter and search
    const filteredChildren = screenings.filter(child => {
        const matchesSearch = child.childName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            child.parentName?.toLowerCase().includes(searchTerm.toLowerCase());

        if (filter === 'all') return matchesSearch;
        if (filter === 'normal') return matchesSearch && child.result?.includes('Normal');
        if (filter === 'mam') return matchesSearch && (child.result?.includes('Mild') || child.result?.includes('Moderate'));
        if (filter === 'sam') return matchesSearch && child.result?.includes('Severe');
        return matchesSearch;
    });

    const getStatusColor = (result) => {
        if (!result) return '#6b7280';
        if (result.includes('Normal')) return '#22c55e';
        if (result.includes('Severe')) return '#ef4444';
        if (result.includes('Moderate')) return '#f97316';
        return '#eab308';
    };

    const getStatusIcon = (result) => {
        if (!result) return Clock;
        if (result.includes('Normal')) return CheckCircle2;
        return AlertTriangle;
    };

    return (
        <div className="children-container">
            {/* Header */}
            <header className="children-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <h1>Children List / मुलांची यादी</h1>
                <button className="add-btn" onClick={() => navigate('/scan')}>
                    <Plus size={20} />
                </button>
            </header>

            {/* Search & Filter */}
            <div className="search-section">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search by name... / नावाने शोधा..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="filter-tabs">
                    {[
                        { id: 'all', label: 'All', labelMarathi: 'सर्व' },
                        { id: 'normal', label: 'Normal', labelMarathi: 'सामान्य' },
                        { id: 'mam', label: 'MAM', labelMarathi: 'MAM' },
                        { id: 'sam', label: 'SAM', labelMarathi: 'SAM' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            className={`filter-tab ${filter === tab.id ? 'active' : ''}`}
                            onClick={() => setFilter(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Children List */}
            <div className="children-list">
                {isLoading ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading children...</p>
                    </div>
                ) : filteredChildren.length > 0 ? (
                    filteredChildren.map((child, index) => {
                        const StatusIcon = getStatusIcon(child.result);
                        return (
                            <motion.div
                                key={child.id || index}
                                className="child-card"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <div className="child-avatar" style={{ backgroundColor: getStatusError(child.result) + '20' }}>
                                    <User size={24} style={{ color: getStatusColor(child.result) }} />
                                </div>

                                <div className="child-info">
                                    <h3>{child.childName || 'Unknown Child'}</h3>
                                    <p className="child-details">
                                        <span>{child.childAge} months</span>
                                        <span>•</span>
                                        <span>{child.childGender === 'male' ? 'Boy' : 'Girl'}</span>
                                        <span>•</span>
                                        <span>{child.village}</span>
                                    </p>
                                    <p className="parent-name">Parent: {child.parentName || '-'}</p>
                                </div>

                                <div className="child-status">
                                    <div
                                        className="status-badge"
                                        style={{
                                            backgroundColor: getStatusColor(child.result) + '20',
                                            color: getStatusColor(child.result)
                                        }}
                                    >
                                        <StatusIcon size={14} />
                                        <span>{child.result || 'Pending'}</span>
                                    </div>
                                    <span className="screening-date">
                                        {new Date(child.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </motion.div>
                        );
                    })
                ) : (
                    <div className="empty-state">
                        <User size={48} />
                        <h3>No children found</h3>
                        <p>कोणतीही मुले सापडली नाहीत</p>
                        <button className="start-btn" onClick={() => navigate('/scan')}>
                            <Plus size={18} />
                            Add First Child
                        </button>
                    </div>
                )}
            </div>

            {/* Summary Footer */}
            {screenings.length > 0 && (
                <div className="summary-footer">
                    <div className="summary-item">
                        <span className="summary-value">{screenings.length}</span>
                        <span className="summary-label">Total</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-value text-green">
                            {screenings.filter(s => s.result?.includes('Normal')).length}
                        </span>
                        <span className="summary-label">Normal</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-value text-orange">
                            {screenings.filter(s => s.result?.includes('Mild') || s.result?.includes('Moderate')).length}
                        </span>
                        <span className="summary-label">MAM</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-value text-red">
                            {screenings.filter(s => s.result?.includes('Severe')).length}
                        </span>
                        <span className="summary-label">SAM</span>
                    </div>
                </div>
            )}
        </div>
    );
};

// Helper function
const getStatusError = (result) => {
    if (!result) return '#6b7280';
    if (result.includes('Normal')) return '#22c55e';
    if (result.includes('Severe')) return '#ef4444';
    if (result.includes('Moderate')) return '#f97316';
    return '#eab308';
};

export default ChildrenList;
