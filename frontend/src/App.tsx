import { useMemo, useState } from 'react'
import { ArrowRight, Check, ChevronRight, ExternalLink, FileText, Globe2, Menu, Search, ShieldCheck, X } from 'lucide-react'
import { checklist, passportTypes, services, type Lang } from './data'

type Screen = 'home' | 'services' | 'passport'

const text = {
  en: {
    services: 'Services', how: 'How it works', about: 'About', getStarted: 'Find a service',
    eyebrow: 'GOVERNMENT SERVICES, MADE CLEAR', title: 'Take the right step with confidence.',
    intro: 'Understand what you need, prepare your documents, and know what to do next — in simple language.',
    find: 'Find a service', learn: 'How SahiKadam works', available: 'START HERE', popular: 'Browse services',
    popularIntro: 'Choose the service you need help with.', all: 'View all services', pilot: 'Pilot guide', planned: 'In preparation',
    simple: 'A clear process, one step at a time', one: 'Choose a service', oneDesc: 'Find the government service you need.',
    two: 'Understand the steps', twoDesc: 'Read clear instructions and prepare your documents.',
    three: 'Check your preparation', threeDesc: 'Review your checklist before continuing to the official portal.',
    aboutTitle: 'Guidance, not a government office.', aboutDesc: 'SahiKadam helps people understand and prepare for government services. Applications are completed through the relevant official government channels.',
    privacy: 'Your information stays yours', privacyDesc: 'You can explore the current guides without creating an account. Do not enter sensitive personal details into sample tools.',
    footer: 'A simple guide to Nepal government services.', home: 'Home', directory: 'SERVICE DIRECTORY', directoryTitle: 'What do you need help with?', directoryDesc: 'Search and choose a service to see its preparation guide.', search: 'Search services', noResults: 'No services match your search.', back: 'Back to services',
    passportTitle: 'Prepare for your e-Passport application', passportDesc: 'Use this guide to organize your documents before visiting the official passport service.', notice: 'This is a preparation guide, not an official application. Confirm current requirements with the Department of Passports.',
    appType: 'What do you need to do?', appTypeDesc: 'Choose the option that best matches your situation.', checklistTitle: 'Document checklist', checklistDesc: 'Tick each item when you have it ready.', progress: 'Your preparation', ready: 'ready', clear: 'Clear checklist', official: 'Official passport service', open: 'Open official website',
    notVerified: 'Guide under review', serviceInfo: 'Service information is being checked. Always confirm details with the responsible government office.',
    language: 'नेपाली', homeLink: 'Back to home', stepsLabel: 'THREE SIMPLE STEPS', privacyLabel: 'PRIVACY & TRUST',
  },
  ne: {
    services: 'सेवाहरू', how: 'कसरी काम गर्छ', about: 'हाम्रोबारे', getStarted: 'सेवा खोज्नुहोस्',
    eyebrow: 'सरकारी सेवा अब बुझ्न सजिलो', title: 'ढुक्क भएर सही कदम चाल्नुहोस्।',
    intro: 'के चाहिन्छ बुझ्नुहोस्, कागजात तयार गर्नुहोस् र अब के गर्ने थाहा पाउनुहोस् — सरल भाषामा।',
    find: 'सेवा खोज्नुहोस्', learn: 'सहीकदम कसरी चल्छ', available: 'यहाँबाट सुरु गर्नुहोस्', popular: 'सेवाहरू हेर्नुहोस्',
    popularIntro: 'तपाईंलाई चाहिएको सेवा छान्नुहोस्।', all: 'सबै सेवा हेर्नुहोस्', pilot: 'प्रारम्भिक मार्गदर्शन', planned: 'तयारी हुँदैछ',
    simple: 'एक पटकमा एउटा स्पष्ट कदम', one: 'सेवा छान्नुहोस्', oneDesc: 'तपाईंलाई चाहिएको सरकारी सेवा खोज्नुहोस्।',
    two: 'चरणहरू बुझ्नुहोस्', twoDesc: 'सरल निर्देशन पढ्नुहोस् र कागजात तयार गर्नुहोस्।',
    three: 'तयारी जाँच्नुहोस्', threeDesc: 'आधिकारिक पोर्टलमा जानुअघि सूची हेर्नुहोस्।',
    aboutTitle: 'मार्गदर्शन हो, सरकारी कार्यालय होइन।', aboutDesc: 'सहीकदमले सरकारी सेवा बुझ्न र तयारी गर्न सहयोग गर्छ। आवेदन सम्बन्धित सरकारी निकायको आधिकारिक माध्यमबाटै पूरा गर्नुपर्छ।',
    privacy: 'तपाईंको विवरण तपाईंमै रहन्छ', privacyDesc: 'हालका मार्गदर्शन हेर्न खाता बनाउनुपर्दैन। नमुना उपकरणमा संवेदनशील व्यक्तिगत विवरण नराख्नुहोस्।',
    footer: 'नेपालका सरकारी सेवाका लागि सरल मार्गदर्शन।', home: 'गृहपृष्ठ', directory: 'सेवा सूची', directoryTitle: 'तपाईंलाई कुन सेवामा सहयोग चाहिन्छ?', directoryDesc: 'सेवा खोज्नुहोस् र तयारी मार्गदर्शन हेर्नुहोस्।', search: 'सेवा खोज्नुहोस्', noResults: 'तपाईंको खोजीसँग मिल्ने सेवा भेटिएन।', back: 'सेवामा फर्कनुहोस्',
    passportTitle: 'विद्युतीय राहदानीको तयारी गर्नुहोस्', passportDesc: 'आधिकारिक राहदानी सेवामा जानुअघि कागजात मिलाउन यो मार्गदर्शन प्रयोग गर्नुहोस्।', notice: 'यो तयारी मार्गदर्शन मात्र हो, आधिकारिक आवेदन होइन। हालको आवश्यकता राहदानी विभागबाट पुष्टि गर्नुहोस्।',
    appType: 'तपाईं के गर्न चाहनुहुन्छ?', appTypeDesc: 'तपाईंको अवस्थासँग मिल्ने विकल्प छान्नुहोस्।', checklistTitle: 'कागजात सूची', checklistDesc: 'तयार भएका प्रत्येक कागजातमा चिन्ह लगाउनुहोस्।', progress: 'तपाईंको तयारी', ready: 'तयार', clear: 'सूची खाली गर्नुहोस्', official: 'आधिकारिक राहदानी सेवा', open: 'आधिकारिक वेबसाइट खोल्नुहोस्',
    notVerified: 'मार्गदर्शन समीक्षा हुँदैछ', serviceInfo: 'सेवाको विवरण जाँच हुँदैछ। सम्बन्धित सरकारी कार्यालयबाट विवरण पुष्टि गर्नुहोस्।',
    language: 'English', homeLink: 'गृहपृष्ठमा फर्कनुहोस्', stepsLabel: 'तीन सरल चरण', privacyLabel: 'गोपनीयता र विश्वास',
  }
}

