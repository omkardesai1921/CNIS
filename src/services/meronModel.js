// MERON Model Service - AI Vision for Stunting/Wasting Detection
// Uses TensorFlow.js for on-device inference

import * as tf from '@tensorflow/tfjs';

let model = null;
let isModelLoading = false;

// Malnutrition classification labels
const MALNUTRITION_CLASSES = {
    0: 'Normal',
    1: 'Mild Acute Malnutrition (MAM)',
    2: 'Moderate Acute Malnutrition (MAM)',
    3: 'Severe Acute Malnutrition (SAM)'
};

// Risk level mappings
const RISK_LEVELS = {
    'Normal': { level: 'low', color: '#22c55e', priority: 0 },
    'Mild Acute Malnutrition (MAM)': { level: 'medium', color: '#eab308', priority: 1 },
    'Moderate Acute Malnutrition (MAM)': { level: 'high', color: '#f97316', priority: 2 },
    'Severe Acute Malnutrition (SAM)': { level: 'critical', color: '#ef4444', priority: 3 }
};

// Feature extraction parameters based on MERON logic
const MERON_FEATURES = {
    faceProportions: true,
    skinTexture: true,
    eyeAppearance: true,
    hairQuality: true,
    lipColor: true,
    cheekFullness: true
};

// Initialize the MERON model
export const initMeronModel = async () => {
    if (model) return model;
    if (isModelLoading) {
        // Wait for existing load to complete
        while (isModelLoading) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        return model;
    }

    isModelLoading = true;

    try {
        console.log('Initializing MERON model...');

        // Check if using WebGL backend
        await tf.ready();
        console.log('TensorFlow.js backend:', tf.getBackend());

        // For demo purposes, we create a simplified model
        // In production, load the actual MERON model weights
        model = await createMeronModel();

        console.log('MERON model initialized successfully');
        isModelLoading = false;
        return model;
    } catch (error) {
        console.error('Failed to initialize MERON model:', error);
        isModelLoading = false;
        throw error;
    }
};

// Create a simplified MERON model architecture
const createMeronModel = async () => {
    // MobileNet-based architecture for efficient on-device inference
    const mobileNet = await tf.loadLayersModel(
        'https://storage.googleapis.com/tfjs-models/tfjs/mobilenet_v1_0.25_224/model.json'
    );

    // Freeze base model layers
    mobileNet.layers.forEach(layer => {
        layer.trainable = false;
    });

    // Get intermediate layer for feature extraction
    const intermediateLayer = mobileNet.getLayer('conv_pw_13_relu');

    // Build custom classification head for malnutrition detection
    const featureModel = tf.model({
        inputs: mobileNet.inputs,
        outputs: intermediateLayer.output
    });

    // Custom classification layers
    const flattenLayer = tf.layers.flatten();
    const denseLayer1 = tf.layers.dense({ units: 256, activation: 'relu' });
    const dropoutLayer = tf.layers.dropout({ rate: 0.5 });
    const denseLayer2 = tf.layers.dense({ units: 128, activation: 'relu' });
    const outputLayer = tf.layers.dense({ units: 4, activation: 'softmax' });

    const input = tf.input({ shape: [224, 224, 3] });
    let x = featureModel.apply(input);
    x = flattenLayer.apply(x);
    x = denseLayer1.apply(x);
    x = dropoutLayer.apply(x);
    x = denseLayer2.apply(x);
    const output = outputLayer.apply(x);

    const model = tf.model({ inputs: input, outputs: output });

    return model;
};

// Preprocess image for model input
export const preprocessImage = async (imageElement) => {
    return tf.tidy(() => {
        // Convert image to tensor
        let tensor = tf.browser.fromPixels(imageElement);

        // Resize to model input size
        tensor = tf.image.resizeBilinear(tensor, [224, 224]);

        // Normalize pixel values to [-1, 1]
        tensor = tensor.toFloat().div(127.5).sub(1);

        // Add batch dimension
        tensor = tensor.expandDims(0);

        return tensor;
    });
};

// Run malnutrition detection on image
export const detectMalnutrition = async (imageElement) => {
    if (!model) {
        await initMeronModel();
    }

    try {
        // Preprocess image
        const inputTensor = await preprocessImage(imageElement);

        // Run inference
        const predictions = await model.predict(inputTensor);
        const probabilities = await predictions.data();

        // Clean up tensors
        inputTensor.dispose();
        predictions.dispose();

        // Get classification results
        const maxProbIndex = probabilities.indexOf(Math.max(...probabilities));
        const classification = MALNUTRITION_CLASSES[maxProbIndex];
        const confidence = probabilities[maxProbIndex];
        const riskInfo = RISK_LEVELS[classification];

        // Generate detailed analysis
        const analysis = generateAnalysis(probabilities, classification);

        return {
            classification,
            confidence: (confidence * 100).toFixed(1),
            riskLevel: riskInfo.level,
            riskColor: riskInfo.color,
            priority: riskInfo.priority,
            probabilities: {
                normal: (probabilities[0] * 100).toFixed(1),
                mild: (probabilities[1] * 100).toFixed(1),
                moderate: (probabilities[2] * 100).toFixed(1),
                severe: (probabilities[3] * 100).toFixed(1)
            },
            analysis,
            timestamp: new Date().toISOString()
        };
    } catch (error) {
        console.error('Detection error:', error);
        throw error;
    }
};

