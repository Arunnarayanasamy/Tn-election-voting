'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

type Language = 'ta' | 'en';

interface I18nContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations: Record<string, Record<Language, string>> = {
  // Header
  'app.title': {
    en: 'Tamilnadu State Election Digital Ballot Opinion Poll – 2026',
    ta: 'தமிழ்நாடு மாநில தேர்தல் டிஜிட்டல் வாக்குச்சீட்டு கருத்துக் கணிப்பு – 2026',
  },
  'app.subtitle': {
    en: 'Digital Ballot Opinion Poll – 2026',
    ta: 'டிஜிட்டல் வாக்குச்சீட்டு கருத்துக் கணிப்பு – 2026',
  },
  'lang.toggle': {
    en: 'தமிழ்',
    ta: 'Eng',
  },

  // Voter Registry
  'form.title': {
    en: 'Voter Registry',
    ta: 'வாக்காளர் பதிவு',
  },
  'form.subtitle': {
    en: 'Enter Your Details to Proceed with Voting',
    ta: 'வாக்களிக்க உங்கள் விவரங்களை உள்ளிடவும்',
  },
  'form.name': {
    en: 'Full Name',
    ta: 'முழு பெயர்',
  },
  'form.dob': {
    en: 'Date of Birth',
    ta: 'பிறந்த தேதி',
  },
  'form.gender': {
    en: 'Gender',
    ta: 'பாலினம்',
  },
  'form.constituency': {
    en: 'Select Constituency',
    ta: 'தொகுதியை தேர்ந்தெடுக்கவும்',
  },
  'form.submit': {
    en: 'Submit & Proceed to Vote',
    ta: 'சமர்ப்பிக்கவும் & வாக்களிக்க தொடரவும்',
  },
  'form.age.error': {
    en: 'Your DOB Tells You are Below 18',
    ta: 'உங்கள் பிறந்த தேதி நீங்கள் 18 வயதிற்கு கீழ் என்பதைக் காட்டுகிறது',
  },
  'form.age.popup': {
    en: 'Sorry, you are not eligible to vote',
    ta: 'மன்னிக்கவும், நீங்கள் வாக்களிக்க தகுதியற்றவர்',
  },

  // Voting
  'vote.select': {
    en: 'Select one of the following parties you wish to vote for:',
    ta: 'நீங்கள் வாக்களிக்க விரும்பும் கட்சியைத் தேர்ந்தெடுக்கவும்:',
  },
  'vote.button': {
    en: 'Vote',
    ta: 'வாக்கு',
  },
  'vote.voted': {
    en: 'Voted',
    ta: 'வாக்களிக்கப்பட்டது',
  },
  'vote.submit': {
    en: 'Submit Vote',
    ta: 'வாக்கை சமர்ப்பிக்கவும்',
  },
  'vote.info': {
    en: 'Alliance Information',
    ta: 'கூட்டணி தகவல்',
  },

  // Vote Success
  'vote.success.title': {
    en: 'Vote Cast Successfully!',
    ta: 'வாக்கு வெற்றிகரமாக பதிவு செய்யப்பட்டது!',
  },
  'vote.success.first': {
    en: 'You have one remaining \'Revote\' option available if you wish to change your selection.',
    ta: 'உங்கள் தேர்வை மாற்ற விரும்பினால், உங்களுக்கு ஒரு \'மறு வாக்கு\' வாய்ப்பு உள்ளது.',
  },
  'vote.success.second': {
    en: 'You had used your revote. Hereafter no more chances to change your vote.',
    ta: 'நீங்கள் உங்கள் மறு வாக்கை பயன்படுத்திவிட்டீர்கள். இனி உங்கள் வாக்கை மாற்ற வாய்ப்பு இல்லை.',
  },
  'vote.success.thanks': {
    en: 'Thank you for your contribution. Share with your friends and family.',
    ta: 'உங்கள் பங்களிப்புக்கு நன்றி. உங்கள் நண்பர்கள் மற்றும் குடும்பத்தினருடன் பகிர்ந்து கொள்ளுங்கள்.',
  },
  'vote.success.result': {
    en: 'Official results will be available from April 22, 2026.',
    ta: 'அதிகாரப்பூர்வ முடிவுகள் ஏப்ரல் 22, 2026 முதல் கிடைக்கும்.',
  },

