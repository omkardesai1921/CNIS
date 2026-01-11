// SAPCCHH Climate Hotspots & Vulnerability Service
// All 36 Districts of Maharashtra with Climate Data

// Helper function to generate default district data
const createDistrict = (id, name, nameMarathi, region, population, vulnIndex, tribalPop = 0) => ({
    id, name, nameMarathi, region, population,
    tribalPopulation: tribalPop,
    vulnerabilityIndex: vulnIndex,
    risks: {
        malaria: { level: vulnIndex > 0.7 ? 'high' : vulnIndex > 0.5 ? 'medium' : 'low', score: vulnIndex * 0.8, season: 'monsoon' },
        heatwave: { level: 'medium', score: 0.6, season: 'summer' },
        flood: { level: region === 'Konkan' ? 'high' : 'medium', score: region === 'Konkan' ? 0.7 : 0.5, season: 'monsoon' },
        drought: { level: region === 'Marathwada' ? 'high' : 'medium', score: region === 'Marathwada' ? 0.75 : 0.5, season: 'summer' },
        waterborne: { level: 'medium', score: 0.55, season: 'monsoon' },
        vectorborne: { level: vulnIndex > 0.7 ? 'high' : 'medium', score: vulnIndex * 0.75, season: 'monsoon' }
    },
    nutritionalRisks: {
        stunting: 30 + (vulnIndex * 20),
        wasting: 15 + (vulnIndex * 15),
        underweight: 28 + (vulnIndex * 18),
        anemia: 48 + (vulnIndex * 20)
    },
    healthInfrastructure: {
        phcs: Math.round(population / 80000),
        subCenters: Math.round(population / 20000),
        ashaWorkers: Math.round(population / 1200),
        anganwadiCenters: Math.round(population / 800)
    },
    alerts: []
});

