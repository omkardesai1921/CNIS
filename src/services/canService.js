// CAN (Community Action for Nutrition) Service
// Provides locally-sourced forest produce recommendations based on nutritional deficiencies

// Tribal forest produce database for Palghar and Gadchiroli regions
export const FOREST_PRODUCE_DATABASE = {
    // Protein-rich
    tenduPatta: {
        id: 'tendu-patta',
        name: 'Tendu Leaves',
        nameMarathi: 'तेंदू पान',
        nameLocal: 'Tendu',
        nutrients: ['protein', 'fiber', 'minerals'],
        availability: ['gadchiroli', 'palghar', 'nandurbar'],
        season: ['summer', 'monsoon'],
        nutritionalValue: {
            protein: 'medium',
            iron: 'high',
            vitaminC: 'medium'
        },
        preparation: 'Cook as vegetable or make chutney',
        preparationMarathi: 'भाजी किंवा चटणी बनवा'
    },

    mahua: {
        id: 'mahua',
        name: 'Mahua Flowers',
        nameMarathi: 'महुआ फुले',
        nameLocal: 'Mahua/Mohwa',
        nutrients: ['calories', 'sugar', 'vitamins'],
        availability: ['gadchiroli', 'palghar', 'nandurbar', 'nashik'],
        season: ['spring', 'summer'],
        nutritionalValue: {
            calories: 'high',
            iron: 'medium',
            vitaminB: 'high'
        },
        preparation: 'Dry and use in cooking, make porridge',
        preparationMarathi: 'वाळवून भाकरी किंवा लापशी बनवा'
    },

    charoli: {
        id: 'charoli',
        name: 'Charoli Seeds',
        nameMarathi: 'चारोळी',
        nameLocal: 'Charoli/Chironji',
        nutrients: ['protein', 'fat', 'minerals'],
        availability: ['gadchiroli', 'palghar'],
        season: ['winter', 'spring'],
        nutritionalValue: {
            protein: 'high',
            fat: 'high',
            calcium: 'medium'
        },
        preparation: 'Add to sweets, porridge, or eat directly',
        preparationMarathi: 'गोड पदार्थांमध्ये घाला किंवा थेट खा'
    },

    amla: {
        id: 'amla',
        name: 'Indian Gooseberry',
        nameMarathi: 'आवळा',
        nameLocal: 'Amla/Avla',
        nutrients: ['vitaminC', 'fiber', 'antioxidants'],
        availability: ['all'],
        season: ['winter'],
        nutritionalValue: {
            vitaminC: 'very-high',
            iron: 'medium',
            fiber: 'high'
        },
        preparation: 'Eat raw, make murabba, or pickle',
        preparationMarathi: 'कच्चे खा, मुरब्बा किंवा लोणचे बनवा'
    },

    sitaphal: {
        id: 'sitaphal',
        name: 'Custard Apple',
        nameMarathi: 'सिताफळ',
        nameLocal: 'Sitaphal',
        nutrients: ['calories', 'vitaminC', 'potassium'],
        availability: ['all'],
        season: ['monsoon', 'postMonsoon'],
        nutritionalValue: {
            calories: 'high',
            vitaminC: 'high',
            potassium: 'high'
        },
        preparation: 'Eat fresh fruit',
        preparationMarathi: 'ताजे फळ खा'
    },

    bambooShoot: {
        id: 'bamboo-shoot',
        name: 'Bamboo Shoots',
        nameMarathi: 'बांबू कोंब',
        nameLocal: 'Karvanda/Bamboo',
        nutrients: ['fiber', 'protein', 'minerals'],
        availability: ['gadchiroli', 'palghar'],
        season: ['monsoon'],
        nutritionalValue: {
            fiber: 'very-high',
            protein: 'medium',
            potassium: 'high'
        },
        preparation: 'Boil and use in curry',
        preparationMarathi: 'उकळून भाजी बनवा'
    },

    karonda: {
        id: 'karonda',
        name: 'Karonda Berry',
        nameMarathi: 'करवंद',
        nameLocal: 'Karonda/Karavanda',
        nutrients: ['vitaminC', 'iron', 'fiber'],
        availability: ['gadchiroli', 'palghar', 'nashik'],
        season: ['summer', 'monsoon'],
        nutritionalValue: {
            vitaminC: 'high',
            iron: 'high',
            fiber: 'medium'
        },
        preparation: 'Eat raw or make pickle',
        preparationMarathi: 'कच्चे खा किंवा लोणचे बनवा'
    },

    drumstick: {
        id: 'drumstick',
        name: 'Drumstick Leaves',
        nameMarathi: 'शेवग्याची पाने',
        nameLocal: 'Shevga/Moringa',
        nutrients: ['protein', 'iron', 'calcium', 'vitaminA'],
        availability: ['all'],
        season: ['all'],
        nutritionalValue: {
            protein: 'very-high',
            iron: 'very-high',
            calcium: 'very-high',
            vitaminA: 'very-high'
        },
        preparation: 'Cook leaves as vegetable, use in dal',
        preparationMarathi: 'पाने भाजी बनवा, डाळीत घाला'
    },

    tamarind: {
        id: 'tamarind',
        name: 'Tamarind',
        nameMarathi: 'चिंच',
        nameLocal: 'Chinch/Imli',
        nutrients: ['iron', 'vitaminC', 'fiber'],
        availability: ['all'],
        season: ['winter', 'summer'],
        nutritionalValue: {
            iron: 'high',
            vitaminC: 'medium',
            fiber: 'high'
        },
        preparation: 'Use in cooking, make drink',
        preparationMarathi: 'स्वयंपाकात वापरा, पेय बनवा'
    },

    jackfruit: {
        id: 'jackfruit',
        name: 'Raw Jackfruit',
        nameMarathi: 'कच्चा फणस',
        nameLocal: 'Phanas',
        nutrients: ['calories', 'fiber', 'potassium'],
        availability: ['palghar', 'gadchiroli'],
        season: ['summer'],
        nutritionalValue: {
            calories: 'high',
            fiber: 'high',
            vitaminB6: 'medium'
        },
        preparation: 'Cook as vegetable',
        preparationMarathi: 'भाजी बनवा'
    },

    wildTubers: {
        id: 'wild-tubers',
        name: 'Wild Tubers (Kand)',
        nameMarathi: 'रानकंद',
        nameLocal: 'Kand/Suran',
        nutrients: ['calories', 'fiber', 'minerals'],
        availability: ['gadchiroli', 'palghar', 'nandurbar'],
        season: ['monsoon', 'postMonsoon'],
        nutritionalValue: {
            calories: 'high',
            fiber: 'high',
            potassium: 'medium'
        },
        preparation: 'Boil or roast',
        preparationMarathi: 'उकळा किंवा भाजून खा'
    },

    sorghum: {
        id: 'sorghum',
        name: 'Sorghum (Jowar)',
        nameMarathi: 'ज्वारी',
        nameLocal: 'Jowar',
        nutrients: ['calories', 'protein', 'fiber', 'iron'],
        availability: ['all'],
        season: ['all'],
        nutritionalValue: {
            calories: 'high',
            protein: 'medium',
            iron: 'high',
            fiber: 'high'
        },
        preparation: 'Make bhakri, porridge',
        preparationMarathi: 'भाकरी, लापशी बनवा'
    },

    nachni: {
        id: 'nachni',
        name: 'Finger Millet (Ragi)',
        nameMarathi: 'नाचणी',
        nameLocal: 'Nachni/Ragi',
        nutrients: ['calcium', 'iron', 'protein', 'fiber'],
        availability: ['all'],
        season: ['all'],
        nutritionalValue: {
            calcium: 'very-high',
            iron: 'high',
            protein: 'medium',
            fiber: 'high'
        },
        preparation: 'Make porridge, roti, laddu',
        preparationMarathi: 'लापशी, रोटी, लाडू बनवा'
    }
};

