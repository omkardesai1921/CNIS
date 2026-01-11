// Malnutrition Origin Traceback AI Service
// Explainable causality analysis for each child

import { SAPCCHH_DATA, getCurrentSeason } from './sapchhService';

// Causal factors database with weights and explanations
const CAUSAL_FACTORS = {
    climate: {
        heatwaveBirth: {
            id: 'heatwave-birth',
            name: 'Heatwave Birth Season',
            nameMarathi: 'उष्णता लाट जन्म हंगाम',
            description: 'Born during extreme heat period (March-May)',
            descriptionMarathi: 'अत्यंत उष्णतेच्या काळात जन्म',
            weight: 0.15,
            icon: '🌡️'
        },
        droughtExposure: {
            id: 'drought',
            name: 'Drought Period Exposure',
            nameMarathi: 'दुष्काळ कालावधी',
            description: 'Area experienced drought in last 12 months',
            descriptionMarathi: 'गेल्या 12 महिन्यांत दुष्काळ',
            weight: 0.18,
            icon: '🏜️'
        },
        floodDisplacement: {
            id: 'flood',
            name: 'Flood Displacement',
            nameMarathi: 'पूर विस्थापन',
            description: 'Family displaced due to flooding',
            descriptionMarathi: 'पुरामुळे कुटुंब विस्थापित',
            weight: 0.16,
            icon: '🌊'
        }
    },
    health: {
        recurrentMalaria: {
            id: 'malaria',
            name: 'Recurrent Malaria',
            nameMarathi: 'वारंवार मलेरिया',
            description: 'Multiple malaria episodes affecting iron absorption',
            descriptionMarathi: 'वारंवार मलेरियामुळे लोह शोषण प्रभावित',
            weight: 0.22,
            icon: '🦟'
        },
        frequentDiarrhea: {
            id: 'diarrhea',
            name: 'Frequent Diarrhea',
            nameMarathi: 'वारंवार अतिसार',
            description: 'Repeated diarrhea episodes causing nutrient loss',
            descriptionMarathi: 'वारंवार अतिसारामुळे पोषण हानी',
            weight: 0.18,
            icon: '🤒'
        },
        incompleteImmunization: {
            id: 'immunization',
            name: 'Incomplete Immunization',
            nameMarathi: 'अपूर्ण लसीकरण',
            description: 'Missing critical vaccinations',
            descriptionMarathi: 'महत्त्वाची लसीकरण अपूर्ण',
            weight: 0.10,
            icon: '💉'
        }
    },
    foodSecurity: {
        cropFailure: {
            id: 'crop-failure',
            name: 'Crop Failure',
            nameMarathi: 'पीक अपयश',
            description: 'Local crop failure affecting food availability',
            descriptionMarathi: 'स्थानिक पीक अपयशामुळे अन्न अनुपलब्धता',
            weight: 0.20,
            icon: '🌾'
        },
        limitedDiversity: {
            id: 'food-diversity',
            name: 'Limited Food Diversity',
            nameMarathi: 'मर्यादित आहार विविधता',
            description: 'Diet lacks variety (mainly cereals)',
            descriptionMarathi: 'आहारात विविधता नाही',
            weight: 0.12,
            icon: '🍚'
        },
        forestProduceDecline: {
            id: 'forest-decline',
            name: 'Forest Produce Decline',
            nameMarathi: 'वनोत्पादन घट',
            description: 'Reduced access to nutritious forest foods',
            descriptionMarathi: 'वनातील पौष्टिक अन्न कमी',
            weight: 0.14,
            icon: '🌳'
        }
    },
    social: {
        seasonalMigration: {
            id: 'migration',
            name: 'Seasonal Migration',
            nameMarathi: 'हंगामी स्थलांतर',
            description: 'Family migrates for work, disrupting care',
            descriptionMarathi: 'कामासाठी कुटुंब स्थलांतर',
            weight: 0.16,
            icon: '👨‍👩‍👧'
        },
        motherAnemia: {
            id: 'mother-anemia',
            name: 'Maternal Anemia',
            nameMarathi: 'मातेला अॅनिमिया',
            description: 'Mother has anemia affecting breastmilk quality',
            descriptionMarathi: 'आईला अॅनिमिया असल्यामुळे दूध गुणवत्ता कमी',
            weight: 0.15,
            icon: '🤱'
        },
        earlyWeaning: {
            id: 'early-weaning',
            name: 'Early Weaning',
            nameMarathi: 'लवकर स्तनपान बंद',
            description: 'Breastfeeding stopped before 6 months',
            descriptionMarathi: '6 महिन्यांपूर्वी स्तनपान बंद',
            weight: 0.14,
            icon: '🍼'
        }
    },
    infrastructure: {
        unsafeWater: {
            id: 'unsafe-water',
            name: 'Unsafe Water Source',
            nameMarathi: 'असुरक्षित पाणी स्रोत',
            description: 'No access to clean drinking water',
            descriptionMarathi: 'स्वच्छ पिण्याचे पाणी नाही',
            weight: 0.15,
            icon: '💧'
        },
        noSanitation: {
            id: 'no-sanitation',
            name: 'Poor Sanitation',
            nameMarathi: 'खराब स्वच्छता',
            description: 'Open defecation, no toilet access',
            descriptionMarathi: 'शौचालय नाही',
            weight: 0.12,
            icon: '🚽'
        },
        distantHealth: {
            id: 'distant-health',
            name: 'Distant Health Facility',
            nameMarathi: 'दूरचे आरोग्य केंद्र',
            description: 'Health center more than 5km away',
            descriptionMarathi: 'आरोग्य केंद्र 5 किमी पेक्षा दूर',
            weight: 0.10,
            icon: '🏥'
        }
    }
};