export const SAPCCHH_DATA = {
    districts: {
        // Konkan Division
        'mumbai-city': createDistrict('mumbai-city', 'Mumbai City', 'मुंबई शहर', 'Konkan', 3085411, 0.35),
        'mumbai-suburban': createDistrict('mumbai-suburban', 'Mumbai Suburban', 'मुंबई उपनगर', 'Konkan', 9356962, 0.38),
        'thane': createDistrict('thane', 'Thane', 'ठाणे', 'Konkan', 11054131, 0.45, 12.5),
        'palghar': {
            id: 'palghar', name: 'Palghar', nameMarathi: 'पालघर', region: 'Konkan', population: 2990116, tribalPopulation: 37.3, vulnerabilityIndex: 0.78,
            risks: { malaria: { level: 'high', score: 0.75, season: 'monsoon' }, heatwave: { level: 'high', score: 0.82, season: 'summer' }, flood: { level: 'high', score: 0.68, season: 'monsoon' }, drought: { level: 'medium', score: 0.45, season: 'summer' }, waterborne: { level: 'high', score: 0.72, season: 'monsoon' }, vectorborne: { level: 'high', score: 0.78, season: 'monsoon' } },
            nutritionalRisks: { stunting: 42.3, wasting: 22.8, underweight: 38.5, anemia: 58.2 },
            healthInfrastructure: { phcs: 32, subCenters: 156, ashaWorkers: 1245, anganwadiCenters: 2341 }, alerts: []
        },
        'raigad': createDistrict('raigad', 'Raigad', 'रायगड', 'Konkan', 2634200, 0.52, 12.1),
        'ratnagiri': createDistrict('ratnagiri', 'Ratnagiri', 'रत्नागिरी', 'Konkan', 1615069, 0.48),
        'sindhudurg': createDistrict('sindhudurg', 'Sindhudurg', 'सिंधुदुर्ग', 'Konkan', 849651, 0.42),

        // Pune Division
        'pune': createDistrict('pune', 'Pune', 'पुणे', 'Pune', 9426959, 0.32),
        'satara': createDistrict('satara', 'Satara', 'सातारा', 'Pune', 3003741, 0.45),
        'sangli': {
            id: 'sangli', name: 'Sangli', nameMarathi: 'सांगली', region: 'Pune', population: 2822143, vulnerabilityIndex: 0.72,
            risks: { malaria: { level: 'low', score: 0.25, season: 'monsoon' }, heatwave: { level: 'high', score: 0.85, season: 'summer' }, flood: { level: 'medium', score: 0.48, season: 'monsoon' }, drought: { level: 'critical', score: 0.92, season: 'year-round' }, waterborne: { level: 'medium', score: 0.52, season: 'monsoon' }, vectorborne: { level: 'low', score: 0.35, season: 'monsoon' } },
            nutritionalRisks: { stunting: 35.2, wasting: 18.6, underweight: 32.4, anemia: 52.1 },
            healthInfrastructure: { phcs: 45, subCenters: 198, ashaWorkers: 1567, anganwadiCenters: 2890 }, alerts: []
        },
        'kolhapur': createDistrict('kolhapur', 'Kolhapur', 'कोल्हापूर', 'Pune', 3876001, 0.42),
        'solapur': createDistrict('solapur', 'Solapur', 'सोलापूर', 'Pune', 4317756, 0.58),

        // Nashik Division
        'nashik': {
            id: 'nashik', name: 'Nashik', nameMarathi: 'नाशिक', region: 'Nashik', population: 6107187, tribalPopulation: 25.6, vulnerabilityIndex: 0.65,
            risks: { malaria: { level: 'medium', score: 0.55, season: 'monsoon' }, heatwave: { level: 'high', score: 0.75, season: 'summer' }, flood: { level: 'medium', score: 0.58, season: 'monsoon' }, drought: { level: 'medium', score: 0.62, season: 'summer' }, waterborne: { level: 'medium', score: 0.48, season: 'monsoon' }, vectorborne: { level: 'medium', score: 0.52, season: 'monsoon' } },
            nutritionalRisks: { stunting: 38.5, wasting: 20.2, underweight: 35.8, anemia: 54.6 },
            healthInfrastructure: { phcs: 68, subCenters: 320, ashaWorkers: 2456, anganwadiCenters: 4521 }, alerts: []
        },
        'ahmednagar': createDistrict('ahmednagar', 'Ahmednagar', 'अहमदनगर', 'Nashik', 4543083, 0.55),
        'dhule': createDistrict('dhule', 'Dhule', 'धुळे', 'Nashik', 2050862, 0.62, 28.4),
        'jalgaon': createDistrict('jalgaon', 'Jalgaon', 'जळगाव', 'Nashik', 4229917, 0.52),
        'nandurbar': {
            id: 'nandurbar', name: 'Nandurbar', nameMarathi: 'नंदुरबार', region: 'Nashik', population: 1648295, tribalPopulation: 69.3, vulnerabilityIndex: 0.85,
            risks: { malaria: { level: 'high', score: 0.72, season: 'monsoon' }, heatwave: { level: 'high', score: 0.80, season: 'summer' }, flood: { level: 'medium', score: 0.52, season: 'monsoon' }, drought: { level: 'high', score: 0.78, season: 'summer' }, waterborne: { level: 'high', score: 0.75, season: 'monsoon' }, vectorborne: { level: 'high', score: 0.70, season: 'monsoon' } },
            nutritionalRisks: { stunting: 51.2, wasting: 31.5, underweight: 48.8, anemia: 68.4 },
            healthInfrastructure: { phcs: 22, subCenters: 112, ashaWorkers: 978, anganwadiCenters: 1823 }, alerts: []
        },

        // Aurangabad/Marathwada Division
        'chhatrapati-sambhajinagar': createDistrict('chhatrapati-sambhajinagar', 'Chh. Sambhajinagar', 'छ. संभाजीनगर', 'Marathwada', 3695928, 0.65),
        'beed': createDistrict('beed', 'Beed', 'बीड', 'Marathwada', 2585962, 0.72),
        'dharashiv': createDistrict('dharashiv', 'Dharashiv', 'धाराशिव', 'Marathwada', 1657576, 0.68),
        'jalna': createDistrict('jalna', 'Jalna', 'जालना', 'Marathwada', 1959046, 0.62),
        'latur': createDistrict('latur', 'Latur', 'लातूर', 'Marathwada', 2454196, 0.66),
        'nanded': createDistrict('nanded', 'Nanded', 'नांदेड', 'Marathwada', 3356566, 0.58),
        'hingoli': createDistrict('hingoli', 'Hingoli', 'हिंगोली', 'Marathwada', 1178973, 0.64),
        'parbhani': createDistrict('parbhani', 'Parbhani', 'परभणी', 'Marathwada', 1836086, 0.61),

        // Amravati Division (Vidarbha)
        'amravati': createDistrict('amravati', 'Amravati', 'अमरावती', 'Vidarbha', 2888445, 0.55, 14.2),
        'akola': createDistrict('akola', 'Akola', 'अकोला', 'Vidarbha', 1813906, 0.52),
        'buldhana': createDistrict('buldhana', 'Buldhana', 'बुलढाणा', 'Vidarbha', 2586258, 0.54),
        'washim': createDistrict('washim', 'Washim', 'वाशिम', 'Vidarbha', 1197160, 0.58),
        'yavatmal': createDistrict('yavatmal', 'Yavatmal', 'यवतमाळ', 'Vidarbha', 2772348, 0.68, 18.5),

        // Nagpur Division (Vidarbha)
        'nagpur': createDistrict('nagpur', 'Nagpur', 'नागपूर', 'Vidarbha', 4653570, 0.42),
        'bhandara': createDistrict('bhandara', 'Bhandara', 'भंडारा', 'Vidarbha', 1200334, 0.55),
        'chandrapur': createDistrict('chandrapur', 'Chandrapur', 'चंद्रपूर', 'Vidarbha', 2204307, 0.72, 18.3),
        'gadchiroli': {
            id: 'gadchiroli', name: 'Gadchiroli', nameMarathi: 'गडचिरोली', region: 'Vidarbha', population: 1072942, tribalPopulation: 38.7, vulnerabilityIndex: 0.89, villages: 829,
            risks: { malaria: { level: 'critical', score: 0.95, season: 'year-round' }, heatwave: { level: 'high', score: 0.78, season: 'summer' }, flood: { level: 'medium', score: 0.55, season: 'monsoon' }, drought: { level: 'high', score: 0.72, season: 'summer' }, waterborne: { level: 'high', score: 0.68, season: 'monsoon' }, vectorborne: { level: 'critical', score: 0.92, season: 'year-round' } },
            nutritionalRisks: { stunting: 48.7, wasting: 28.4, underweight: 45.2, anemia: 65.8 },
            healthInfrastructure: { phcs: 18, subCenters: 89, ashaWorkers: 892, anganwadiCenters: 1567 }, alerts: []
        },
        'gondia': createDistrict('gondia', 'Gondia', 'गोंदिया', 'Vidarbha', 1322507, 0.65, 16.4),
        'wardha': createDistrict('wardha', 'Wardha', 'वर्धा', 'Vidarbha', 1296157, 0.48)
    },

    seasonalPatterns: {
        winter: { primaryRisks: ['respiratory', 'cold-wave'], nutritionalFocus: ['vitamin-d', 'calories'] },
        summer: { primaryRisks: ['heatwave', 'dehydration', 'water-scarcity'], nutritionalFocus: ['hydration', 'electrolytes', 'vitamin-c'] },
        monsoon: { primaryRisks: ['malaria', 'dengue', 'waterborne', 'flood'], nutritionalFocus: ['immunity', 'iron', 'protein'] },
        postMonsoon: { primaryRisks: ['vectorborne', 'diarrheal'], nutritionalFocus: ['gut-health', 'recovery'] }
    },

    climateNutritionMatrix: {
        malaria: { nutritionalImpact: 'high', affectedNutrients: ['iron', 'folate', 'vitamin-a'], mechanisms: ['appetite-loss', 'absorption-issues'], recommendations: ['iron-supplementation', 'local-greens', 'vitamin-a-foods'] },
        heatwave: { nutritionalImpact: 'high', affectedNutrients: ['fluids', 'electrolytes', 'protein'], mechanisms: ['dehydration', 'appetite-suppression'], recommendations: ['oral-rehydration', 'cooling-foods', 'frequent-feeding'] },
        drought: { nutritionalImpact: 'critical', affectedNutrients: ['all-macros', 'micronutrients'], mechanisms: ['food-scarcity', 'water-scarcity'], recommendations: ['supplementary-feeding', 'drought-resistant-crops'] },
        flood: { nutritionalImpact: 'high', affectedNutrients: ['all-nutrients'], mechanisms: ['food-contamination', 'displacement'], recommendations: ['safe-water', 'emergency-rations'] }
    }
};

