import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

export type SupportedLanguage = "en" | "hi" | "mr" | "ta" | "te" | "gu";

export const supportedLanguages: Array<{ code: SupportedLanguage; label: string }> = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "mr", label: "मराठी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "gu", label: "ગુજરાતી" },
];

interface Translations {
  [key: string]: string | Translations | unknown;
}

interface I18nContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
  tx: <T = unknown>(key: string) => T;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

const isSupportedLanguage = (value: string | null): value is SupportedLanguage => {
  return supportedLanguages.some((lang) => lang.code === value);
};

const resources: Record<SupportedLanguage, Translations> = {
  en: {
    navbar: {
      brand: "AgriWatch",
      links: {
        dashboard: "Dashboard",
        fieldImages: "Field Images",
        alerts: "Alerts",
        reports: "Reports",
      },
      languageLabel: "Language",
    },
    hero: {
      badge: "AI-Powered Precision Agriculture",
      headlineLine1: "Monitor Your Crops",
      headlineLine2: "Maximize Your Yield",
      description:
        "Advanced multispectral imaging and AI analytics to detect crop health issues, soil conditions, and pest risks before they impact your harvest.",
      ctaStart: "Start Monitoring",
      ctaWatch: "Watch Demo",
      features: {
        rtMonitoring: { title: "Real-time Monitoring", description: "24/7 crop health tracking" },
        pestDetection: { title: "Pest Detection", description: "Early warning system" },
        yieldPrediction: { title: "Yield Prediction", description: "AI-powered forecasting" },
      },
      video: {
        title: "AgriWatch Demo",
        description:
          "See how our AI-powered precision agriculture platform monitors crop health, detects pests, and maximizes yields through advanced multispectral imaging.",
        fallback: "Your browser does not support the video tag.",
      },
    },
    featureSection: {
      headerTitle: "Advanced Agricultural Intelligence",
      headerSubtitle:
        "Combining cutting-edge imaging technology with AI to transform how you monitor and manage your crops",
      main: {
        imaging: {
          title: "Hyperspectral Imaging",
          description:
            "Capture invisible crop stress signals with advanced multispectral and hyperspectral imaging technology.",
          stats: "10x more data than RGB cameras",
        },
        iot: {
          title: "IoT Sensor Integration",
          description:
            "Real-time soil moisture, temperature, humidity, and nutrient monitoring across your fields.",
          stats: "500+ sensor types supported",
        },
        aiPest: {
          title: "AI Pest Detection",
          description:
            "Early identification of pest infestations and disease outbreaks using deep learning models.",
          stats: "95% detection accuracy",
        },
        analyticsPill: "Advanced Analytics",
      },
      capabilitiesHeader: "Platform Capabilities",
      capabilities: {
        spectral: { title: "Spectral Analysis", description: "NDVI, EVI, and custom vegetation indices" },
        deepLearning: { title: "Deep Learning", description: "CNN & LSTM models for pattern recognition" },
        satellite: { title: "Satellite Integration", description: "Sentinel-2 and Landsat data fusion" },
        cloud: { title: "Cloud Processing", description: "Scalable analysis of large datasets" },
        mobile: { title: "Mobile Alerts", description: "Real-time notifications on field conditions" },
        support: { title: "Expert Support", description: "Agronomist insights and recommendations" },
      },
    },
    stats: {
      headerTitle: "Proven Results That Matter",
      headerSubtitle: "Join thousands of farmers who are already transforming their agricultural practices",
      cards: {
        yieldIncrease: { value: "35%", label: "Average Yield Increase", description: "Farmers using our platform" },
        activeFarmers: { value: "10,000+", label: "Active Farmers", description: "Across 50 countries" },
        acres: { value: "2.5M", label: "Acres Monitored", description: "Real-time tracking" },
        accuracy: { value: "98%", label: "Accuracy Rate", description: "In pest detection" },
      },
    },
    cta: {
      title: "Ready to Transform Your Farm?",
      subtitle:
        "Start monitoring your crops with AI-powered precision agriculture today. See results in your first harvest.",
      benefits: [
        "14-day free trial",
        "No credit card required",
        "Full platform access",
        "Expert onboarding support",
      ],
      primary: "Get Started Free",
      footer: "Join 10,000+ farmers already using AgriWatch AI",
    },
    pages: {
      dashboard: {
        title: "Farm Overview Dashboard",
        subtitlePrefix: "Last updated:",
        staticHint: "Showing static data • Use Refresh to fetch live predictions",
        refresh: "Refresh",
        exportReport: "Export Report",
      },
      alerts: {
        title: "Alert Center",
        subtitle: "Monitor and manage all farm alerts in real-time",
      },
      reports: {
        title: "Reports & Analytics",
        subtitle: "Comprehensive insights and analysis of your farm operations",
      },
      fieldMap: {
        searchPlaceholder: "Search fields by name or crop type...",
        addFarmLocation: "Add Farm Location",
        search: "Search",
      },
    },
  },
  hi: {
    navbar: {
      brand: "AgriWatch",
      links: {
        dashboard: "डैशबोर्ड",
        fieldImages: "फील्ड इमेजेस",
        alerts: "चेतावनी",
        reports: "रिपोर्ट्स",
      },
      languageLabel: "भाषा",
    },
    hero: {
      badge: "एआई-संचालित सटीक कृषि",
      headlineLine1: "अपनी फसलों की निगरानी करें",
      headlineLine2: "उपज को अधिकतम करें",
      description:
        "उन्नत मल्टीस्पेक्ट्रल इमेजिंग और एआई एनालिटिक्स से फसल स्वास्थ्य, मिट्टी की स्थिति और कीट जोखिमों का पता लगाएँ, इससे पहले कि वे आपकी फसल को प्रभावित करें।",
      ctaStart: "निगरानी शुरू करें",
      ctaWatch: "डेमो देखें",
      features: {
        rtMonitoring: { title: "रीयल-टाइम मॉनिटरिंग", description: "24/7 फसल स्वास्थ्य ट्रैकिंग" },
        pestDetection: { title: "कीट पहचान", description: "प्रारंभिक चेतावनी प्रणाली" },
        yieldPrediction: { title: "उपज पूर्वानुमान", description: "एआई-समर्थित पूर्वानुमान" },
      },
      video: {
        title: "AgriWatch डेमो",
        description:
          "देखें कि हमारा एआई-संचालित सटीक कृषि प्लेटफॉर्म कैसे फसल स्वास्थ्य की निगरानी करता है, कीटों का पता लगाता है और उन्नत मल्टीस्पेक्ट्रल इमेजिंग के माध्यम से उपज को अधिकतम करता है।",
        fallback: "आपका ब्राउज़र वीडियो टैग का समर्थन नहीं करता।",
      },
    },
    featureSection: {
      headerTitle: "उन्नत कृषि बुद्धिमत्ता",
      headerSubtitle:
        "एआई के साथ अत्याधुनिक इमेजिंग तकनीक को मिलाकर आप अपनी फसलों की निगरानी और प्रबंधन कैसे करते हैं, इसे बदलें",
      main: {
        imaging: {
          title: "हाइपरस्पेक्ट्रल इमेजिंग",
          description:
            "उन्नत मल्टीस्पेक्ट्रल और हाइपरस्पेक्ट्रल इमेजिंग तकनीक के साथ अदृश्य फसल तनाव संकेतों को कैप्चर करें।",
          stats: "RGB कैमरों की तुलना में 10x अधिक डेटा",
        },
        iot: {
          title: "IoT सेंसर इंटीग्रेशन",
          description:
            "आपके खेतों में रीयल-टाइम मिट्टी नमी, तापमान, आर्द्रता और पोषक तत्वों की निगरानी।",
          stats: "500+ सेंसर प्रकार समर्थित",
        },
        aiPest: {
          title: "एआई कीट पहचान",
          description:
            "डीप लर्निंग मॉडल का उपयोग करके कीट संक्रमण और रोग प्रकोप की प्रारंभिक पहचान।",
          stats: "95% पहचान सटीकता",
        },
        analyticsPill: "उन्नत विश्लेषण",
      },
      capabilitiesHeader: "प्लेटफ़ॉर्म क्षमताएँ",
      capabilities: {
        spectral: { title: "स्पेक्ट्रल विश्लेषण", description: "NDVI, EVI, और कस्टम वेजिटेशन इंडाइसेस" },
        deepLearning: { title: "डीप लर्निंग", description: "पैटर्न रिकग्निशन के लिए CNN और LSTM मॉडल" },
        satellite: { title: "उपग्रह एकीकरण", description: "Sentinel-2 और Landsat डेटा फ्यूज़न" },
        cloud: { title: "क्लाउड प्रोसेसिंग", description: "बड़े डेटा सेट का स्केलेबल विश्लेषण" },
        mobile: { title: "मोबाइल अलर्ट", description: "फील्ड की स्थितियों पर रीयल-टाइम सूचनाएँ" },
        support: { title: "विशेषज्ञ सहायता", description: "कृषि वैज्ञानिकों की अंतर्दृष्टि और सिफारिशें" },
      },
    },
    stats: {
      headerTitle: "प्रमाणित परिणाम जो मायने रखते हैं",
      headerSubtitle: "हजारों किसानों में शामिल हों जो पहले से ही अपनी कृषि प्रथाओं को बदल रहे हैं",
      cards: {
        yieldIncrease: { value: "35%", label: "औसत उपज वृद्धि", description: "हमारे प्लेटफ़ॉर्म का उपयोग करने वाले किसान" },
        activeFarmers: { value: "10,000+", label: "सक्रिय किसान", description: "50 देशों में" },
        acres: { value: "2.5M", label: "निगरानी किए गए एकड़", description: "रीयल-टाइम ट्रैकिंग" },
        accuracy: { value: "98%", label: "सटीकता दर", description: "कीट पहचान में" },
      },
    },
    cta: {
      title: "क्या आप अपने खेत को बदलने के लिए तैयार हैं?",
      subtitle:
        "आज ही एआई-संचालित सटीक कृषि के साथ अपनी फसलों की निगरानी शुरू करें। अपने पहले ही सीजन में परिणाम देखें।",
      benefits: [
        "14-दिन का मुफ्त ट्रायल",
        "क्रेडिट कार्ड की आवश्यकता नहीं",
        "पूरे प्लेटफ़ॉर्म तक पहुँच",
        "विशेषज्ञ ऑनबोर्डिंग सहायता",
      ],
      primary: "फ्री में शुरू करें",
      footer: "10,000+ किसान पहले से ही AgriWatch AI का उपयोग कर रहे हैं",
    },
    pages: {
      dashboard: {
        title: "फार्म ओवरव्यू डैशबोर्ड",
        subtitlePrefix: "आखिरी अपडेट:",
        staticHint: "स्थिर डेटा दिखाया जा रहा है • लाइव भविष्यवाणी के लिए रिफ्रेश करें",
        refresh: "रिफ्रेश",
        exportReport: "रिपोर्ट निर्यात करें",
      },
      alerts: {
        title: "अलर्ट सेंटर",
        subtitle: "सभी फार्म अलर्ट को रीयल-टाइम में मॉनिटर और मैनेज करें",
      },
      reports: {
        title: "रिपोर्ट्स और एनालिटिक्स",
        subtitle: "आपके फार्म संचालन की व्यापक जानकारी और विश्लेषण",
      },
      fieldMap: {
        searchPlaceholder: "नाम या फसल प्रकार से खेत खोजें...",
        addFarmLocation: "फार्म लोकेशन जोड़ें",
        search: "खोजें",
      },
    },
  },
  ta: {
    navbar: {
      brand: "AgriWatch",
      links: {
        dashboard: "டாஷ்போர்டு",
        fieldImages: "பயிர் படங்கள்",
        alerts: "எச்சரிக்கைகள்",
        reports: "அறிக்கைகள்",
      },
      languageLabel: "மொழி",
    },
    hero: {
      badge: "ஏஐ சார்ந்த துல்லிய வேளாண்மை",
      headlineLine1: "உங்கள் பயிர்களை கண்காணிக்கவும்",
      headlineLine2: "உற்பத்தியை அதிகரிக்கவும்",
      description:
        "முன்னேற்றமான மல்டிஸ்பெக்ட்ரல் படமெடுப்பும் ஏஐ பகுப்பாய்வும் மூலம் பயிர் ஆரோக்கியம், மண் நிலை மற்றும் பூச்சி அபாயங்களை பாதிப்பதற்கு முன் கண்டறியுங்கள்.",
      ctaStart: "கண்காணிப்பை தொடங்கவும்",
      ctaWatch: "டெமோ பார்க்க",
      features: {
        rtMonitoring: { title: "உடனடி கண்காணிப்பு", description: "24/7 பயிர் ஆரோக்கிய கண்காணிப்பு" },
        pestDetection: { title: "பூச்சி கண்டறிதல்", description: "ஆரம்ப எச்சரிக்கை அமைப்பு" },
        yieldPrediction: { title: "விளைச்சல் கணிப்பு", description: "ஏஐ மூலம் முன்னறிவிப்பு" },
      },
      video: {
        title: "AgriWatch டெமோ",
        description:
          "எங்கள் ஏஐ சார்ந்த துல்லிய வேளாண்மை தளம் எவ்வாறு பயிர் ஆரோக்கியத்தை கண்காணிக்கிறது, பூச்சிகளை கண்டறிகிறது மற்றும் முன்னேற்றமான மல்டிஸ்பெக்ட்ரல் படமெடுப்பு மூலம் உற்பத்தியை அதிகரிக்கிறது என்பதைப் பாருங்கள்.",
        fallback: "உங்கள் உலாவி வீடியோ குறிச்சொல்லை ஆதரிக்கவில்லை.",
      },
    },
    featureSection: {
      headerTitle: "மேம்பட்ட வேளாண் நுண்ணறிவு",
      headerSubtitle:
        "நவீன படமெடுப்பு தொழில்நுட்பத்தை ஏஐ உடன் இணைத்து, உங்கள் பயிர்களை நீங்கள் கண்காணிக்கும் மற்றும் நிர்வகிக்கும் முறையை மாற்றுங்கள்",
      main: {
        imaging: {
          title: "ஹைப்பர்ஸ்பெக்ட்ரல் படமெடுப்பு",
          description:
            "முன்னேற்றமான மல்டிஸ்பெக்ட்ரல் மற்றும் ஹைப்பர்ஸ்பெக்ட்ரல் படமெடுப்பு தொழில்நுட்பத்தால் மறைந்திருக்கும் பயிர் அழுத்த சிக்னல்களைப் பதிவு செய்யுங்கள்.",
          stats: "RGB கேமராக்களைக் காட்டிலும் 10 மடங்கு அதிக தரவு",
        },
        iot: {
          title: "IoT உணரிகள் ஒருங்கிணைப்பு",
          description:
            "உங்கள் வயல்களிலேயே மண் ஈரப்பதம், வெப்பநிலை, ஈரத்தன்மை மற்றும் சத்துக்களை உடனுக்குடன் கண்காணிப்பு.",
          stats: "500+ உணரிப் வகைகள் ஆதரவு",
        },
        aiPest: {
          title: "ஏஐ பூச்சி கண்டறிதல்",
          description:
            "ஆழ்ந்த கற்றல் மாதிரிகளைப் பயன்படுத்தி பூச்சி தொற்று மற்றும் நோய் பரவலின் ஆரம்ப அறிகுறிகளை கண்டறிதல்.",
          stats: "95% கண்டறிதல் துல்லியம்",
        },
        analyticsPill: "மேம்பட்ட பகுப்பாய்வு",
      },
      capabilitiesHeader: "தள திறன்கள்",
      capabilities: {
        spectral: { title: "ஸ்பெக்ட்ரல் பகுப்பாய்வு", description: "NDVI, EVI, மற்றும் தனிப்பயன் தாவரக் குறியீடுகள்" },
        deepLearning: { title: "டீப் லெர்னிங்", description: "முறை கண்டறிதலுக்கான CNN & LSTM மாதிரிகள்" },
        satellite: { title: "சாட்டலைட் ஒருங்கிணைப்பு", description: "Sentinel-2 மற்றும் Landsat தரவு இணைப்பு" },
        cloud: { title: "கிளவுட் செயலாக்கம்", description: "பெரிய தரவுக் குழுக்களின் அளவுபடுத்தக்கூடிய பகுப்பாய்வு" },
        mobile: { title: "மொபைல் அலெர்ட்கள்", description: "வயல்வெளி நிலைமை குறித்து உடனடி அறிவிப்புகள்" },
        support: { title: "நிபுணர் ஆதரவு", description: "அக்ரோனமிஸ்ட் பார்வைகள் மற்றும் பரிந்துரைகள்" },
      },
    },
    stats: {
      headerTitle: "பொருட்படுத்தும் நிரூபிக்கப்பட்ட முடிவுகள்",
      headerSubtitle: "தங்களின் வேளாண்மை நடைமுறைகளை மாற்றி வரும் ஆயிரக்கணக்கான விவசாயிகளுடன் சேருங்கள்",
      cards: {
        yieldIncrease: { value: "35%", label: "சராசரி விளைச்சல் அதிகரிப்பு", description: "எங்கள் தளத்தைப் பயன்படுத்தும் விவசாயிகள்" },
        activeFarmers: { value: "10,000+", label: "செயலில் உள்ள விவசாயிகள்", description: "50 நாடுகளுக்கு அப்பால்" },
        acres: { value: "2.5M", label: "மேற்பார்வையிடப்பட்ட ஏக்கர்கள்", description: "உடனடி கண்காணிப்பு" },
        accuracy: { value: "98%", label: "துல்லிய விகிதம்", description: "பூச்சி கண்டறிதலில்" },
      },
    },
    cta: {
      title: "உங்கள் பண்ணையை மாற்றத் தயாரா?",
      subtitle:
        "இன்று ஏஐ சார்ந்த துல்லிய வேளாண்மையுடன் உங்கள் பயிர்களை கண்காணிக்கத் தொடங்குங்கள். உங்கள் முதல் அறுவடையிலேயே முடிவுகளை காணுங்கள்.",
      benefits: [
        "14 நாள் இலவச முயற்சி",
        "கிரெடிட் கார்டு தேவையில்லை",
        "முழு தள அணுகல்",
        "நிபுணர் ஒன்போர்டிங் உதவி",
      ],
      primary: "இலவசமாக தொடங்குங்கள்",
      footer: "AgriWatch AI-யை ஏற்கனவே பயன்படுத்தும் 10,000+ விவசாயிகள்",
    },
    pages: {
      dashboard: {
        title: "பண்ணை பார்வை டாஷ்போர்டு",
        subtitlePrefix: "கடைசியாக புதுப்பிக்கப்பட்டது:",
        staticHint: "நிலையான தரவு காட்டப்படுகிறது • புதிய கணிப்புகளுக்கு Refresh பயன்படுத்தவும்",
        refresh: "புதுப்பிக்கவும்",
        exportReport: "அறிக்கையை ஏற்றுமதி செய்",
      },
      alerts: {
        title: "எச்சரிக்கை மையம்",
        subtitle: "அனைத்து பண்ணை எச்சரிக்கைகளையும் நேரடியாக கண்காணித்து நிர்வகிக்கவும்",
      },
      reports: {
        title: "அறிக்கைகள் மற்றும் பகுப்பாய்வு",
        subtitle: "உங்கள் பண்ணை செயல்பாடுகள் குறித்த விரிவான பார்வைகள் மற்றும் பகுப்பாய்வு",
      },
      fieldMap: {
        searchPlaceholder: "பெயர் அல்லது பயிர் வகையால் வயலை தேடுங்கள்...",
        addFarmLocation: "பண்ணை இடத்தை சேர்",
        search: "தேடல்",
      },
    },
  },
  mr: {
    navbar: {
      brand: "AgriWatch",
      links: {
        dashboard: "डॅशबोर्ड",
        fieldImages: "शेती प्रतिमा",
        alerts: "इशारे",
        reports: "अहवाल",
      },
      languageLabel: "भाषा",
    },
    pages: {
      dashboard: {
        title: "शेती आढावा डॅशबोर्ड",
        subtitlePrefix: "शेवटचा अपडेट:",
        staticHint: "स्थिर डेटा दाखवला जात आहे • नवीन अंदाजासाठी Refresh वापरा",
        refresh: "रिफ्रेश",
        exportReport: "अहवाल निर्यात करा",
      },
      alerts: {
        title: "इशारा केंद्र",
        subtitle: "सर्व शेती इशारे रिअल-टाइममध्ये पाहा आणि व्यवस्थापित करा",
      },
      reports: {
        title: "अहवाल आणि विश्लेषण",
        subtitle: "तुमच्या शेती कामकाजाचे सविस्तर विश्लेषण आणि माहिती",
      },
      fieldMap: {
        searchPlaceholder: "शेताचे नाव किंवा पिकाचा प्रकार शोधा...",
        addFarmLocation: "शेती स्थान जोडा",
        search: "शोधा",
      },
    },
  },
  te: {
    navbar: {
      brand: "AgriWatch",
      links: {
        dashboard: "డ్యాష్‌బోర్డ్",
        fieldImages: "ఫీల్డ్ చిత్రాలు",
        alerts: "హెచ్చరికలు",
        reports: "రిపోర్టులు",
      },
      languageLabel: "భాష",
    },
  },
  gu: {
    navbar: {
      brand: "AgriWatch",
      links: {
        dashboard: "ડેશબોર્ડ",
        fieldImages: "ફીલ્ડ છબીઓ",
        alerts: "ચેતવણીઓ",
        reports: "રિપોર્ટ્સ",
      },
      languageLabel: "ભાષા",
    },
  },
};

