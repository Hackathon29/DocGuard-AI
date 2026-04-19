import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "app_name": "DocGuard AI",
      "landing_tagline": "Expose Forgeries. Protect Futures.",
    }
  },
  hi: {
    translation: {
      "app_name": "DocGuard AI",
      "landing_tagline": "फर्जीवाड़े को उजागर करें। भविष्य सुरक्षित करें।",
    }
  },
  ta: {
    translation: {
      "app_name": "DocGuard AI",
      "landing_tagline": "மோசடிகளை அம்பலப்படுத்துங்கள். எதிர்காலத்தை பாதுகாக்கவும்.",
    }
  },
  te: {
    translation: {
      "app_name": "DocGuard AI",
      "landing_tagline": "ఫోర్జరీలను బట్టబయలు చేయండి. భవిష్యత్తును రక్షించండి.",
    }
  },
  bn: {
    translation: {
      "app_name": "DocGuard AI",
      "landing_tagline": "জালিয়াতি উন্মোচন করুন। ভবিষ্যৎ রক্ষা করুন।",
    }
  }
};

const savedLang = localStorage.getItem('docguard_lang') || 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;