// Utility functions remain same
export const getCurrentSeason = () => {
    const month = new Date().getMonth();
    if (month >= 10 || month <= 1) return 'winter';
    if (month >= 2 && month <= 4) return 'summer';
    if (month >= 5 && month <= 8) return 'monsoon';
    return 'postMonsoon';
};

export const calculateVulnerabilityScore = (district, currentSeason) => {
    const districtData = SAPCCHH_DATA.districts[district];
    if (!districtData) return null;
    const riskScores = Object.values(districtData.risks).map(r => r.score);
    const avgRiskScore = riskScores.reduce((a, b) => a + b, 0) / riskScores.length;
    const nutritionScore = (districtData.nutritionalRisks.stunting + districtData.nutritionalRisks.wasting + districtData.nutritionalRisks.underweight + districtData.nutritionalRisks.anemia) / 400;
    const compositeScore = (avgRiskScore * 0.35) + (nutritionScore * 0.35) + (districtData.vulnerabilityIndex * 0.3);
    return {
        overall: Math.min(1, compositeScore).toFixed(2),
        climate: avgRiskScore.toFixed(2),
        nutrition: nutritionScore.toFixed(2),
        infrastructure: Math.min(1, districtData.healthInfrastructure.ashaWorkers / (districtData.population / 1000)).toFixed(2),
        level: compositeScore >= 0.8 ? 'critical' : compositeScore >= 0.6 ? 'high' : compositeScore >= 0.4 ? 'medium' : 'low'
    };
};