// Deficiency to food mapping
const DEFICIENCY_FOODS = {
    protein: ['drumstick', 'charoli', 'nachni', 'bambooShoot', 'sorghum'],
    iron: ['drumstick', 'karonda', 'tamarind', 'nachni', 'amla'],
    calcium: ['nachni', 'drumstick', 'charoli'],
    vitaminA: ['drumstick', 'amla', 'karonda'],
    vitaminC: ['amla', 'karonda', 'sitaphal', 'tamarind'],
    calories: ['mahua', 'jackfruit', 'wildTubers', 'sitaphal', 'sorghum'],
    fiber: ['bambooShoot', 'wildTubers', 'sorghum', 'nachni'],
    general: ['drumstick', 'amla', 'nachni', 'sorghum', 'mahua']
};

// Get recommendations based on malnutrition type and region
export const getCANRecommendations = (malnutritionType, district, season = null) => {
    const currentSeason = season || getCurrentSeasonForCAN();
    const recommendations = [];

    // Determine deficiencies based on malnutrition type
    let targetDeficiencies = [];

    switch (malnutritionType) {
        case 'SAM':
        case 'Severe Acute Malnutrition (SAM)':
            targetDeficiencies = ['calories', 'protein', 'iron', 'vitaminA'];
            break;
        case 'MAM':
        case 'Moderate Acute Malnutrition (MAM)':
        case 'Mild Acute Malnutrition (MAM)':
            targetDeficiencies = ['protein', 'iron', 'calories'];
            break;
        case 'stunting':
            targetDeficiencies = ['protein', 'calcium', 'iron'];
            break;
        case 'anemia':
            targetDeficiencies = ['iron', 'vitaminC', 'protein'];
            break;
        default:
            targetDeficiencies = ['general'];
    }

    // Get foods for each deficiency
    const foodSet = new Set();

    targetDeficiencies.forEach(deficiency => {
        const foods = DEFICIENCY_FOODS[deficiency] || [];
        foods.forEach(foodId => {
            const food = FOREST_PRODUCE_DATABASE[foodId];
            if (food) {
                // Check availability in district
                const isAvailable = food.availability.includes('all') ||
                    food.availability.includes(district.toLowerCase());

                // Check seasonal availability
                const isSeasonal = food.season.includes('all') ||
                    food.season.includes(currentSeason);

                if (isAvailable) {
                    foodSet.add({
                        ...food,
                        isCurrentlySeasonal: isSeasonal,
                        addressesDeficiency: deficiency,
                        priority: isSeasonal ? 1 : 2
                    });
                }
            }
        });
    });

    // Convert to array and sort by priority
    const foodArray = Array.from(foodSet);
    foodArray.sort((a, b) => a.priority - b.priority);

    // Take top 5 recommendations
    return foodArray.slice(0, 5);
};