// Analyze and determine root causes
export const analyzeRootCauses = (childData, screeningResult, district) => {
    const districtData = SAPCCHH_DATA.districts[district];
    const currentSeason = getCurrentSeason();
    const causes = [];

    // Auto-detect causes based on district climate risks
    if (districtData) {
        // Check malaria risk
        if (districtData.risks.malaria?.level === 'critical' || districtData.risks.malaria?.level === 'high') {
            causes.push({
                ...CAUSAL_FACTORS.health.recurrentMalaria,
                confidence: districtData.risks.malaria.score * 100,
                type: 'health',
                autoDetected: true
            });
        }

        // Check drought risk
        if (districtData.risks.drought?.level === 'critical' || districtData.risks.drought?.level === 'high') {
            causes.push({
                ...CAUSAL_FACTORS.climate.droughtExposure,
                confidence: districtData.risks.drought.score * 100,
                type: 'climate',
                autoDetected: true
            });
        }

        // Check flood risk
        if (districtData.risks.flood?.level === 'high' && currentSeason === 'monsoon') {
            causes.push({
                ...CAUSAL_FACTORS.climate.floodDisplacement,
                confidence: districtData.risks.flood.score * 100,
                type: 'climate',
                autoDetected: true
            });
        }

        // Check heatwave for summer births
        if (childData.birthMonth >= 3 && childData.birthMonth <= 5) {
            causes.push({
                ...CAUSAL_FACTORS.climate.heatwaveBirth,
                confidence: 72,
                type: 'climate',
                autoDetected: true
            });
        }

        // Tribal districts often have migration
        if (districtData.tribalPopulation > 30) {
            causes.push({
                ...CAUSAL_FACTORS.social.seasonalMigration,
                confidence: 65,
                type: 'social',
                autoDetected: true
            });
        }
    }

    // Add user-reported causes from childData
    if (childData.hasRecurrentMalaria) {
        const existing = causes.find(c => c.id === 'malaria');
        if (existing) existing.confidence = Math.min(95, existing.confidence + 20);
        else causes.push({ ...CAUSAL_FACTORS.health.recurrentMalaria, confidence: 85, type: 'health' });
    }

    if (childData.hasFrequentDiarrhea) {
        causes.push({ ...CAUSAL_FACTORS.health.frequentDiarrhea, confidence: 80, type: 'health' });
    }

    if (childData.motherHasAnemia) {
        causes.push({ ...CAUSAL_FACTORS.social.motherAnemia, confidence: 75, type: 'social' });
    }

    if (childData.earlyWeaning) {
        causes.push({ ...CAUSAL_FACTORS.social.earlyWeaning, confidence: 78, type: 'social' });
    }

    if (childData.unsafeWater) {
        causes.push({ ...CAUSAL_FACTORS.infrastructure.unsafeWater, confidence: 82, type: 'infrastructure' });
    }

    if (childData.noSanitation) {
        causes.push({ ...CAUSAL_FACTORS.infrastructure.noSanitation, confidence: 70, type: 'infrastructure' });
    }

    if (childData.cropFailure) {
        causes.push({ ...CAUSAL_FACTORS.foodSecurity.cropFailure, confidence: 85, type: 'foodSecurity' });
    }

    if (childData.limitedFoodDiversity) {
        causes.push({ ...CAUSAL_FACTORS.foodSecurity.limitedDiversity, confidence: 68, type: 'foodSecurity' });
    }

    // Sort by confidence and weight
    causes.sort((a, b) => (b.confidence * b.weight) - (a.confidence * a.weight));

    // Determine primary cause
    const primaryCause = causes[0] || null;
    const contributingFactors = causes.slice(1, 4);

    // Generate interventions based on causes
    const interventions = generateInterventions(causes, screeningResult);

    return {
        primaryCause,
        contributingFactors,
        allCauses: causes,
        interventions,
        summary: generateSummary(primaryCause, contributingFactors, childData),
        summaryMarathi: generateSummaryMarathi(primaryCause, contributingFactors, childData)
    };
};