function getNestedValue(translations: Translations, keyPath: string[]): unknown {
  let current: unknown = translations;
  for (const segment of keyPath) {
    if (typeof current === "string") return undefined;
    const next = (current as Translations)[segment];
    current = next;
    if (current === undefined) return undefined;
  }
  return current;
}

function getNestedTranslation(translations: Translations, keyPath: string[]): string | undefined {
  const value = getNestedValue(translations, keyPath);
  return typeof value === "string" ? value : undefined;
}

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem("app_language");
    return isSupportedLanguage(saved) ? saved : "en";
  });

  const setLanguage = (lang: SupportedLanguage) => {
    const nextLanguage = isSupportedLanguage(lang) ? lang : "en";
    setLanguageState(nextLanguage);
    localStorage.setItem("app_language", nextLanguage);
    const html = document.documentElement;
    html.setAttribute("lang", nextLanguage);
  };

  useEffect(() => {
    document.documentElement.setAttribute("lang", language);
  }, [language]);

  const t = useMemo(() => {
    return (key: string) => {
      const segments = key.split(".");
      const value = getNestedTranslation(resources[language], segments);
      if (value) return value;
      const fallback = getNestedTranslation(resources.en, segments);
      return fallback || key;
    };
  }, [language]);

  const tx = useMemo(() => {
    return <T = unknown>(key: string) => {
      const segments = key.split(".");
      const value = getNestedValue(resources[language], segments) as T | undefined;
      if (value !== undefined) return value as T;
      const fallback = getNestedValue(resources.en, segments) as T | undefined;
      return (fallback as T) ?? (undefined as T);
    };
  }, [language]);

  const value: I18nContextValue = { language, setLanguage, t, tx };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}; 