// Get season for CAN recommendations
const getCurrentSeasonForCAN = () => {
    const month = new Date().getMonth();
    if (month >= 11 || month <= 1) return 'winter';
    if (month >= 2 && month <= 4) return 'summer';
    if (month >= 5 && month <= 8) return 'monsoon';
    return 'postMonsoon';
};

// Get all foods available in a district
export const getDistrictFoods = (district) => {
    return Object.values(FOREST_PRODUCE_DATABASE).filter(food =>
        food.availability.includes('all') ||
        food.availability.includes(district.toLowerCase())
    );
};

// Get seasonal foods
export const getSeasonalFoods = (season = null) => {
    const currentSeason = season || getCurrentSeasonForCAN();
    return Object.values(FOREST_PRODUCE_DATABASE).filter(food =>
        food.season.includes('all') || food.season.includes(currentSeason)
    );
};

// Generate feeding plan for a child
export const generateFeedingPlan = (malnutritionType, ageMonths, district) => {
    const recommendations = getCANRecommendations(malnutritionType, district);

    const plan = {
        child: {
            ageMonths,
            malnutritionType,
            district
        },
        dailyPlan: [],
        weeklyGoals: [],
        localFoods: recommendations,
        supplementation: []
    };

    // Age-specific feeding frequency
    if (ageMonths < 6) {
        plan.dailyPlan = [
            { time: 'Morning', food: 'Exclusive breastfeeding', foodMarathi: 'केवळ स्तनपान' },
            { time: 'Afternoon', food: 'Exclusive breastfeeding', foodMarathi: 'केवळ स्तनपान' },
            { time: 'Evening', food: 'Exclusive breastfeeding', foodMarathi: 'केवळ स्तनपान' }
        ];
    } else if (ageMonths < 12) {
        plan.dailyPlan = [
            { time: 'Morning', food: 'Breastfeed + Nachni porridge', foodMarathi: 'स्तनपान + नाचणी लापशी' },
            { time: 'Mid-morning', food: 'Mashed banana/sitaphal', foodMarathi: 'केळी/सिताफळ मॅश' },
            { time: 'Afternoon', food: 'Breastfeed + Dal-rice mash', foodMarathi: 'स्तनपान + डाळ-भात मॅश' },
            { time: 'Evening', food: 'Drumstick leaf soup', foodMarathi: 'शेवग्याच्या पानांचे सूप' },
            { time: 'Night', food: 'Breastfeed', foodMarathi: 'स्तनपान' }
        ];
    } else {
        plan.dailyPlan = [
            { time: 'Morning', food: 'Jowar bhakri + leafy vegetable', foodMarathi: 'ज्वारी भाकरी + पालेभाजी' },
            { time: 'Mid-morning', food: 'Nachni laddu/Amla', foodMarathi: 'नाचणी लाडू/आवळा' },
            { time: 'Afternoon', food: 'Rice + dal + drumstick', foodMarathi: 'भात + डाळ + शेवगा' },
            { time: 'Tea-time', food: 'Seasonal fruit', foodMarathi: 'हंगामी फळ' },
            { time: 'Evening', food: 'Jowar porridge with jaggery', foodMarathi: 'ज्वारी लापशी गुळासह' }
        ];
    }

    // Malnutrition-specific additions
    if (malnutritionType === 'SAM' || malnutritionType.includes('Severe')) {
        plan.supplementation = [
            { name: 'Ready-to-Use Therapeutic Food (RUTF)', nameMarathi: 'तयार चिकित्सक आहार' },
            { name: 'Iron-Folic Acid drops', nameMarathi: 'लोह-फॉलिक ऍसिड थेंब' },
            { name: 'Vitamin A supplementation', nameMarathi: 'व्हिटॅमिन ए पूरक' }
        ];
        plan.weeklyGoals = [
            'Weight gain of 5-10g/kg/day',
            'Daily weight monitoring',
            'Check for complications daily'
        ];
    } else if (malnutritionType === 'MAM' || malnutritionType.includes('Moderate') || malnutritionType.includes('Mild')) {
        plan.supplementation = [
            { name: 'Take-Home Ration (THR)', nameMarathi: 'घरी नेण्याचे राशन' },
            { name: 'Iron syrup', nameMarathi: 'लोह सिरप' }
        ];
        plan.weeklyGoals = [
            'Weekly weight monitoring',
            'Increase meal frequency',
            'Add extra oil/ghee to food'
        ];
    }

    return plan;
};

// Get food preparation instructions
export const getPreparationInstructions = (foodId) => {
    const food = FOREST_PRODUCE_DATABASE[foodId];
    if (!food) return null;

    return {
        name: food.name,
        nameMarathi: food.nameMarathi,
        preparation: food.preparation,
        preparationMarathi: food.preparationMarathi,
        nutrients: food.nutrients,
        nutritionalValue: food.nutritionalValue
    };
};

export default {
    FOREST_PRODUCE_DATABASE,
    getCANRecommendations,
    getDistrictFoods,
    getSeasonalFoods,
    generateFeedingPlan,
    getPreparationInstructions
};