// Generate detailed analysis based on MERON features
const generateAnalysis = (probabilities, classification) => {
    const analysis = {
        indicators: [],
        recommendations: [],
        urgency: 'routine'
    };

    // Determine indicators based on classification
    switch (classification) {
        case 'Severe Acute Malnutrition (SAM)':
            analysis.indicators = [
                'Visible wasting detected',
                'Facial edema possible',
                'Hair changes observed',
                'Skin pallor detected'
            ];
            analysis.recommendations = [
                'Immediate referral to nutrition rehabilitation center',
                'Therapeutic feeding required',
                'Medical evaluation urgently needed',
                'Community health worker follow-up daily'
            ];
            analysis.urgency = 'emergency';
            break;

        case 'Moderate Acute Malnutrition (MAM)':
            analysis.indicators = [
                'Moderate wasting observed',
                'Cheek fullness reduced',
                'Possible nutritional deficiency signs'
            ];
            analysis.recommendations = [
                'Supplementary feeding program enrollment',
                'Weekly weight monitoring',
                'Dietary counseling for caregiver',
                'Iron and vitamin supplementation'
            ];
            analysis.urgency = 'priority';
            break;

        case 'Mild Acute Malnutrition (MAM)':
            analysis.indicators = [
                'Mild growth faltering',
                'Subclinical deficiency possible'
            ];
            analysis.recommendations = [
                'Monthly growth monitoring',
                'Dietary diversification counseling',
                'Local forest produce supplementation',
                'Follow-up screening in 2 weeks'
            ];
            analysis.urgency = 'scheduled';
            break;

        default:
            analysis.indicators = [
                'Normal growth pattern',
                'No visible malnutrition signs'
            ];
            analysis.recommendations = [
                'Continue regular growth monitoring',
                'Maintain balanced diet',
                'Routine immunization schedule'
            ];
            analysis.urgency = 'routine';
    }

    return analysis;
};

// Calculate anthropometric indicators
export const calculateAnthropometrics = (weight, height, age, gender) => {
    // Weight-for-Height Z-score (WHZ) calculation
    // Using simplified WHO growth standards

    const referenceData = {
        male: {
            weightMean: [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6],
            weightSD: [0.4, 0.5, 0.6, 0.6, 0.7, 0.7, 0.8, 0.8, 0.9, 0.9, 0.9, 1.0, 1.0]
        },
        female: {
            weightMean: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9],
            weightSD: [0.4, 0.5, 0.5, 0.6, 0.6, 0.7, 0.7, 0.8, 0.8, 0.8, 0.9, 0.9, 0.9]
        }
    };

    const monthIndex = Math.min(age, 12);
    const refData = gender === 'male' ? referenceData.male : referenceData.female;

    const whz = (weight - refData.weightMean[monthIndex]) / refData.weightSD[monthIndex];

    // Height-for-Age Z-score (HAZ) - stunting indicator
    // Simplified calculation
    const haz = ((height / (50 + age * 2.5)) - 1) * 3;

    // Weight-for-Age Z-score (WAZ) - underweight indicator
    const waz = whz * 0.8 + haz * 0.2;

    // Classifications
    let whzStatus = 'Normal';
    if (whz < -3) whzStatus = 'Severe Wasting';
    else if (whz < -2) whzStatus = 'Moderate Wasting';
    else if (whz < -1) whzStatus = 'Mild Wasting';

    let hazStatus = 'Normal';
    if (haz < -3) hazStatus = 'Severe Stunting';
    else if (haz < -2) hazStatus = 'Moderate Stunting';
    else if (haz < -1) hazStatus = 'Mild Stunting';

    let wazStatus = 'Normal';
    if (waz < -3) wazStatus = 'Severely Underweight';
    else if (waz < -2) wazStatus = 'Moderately Underweight';
    else if (waz < -1) wazStatus = 'Mildly Underweight';

    return {
        whz: whz.toFixed(2),
        whzStatus,
        haz: haz.toFixed(2),
        hazStatus,
        waz: waz.toFixed(2),
        wazStatus,
        overallRisk: Math.max(
            whz < -3 ? 3 : whz < -2 ? 2 : whz < -1 ? 1 : 0,
            haz < -3 ? 3 : haz < -2 ? 2 : haz < -1 ? 1 : 0
        )
    };
};

// Dispose model resources
export const disposeModel = () => {
    if (model) {
        model.dispose();
        model = null;
    }
};

export default {
    initMeronModel,
    detectMalnutrition,
    calculateAnthropometrics,
    preprocessImage,
    disposeModel,
    MALNUTRITION_CLASSES,
    RISK_LEVELS
};
