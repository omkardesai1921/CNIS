import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Camera, X, RotateCcw, Check, AlertTriangle,
    Mic, Volume2, ChevronRight, ChevronLeft,
    User, Calendar, Ruler, Scale, Info, Loader2, Search
} from 'lucide-react';
import { initMeronModel, detectMalnutrition, calculateAnthropometrics } from '../services/meronModel';
import { addRecord } from '../services/indexedDB';
import { getCANRecommendations } from '../services/canService';
import { speak, MARATHI_PHRASES, startListening } from '../services/voiceService';
import { analyzeRootCauses } from '../services/tracebackService';
import { useAuth } from '../context/AuthContext';
import './Scanner.css';

const Scanner = () => {
    const navigate = useNavigate();
    const { userProfile } = useAuth();
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);

    // State
    const [step, setStep] = useState(1); // 1: Child Info, 2: Camera, 3: Analysis, 4: Results
    const [isModelLoading, setIsModelLoading] = useState(true);
    const [modelError, setModelError] = useState(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [capturedImage, setCapturedImage] = useState(null);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [isListening, setIsListening] = useState(false);
    const [tracebackResult, setTracebackResult] = useState(null);

    // Child information form
    const [childData, setChildData] = useState({
        name: '',
        age: '',
        gender: '',
        weight: '',
        height: '',
        parentName: '',
        village: userProfile?.village || ''
    });

    // Initialize MERON model
    useEffect(() => {
        const loadModel = async () => {
            try {
                setIsModelLoading(true);
                await initMeronModel();
                setIsModelLoading(false);
                speak('मॉडेल तयार आहे');
            } catch (error) {
                console.error('Model loading error:', error);
                setModelError('Failed to load AI model. Please check your connection.');
                setIsModelLoading(false);
            }
        };
        loadModel();
    }, []);

    // Start camera
    const startCamera = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                }
            });

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
            }
        } catch (error) {
            console.error('Camera error:', error);
            speak('कॅमेरा सुरू करता आला नाही');
        }
    }, []);

    // Stop camera
    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }, []);

    // Handle step changes
    useEffect(() => {
        if (step === 2) {
            startCamera();
            speak(MARATHI_PHRASES.holdSteady);
        } else {
            stopCamera();
        }
        return () => stopCamera();
    }, [step, startCamera, stopCamera]);

    // Capture photo
    const capturePhoto = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        setIsCapturing(true);
        speak(MARATHI_PHRASES.photoTaken);

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);

        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(imageData);

        stopCamera();
        setStep(3);
        setIsCapturing(false);

        // Start analysis
        await analyzeImage(canvas);
    };

    // Analyze captured image
    const analyzeImage = async (canvas) => {
        setIsAnalyzing(true);
        speak(MARATHI_PHRASES.analyzing);

        try {
            // Convert canvas to image element for TensorFlow
            const img = new Image();
            img.src = canvas.toDataURL();

            await new Promise(resolve => { img.onload = resolve; });

            // Run MERON detection
            const result = await detectMalnutrition(img);

            // Calculate anthropometrics if data available
            let anthropometrics = null;
            if (childData.weight && childData.height && childData.age) {
                anthropometrics = calculateAnthropometrics(
                    parseFloat(childData.weight),
                    parseFloat(childData.height),
                    parseInt(childData.age),
                    childData.gender
                );
            }

            // Combine results
            const fullResult = {
                ...result,
                anthropometrics,
                childData,
                timestamp: new Date().toISOString()
            };

            setAnalysisResult(fullResult);

            // Get CAN recommendations
            const recs = getCANRecommendations(
                result.classification,
                userProfile?.district || 'gadchiroli'
            );
            setRecommendations(recs);

            // Run Traceback AI for root cause analysis
            const traceback = analyzeRootCauses(
                { ...childData, birthMonth: new Date().getMonth() },
                fullResult,
                userProfile?.district || 'gadchiroli'
            );
            setTracebackResult(traceback);

            // Speak result
            if (result.classification.includes('Severe')) {
                speak(MARATHI_PHRASES.severeMalnutrition);
            } else if (result.classification.includes('Moderate')) {
                speak(MARATHI_PHRASES.moderateMalnutrition);
            } else if (result.classification.includes('Mild')) {
                speak(MARATHI_PHRASES.mildMalnutrition);
            } else {
                speak(MARATHI_PHRASES.normal);
            }

            setStep(4);
        } catch (error) {
            console.error('Analysis error:', error);
            speak(MARATHI_PHRASES.error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Save screening result
    const saveScreening = async () => {
        try {
            const screeningData = {
                childName: childData.name,
                childAge: childData.age,
                childGender: childData.gender,
                weight: childData.weight,
                height: childData.height,
                parentName: childData.parentName,
                village: childData.village,
                district: userProfile?.district,
                workerId: userProfile?.uid,
                workerName: userProfile?.name,
                result: analysisResult?.classification,
                confidence: analysisResult?.confidence,
                riskLevel: analysisResult?.riskLevel,
                anthropometrics: analysisResult?.anthropometrics,
                recommendations: recommendations.map(r => r.nameMarathi),
                imageData: capturedImage,
                synced: false,
                createdAt: new Date().toISOString()
            };

            await addRecord('screenings', screeningData);

            // Also save detection result
            await addRecord('detections', {
                screeningId: screeningData.createdAt,
                type: 'malnutrition',
                classification: analysisResult?.classification,
                confidence: analysisResult?.confidence,
                severity: analysisResult?.riskLevel,
                probabilities: analysisResult?.probabilities,
                analysis: analysisResult?.analysis
            });

            speak(MARATHI_PHRASES.saved);
            navigate('/dashboard');
        } catch (error) {
            console.error('Save error:', error);
            speak(MARATHI_PHRASES.error);
        }
    };

    // Handle form input
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setChildData(prev => ({ ...prev, [name]: value }));
    };

    // Voice input for form
    const handleVoiceInput = (fieldName) => {
        setIsListening(true);
        speak(MARATHI_PHRASES[`enter${fieldName}`] || 'बोला');

        startListening((result) => {
            setIsListening(false);
            if (result.transcript) {
                // Extract numbers for numeric fields
                if (['age', 'weight', 'height'].includes(fieldName)) {
                    const num = result.transcript.match(/\d+/)?.[0] || '';
                    setChildData(prev => ({ ...prev, [fieldName]: num }));
                } else if (fieldName === 'gender') {
                    const gender = result.transcript.toLowerCase().includes('मुलगी') ? 'female' : 'male';
                    setChildData(prev => ({ ...prev, [fieldName]: gender }));
                } else {
                    setChildData(prev => ({ ...prev, [fieldName]: result.transcript }));
                }
            }
        });
    };

    // Retake photo
    const retakePhoto = () => {
        setCapturedImage(null);
        setAnalysisResult(null);
        setStep(2);
    };

    return (
        <div className="scanner-container">
            {/* Header */}
            <header className="scanner-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ChevronLeft size={24} />
                </button>
                <h1>
                    {step === 1 && 'Child Information / मुलाची माहिती'}
                    {step === 2 && 'Capture Photo / फोटो काढा'}
                    {step === 3 && 'Analyzing / विश्लेषण'}
                    {step === 4 && 'Results / निकाल'}
                </h1>
                <div className="step-indicator">
                    {[1, 2, 3, 4].map(s => (
                        <span
                            key={s}
                            className={`step-dot ${s === step ? 'active' : ''} ${s < step ? 'completed' : ''}`}
                        />
                    ))}
                </div>
            </header>

            {/* Model Loading State */}
            {isModelLoading && (
                <div className="model-loading">
                    <Loader2 className="spinner" size={48} />
                    <p>Loading AI Model / AI मॉडेल लोड होत आहे...</p>
                </div>
            )}

            {/* Step 1: Child Information Form */}
            <AnimatePresence mode="wait">
                {step === 1 && !isModelLoading && (
                    <motion.div
                        className="step-content"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                    >
                        <div className="form-container">
                            <div className="form-group">
                                <label>
                                    <User size={16} />
                                    Child's Name / मुलाचे नाव
                                </label>
                                <div className="input-row">
                                    <input
                                        type="text"
                                        name="name"
                                        value={childData.name}
                                        onChange={handleInputChange}
                                        placeholder="Enter child's name"
                                    />
                                    <button
                                        className={`voice-input-btn ${isListening ? 'active' : ''}`}
                                        onClick={() => handleVoiceInput('name')}
                                    >
                                        <Mic size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>
                                        <Calendar size={16} />
                                        Age (months) / वय (महिने)
                                    </label>
                                    <div className="input-row">
                                        <input
                                            type="number"
                                            name="age"
                                            value={childData.age}
                                            onChange={handleInputChange}
                                            placeholder="0-60"
                                            min="0"
                                            max="60"
                                        />
                                        <button
                                            className="voice-input-btn"
                                            onClick={() => handleVoiceInput('age')}
                                        >
                                            <Mic size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Gender / लिंग</label>
                                    <div className="gender-selector">
                                        <button
                                            className={`gender-btn ${childData.gender === 'male' ? 'active' : ''}`}
                                            onClick={() => setChildData(prev => ({ ...prev, gender: 'male' }))}
                                        >
                                            मुलगा (Boy)
                                        </button>
                                        <button
                                            className={`gender-btn ${childData.gender === 'female' ? 'active' : ''}`}
                                            onClick={() => setChildData(prev => ({ ...prev, gender: 'female' }))}
                                        >
                                            मुलगी (Girl)
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>
                                        <Scale size={16} />
                                        Weight (kg) / वजन (किलो)
                                    </label>
                                    <div className="input-row">
                                        <input
                                            type="number"
                                            name="weight"
                                            value={childData.weight}
                                            onChange={handleInputChange}
                                            placeholder="e.g. 8.5"
                                            step="0.1"
                                        />
                                        <button
                                            className="voice-input-btn"
                                            onClick={() => handleVoiceInput('weight')}
                                        >
                                            <Mic size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>
                                        <Ruler size={16} />
                                        Height (cm) / उंची (सेमी)
                                    </label>
                                    <div className="input-row">
                                        <input
                                            type="number"
                                            name="height"
                                            value={childData.height}
                                            onChange={handleInputChange}
                                            placeholder="e.g. 68"
                                            step="0.1"
                                        />
                                        <button
                                            className="voice-input-btn"
                                            onClick={() => handleVoiceInput('height')}
                                        >
                                            <Mic size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Parent's Name / पालकांचे नाव</label>
                                <div className="input-row">
                                    <input
                                        type="text"
                                        name="parentName"
                                        value={childData.parentName}
                                        onChange={handleInputChange}
                                        placeholder="Enter parent's name"
                                    />
                                    <button
                                        className="voice-input-btn"
                                        onClick={() => handleVoiceInput('parentName')}
                                    >
                                        <Mic size={18} />
                                    </button>
                                </div>
                            </div>

                            <button
                                className="next-btn"
                                onClick={() => setStep(2)}
                                disabled={!childData.name || !childData.age || !childData.gender}
                            >
                                <span>Proceed to Camera / कॅमेरा वर जा</span>
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Step 2: Camera */}
                {step === 2 && (
                    <motion.div
                        className="step-content camera-step"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                    >
                        <div className="camera-container">
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="camera-feed"
                            />
                            <div className="camera-overlay">
                                <div className="face-guide">
                                    <div className="guide-corner top-left"></div>
                                    <div className="guide-corner top-right"></div>
                                    <div className="guide-corner bottom-left"></div>
                                    <div className="guide-corner bottom-right"></div>
                                </div>
                            </div>
                            <canvas ref={canvasRef} style={{ display: 'none' }} />
                        </div>

                        <div className="camera-instructions">
                            <Info size={16} />
                            <span>Position child's face within the frame / मुलाचा चेहरा फ्रेममध्ये ठेवा</span>
                        </div>

                        <div className="camera-controls">
                            <button className="back-step-btn" onClick={() => setStep(1)}>
                                <ChevronLeft size={20} />
                                <span>Back</span>
                            </button>

                            <button
                                className="capture-btn"
                                onClick={capturePhoto}
                                disabled={isCapturing}
                            >
                                <Camera size={28} />
                            </button>

                            <button
                                className="voice-btn-large"
                                onClick={() => speak(MARATHI_PHRASES.holdSteady)}
                            >
                                <Volume2 size={20} />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Step 3: Analyzing */}
                {step === 3 && (
                    <motion.div
                        className="step-content analyzing-step"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="analyzing-content">
                            <div className="captured-preview">
                                {capturedImage && (
                                    <img src={capturedImage} alt="Captured" />
                                )}
                            </div>

                            <div className="analyzing-status">
                                <Loader2 className="spinner" size={40} />
                                <h3>Analyzing / विश्लेषण सुरू आहे</h3>
                                <p>Please wait while AI analyzes the image...</p>
                                <p className="marathi">कृपया थांबा, AI प्रतिमेचे विश्लेषण करत आहे...</p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Step 4: Results */}
                {step === 4 && analysisResult && (
                    <motion.div
                        className="step-content results-step"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="results-container">
                            {/* Result Summary */}
                            <div className={`result-card ${analysisResult.riskLevel}`}>
                                <div className="result-header">
                                    {analysisResult.riskLevel === 'critical' || analysisResult.riskLevel === 'high' ? (
                                        <AlertTriangle size={32} />
                                    ) : (
                                        <Check size={32} />
                                    )}
                                    <h2>{analysisResult.classification}</h2>
                                </div>

                                <div className="confidence-bar">
                                    <div
                                        className="confidence-fill"
                                        style={{
                                            width: `${analysisResult.confidence}%`,
                                            backgroundColor: analysisResult.riskColor
                                        }}
                                    />
                                    <span>Confidence: {analysisResult.confidence}%</span>
                                </div>

                                <button
                                    className="speak-result-btn"
                                    onClick={() => speak(
                                        analysisResult.classification.includes('Severe')
                                            ? MARATHI_PHRASES.severeMalnutrition
                                            : analysisResult.classification.includes('Normal')
                                                ? MARATHI_PHRASES.normal
                                                : MARATHI_PHRASES.moderateMalnutrition
                                    )}
                                >
                                    <Volume2 size={18} />
                                    <span>ऐका</span>
                                </button>
                            </div>

                            {/* Probability Breakdown */}
                            <div className="probabilities-card">
                                <h4>Detection Breakdown / शोध तपशील</h4>
                                <div className="prob-list">
                                    <div className="prob-item">
                                        <span>Normal</span>
                                        <div className="prob-bar">
                                            <div style={{ width: `${analysisResult.probabilities.normal}%` }} />
                                        </div>
                                        <span>{analysisResult.probabilities.normal}%</span>
                                    </div>
                                    <div className="prob-item">
                                        <span>Mild MAM</span>
                                        <div className="prob-bar">
                                            <div style={{ width: `${analysisResult.probabilities.mild}%` }} />
                                        </div>
                                        <span>{analysisResult.probabilities.mild}%</span>
                                    </div>
                                    <div className="prob-item">
                                        <span>Moderate MAM</span>
                                        <div className="prob-bar">
                                            <div style={{ width: `${analysisResult.probabilities.moderate}%` }} />
                                        </div>
                                        <span>{analysisResult.probabilities.moderate}%</span>
                                    </div>
                                    <div className="prob-item sam">
                                        <span>SAM</span>
                                        <div className="prob-bar">
                                            <div style={{ width: `${analysisResult.probabilities.severe}%` }} />
                                        </div>
                                        <span>{analysisResult.probabilities.severe}%</span>
                                    </div>
                                </div>
                            </div>

                            {/* Anthropometrics if available */}
                            {analysisResult.anthropometrics && (
                                <div className="anthro-card">
                                    <h4>Anthropometric Analysis / मानववंशशास्त्रीय विश्लेषण</h4>
                                    <div className="anthro-grid">
                                        <div className="anthro-item">
                                            <span>WHZ (Wasting)</span>
                                            <strong>{analysisResult.anthropometrics.whz}</strong>
                                            <span className={`status ${analysisResult.anthropometrics.whzStatus.toLowerCase().replace(' ', '-')}`}>
                                                {analysisResult.anthropometrics.whzStatus}
                                            </span>
                                        </div>
                                        <div className="anthro-item">
                                            <span>HAZ (Stunting)</span>
                                            <strong>{analysisResult.anthropometrics.haz}</strong>
                                            <span className={`status ${analysisResult.anthropometrics.hazStatus.toLowerCase().replace(' ', '-')}`}>
                                                {analysisResult.anthropometrics.hazStatus}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Recommendations */}
                            <div className="recommendations-card">
                                <h4>Recommended Actions / शिफारस केलेल्या कृती</h4>
                                <ul className="recommendation-list">
                                    {analysisResult.analysis.recommendations.map((rec, idx) => (
                                        <li key={idx}>{rec}</li>
                                    ))}
                                </ul>
                            </div>

                            {/* CAN Recommendations */}
                            {recommendations.length > 0 && (
                                <div className="can-card">
                                    <h4>Local Food Recommendations / स्थानिक अन्न शिफारसी</h4>
                                    <div className="can-foods">
                                        {recommendations.map((food, idx) => (
                                            <div key={idx} className="can-food-item">
                                                <span className="food-name">{food.nameMarathi}</span>
                                                <span className="food-eng">{food.name}</span>
                                                {food.isCurrentlySeasonal && (
                                                    <span className="seasonal-badge">In Season</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Traceback AI - Root Cause Analysis */}
                            {tracebackResult && tracebackResult.primaryCause && (
                                <div className="traceback-card">
                                    <h4>
                                        <Search size={16} />
                                        Root Cause Analysis / मूळ कारण विश्लेषण
                                    </h4>

                                    {/* Primary Cause */}
                                    <div className="primary-cause">
                                        <span className="cause-icon">{tracebackResult.primaryCause.icon}</span>
                                        <div className="cause-info">
                                            <span className="cause-label">Primary Cause / मुख्य कारण</span>
                                            <strong>{tracebackResult.primaryCause.name}</strong>
                                            <span className="cause-marathi">{tracebackResult.primaryCause.nameMarathi}</span>
                                        </div>
                                        <span className="cause-confidence">{Math.round(tracebackResult.primaryCause.confidence)}%</span>
                                    </div>

                                    {/* Contributing Factors */}
                                    {tracebackResult.contributingFactors.length > 0 && (
                                        <div className="contributing-factors">
                                            <span className="factors-label">Contributing Factors / योगदान देणारे घटक</span>
                                            <div className="factors-list">
                                                {tracebackResult.contributingFactors.map((factor, idx) => (
                                                    <div key={idx} className="factor-chip">
                                                        <span>{factor.icon}</span>
                                                        <span>{factor.nameMarathi}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Interventions */}
                                    <div className="interventions">
                                        <span className="interventions-label">Targeted Actions / लक्ष्यित कृती</span>
                                        {tracebackResult.interventions.map((intervention, idx) => (
                                            <div key={idx} className="intervention-item">
                                                <span className="intervention-icon">{intervention.icon}</span>
                                                <span className="intervention-text">{intervention.actionMarathi}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="result-actions">
                                <button className="retake-btn" onClick={retakePhoto}>
                                    <RotateCcw size={18} />
                                    <span>Retake / पुन्हा घ्या</span>
                                </button>
                                <button className="save-btn" onClick={saveScreening}>
                                    <Check size={18} />
                                    <span>Save & Continue / जतन करा</span>
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Scanner;