  // Delete Vote
  'vote.delete.confirm': {
    en: 'Do you really want to delete your vote? You have only one last chance to vote again.',
    ta: 'உங்கள் வாக்கை நிச்சயமாக நீக்க விரும்புகிறீர்களா? மீண்டும் வாக்களிக்க உங்களுக்கு ஒரே ஒரு வாய்ப்பு மட்டுமே உள்ளது.',
  },
  'vote.delete.yes': {
    en: 'Yes, Delete My Vote',
    ta: 'ஆம், என் வாக்கை நீக்கு',
  },
  'vote.delete.no': {
    en: 'No, Keep My Vote',
    ta: 'இல்லை, என் வாக்கை வைத்திருக்கவும்',
  },

  // Important Notes
  'notes.title': {
    en: 'IMPORTANT NOTE',
    ta: 'முக்கிய குறிப்பு',
  },
  'notes.limit.title': {
    en: 'Strict Limit',
    ta: 'கடுமையான வரம்பு',
  },
  'notes.limit.desc': {
    en: 'One user is permitted to vote with only one vote. If mistakenly voted for the wrong party, don\'t worry — you have one more chance to delete your vote and revote again.',
    ta: 'ஒரு பயனர் ஒரே ஒரு வாக்கு மட்டுமே அளிக்க அனுமதிக்கப்படுவார். தவறான கட்சிக்கு வாக்களித்துவிட்டால் கவலை வேண்டாம் — உங்கள் வாக்கை நீக்கி மீண்டும் வாக்களிக்க ஒரு வாய்ப்பு உள்ளது.',
  },
  'notes.deadline.title': {
    en: 'Final Deadline',
    ta: 'கடைசி நாள்',
  },
  'notes.deadline.desc': {
    en: 'The last date to cast your vote is April 21, 2026, 12 PM.',
    ta: 'வாக்களிக்க கடைசி நாள் ஏப்ரல் 21, 2026, மதியம் 12 மணி.',
  },
  'notes.result.title': {
    en: 'Result Announcement',
    ta: 'முடிவு அறிவிப்பு',
  },
  'notes.result.desc': {
    en: 'Final voting results and analysis will be available starting April 22, 2026.',
    ta: 'இறுதி வாக்கெடுப்பு முடிவுகள் மற்றும் பகுப்பாய்வு ஏப்ரல் 22, 2026 முதல் கிடைக்கும்.',
  },
  'notes.integrity.title': {
    en: 'Integrity First',
    ta: 'நேர்மை முதல்',
  },
  'notes.integrity.desc': {
    en: 'Please be honest and avoid submitting fake votes. Let\'s keep the data accurate and meaningful.',
    ta: 'நேர்மையாக இருங்கள், போலி வாக்குகளை தவிர்க்கவும். தரவை துல்லியமாகவும் அர்த்தமுள்ளதாகவும் வைத்திருப்போம்.',
  },
  'notes.independent.title': {
    en: 'Independent Initiative',
    ta: 'சுதந்திர முயற்சி',
  },
  'notes.independent.desc': {
    en: 'This ballot is created solely for future prediction.',
    ta: 'இந்த வாக்குச்சீட்டு எதிர்கால கணிப்புக்காக மட்டுமே உருவாக்கப்பட்டது.',
  },
  'notes.disclaimer.title': {
    en: 'Disclaimer',
    ta: 'மறுப்பு',
  },
  'notes.disclaimer.desc': {
    en: 'This poll is not affiliated with, sponsored by, or related to any political party or the Government. It is an independent effort created by a common citizen.',
    ta: 'இந்த கருத்துக் கணிப்பு எந்தவொரு அரசியல் கட்சியுடனும் அல்லது அரசாங்கத்துடனும் தொடர்புடையது அல்ல. இது ஒரு சாமானிய குடிமகனால் உருவாக்கப்பட்ட சுதந்திரமான முயற்சி.',
  },

