export type Lang = 'en' | 'ne'

export const services = [
  {
    id: 'passport',
    category: 'Identity & travel',
    title: { en: 'Nepal e-Passport', ne: 'विद्युतीय राहदानी' },
    description: {
      en: 'Understand the application process, prepare your documents, and check your information before visiting the official portal.',
      ne: 'आधिकारिक पोर्टलमा जानुअघि आवेदन प्रक्रिया बुझ्नुहोस्, कागजात तयार गर्नुहोस् र आफ्नो विवरण जाँच गर्नुहोस्।'
    },
    status: 'pilot',
    source: 'https://nepalpassport.gov.np/'
  },
  {
    id: 'national-id',
    category: 'Identity',
    title: { en: 'National Identity Card', ne: 'राष्ट्रिय परिचयपत्र' },
    description: {
      en: 'A guided service space for understanding National Identity Card steps. Requirements are being researched.',
      ne: 'राष्ट्रिय परिचयपत्रसम्बन्धी चरण बुझ्न सहयोग गर्ने सेवा। आवश्यकताबारे अनुसन्धान भइरहेको छ।'
    },
    status: 'planned',
    source: 'https://donidcr.gov.np/'
  },
  {
    id: 'driving',
    category: 'Transport',
    title: { en: 'Driving Licence', ne: 'सवारी चालक अनुमतिपत्र' },
    description: {
      en: 'A future guide to application preparation and document checks.',
      ne: 'आवेदन तयारी र कागजात जाँचका लागि भविष्यमा उपलब्ध हुने मार्गदर्शन।'
    },
    status: 'planned',
    source: 'https://applydlnew.dotm.gov.np/'
  }
] as const

export const passportTypes = [
  { id: 'first', en: 'First issuance', ne: 'पहिलो पटक राहदानी' },
  { id: 'renewal', en: 'Renewal', ne: 'नवीकरण' },
  { id: 'lost', en: 'Lost passport replacement', ne: 'हराएको राहदानीको प्रतिस्थापन' },
  { id: 'damaged', en: 'Damaged passport replacement', ne: 'बिग्रिएको राहदानीको प्रतिस्थापन' },
  { id: 'correction', en: 'Personal details correction', ne: 'व्यक्तिगत विवरण सच्याउने' }
] as const

export const checklist = [
  { id: 'form', en: 'Completed online application form with barcode / QR code', ne: 'बारकोड / QR कोड भएको भरिएको अनलाइन आवेदन फाराम' },
  { id: 'citizenship', en: 'Original citizenship certificate or applicable minor identity document', ne: 'सक्कल नागरिकता प्रमाणपत्र वा लागू हुने नाबालक परिचयपत्र' },
  { id: 'old-passport', en: 'Existing passport, if this is a renewal or replacement', ne: 'नवीकरण वा प्रतिस्थापन भएमा पुरानो राहदानी' },
  { id: 'nid', en: 'National Identity Card details, where required', ne: 'आवश्यक पर्ने अवस्थामा राष्ट्रिय परिचयपत्रको विवरण' },
  { id: 'receipt', en: 'Payment receipt / voucher, as instructed by the official portal', ne: 'आधिकारिक पोर्टलले भनेअनुसार भुक्तानी रसिद / भौचर' }
] as const
