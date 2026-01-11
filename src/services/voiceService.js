// Marathi Voice Service - Voice-First Interface for Non-Literate Users
// Uses Web Speech API for voice recognition and synthesis

// Marathi language code
const MARATHI_LANG = 'mr-IN';
const HINDI_LANG = 'hi-IN'; // Fallback

// Voice UI state
let recognition = null;
let synthesis = null;
let isListening = false;
let currentCallback = null;

// Common Marathi phrases for the app
export const MARATHI_PHRASES = {
    // Greetings and Navigation
    welcome: 'स्वागत आहे! आरोग्य तपासणी प्रणालीमध्ये आपले स्वागत आहे.',
    welcomeTranslit: 'Swagat aahe! Aarogya tapasani pranali madhe aapale swagat aahe.',

    // Login & Auth
    login: 'लॉगिन करा',
    loginPrompt: 'कृपया आपला ईमेल आणि पासवर्ड सांगा',
    loginSuccess: 'लॉगिन यशस्वी झाले',
    loginFailed: 'लॉगिन अयशस्वी. कृपया पुन्हा प्रयत्न करा.',
    register: 'नवीन खाते तयार करा',
    forgotPassword: 'पासवर्ड विसरलात?',

    // Main Menu
    mainMenu: 'मुख्य मेनू',
    scanChild: 'मुलाची तपासणी करा',
    viewDashboard: 'डॅशबोर्ड पहा',
    viewReports: 'अहवाल पहा',
    settings: 'सेटिंग्ज',

    // Screening
    startScreening: 'तपासणी सुरू करा',
    takePhoto: 'फोटो काढा',
    photoTaken: 'फोटो काढला. विश्लेषण सुरू आहे.',
    analyzing: 'विश्लेषण सुरू आहे. कृपया थांबा.',

    // Results
    normal: 'सामान्य. मूल निरोगी दिसते.',
    mildMalnutrition: 'सौम्य कुपोषण आढळले. पाठपुरावा आवश्यक.',
    moderateMalnutrition: 'मध्यम कुपोषण आढळले. पूरक आहार सुरू करा.',
    severeMalnutrition: 'गंभीर कुपोषण! तात्काळ रुग्णालयात पाठवा.',

    // Child Information
    enterChildName: 'मुलाचे नाव सांगा',
    enterAge: 'वय सांगा',
    enterWeight: 'वजन सांगा',
    enterHeight: 'उंची सांगा',
    selectGender: 'मुलगा किंवा मुलगी निवडा',
    boy: 'मुलगा',
    girl: 'मुलगी',

    // Locations
    selectVillage: 'गाव निवडा',
    selectDistrict: 'जिल्हा निवडा',

    // Actions
    save: 'जतन करा',
    cancel: 'रद्द करा',
    next: 'पुढे',
    back: 'मागे',
    confirm: 'पुष्टी करा',
    retry: 'पुन्हा प्रयत्न करा',

    // Status Messages
    saved: 'माहिती जतन झाली',
    syncing: 'डेटा सिंक होत आहे',
    synced: 'डेटा सिंक झाला',
    offline: 'ऑफलाइन मोड. डेटा नंतर सिंक होईल.',
    error: 'त्रुटी आली. कृपया पुन्हा प्रयत्न करा.',

    // Instructions
    holdSteady: 'कृपया फोन स्थिर धरा',
    goodLighting: 'चांगल्या प्रकाशात फोटो काढा',
    faceFront: 'मुलाचा चेहरा समोर असू द्या',

    // Voice Commands
    voiceHelp: 'तुम्ही बोलून आज्ञा देऊ शकता. "तपासणी करा", "डॅशबोर्ड", किंवा "मदत" म्हणा.',
    listening: 'ऐकत आहे...',
    notUnderstood: 'समजले नाही. कृपया पुन्हा बोला.',
    voiceReady: 'बोला',

    // CAN Recommendations
    nutritionAdvice: 'पोषण सल्ला',
    localFoods: 'स्थानिक पदार्थ',
    forestProduce: 'वनोत्पादन',

    // Alerts
    malariaAlert: 'मलेरिया धोका जास्त आहे. ताप तपासा.',
    heatwaveAlert: 'उष्णता लाट. पाणी पिण्याचा सल्ला द्या.',

    // Help
    helpMessage: 'मदतीसाठी, कृपया आपल्या पर्यवेक्षकांशी संपर्क साधा.'
};

// Voice command mappings
export const VOICE_COMMANDS = {
    // Navigation commands
    'तपासणी': { action: 'navigate', target: '/scan' },
    'तपासणी करा': { action: 'navigate', target: '/scan' },
    'स्कॅन': { action: 'navigate', target: '/scan' },
    'डॅशबोर्ड': { action: 'navigate', target: '/dashboard' },
    'होम': { action: 'navigate', target: '/' },
    'मागे': { action: 'back' },
    'मुख्य': { action: 'navigate', target: '/' },
    'अहवाल': { action: 'navigate', target: '/reports' },
    'नकाशा': { action: 'navigate', target: '/vulnerability' },

    // Action commands
    'फोटो': { action: 'capture' },
    'फोटो काढा': { action: 'capture' },
    'जतन करा': { action: 'save' },
    'सेव्ह करा': { action: 'save' },
    'रद्द करा': { action: 'cancel' },
    'पुढे': { action: 'next' },
    'मागे जा': { action: 'back' },
    'हो': { action: 'confirm' },
    'नाही': { action: 'cancel' },

    // Help commands
    'मदत': { action: 'help' },
    'सहाय्य': { action: 'help' },

    // Quick responses
    'मुलगा': { action: 'input', value: 'male' },
    'मुलगी': { action: 'input', value: 'female' }
};