// Generate targeted interventions
const generateInterventions = (causes, screeningResult) => {
    const interventions = [];
    const severity = screeningResult?.classification?.includes('Severe') ? 'severe' :
        screeningResult?.classification?.includes('Moderate') ? 'moderate' : 'mild';

    // Base intervention based on severity
    if (severity === 'severe') {
        interventions.push({
            priority: 1,
            action: 'Immediate referral to NRC',
            actionMarathi: 'तात्काळ NRC रेफरल',
            icon: '🏥'
        });
    }

    // Cause-specific interventions
    causes.forEach(cause => {
        switch (cause.id) {
            case 'malaria':
                interventions.push({
                    priority: 2,
                    action: 'Malaria treatment + Iron supplementation',
                    actionMarathi: 'मलेरिया उपचार + लोह पूरक',
                    icon: '💊'
                });
                break;
            case 'diarrhea':
                interventions.push({
                    priority: 2,
                    action: 'ORS + Zinc + Hygiene counseling',
                    actionMarathi: 'ORS + झिंक + स्वच्छता मार्गदर्शन',
                    icon: '💧'
                });
                break;
            case 'crop-failure':
            case 'food-diversity':
                interventions.push({
                    priority: 3,
                    action: 'Enroll in supplementary feeding program',
                    actionMarathi: 'पूरक आहार कार्यक्रमात नोंदणी',
                    icon: '🍲'
                });
                break;
            case 'mother-anemia':
                interventions.push({
                    priority: 3,
                    action: 'Mother IFA tablets + Dietary counseling',
                    actionMarathi: 'आईला IFA गोळ्या + आहार मार्गदर्शन',
                    icon: '💪'
                });
                break;
            case 'unsafe-water':
                interventions.push({
                    priority: 3,
                    action: 'Provide water purification tablets',
                    actionMarathi: 'पाणी शुद्धीकरण गोळ्या द्या',
                    icon: '💧'
                });
                break;
        }
    });

    // Always add follow-up
    interventions.push({
        priority: 4,
        action: severity === 'severe' ? 'Daily weight monitoring' : 'Weekly follow-up screening',
        actionMarathi: severity === 'severe' ? 'रोज वजन तपासणी' : 'साप्ताहिक पाठपुरावा',
        icon: '📅'
    });

    return interventions.slice(0, 4).sort((a, b) => a.priority - b.priority);
};

// Generate summary in English
const generateSummary = (primary, contributing, childData) => {
    if (!primary) return 'Unable to determine root cause. More information needed.';

    let summary = `Primary cause: ${primary.name}. `;
    if (contributing.length > 0) {
        summary += `Contributing factors: ${contributing.map(c => c.name).join(', ')}.`;
    }
    return summary;
};

// Generate summary in Marathi
const generateSummaryMarathi = (primary, contributing, childData) => {
    if (!primary) return 'मूळ कारण निश्चित करता आले नाही. अधिक माहिती आवश्यक.';

    let summary = `मुख्य कारण: ${primary.nameMarathi}. `;
    if (contributing.length > 0) {
        summary += `योगदान देणारे घटक: ${contributing.map(c => c.nameMarathi).join(', ')}.`;
    }
    return summary;
};

// Get quick assessment questions for child history
export const getAssessmentQuestions = () => [
    { id: 'hasRecurrentMalaria', question: 'Malaria in last 6 months?', questionMarathi: 'गेल्या 6 महिन्यांत मलेरिया?', type: 'boolean' },
    { id: 'hasFrequentDiarrhea', question: 'Frequent diarrhea?', questionMarathi: 'वारंवार अतिसार?', type: 'boolean' },
    { id: 'motherHasAnemia', question: 'Mother has anemia?', questionMarathi: 'आईला अॅनिमिया?', type: 'boolean' },
    { id: 'earlyWeaning', question: 'Stopped breastfeeding before 6 months?', questionMarathi: '6 महिन्यांपूर्वी स्तनपान बंद?', type: 'boolean' },
    { id: 'unsafeWater', question: 'No clean water access?', questionMarathi: 'स्वच्छ पाणी नाही?', type: 'boolean' },
    { id: 'cropFailure', question: 'Crop failure this year?', questionMarathi: 'या वर्षी पीक अपयश?', type: 'boolean' }
];

export default { analyzeRootCauses, getAssessmentQuestions, CAUSAL_FACTORS };
