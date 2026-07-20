// Sarthak AI translations (English & Hindi)

export const TRANSLATIONS = {
  header: {
    title: { en: 'Sarthak AI', hi: 'सार्थक एआई' },
    tagline: { en: 'AI-Powered Scheme Advisor', hi: 'एआई-संचालित योजना सलाहकार' },
    aiStatus: { en: 'Sarthak AI', hi: 'सार्थक एआई' },
  },
  sidebar: {
    title: { en: '📁 Your Documents', hi: '📁 आपके दस्तावेज़' },
    selected: { en: 'Selected', hi: 'चयनित' },
    quickSelect: { en: 'Quick Select: Land Owner', hi: 'त्वरित चयन: भूमि स्वामी' },
    tip: { en: '💡 Select documents you already have', hi: '💡 उन दस्तावेजों का चयन करें जो आपके पास हैं' },
  },
  welcome: {
    greeting: { en: 'नमस्ते, Farmer 🌾', hi: 'नमस्ते, किसान 🌾' },
    subtitle: {
      en: 'Ask me about PM-KISAN, Fasal Bima, Kisan Credit Card, and 50+ government schemes in your language.',
      hi: 'मुझसे PM-KISAN, फसल बीमा, किसान क्रेडिट कार्ड और 50+ सरकारी योजनाओं के बारे में अपनी भाषा में पूछें।',
    },
    features: {
      eligibility: {
        title: { en: '🎯 Scheme Eligibility', hi: '🎯 योजना पात्रता' },
        desc: {
          en: 'Tell me your land size & caste to check eligibility instantly',
          hi: 'तुरंत पात्रता जांचने के लिए अपनी भूमि का आकार और जाति बताएं',
        },
      },
      documents: {
        title: { en: '📋 Document Guidance', hi: '📋 दस्तावेज़ मार्गदर्शन' },
        desc: {
          en: 'Know exactly what papers you need and where to get them',
          hi: 'जानें कि आपको कौन से कागजात चाहिए और उन्हें कहां से प्राप्त करें',
        },
      },
      map: {
        title: { en: '🗺️ Find Nearest Office', hi: '🗺️ निकटतम कार्यालय खोजें' },
        desc: {
          en: 'Locate your Tehsil, CSC, or Block office on a live map',
          hi: 'लाइव मैप पर अपनी तहसील, CSC, या ब्लॉक कार्यालय का पता लगाएं',
        },
      },
    },
    suggestions: {
      q1: { en: 'Am I eligible for PM-KISAN?', hi: 'क्या मैं PM-KISAN के लिए पात्र हूं?' },
      q2: { en: 'What documents do I need?', hi: 'मुझे किन दस्तावेजों की आवश्यकता है?' },
      q3: { en: 'Find nearby office', hi: 'आस-पास का कार्यालय खोजें' },
    },
  },
  input: {
    location: { en: '📍 Your location (village, district)...', hi: '📍 आपका स्थान (गांव, जिला)...' },
    placeholder: { en: 'Ask about any government scheme...', hi: 'किसी भी सरकारी योजना के बारे में पूछें...' },
    caption: { en: 'Powered by Claude AI • Your data is private', hi: 'Claude AI द्वारा संचालित • आपका डेटा निजी है' },
  },
  chat: {
    user: { en: 'You', hi: 'आप' },
    bot: { en: 'Sarthak AI', hi: 'सार्थक एआई' },
    loading: {
      t1: { en: 'Checking your eligibility...', hi: 'आपकी पात्रता जांच रहे हैं...' },
      t2: { en: 'Searching 50+ schemes...', hi: '50+ योजनाएं खोज रहे हैं...' },
      t3: { en: 'Preparing your guidance...', hi: 'आपका मार्गदर्शन तैयार कर रहे हैं...' },
    },
  },
  scheme: {
    eligible: { en: "✅ You're Eligible", hi: '✅ आप पात्र हैं' },
    apply: { en: 'Apply Now →', hi: 'अभी आवेदन करें →' },
    benefit: { en: 'Benefit', hi: 'लाभ' },
    reason: { en: 'Reason', hi: 'कारण' },
  },
  documents: {
    status: { en: '📋 Document Status', hi: '📋 दस्तावेज़ स्थिति' },
    have: { en: 'You Have', hi: 'आपके पास है' },
    missing: { en: 'Missing', hi: 'गुम' },
    onlineTitle: { en: '🌐 Get it Online', hi: '🌐 इसे ऑनलाइन प्राप्त करें' },
    offlineTitle: { en: '🏛️ Visit in Person', hi: '🏛️ व्यक्तिगत रूप से जाएँ' },
    openPortal: { en: 'Open Portal →', hi: 'पोर्टल खोलें →' },
    getDirections: { en: 'Get Directions →', hi: 'दिशा-निर्देश प्राप्त करें →' },
  },
  map: {
    title: { en: '📍 Nearest Government Offices', hi: '📍 निकटतम सरकारी कार्यालय' },
    liveMap: { en: 'Live Map', hi: 'लाइव मैप' },
  },
};