// Initialize speech recognition
export const initVoiceRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        console.warn('Speech recognition not supported');
        return null;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = MARATHI_LANG;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
        isListening = true;
        console.log('Voice recognition started');
    };

    recognition.onend = () => {
        isListening = false;
        console.log('Voice recognition ended');
    };

    recognition.onerror = (event) => {
        isListening = false;
        console.error('Voice recognition error:', event.error);
        if (currentCallback) {
            currentCallback({ error: event.error, transcript: null });
        }
    };

    recognition.onresult = (event) => {
        const results = event.results;
        const lastResult = results[results.length - 1];

        if (lastResult.isFinal) {
            const transcript = lastResult[0].transcript.trim();
            const confidence = lastResult[0].confidence;

            console.log('Recognized:', transcript, 'Confidence:', confidence);

            if (currentCallback) {
                currentCallback({
                    transcript,
                    confidence,
                    command: parseVoiceCommand(transcript),
                    error: null
                });
            }
        }
    };

    return recognition;
};

// Start listening for voice input
export const startListening = (callback) => {
    if (!recognition) {
        initVoiceRecognition();
    }

    if (!recognition) {
        callback({ error: 'Speech recognition not supported', transcript: null });
        return;
    }

    currentCallback = callback;

    try {
        recognition.start();
    } catch (error) {
        if (error.name === 'InvalidStateError') {
            // Already started, restart
            recognition.stop();
            setTimeout(() => recognition.start(), 100);
        } else {
            callback({ error: error.message, transcript: null });
        }
    }
};

// Stop listening
export const stopListening = () => {
    if (recognition && isListening) {
        recognition.stop();
    }
};

// Parse voice command from transcript
const parseVoiceCommand = (transcript) => {
    const normalizedText = transcript.toLowerCase().trim();

    // Check for exact matches first
    if (VOICE_COMMANDS[normalizedText]) {
        return VOICE_COMMANDS[normalizedText];
    }

    // Check for partial matches
    for (const [command, action] of Object.entries(VOICE_COMMANDS)) {
        if (normalizedText.includes(command.toLowerCase())) {
            return action;
        }
    }

    // Check for number inputs (age, weight, etc.)
    const numberMatch = normalizedText.match(/(\d+)/);
    if (numberMatch) {
        return { action: 'input', value: parseInt(numberMatch[1]) };
    }

    return null;
};

// Initialize speech synthesis
export const initSpeechSynthesis = () => {
    if (!('speechSynthesis' in window)) {
        console.warn('Speech synthesis not supported');
        return null;
    }

    synthesis = window.speechSynthesis;
    return synthesis;
};

// Speak text in Marathi
export const speak = (text, options = {}) => {
    return new Promise((resolve, reject) => {
        if (!synthesis) {
            initSpeechSynthesis();
        }

        if (!synthesis) {
            reject(new Error('Speech synthesis not supported'));
            return;
        }

        // Cancel any ongoing speech
        synthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = MARATHI_LANG;
        utterance.rate = options.rate || 0.9;
        utterance.pitch = options.pitch || 1;
        utterance.volume = options.volume || 1;

        // Try to find Marathi voice
        const voices = synthesis.getVoices();
        const marathiVoice = voices.find(v => v.lang.includes('mr')) ||
            voices.find(v => v.lang.includes('hi')) ||
            voices[0];

        if (marathiVoice) {
            utterance.voice = marathiVoice;
        }

        utterance.onend = () => resolve();
        utterance.onerror = (e) => reject(e);

        synthesis.speak(utterance);
    });
};

// Speak a predefined phrase
export const speakPhrase = (phraseKey, options = {}) => {
    const phrase = MARATHI_PHRASES[phraseKey];
    if (phrase) {
        return speak(phrase, options);
    }
    return Promise.reject(new Error('Phrase not found'));
};

// Get available Marathi voices
export const getMarathiVoices = () => {
    if (!synthesis) {
        initSpeechSynthesis();
    }

    if (!synthesis) return [];

    const voices = synthesis.getVoices();
    return voices.filter(v => v.lang.includes('mr') || v.lang.includes('hi'));
};

// Check if voice services are available
export const isVoiceSupported = () => {
    return {
        recognition: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
        synthesis: 'speechSynthesis' in window
    };
};

// Get listening status
export const getListeningStatus = () => isListening;

// Voice-guided form filling
export const voiceFormField = async (fieldName, fieldType = 'text') => {
    // Speak prompt
    await speakPhrase(`enter${fieldName}` || MARATHI_PHRASES.voiceReady);

    // Listen for response
    return new Promise((resolve) => {
        startListening((result) => {
            if (result.error) {
                resolve({ error: result.error, value: null });
            } else {
                let value = result.transcript;

                // Process based on field type
                if (fieldType === 'number') {
                    const num = parseInt(value.match(/\d+/)?.[0]);
                    value = isNaN(num) ? null : num;
                } else if (fieldType === 'gender') {
                    value = value.includes('मुलगा') || value.includes('mulga') ? 'male' :
                        value.includes('मुलगी') || value.includes('mulgi') ? 'female' : null;
                }

                resolve({ error: null, value });
            }
        });
    });
};

export default {
    MARATHI_PHRASES,
    VOICE_COMMANDS,
    initVoiceRecognition,
    startListening,
    stopListening,
    initSpeechSynthesis,
    speak,
    speakPhrase,
    getMarathiVoices,
    isVoiceSupported,
    getListeningStatus,
    voiceFormField
};
