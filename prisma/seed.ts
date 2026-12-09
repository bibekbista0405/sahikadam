// SahiKadam seed script.
// Run with: bun run prisma/seed.ts  (or via `npm run db:seed`).
// Populates: 10 service categories, 5 services with full knowledge base,
// 5 government portals, 8 form field rules, 6 validation rules, 1 admin user.

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding SahiKadam database…')

  // ---------- Service categories (10) ----------
  const categories = [
    { slug: 'passport', nameEn: 'Passport', nameNe: 'राहदानी', displayOrder: 1 },
    { slug: 'identity', nameEn: 'Identity', nameNe: 'परिचय', displayOrder: 2 },
    { slug: 'citizenship', nameEn: 'Citizenship', nameNe: 'नागरिकता', displayOrder: 3 },
    { slug: 'transport', nameEn: 'Transport', nameNe: 'यातायात', displayOrder: 4 },
    { slug: 'tax', nameEn: 'Tax', nameNe: 'कर', displayOrder: 5 },
    { slug: 'business', nameEn: 'Business', nameNe: 'व्यवसाय', displayOrder: 6 },
    { slug: 'land', nameEn: 'Land', nameNe: 'जग्गा', displayOrder: 7 },
    { slug: 'education', nameEn: 'Education', nameNe: 'शिक्षा', displayOrder: 8 },
    { slug: 'social', nameEn: 'Social security', nameNe: 'सामाजिक सुरक्षा', displayOrder: 9 },
    { slug: 'labour', nameEn: 'Labour & employment', nameNe: 'श्रम तथा रोजगार', displayOrder: 10 },
  ]

  for (const c of categories) {
    await prisma.serviceCategory.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    })
  }

  // ---------- Services (5) with full knowledge base ----------
  const passportCat = await prisma.serviceCategory.findUniqueOrThrow({ where: { slug: 'passport' } })
  const identityCat = await prisma.serviceCategory.findUniqueOrThrow({ where: { slug: 'identity' } })
  const citizenshipCat = await prisma.serviceCategory.findUniqueOrThrow({ where: { slug: 'citizenship' } })
  const transportCat = await prisma.serviceCategory.findUniqueOrThrow({ where: { slug: 'transport' } })
  const taxCat = await prisma.serviceCategory.findUniqueOrThrow({ where: { slug: 'tax' } })

  const services = [
    {
      id: 'passport',
      categoryId: passportCat.id,
      titleEn: 'Nepal e-Passport',
      titleNe: 'नेपाल विद्युतीय राहदानी',
      descriptionEn:
        'Ordinary machine-readable e-Passport issued by the Department of Passports. Understand the process, prepare documents, and verify your details before visiting the official portal.',
      descriptionNe:
        'राहदानी विभागले जारी गर्ने सामान्य मेसिनले पढ्न सक्ने विद्युतीय राहदानी। आधिकारिक पोर्टलमा जानुअघि प्रक्रिया बुझ्नुहोस्, कागजात तयार गर्नुहोस् र विवरण जाँच्नुहोस्।',
      status: 'published',
      departmentEn: 'Department of Passports',
      departmentNe: 'राहदानी विभाग',
      officialUrl: 'https://nepalpassport.gov.np/',
      verificationStatus: 'needs_verification',
      requiredDocsEn: JSON.stringify([
        { name: 'Citizenship certificate', description: 'Original Nepali citizenship certificate.' },
        { name: 'Existing passport', description: 'Required for renewal or replacement.' },
        { name: 'Passport-size photos', description: 'As per official photo specification.' },
        { name: 'Payment receipt', description: 'Receipt of the passport fee paid as instructed.' },
      ]),
      requiredDocsNe: JSON.stringify([
        { name: 'नागरिकता प्रमाणपत्र', description: 'सक्कल नेपाली नागरिकता प्रमाणपत्र।' },
        { name: 'पुरानो राहदानी', description: 'नवीकरण वा प्रतिस्थापनका लागि चाहिन्छ।' },
        { name: 'राहदानी आकारको फोटो', description: 'आधिकारिक फोटो विशेषता अनुसार।' },
        { name: 'भुक्तानी रसिद', description: 'निर्देश अनुसार तिरेको राहदानी शुल्कको रसिद।' },
      ]),
      eligibilityEn:
        'Nepali citizen with a valid citizenship certificate. Minors require parental documents.',
      eligibilityNe:
        'हाल भएको नागरिकता प्रमाणपत्र भएको नेपाली नागरिक। नाबालकलाई अभिभावकको कागजात चाहिन्छ।',
      feesEn:
        'Ordinary passport: NPR 5,000 (adult), NPR 4,000 (minor). Additional charges may apply for urgent processing.',
      feesNe:
        'सामान्य राहदानी: रु. ५,००० (वयस्क), रु. ४,००० (नाबालक)। अत्यावश्यक प्रशोधनका लागि थप शुल्क लाग्न सक्छ।',
      processStepsEn: JSON.stringify([
        'Fill in the online application on the official portal.',
        'Book an appointment at the passport office.',
        'Visit the office for biometric capture (photo, fingerprints).',
        'Pay the passport fee as instructed.',
        'Collect the passport on the given date at the office or via delivery.',
      ]),
      processStepsNe: JSON.stringify([
        'आधिकारिक पोर्टलमा अनलाइन आवेदन भर्नुहोस्।',
        'राहदानी कार्यालयमा अपोइन्टमेन्ट बुक गर्नुहोस्।',
        'बायोमेट्रिक (फोटो, औँलाछाप) का लागि कार्यालय जानुहोस्।',
        'निर्देश अनुसार राहदानी शुल्क तिर्नुहोस्।',
        'तोकिएको मितिमा कार्यालयबाट वा डेलिभरी मार्फत राहदानी बुझिलिनुहोस्।',
      ]),
      processingTimeEn: '30–45 days for ordinary applications.',
      processingTimeNe: 'सामान्य आवेदनका लागि ३०–४५ दिन।',
      lastVerifiedAt: new Date('2025-01-15'),
    },
    {
      id: 'national-id',
      categoryId: identityCat.id,
      titleEn: 'National Identity Card',
      titleNe: 'राष्ट्रिय परिचयपत्र',
      descriptionEn:
        'Biometric national identity card issued by the Department of National ID and Civil Registration.',
      descriptionNe:
        'राष्ट्रिय परिचयपत्र तथा नागरिक दर्ता विभागले जारी गर्ने बायोमेट्रिक राष्ट्रिय परिचयपत्र।',
      status: 'published',
      departmentEn: 'Department of National ID and Civil Registration',
      departmentNe: 'राष्ट्रिय परिचयपत्र तथा नागरिक दर्ता विभाग',
      officialUrl: 'https://donidcr.gov.np/',
      verificationStatus: 'needs_verification',
      requiredDocsEn: JSON.stringify([
        { name: 'Citizenship certificate', description: 'Original Nepali citizenship certificate.' },
        { name: 'Photo', description: 'Photo captured at the enrollment center.' },
      ]),
      requiredDocsNe: JSON.stringify([
        { name: 'नागरिकता प्रमाणपत्र', description: 'सक्कल नेपाली नागरिकता प्रमाणपत्र।' },
        { name: 'फोटो', description: 'दर्ता केन्द्रमा खिचिने फोटो।' },
      ]),
      eligibilityEn: 'Nepali citizen aged 16 years or above with a valid citizenship certificate.',
      eligibilityNe: '१६ वर्ष वा सोभन्दा माथिको नागरिकता प्रमाणपत्र भएको नेपाली नागरिक।',
      feesEn: 'Free for first issuance.',
      feesNe: 'पहिलो पटक निःशुल्क।',
      processStepsEn: JSON.stringify([
        'Complete online registration on the official portal.',
        'Visit the biometric enrollment center.',
        'Provide fingerprints, iris scan and photo.',
        'Collect the National Identity Card after notification.',
      ]),
      processStepsNe: JSON.stringify([
        'आधिकारिक पोर्टलमा अनलाइन दर्ता पूरा गर्नुहोस्।',
        'बायोमेट्रिक दर्ता केन्द्रमा जानुहोस्।',
        'औँलाछाप, आँखाको स्क्यान र फोटो दिनुहोस्।',
        'सूचना पाएपछि राष्ट्रिय परिचयपत्र बुझिलिनुहोस्।',
      ]),
      processingTimeEn: 'Usually 60–90 days after enrollment.',
      processingTimeNe: 'दर्ता पछि सामान्यतया ६०–९० दिन।',
      lastVerifiedAt: new Date('2025-01-10'),
    },
    {
      id: 'driving-licence',
      categoryId: transportCat.id,
      titleEn: 'Driving Licence',
      titleNe: 'सवारी चालक अनुमतिपत्र',
      descriptionEn:
        'Driving licence issued by the Department of Transport Management. Understand the written and trial exam process.',
      descriptionNe:
        'यातायात व्यवस्था विभागले जारी गर्ने सवारी चालक अनुमतिपत्र। लिखित र ट्रायल परीक्षा प्रक्रिया बुझ्नुहोस्।',
      status: 'published',
      departmentEn: 'Department of Transport Management',
      departmentNe: 'यातायात व्यवस्था विभाग',
      officialUrl: 'https://applydlnew.dotm.gov.np/',
      verificationStatus: 'needs_verification',
      requiredDocsEn: JSON.stringify([
        { name: 'Citizenship certificate', description: 'Original or verified copy.' },
        { name: 'Medical certificate', description: 'From an authorised medical practitioner.' },
        { name: 'Existing licence', description: 'Required for upgrade or renewal.' },
      ]),
      requiredDocsNe: JSON.stringify([
        { name: 'नागरिकता प्रमाणपत्र', description: 'सक्कल वा प्रमाणित प्रतिलिपि।' },
        { name: 'मेडिकल प्रमाणपत्र', description: 'अधिकृत चिकित्सकबाट।' },
        { name: 'पुरानो अनुमतिपत्र', description: 'स्तर वृद्धि वा नवीकरणका लागि।' },
      ]),
      eligibilityEn:
        'Nepali citizen aged 18+ for two-wheeler, 21+ for light vehicle. Must pass written and trial exams.',
      eligibilityNe:
        '१८+ वर्षका लागि दुईपाङ्गे, २१+ वर्षका लागि लाइट गाडी। लिखित र ट्रायल परीक्षा उत्तीर्ण गर्नुपर्छ।',
      feesEn: 'Varies by category (NPR 1,500–3,000). Examination fees apply separately.',
      feesNe: 'वर्ग अनुसार फरक (रु. १,५००–३,०००)। परीक्षा शुल्क छुट्टै लाग्छ।',
      processStepsEn: JSON.stringify([
        'Submit the online application on the official portal.',
        'Pay the application and exam fees.',
        'Attend the written exam on the scheduled date.',
        'Attend the trial (driving) exam.',
        'Collect the licence from the transport office after approval.',
      ]),
      processStepsNe: JSON.stringify([
        'आधिकारिक पोर्टलमा अनलाइन आवेदन दिनुहोस्।',
        'आवेदन र परीक्षा शुल्क तिर्नुहोस्।',
        'तोकिएको मितिमा लिखित परीक्षा दिनुहोस्।',
        'ट्रायल (चालन) परीक्षा दिनुहोस्।',
        'स्वीकृति पछि यातायात कार्यालयबाट अनुमतिपत्र बुझिलिनुहोस्।',
      ]),
      processingTimeEn: '30–60 days after passing the trial exam.',
      processingTimeNe: 'ट्रायल परीक्षा उत्तीर्ण पछि ३०–६० दिन।',
      lastVerifiedAt: new Date('2025-01-12'),
    },
    {
      id: 'pan-registration',
      categoryId: taxCat.id,
      titleEn: 'PAN Registration',
      titleNe: 'स्थायी लेखा नम्बर (PAN) दर्ता',
      descriptionEn:
        'Permanent Account Number (PAN) issued by the Inland Revenue Department for individuals and businesses.',
      descriptionNe:
        'आन्तरिक राजस्व विभागले व्यक्ति तथा व्यवसायका लागि जारी गर्ने स्थायी लेखा नम्बर (PAN)।',
      status: 'published',
      departmentEn: 'Inland Revenue Department',
      departmentNe: 'आन्तरिक राजस्व विभाग',
      officialUrl: 'https://pan.ird.gov.np/',
      verificationStatus: 'needs_verification',
      requiredDocsEn: JSON.stringify([
        { name: 'Citizenship certificate', description: 'For individual PAN.' },
        { name: 'Photo', description: 'Recent passport-size photo.' },
        { name: 'Business registration', description: 'For business PAN, if applicable.' },
      ]),
      requiredDocsNe: JSON.stringify([
        { name: 'नागरिकता प्रमाणपत्र', description: 'व्यक्तिगत PAN का लागि।' },
        { name: 'फोटो', description: 'हालैको राहदानी आकारको फोटो।' },
        { name: 'व्यवसाय दर्ता', description: 'व्यवसाय PAN का लागि, यदि लागू हुने।' },
      ]),
      eligibilityEn: 'Any Nepali citizen or registered business entity.',
      eligibilityNe: 'कुनै पनि नेपाली नागरिक वा दर्ता भएको व्यवसाय।',
      feesEn: 'Free. PAN is issued instantly online.',
      feesNe: 'निःशुल्क। PAN अनलाइन तुरुन्तै जारी हुन्छ।',
      processStepsEn: JSON.stringify([
        'Open the PAN registration portal.',
        'Fill in personal or business details.',
        'Upload citizenship and photo as required.',
        'Submit and receive your PAN number instantly.',
      ]),
      processStepsNe: JSON.stringify([
        'PAN दर्ता पोर्टल खोल्नुहोस्।',
        'व्यक्तिगत वा व्यवसाय विवरण भर्नुहोस्।',
        'नागरिकता र फोटो आवश्यक अनुसार अपलोड गर्नुहोस्।',
        'बुझाएर तुरुन्तै PAN नम्बर पाउनुहोस्।',
      ]),
      processingTimeEn: 'Instant — PAN number issued on submission.',
      processingTimeNe: 'तुरुन्तै — बुझाएकै बेला PAN नम्बर जारी।',
      lastVerifiedAt: new Date('2025-01-20'),
    },
    {
      id: 'citizenship-certificate',
      categoryId: citizenshipCat.id,
      titleEn: 'Citizenship Certificate',
      titleNe: 'नागरिकता प्रमाणपत्र',
      descriptionEn:
        'Citizenship certificate issued by the District Administration Office. The foundational identity document.',
      descriptionNe:
        'जिल्ला प्रशासन कार्यालयले जारी गर्ने नागरिकता प्रमाणपत्र। मूल परिचय कागजात।',
      status: 'published',
      departmentEn: 'District Administration Office / Ministry of Home Affairs',
      departmentNe: 'जिल्ला प्रशासन कार्यालय / गृह मन्त्रालय',
      officialUrl: 'https://moha.gov.np/',
      verificationStatus: 'needs_verification',
      requiredDocsEn: JSON.stringify([
        { name: "Parents' citizenship", description: 'Citizenship of father and/or mother.' },
        { name: 'Birth certificate', description: 'For minors and young adults.' },
        { name: 'Photo', description: 'Passport-size photo.' },
        { name: 'Recommendation', description: 'Ward office recommendation letter.' },
      ]),
      requiredDocsNe: JSON.stringify([
        { name: 'अभिभावकको नागरिकता', description: 'बुबा र/वा आमाको नागरिकता।' },
        { name: 'जन्म दर्ता प्रमाणपत्र', description: 'नाबालक र युवाका लागि।' },
        { name: 'फोटो', description: 'राहदानी आकारको फोटो।' },
        { name: 'सिफारिस', description: 'वडा कार्यालयको सिफारिस पत्र।' },
      ]),
      eligibilityEn:
        'Person born to a Nepali citizen, or otherwise qualifying under the Nepal Citizenship Act.',
      eligibilityNe:
        'नेपाली नागरिकको सन्तान, वा नेपाल नागरिकता ऐन अनुसार योग्य व्यक्ति।',
      feesEn: 'Free for first issuance.',
      feesNe: 'पहिलो पटक निःशुल्क।',
      processStepsEn: JSON.stringify([
        'Collect recommendation from your ward office.',
        'Submit the application at the District Administration Office.',
        'Verification by the office and recommendations.',
        'Citizenship certificate issued after approval.',
      ]),
      processStepsNe: JSON.stringify([
        'वडा कार्यालयबाट सिफारिस लिनुहोस्।',
        'जिल्ला प्रशासन कार्यालयमा आवेदन बुझाउनुहोस्।',
        'कार्यालय र सिफारिसको पुष्टि।',
        'स्वीकृति पछि नागरिकता प्रमाणपत्र जारी।',
      ]),
      processingTimeEn: 'Usually same-day to a few days, depending on the office.',
      processingTimeNe: 'कार्यालय अनुसार सामान्यतया उही दिनदेखि केही दिन।',
      lastVerifiedAt: new Date('2025-01-08'),
    },
  ]

  for (const s of services) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: s,
      create: s,
    })
  }

  // ---------- Government portals (5) ----------
  const portals = [
    {
      hostname: 'nepalpassport.gov.np',
      officialUrl: 'https://nepalpassport.gov.np/',
      serviceId: 'passport',
      ownershipSource: 'Government of Nepal — Department of Passports',
      verificationStatus: 'needs_verification',
    },
    {
      hostname: 'donidcr.gov.np',
      officialUrl: 'https://donidcr.gov.np/',
      serviceId: 'national-id',
      ownershipSource: 'Government of Nepal — Department of National ID and Civil Registration',
      verificationStatus: 'needs_verification',
    },
    {
      hostname: 'applydlnew.dotm.gov.np',
      officialUrl: 'https://applydlnew.dotm.gov.np/',
      serviceId: 'driving-licence',
      ownershipSource: 'Government of Nepal — Department of Transport Management',
      verificationStatus: 'needs_verification',
    },
    {
      hostname: 'pan.ird.gov.np',
      officialUrl: 'https://pan.ird.gov.np/',
      serviceId: 'pan-registration',
      ownershipSource: 'Government of Nepal — Inland Revenue Department',
      verificationStatus: 'needs_verification',
    },
    {
      hostname: 'moha.gov.np',
      officialUrl: 'https://moha.gov.np/',
      serviceId: 'citizenship-certificate',
      ownershipSource: 'Government of Nepal — Ministry of Home Affairs',
      verificationStatus: 'needs_verification',
    },
  ]

  for (const p of portals) {
    await prisma.governmentPortal.upsert({
      where: { hostname: p.hostname },
      update: p,
      create: p,
    })
  }

  // ---------- Form field rules (8) ----------
  const rules = [
    {
      groupKey: 'identity',
      labelPatterns: 'citizenship|national id|identity|नागरिकता|राष्ट्रिय परिचय|परिचयपत्र',
      titleEn: 'Identity details',
      titleNe: 'परिचय विवरण',
      explanationEn:
        'These fields ask for identity document numbers. Match the spelling and number exactly with your document.',
      explanationNe:
        'यी फाँटहरूले परिचयपत्रको नम्बर माग्छन्। हिज्जे र नम्बर आफ्नो कागजातसँग ठ्याक्कै मिलाउनुहोस्।',
      exampleEn: 'Citizenship no: 12-03-04-01234',
      exampleNe: 'नागरिकता नम्बर: 12-03-04-01234',
      checksEn: JSON.stringify([
        'Keep the document nearby.',
        'Match the number exactly.',
        'Do not share the number on social media.',
      ]),
      checksNe: JSON.stringify([
        'कागजात नजिकै राख्नुहोस्।',
        'नम्बर ठ्याक्कै मिलाउनुहोस्।',
        'नम्बर सामाजिक सञ्जालमा नसाझेको गर्नुहोस्।',
      ]),
      sortOrder: 1,
    },
    {
      groupKey: 'contact',
      labelPatterns: 'phone|mobile|email|address|contact|सम्पर्क|फोन|मोबाइल|इमेल|ठेगाना',
      titleEn: 'Contact details',
      titleNe: 'सम्पर्क विवरण',
      explanationEn: 'Use contact details you can currently access.',
      explanationNe: 'हाल प्रयोग गर्न सक्ने सम्पर्क विवरण राख्नुहोस्।',
      exampleEn: '+977 98XXXXXXXX',
      exampleNe: '+977 98XXXXXXXX',
      checksEn: JSON.stringify(['Check the country code.', 'Make sure you receive OTP on this number.']),
      checksNe: JSON.stringify(['देश कोड जाँच्नुहोस्।', 'यो नम्बरमा OTP आउँछ भन्ने निश्चित गर्नुहोस्।']),
      sortOrder: 2,
    },
    {
      groupKey: 'date',
      labelPatterns: 'date|dob|birth|मिति|जन्म',
      titleEn: 'Dates',
      titleNe: 'मिति',
      explanationEn: 'Follow the date format shown by the government website.',
      explanationNe: 'सरकारी वेबसाइटले देखाएको मिति ढाँचा पालना गर्नुहोस्।',
      exampleEn: 'BS: 2081-05-15  ·  AD: 2024-08-31',
      exampleNe: 'BS: 2081-05-15  ·  AD: 2024-08-31',
      checksEn: JSON.stringify(['Check BS vs AD.', 'Match the format exactly.']),
      checksNe: JSON.stringify(['BS वा AD जाँच्नुहोस्।', 'ढाँचा ठ्याक्कै मिलाउनुहोस्।']),
      sortOrder: 3,
    },
    {
      groupKey: 'document',
      labelPatterns: 'upload|document|photo|attachment|कागजात|फोटो|अपलोड',
      titleEn: 'Supporting documents',
      titleNe: 'सहायक कागजात',
      explanationEn: 'Check the accepted file type and size before selecting a document.',
      explanationNe: 'कागजात छान्नुअघि स्वीकार्य फाइल प्रकार र आकार जाँच्नुहोस्।',
      exampleEn: 'PDF, JPG — under 2MB',
      exampleNe: 'PDF, JPG — २MB भन्दा कम',
      checksEn: JSON.stringify(['Check accepted file types.', 'Check size limit.', 'Check photo background.']),
      checksNe: JSON.stringify([
        'स्वीकार्य फाइल प्रकार जाँच्नुहोस्।',
        'आकार सीमा जाँच्नुहोस्।',
        'फोटोको पृष्ठभूमि जाँच्नुहोस्।',
      ]),
      sortOrder: 4,
    },
    {
      groupKey: 'name',
      labelPatterns: 'name|नाम|थर',
      titleEn: 'Name details',
      titleNe: 'नामसम्बन्धी विवरण',
      explanationEn: 'Match the name exactly with your supporting document.',
      explanationNe: 'सहायक कागजातमा भएको नामसँग ठ्याक्कै मिलाउनुहोस्।',
      exampleEn: 'First name: Ram  ·  Last name: Sharma',
      exampleNe: 'पहिलो नाम: राम  ·  थर: शर्मा',
      checksEn: JSON.stringify(['Match spelling on citizenship.', 'Do not use nicknames.']),
      checksNe: JSON.stringify(['नागरिकताको हिज्जे मिलाउनुहोस्।', 'उपनाम प्रयोग नगर्नुहोस्।']),
      sortOrder: 5,
    },
    {
      groupKey: 'location',
      labelPatterns: 'district|province|municipality|ward|जिल्ला|प्रदेश|पालिका|वडा',
      titleEn: 'Location',
      titleNe: 'ठेगाना',
      explanationEn: 'Choose the correct province, district and local level where requested.',
      explanationNe: 'मागिएको ठाउँमा सही प्रदेश, जिल्ला र स्थानीय तह छान्नुहोस्।',
      exampleEn: 'Municipality: Butwal  ·  District: Rupandehi  ·  Province: Lumbini',
      exampleNe: 'नगरपालिका: बुटवल  ·  जिल्ला: रुपन्देही  ·  प्रदेश: लुम्बिनी',
      checksEn: JSON.stringify(['Match the official spelling.', 'Pick the correct ward number.']),
      checksNe: JSON.stringify(['आधिकारिक हिज्जे मिलाउनुहोस्।', 'सही वडा नम्बर छान्नुहोस्।']),
      sortOrder: 6,
    },
    {
      groupKey: 'service',
      labelPatterns: 'service|purpose|सेवा|प्रयोजन',
      titleEn: 'Application purpose',
      titleNe: 'आवेदनको प्रयोजन',
      explanationEn: 'Read the available choices and select the one that matches your request.',
      explanationNe: 'उपलब्ध विकल्प पढेर आफ्नो अनुरोधसँग मिल्ने विकल्प छान्नुहोस्।',
      exampleEn: 'Passport type: First issuance',
      exampleNe: 'राहदानी प्रकार: पहिलो पटक',
      checksEn: JSON.stringify(['Read every option before selecting.', 'Pick the exact match.']),
      checksNe: JSON.stringify(['छान्नुअघि सबै विकल्प पढ्नुहोस्।', 'ठ्याक्कै मिल्ने छान्नुहोस्।']),
      sortOrder: 7,
    },
    {
      groupKey: 'other',
      labelPatterns: '.*',
      titleEn: 'Other information',
      titleNe: 'अन्य विवरण',
      explanationEn: 'Read the nearby instruction before entering information.',
      explanationNe: 'विवरण भर्नुअघि नजिकैको निर्देशन पढ्नुहोस्।',
      checksEn: JSON.stringify(['Read nearby help.', 'Enter only what is asked.']),
      checksNe: JSON.stringify(['नजिकैको निर्देशन पढ्नुहोस्।', 'मागिएको मात्र भर्नुहोस्।']),
      sortOrder: 8,
    },
  ]

  for (const r of rules) {
    // Upsert by groupKey — assume only one rule per group in this seed.
    const existing = await prisma.formFieldRule.findFirst({ where: { groupKey: r.groupKey } })
    if (existing) {
      await prisma.formFieldRule.update({ where: { id: existing.id }, data: r })
    } else {
      await prisma.formFieldRule.create({ data: r })
    }
  }

  // ---------- Validation rules (6) ----------
  const validationRules = [
    {
      fieldKey: 'phone',
      pattern: '^(?:\\+977|977)?\\s?(?:9[678]\\d{8}|0\\d{1,2}-?\\d{6,7})$',
      descriptionEn: 'Nepal mobile or landline phone number.',
      descriptionNe: 'नेपाली मोबाइल वा ल्यान्डलाइन फोन नम्बर।',
      errorEn: 'Enter a valid Nepal phone number, e.g. +977 98XXXXXXXX.',
      errorNe: 'मान्य नेपाली फोन नम्बर लेख्नुहोस्, जस्तै +977 98XXXXXXXX।',
    },
    {
      fieldKey: 'email',
      pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
      descriptionEn: 'Standard email address.',
      descriptionNe: 'स्ट्यान्डर्ड इमेल ठेगाना।',
      errorEn: 'Enter a valid email address.',
      errorNe: 'मान्य इमेल ठेगाना लेख्नुहोस्।',
    },
    {
      fieldKey: 'date_bs',
      pattern: '^(20\\d{2}|21\\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\\d|3[01])$',
      descriptionEn: 'Bikram Sambat (BS) date in YYYY-MM-DD, year 2000–2199.',
      descriptionNe: 'विक्रम संवत् (BS) मिति YYYY-MM-DD मा, वर्ष २०००–२१९९।',
      errorEn: 'Enter the date in BS format: YYYY-MM-DD.',
      errorNe: 'मिति BS ढाँचामा लेख्नुहोस्: YYYY-MM-DD।',
    },
    {
      fieldKey: 'date_ad',
      pattern: '^(19\\d{2}|20\\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\\d|3[01])$',
      descriptionEn: 'Gregorian (AD) date in YYYY-MM-DD, year 1900–2099.',
      descriptionNe: 'इस्वी संवत् (AD) मिति YYYY-MM-DD मा, वर्ष १९००–२०९९।',
      errorEn: 'Enter the date in AD format: YYYY-MM-DD.',
      errorNe: 'मिति AD ढाँचामा लेख्नुहोस्: YYYY-MM-DD।',
    },
    {
      fieldKey: 'citizenship',
      pattern: '^[A-Za-z0-9-]{8,16}$',
      descriptionEn: 'Citizenship certificate number, 8–16 alphanumeric characters.',
      descriptionNe: 'नागरिकता नम्बर, ८–१६ अक्षर-अंक।',
      errorEn: 'Enter the citizenship number as printed on your certificate.',
      errorNe: 'नागरिकता नम्बर प्रमाणपत्रमा छापिए बमोजिम लेख्नुहोस्।',
    },
    {
      fieldKey: 'national_id',
      pattern: '^\\d{10,12}$',
      descriptionEn: 'National ID number, 10–12 digits.',
      descriptionNe: 'राष्ट्रिय परिचयपत्र नम्बर, १०–१२ अंक।',
      errorEn: 'Enter the National ID exactly as printed.',
      errorNe: 'राष्ट्रिय परिचयपत्र छापिए बमोजिम लेख्नुहोस्।',
    },
  ]

  for (const v of validationRules) {
    await prisma.validationRule.upsert({
      where: { fieldKey: v.fieldKey },
      update: v,
      create: v,
    })
  }

  // ---------- Admin user (1) ----------
  const passwordHash = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { email: 'admin@sahikadam.np' },
    update: { passwordHash },
    create: {
      email: 'admin@sahikadam.np',
      passwordHash,
      name: 'SahiKadam Admin',
      role: 'admin',
    },
  })

  console.log('Seed complete.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
