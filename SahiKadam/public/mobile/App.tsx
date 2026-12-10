// SahiKadam Mobile App — Expo / React Native Foundation
// This is the mobile foundation that connects to the SahiKadam API.
// Run with: npx expo start
import React, { useState, useEffect } from 'react';
import { SafeAreaView, ScrollView, View, Text, Pressable, StyleSheet, StatusBar, ActivityIndicator } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

type Lang = 'en' | 'ne';
type Service = {
  id: string;
  titleEn: string; titleNe: string;
  descriptionEn: string; descriptionNe: string;
  status: string;
  officialUrl: string;
  verificationStatus: string;
};

const API_URL = 'http://localhost:3000';

const words = {
  en: {
    brand: 'SahiKadam', tag: 'गल्ती हुनुअघि, सही कदम।',
    hello: 'Government services,\nmade easier.',
    intro: 'A friendly guide to help you understand what to do next.',
    start: 'Find a service', services: 'Services', loading: 'Loading services…',
    error: 'Could not load services. Check your connection.',
    privacy: 'Your personal documents stay on your phone. SahiKadam does not submit applications.',
    language: 'नेपाली', pilot: 'Available', planned: 'Coming soon',
    notVerified: 'Under review', open: 'Open guide', retry: 'Retry'
  },
  ne: {
    brand: 'सहीकदम', tag: 'गल्ती हुनुअघि, सही कदम।',
    hello: 'सरकारी सेवा,\nअब अझ सजिलो।',
    intro: 'अब के गर्ने भनेर बुझ्न तपाईंलाई सरल सहयोग।',
    start: 'सेवा खोज्नुहोस्', services: 'सेवाहरू', loading: 'सेवाहरू लोड हुँदैछ…',
    error: 'सेवा लोड गर्न सकिएन। इन्टरनेट जाँच्नुहोस्।',
    privacy: 'तपाईंका व्यक्तिगत कागजात फोनमै रहन्छन्। सहीकदमले आवेदन बुझाउँदैन।',
    language: 'English', pilot: 'उपलब्ध', planned: 'चाँडै आउँदैछ',
    notVerified: 'समीक्षा हुँदैछ', open: 'मार्गदर्शन खोल्नुहोस्', retry: 'फेरि प्रयास गर्नुहोस्'
  }
};

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const t = words[lang];

  const loadServices = async () => {
    setLoading(true); setError(false);
    try {
      const res = await fetch(`${API_URL}/api/v1/services`);
      const data = await res.json();
      setServices(data.services || []);
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadServices(); }, []);

  return (
    <SafeAreaView style={s.safe}>
      <ExpoStatusBar style="dark" />
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={s.page}>
        <View style={s.header}>
          <View style={s.brand}>
            <View style={s.logo}><Text style={s.logoText}>स</Text></View>
            <View><Text style={s.brandName}>{t.brand}</Text><Text style={s.tag}>{t.tag}</Text></View>
          </View>
          <Pressable onPress={() => setLang(lang === 'en' ? 'ne' : 'en')} style={s.lang}>
            <Text style={s.langText}>{t.language}</Text>
          </Pressable>
        </View>

        <View style={s.hero}>
          <Text style={s.heroTitle}>{t.hello}</Text>
          <Text style={s.heroBody}>{t.intro}</Text>
          <View style={s.privacy}><Text style={s.privacyText}>{t.privacy}</Text></View>
        </View>

        <Text style={s.section}>{t.services}</Text>

        {loading && <ActivityIndicator size="large" color="#16765b" style={{ padding: 20 }} />}
        {error && (
          <View style={s.errorCard}>
            <Text style={s.errorText}>{t.error}</Text>
            <Pressable onPress={loadServices} style={s.retryBtn}><Text style={s.retryText}>{t.retry}</Text></Pressable>
          </View>
        )}

        <View style={s.grid}>
          {services.map(svc => (
            <Pressable key={svc.id} style={s.service}>
              <Text style={s.serviceName}>{lang === 'en' ? svc.titleEn : svc.titleNe}</Text>
              <Text style={s.serviceDesc}>{lang === 'en' ? svc.descriptionEn : svc.descriptionNe}</Text>
              <View style={s.serviceFooter}>
                <Text style={[s.statusPill, svc.status === 'published' ? s.statusReady : s.statusPlanned]}>
                  {svc.status === 'published' ? t.pilot : t.planned}
                </Text>
                <Text style={s.verifyBadge}>{t.notVerified}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <Text style={s.footer}>{t.brand} · {t.tag}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f8fb' },
  page: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#16765b', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  brandName: { fontSize: 16, fontWeight: '800', color: '#183a52' },
  tag: { fontSize: 9, color: '#8293a2', marginTop: 3 },
  lang: { borderWidth: 1, borderColor: '#e3eaf0', backgroundColor: '#fff', borderRadius: 9, paddingVertical: 8, paddingHorizontal: 11 },
  langText: { fontSize: 11, fontWeight: '700', color: '#183a52' },
  hero: { backgroundColor: '#183a52', borderRadius: 22, padding: 22, marginBottom: 25 },
  heroTitle: { fontSize: 28, lineHeight: 34, fontWeight: '800', color: '#fff' },
  heroBody: { fontSize: 13, lineHeight: 20, color: '#d7e4ed', marginTop: 9 },
  privacy: { marginTop: 16, padding: 12, backgroundColor: '#ffffff15', borderRadius: 10 },
  privacyText: { fontSize: 10, lineHeight: 16, color: '#a9ddcf' },
  section: { fontSize: 17, fontWeight: '800', color: '#183a52', marginBottom: 12 },
  grid: { gap: 10 },
  service: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e6edf3', borderRadius: 15, padding: 16 },
  serviceName: { fontSize: 15, fontWeight: '700', color: '#182b3d', marginBottom: 5 },
  serviceDesc: { fontSize: 12, lineHeight: 18, color: '#667788', marginBottom: 10 },
  serviceFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusPill: { fontSize: 9, fontWeight: '600', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 4 },
  statusReady: { color: '#16765b', backgroundColor: '#eaf4f0' },
  statusPlanned: { color: '#7b8994', backgroundColor: '#f2f4f5' },
  verifyBadge: { fontSize: 9, color: '#b85c00', fontWeight: '600' },
  errorCard: { padding: 20, backgroundColor: '#fdf0ee', borderRadius: 12, alignItems: 'center' },
  errorText: { fontSize: 12, color: '#c0392b', marginBottom: 10 },
  retryBtn: { paddingVertical: 8, paddingHorizontal: 16, backgroundColor: '#16765b', borderRadius: 8 },
  retryText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  footer: { textAlign: 'center', fontSize: 9, color: '#98a6b1', marginTop: 23 }
});