export const getDistrictAlerts = (district) => {
    const districtData = SAPCCHH_DATA.districts[district];
    if (!districtData) return [];
    const alerts = [];
    Object.entries(districtData.risks).forEach(([riskType, riskData]) => {
        if (riskData.level === 'critical' || riskData.level === 'high') {
            alerts.push({
                type: riskData.level,
                risk: riskType,
                message: `${riskData.level === 'critical' ? 'Critical' : 'High'} ${riskType} risk in ${districtData.name}`,
                messageMarathi: `${districtData.nameMarathi} मध्ये ${riskType} चा धोका`,
                score: riskData.score,
                season: riskData.season
            });
        }
    });
    return alerts.sort((a, b) => b.score - a.score);
};

export const getDashboardStats = () => {
    const districts = Object.values(SAPCCHH_DATA.districts);
    return {
        totalDistricts: districts.length,
        criticalDistricts: districts.filter(d => d.vulnerabilityIndex >= 0.8).length,
        highRiskDistricts: districts.filter(d => d.vulnerabilityIndex >= 0.7).length,
        avgStunting: (districts.reduce((sum, d) => sum + d.nutritionalRisks.stunting, 0) / districts.length).toFixed(1),
        avgWasting: (districts.reduce((sum, d) => sum + d.nutritionalRisks.wasting, 0) / districts.length).toFixed(1),
        currentSeason: getCurrentSeason()
    };
};

export default { SAPCCHH_DATA, calculateVulnerabilityScore, getCurrentSeason, getDistrictAlerts, getDashboardStats };