export const DOCUMENT_TYPES = [
  { id: 'aadhaar', name: { en: 'Aadhaar Card', hi: 'आधार कार्ड' } },
  { id: 'land', name: { en: 'Land Record', hi: 'भूमि रिकॉर्ड' } },
  { id: 'bank', name: { en: 'Bank Passbook', hi: 'बैंक पासबुक' } },
  { id: 'caste', name: { en: 'Caste Certificate', hi: 'जाति प्रमाण पत्र' } },
  { id: 'income', name: { en: 'Income Certificate', hi: 'आय प्रमाण पत्र' } },
  { id: 'farmer', name: { en: 'Farmer ID', hi: 'किसान आईडी' } },
  { id: 'soil', name: { en: 'Soil Health Card', hi: 'मृदा स्वास्थ्य कार्ड' } },
  { id: 'kcc', name: { en: 'Kisan Credit Card', hi: 'किसान क्रेडिट कार्ड' } },
  { id: 'ration', name: { en: 'Ration Card', hi: 'राशन कार्ड' } },
  { id: 'cropsowing', name: { en: 'Crop Sowing Certificate', hi: 'फसल बुवाई प्रमाण पत्र' } },
  { id: 'photo', name: { en: 'Passport Photo', hi: 'पासपोर्ट फोटो' } },
  { id: 'ageproof', name: { en: 'Age Proof', hi: 'आयु प्रमाण' } },
  { id: 'mobile', name: { en: 'Mobile Number', hi: 'मोबाइल नंबर' } },
  { id: 'organic', name: { en: 'Organic Farming Certificate', hi: 'जैविक खेती प्रमाण पत्र' } },
  { id: 'proposal', name: { en: 'Project Proposal', hi: 'परियोजना प्रस्ताव' } },
  { id: 'businessplan', name: { en: 'Business Plan', hi: 'व्यापार योजना' } },
  { id: 'pancard', name: { en: 'PAN Card', hi: 'पैन कार्ड' } },
  { id: 'projectreport', name: { en: 'Project Report', hi: 'परियोजना रिपोर्ट' } },
  { id: 'cropdetails', name: { en: 'Crop Details Form', hi: 'फसल विवरण फॉर्म' } },
  { id: 'buildingplan', name: { en: 'Building Plan', hi: 'भवन निर्माण योजना' } },
  { id: 'businessreg', name: { en: 'Business Registration', hi: 'व्यापार पंजीकरण' } },
  { id: 'communityres', name: { en: 'Community Resolution', hi: 'सामुदायिक प्रस्ताव' } },
  { id: 'electricity', name: { en: 'Electricity Bill', hi: 'बिजली बिल' } },
  { id: 'fporeg', name: { en: 'FPO Registration Certificate', hi: 'एफपीओ पंजीकरण प्रमाण पत्र' } },
  { id: 'fssai', name: { en: 'FSSAI License', hi: 'FSSAI लाइसेंस' } },
  { id: 'fisherman', name: { en: 'Fisherman Identity Card', hi: 'मछुआरा पहचान पत्र' } },
  { id: 'memberlist', name: { en: 'Member List', hi: 'सदस्य सूची' } },
  { id: 'projectdpr', name: { en: 'Project DPR', hi: 'प्रोजेक्ट डीपीआर' } },
  { id: 'watersource', name: { en: 'Water Source Proof', hi: 'जल स्रोत प्रमाण' } },
  { id: 'croploss', name: { en: 'Crop Loss Report', hi: 'फसल नुकसान रिपोर्ट' } },
  { id: 'disasterclaim', name: { en: 'Disaster Claim Form', hi: 'आपदा दावा प्रपत्र' } },
  { id: 'grampanchayat', name: { en: 'Gram Panchayat Certificate', hi: 'ग्राम पंचायत प्रमाण पत्र' } },
  { id: 'pattadar', name: { en: 'Pattadar Passbook', hi: 'पट्टादार पासबुक' } },
  { id: 'residence', name: { en: 'Residence Certificate', hi: 'निवास प्रमाण पत्र' } },
  { id: 'shgcard', name: { en: 'SHG Membership Card', hi: 'स्वयं सहायता समूह सदस्यता कार्ड' } },
];

export const QUICK_SELECT_PRESETS = {
  landowner: ['aadhaar', 'land', 'bank'],
};