  // Admin
  'admin.title': {
    en: 'Tamilnadu State Election Digital Ballot Opinion Poll – 2026 Result',
    ta: 'தமிழ்நாடு மாநில தேர்தல் டிஜிட்டல் வாக்குச்சீட்டு கருத்துக் கணிப்பு – 2026 முடிவு',
  },
  'admin.passcode': {
    en: 'Enter Admin Passcode',
    ta: 'நிர்வாகி கடவுக்குறியீட்டை உள்ளிடவும்',
  },
  'admin.total_votes': {
    en: 'Total Votes',
    ta: 'மொத்த வாக்குகள்',
  },
  'admin.winner': {
    en: 'Majority Lead',
    ta: 'பெரும்பான்மை முன்னிலை',
  },
  'admin.other_parties': {
    en: 'Other Parties',
    ta: 'மற்ற கட்சிகள்',
  },
  'admin.constituency_results': {
    en: 'Constituency-wise Results',
    ta: 'தொகுதி வாரியான முடிவுகள்',
  },
  'admin.constituency_subtitle': {
    en: 'Explore detailed Analytics',
    ta: 'விரிவான பகுப்பாய்வை ஆராயுங்கள்',
  },
  'admin.participants': {
    en: 'Participants List',
    ta: 'பங்கேற்பாளர்கள் பட்டியல்',
  },
  'admin.participants_subtitle': {
    en: 'Voter records',
    ta: 'வாக்காளர் பதிவுகள்',
  },
  'admin.age_dist': {
    en: 'Age Distribution',
    ta: 'வயது விநியோகம்',
  },
  'admin.gender_dist': {
    en: 'Gender Distribution',
    ta: 'பாலின விநியோகம்',
  },
  'admin.seat_share': {
    en: 'Seat Share',
    ta: 'இட பங்கீடு',
  },
  'admin.votes': {
    en: 'VOTES',
    ta: 'வாக்குகள்',
  },
  'admin.download': {
    en: 'Download',
    ta: 'பதிவிறக்கம்',
  },
  'admin.back': {
    en: 'Dashboard',
    ta: 'டாஷ்போர்டு',
  },

  // Age categories
  'age.youth': { en: 'Youth (18–30)', ta: 'இளைஞர்கள் (18–30)' },
  'age.mid': { en: 'Mid-age (31–45)', ta: 'நடுத்தர வயது (31–45)' },
  'age.mature': { en: 'Mature (46–60)', ta: 'முதிர்ந்தவர் (46–60)' },
  'age.senior': { en: 'Senior (60+)', ta: 'மூத்தவர் (60+)' },

  // Gender
  'gender.male': { en: 'Male', ta: 'ஆண்' },
  'gender.female': { en: 'Female', ta: 'பெண்' },
  'gender.other': { en: 'Other', ta: 'மற்றவை' },

  // Constituency
  'constituency.title': {
    en: 'Voting result across all the 234 constituencies',
    ta: 'அனைத்து 234 தொகுதிகளிலும் வாக்கெடுப்பு முடிவு',
  },
  'constituency.total_votes': {
    en: 'TOTAL VOTES',
    ta: 'மொத்த வாக்குகள்',
  },
  'constituency.search': {
    en: 'Search constituency...',
    ta: 'தொகுதியை தேடுங்கள்...',
  },

  // Participants
  'participants.showing': {
    en: 'Showing',
    ta: 'காட்டுகிறது',
  },
  'participants.of': {
    en: 'of',
    ta: '/',
  },
  'participants.name': {
    en: 'Name',
    ta: 'பெயர்',
  },
  'participants.age': {
    en: 'Age',
    ta: 'வயது',
  },
  'participants.gender': {
    en: 'Gender',
    ta: 'பாலினம்',
  },
  'participants.voted_date': {
    en: 'Voted Date',
    ta: 'வாக்களித்த தேதி',
  },
  'participants.total': {
    en: 'Total Participants',
    ta: 'மொத்த பங்கேற்பாளர்கள்',
  },
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('ta');

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'ta' ? 'en' : 'ta'));
  }, []);

  const t = useCallback(
    (key: string) => {
      return translations[key]?.[language] || key;
    },
    [language]
  );

  return (
    <I18nContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
}