function Brand({ onClick }: { onClick: () => void }) {
  return <button className="brand" onClick={onClick} aria-label="SahiKadam home"><img className="brand-logo" src="/branding/sahikadam-logo.svg" alt="SahiKadam" /></button>
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [screen, setScreen] = useState<Screen>('home')
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [applicationType, setApplicationType] = useState('first')
  const [checked, setChecked] = useState<string[]>([])
  const t = text[lang]
  const filtered = useMemo(() => services.filter(s => `${s.title.en} ${s.title.ne} ${s.category}`.toLowerCase().includes(query.toLowerCase())), [query])
  const navigate = (next: Screen) => { setScreen(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'auto' }) }
  const toggle = (id: string) => setChecked(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id])

  return <div className="app-shell">
    <header className="topbar"><div className="container nav-inner">
      <Brand onClick={() => navigate('home')} />
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <button className={screen === 'services' ? 'active' : ''} onClick={() => navigate('services')}>{t.services}</button>
        <button onClick={() => { navigate('home'); setTimeout(() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' }), 20) }}>{t.how}</button>
        <button onClick={() => { navigate('home'); setTimeout(() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }), 20) }}>{t.about}</button>
      </nav>
      <div className="nav-actions"><button className="language-switch" onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}><Globe2 size={16}/>{t.language}</button><button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? <X/> : <Menu/>}</button></div>
    </div></header>

    {screen === 'home' && <main>
      <section className="hero"><div className="container hero-inner">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/>{t.eyebrow}</div><h1>{t.title}</h1><p>{t.intro}</p><div className="hero-actions"><button className="button primary" onClick={() => navigate('services')}>{t.find}<ArrowRight size={17}/></button><button className="text-button" onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })}>{t.learn}<ChevronRight size={16}/></button></div><div className="hero-note"><ShieldCheck size={16}/><span>{t.aboutTitle}</span></div></div>
        <div className="hero-side"><div className="hero-side-label">{t.available}</div><div className="featured-service"><div className="featured-icon"><FileText size={21}/></div><div className="featured-copy"><span>{lang === 'en' ? 'IDENTITY & TRAVEL' : 'परिचय र यात्रा'}</span><strong>{lang === 'en' ? 'Nepal e-Passport' : 'विद्युतीय राहदानी'}</strong><small>{lang === 'en' ? 'Preparation guide available' : 'तयारी मार्गदर्शन उपलब्ध'}</small></div><button aria-label="Open passport guide" onClick={() => navigate('passport')}><ArrowRight size={18}/></button></div><div className="hero-side-foot"><span className="status-dot"/>{lang === 'en' ? 'One guided service available' : 'एक सेवाको मार्गदर्शन उपलब्ध'}</div></div>
      </div></section>

      <section className="section services-section"><div className="container"><div className="section-heading"><div><div className="eyebrow">{t.popular}</div><h2>{t.popularIntro}</h2></div><button className="text-button" onClick={() => navigate('services')}>{t.all}<ArrowRight size={16}/></button></div><div className="service-grid">{services.map(s => <ServiceCard key={s.id} service={s} lang={lang} t={t} onOpen={() => s.id === 'passport' ? navigate('passport') : navigate('services')}/>)}</div></div></section>

      <section className="section how-section" id="how"><div className="container"><div className="section-heading simple-heading"><div><div className="eyebrow">{t.stepsLabel}</div><h2>{t.simple}</h2></div></div><div className="steps-grid"><Step number="01" title={t.one} desc={t.oneDesc}/><Step number="02" title={t.two} desc={t.twoDesc}/><Step number="03" title={t.three} desc={t.threeDesc}/></div></div></section>

      <section className="trust-section" id="about"><div className="container trust-grid"><div className="trust-icon"><ShieldCheck size={25}/></div><div><div className="eyebrow">{t.privacyLabel}</div><h2>{t.aboutTitle}</h2><p>{t.aboutDesc}</p></div><div className="trust-divider"/><div className="trust-secondary"><strong>{t.privacy}</strong><p>{t.privacyDesc}</p></div></div></section>
    </main>}

    {screen === 'services' && <main className="page-main"><div className="container page-container"><button className="back-link" onClick={() => navigate('home')}>← {t.home}</button><div className="page-heading"><div className="eyebrow">{t.directory}</div><h1>{t.directoryTitle}</h1><p>{t.directoryDesc}</p></div><label className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search}/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={16}/></button>}</label><div className="service-grid directory-grid">{filtered.map(s => <ServiceCard key={s.id} service={s} lang={lang} t={t} onOpen={() => s.id === 'passport' ? navigate('passport') : window.open(s.source, '_blank', 'noopener,noreferrer')}/>)}</div>{filtered.length === 0 && <div className="empty-state">{t.noResults}</div>}</div></main>}

    {screen === 'passport' && <main className="page-main"><div className="container page-container"><button className="back-link" onClick={() => navigate('services')}>← {t.back}</button><div className="page-heading"><div className="eyebrow">{lang === 'en' ? 'PILOT SERVICE · NEPAL' : 'प्रारम्भिक सेवा · नेपाल'}</div><h1>{t.passportTitle}</h1><p>{t.passportDesc}</p></div><div className="notice"><ShieldCheck size={18}/><span>{t.notice}</span></div><div className="passport-layout"><section className="panel"><div className="panel-heading"><span className="step-index">1</span><div><h2>{t.appType}</h2><p>{t.appTypeDesc}</p></div></div><div className="option-list">{passportTypes.map(item => <button key={item.id} className={applicationType === item.id ? 'option selected' : 'option'} onClick={() => setApplicationType(item.id)}><span className="radio-dot">{applicationType === item.id && <i/>}</span><span>{item[lang]}</span>{applicationType === item.id && <Check size={16}/>}</button>)}</div><div className="panel-divider"/><div className="panel-heading"><span className="step-index">2</span><div><h2>{t.checklistTitle}</h2><p>{t.checklistDesc}</p></div></div><div className="checklist">{checklist.map(item => <label className="check-row" key={item.id}><input type="checkbox" checked={checked.includes(item.id)} onChange={() => toggle(item.id)}/><span className="custom-check"><Check size={13}/></span><span>{item[lang]}</span></label>)}</div><button className="clear-button" onClick={() => setChecked([])}>{t.clear}</button></section><aside className="passport-aside"><section className="panel progress-panel"><div className="progress-top"><div><span>{t.progress}</span><strong>{checked.length} / {checklist.length}</strong></div><div className="progress-track"><i style={{ width: `${checked.length / checklist.length * 100}%` }}/></div><small>{checked.length} {t.ready}</small></div></section><section className="official-panel"><div className="official-panel-icon"><ExternalLink size={18}/></div><strong>{t.official}</strong><p>{t.notice}</p><a href="https://nepalpassport.gov.np/" target="_blank" rel="noreferrer">{t.open}<ArrowRight size={15}/></a></section></aside></div></div></main>}

    <footer className="footer"><div className="container footer-inner"><Brand onClick={() => navigate('home')}/><span>{t.footer}</span><small>© {new Date().getFullYear()} SahiKadam</small></div></footer>
  </div>
}

function ServiceCard({ service, lang, t, onOpen }: { service: typeof services[number], lang: Lang, t: typeof text.en, onOpen: () => void }) {
  const ready = service.status === 'pilot'
  return <article className="service-card"><div className="service-card-top"><span className="service-icon"><FileText size={19}/></span><span className={ready ? 'status status-ready' : 'status'}>{ready ? t.pilot : t.planned}</span></div><div className="service-category">{service.category}</div><h3>{service.title[lang]}</h3><p>{service.description[lang]}</p><button className="card-link" onClick={onOpen}>{ready ? (lang === 'en' ? 'Open guide' : 'मार्गदर्शन खोल्नुहोस्') : (lang === 'en' ? 'View service' : 'सेवा हेर्नुहोस्')}<ArrowRight size={15}/></button></article>
}
function Step({ number, title, desc }: { number: string, title: string, desc: string }) {
  return <article className="step-card"><span className="step-number">{number}</span><div><h3>{title}</h3><p>{desc}</p></div></article>
}
