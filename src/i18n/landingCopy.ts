import type { Language } from '../types/medicamp';

export interface LandingCopy {
  brandName: string;
  nav: {
    home: string;
    about: string;
    medicalCamp: string;
    contact: string;
    youtubeLabel: string;
    officialYoutube: string;
  };
  hero: {
    title: string;
    trustName: string;
    location: string;
    tagline: string;
    intro: string;
    registerCta: string;
    exploreCta: string;
  };
  about: {
    kicker: string;
    heading: string;
    paragraph1: string;
    paragraph2: string;
    newsPublisher: string;
    newsDate: string;
    newsCaption: string;
    readMore: string;
  };
  camp: {
    kicker: string;
    heading: string;
    subtitle: string;
    statusOpen: string;
    statusUpcoming: string;
    statusClosed: string;
    registerCta: string;
    openPortalCta: string;
    emptyTitle: string;
    emptyDesc: string;
    featured: {
      title: string;
      description: string;
      date: string;
      hours: string;
      venue: string;
    };
  };
  contact: {
    kicker: string;
    heading: string;
    subtitle: string;
    emailLabel: string;
    youtubeLabel: string;
  };
  footer: {
    location: string;
    tagline: string;
    linksTitle: string;
    aboutLink: string;
    campLink: string;
    registrationLink: string;
    adminLink: string;
    connectTitle: string;
    languageTitle: string;
    rights: string;
    officialWebsite: string;
  };
}

export const LANDING_COPY: Record<Language, LandingCopy> = {
  en: {
    brandName: 'Poomukham Charitable Trust',
    nav: {
      home: 'Home',
      about: 'About',
      medicalCamp: 'Medical Camp',
      contact: 'Contact',
      youtubeLabel: 'YouTube',
      officialYoutube: 'Official YouTube Channel',
    },
    hero: {
      title: 'POOMUKHAM',
      trustName: 'Poomukham Charitable Trust',
      location: 'Kochannur, Kerala',
      tagline: '“Together for a Better Community”',
      intro:
        'A community-centered charitable trust rooted in Kochannur, Kerala, bringing people together through cultural, educational, and public health initiatives.',
      registerCta: 'Register for Medical Camp',
      exploreCta: 'Explore Medical Camp',
    },
    about: {
      kicker: 'About the Trust',
      heading: 'About Poomukham',
      paragraph1:
        'Poomukham Charitable Trust serves the community in Kochannur, Kerala, with a focus on shared welfare, cultural connection, and accessible public initiatives.',
      paragraph2:
        'Guided by the belief “Together for a Better Community,” the trust works to support local residents through community programs, public reading and cultural engagement, and organized health camps.',
      newsPublisher: 'Manorama Online',
      newsDate: 'September 18, 2024',
      newsCaption: 'Press coverage featuring Poomukham in Kochannur, Thrissur district.',
      readMore: 'Read More',
    },
    camp: {
      kicker: 'Health Initiative',
      heading: 'Medical Camp Updates',
      subtitle:
        'Announcements and online registration details for community medical camps organized by Poomukham Charitable Trust.',
      statusOpen: 'Registration open',
      statusUpcoming: 'Upcoming',
      statusClosed: 'Registration closed',
      registerCta: 'Register for Medical Camp',
      openPortalCta: 'Open Registration Portal',
      emptyTitle: 'No upcoming medical camp announcements',
      emptyDesc:
        'Official medical camp dates, venues, and posters will appear here as soon as they are announced by Poomukham Charitable Trust.',
      featured: {
        title: 'Poomukham - Malankara Medical Mission Joint Free Mega Medical Camp',
        description: 'In collaboration with IMA and Kunnamkulam Palliative Care',
        date: 'Sunday, January 10, 2027',
        hours: '9:00 AM – 1:00 PM',
        venue: 'Kochanoor Government Higher Secondary School',
      },
    },
    contact: {
      kicker: 'Get in Touch',
      heading: 'Contact',
      subtitle:
        'For inquiries regarding Poomukham Charitable Trust or upcoming community initiatives in Kochannur, Kerala, reach out via email or follow our official YouTube channel.',
      emailLabel: 'Email',
      youtubeLabel: 'Official YouTube',
    },
    footer: {
      location: 'Kochannur, Kerala',
      tagline: 'Together for a Better Community',
      linksTitle: 'Portal & Navigation',
      aboutLink: 'About Poomukham',
      campLink: 'Medical Camp Updates',
      registrationLink: 'Medical Camp Registration',
      adminLink: 'Medical Camp Admin Portal',
      connectTitle: 'Connect',
      languageTitle: 'Language',
      rights: 'Poomukham Charitable Trust, Kochannur, Kerala. All rights reserved.',
      officialWebsite: 'Official Website',
    },
  },
  ml: {
    brandName: 'പൂമുഖം ചാരിറ്റബിൾ ട്രസ്റ്റ്',
    nav: {
      home: 'ഹോം',
      about: 'ഞങ്ങളെക്കുറിച്ച്',
      medicalCamp: 'മെഡിക്കൽ ക്യാമ്പ്',
      contact: 'ബന്ധപ്പെടുക',
      youtubeLabel: 'യൂട്യൂബ്',
      officialYoutube: 'ഔദ്യോഗിക യൂട്യൂബ് ചാനൽ',
    },
    hero: {
      title: 'പൂമുഖം',
      trustName: 'പൂമുഖം ചാരിറ്റബിൾ ട്രസ്റ്റ്',
      location: 'കൊച്ചന്നൂർ, കേരളം',
      tagline: '“നല്ലൊരു സമൂഹത്തിനായി ഒന്നിച്ചു”',
      intro:
        'സാംസ്കാരിക, വിദ്യാഭ്യാസ, പൊതുജനാരോഗ്യ സംരംഭങ്ങളിലൂടെ സമൂഹത്തെ ഒരുമിപ്പിക്കുന്ന കൊച്ചന്നൂരിലെ ചാരിറ്റബിൾ ട്രസ്റ്റ്.',
      registerCta: 'മെഡിക്കൽ ക്യാമ്പിന് രജിസ്റ്റർ ചെയ്യുക',
      exploreCta: 'ക്യാമ്പ് വിവരങ്ങൾ കാണുക',
    },
    about: {
      kicker: 'ട്രസ്റ്റിനെക്കുറിച്ച്',
      heading: 'പൂമുഖത്തെക്കുറിച്ച്',
      paragraph1:
        'കൊച്ചന്നൂരിലെ സമൂഹത്തിന്റെ ക്ഷേമത്തിനും സാംസ്കാരിക ഐക്യത്തിനും പൊതുസേവന സംരംഭങ്ങൾക്കുമായി പ്രവർത്തിക്കുന്ന സ്ഥാപനമാണ് പൂമുഖം ചാരിറ്റബിൾ ട്രസ്റ്റ്.',
      paragraph2:
        '“Together for a Better Community” എന്ന ലക്ഷ്യത്തോടെ വായന, സാംസ്കാരിക പ്രവർത്തനങ്ങൾ, സംഘടിത ആരോഗ്യ ക്യാമ്പുകൾ എന്നിവയിലൂടെ പ്രദേശവാസികൾക്കൊപ്പം പ്രവർത്തിക്കുന്നു.',
      newsPublisher: 'മനോരമ ഓൺലൈൻ',
      newsDate: '2024 സെപ്റ്റംബർ 18',
      newsCaption: 'തൃശ്ശൂർ ജില്ലയിലെ കൊച്ചന്നൂർ പൂമുഖത്തെക്കുറിച്ചുള്ള വാർത്താ റിപ്പോർട്ട്.',
      readMore: 'കൂടുതൽ വായിക്കുക',
    },
    camp: {
      kicker: 'ആരോഗ്യ സംരംഭം',
      heading: 'മെഡിക്കൽ ക്യാമ്പ് അറിയിപ്പുകൾ',
      subtitle:
        'പൂമുഖം ചാരിറ്റബിൾ ട്രസ്റ്റ് സംഘടിപ്പിക്കുന്ന സൗജന്യ മെഡിക്കൽ ക്യാമ്പുകളുടെ വിവരങ്ങളും ഓൺലൈൻ രജിസ്ട്രേഷനും.',
      statusOpen: 'രജിസ്ട്രേഷൻ ആരംഭിച്ചു',
      statusUpcoming: 'വരാനിരിക്കുന്ന ക്യാമ്പ്',
      statusClosed: 'രജിസ്ട്രേഷൻ അവസാനിച്ചു',
      registerCta: 'മെഡിക്കൽ ക്യാമ്പിന് രജിസ്റ്റർ ചെയ്യുക',
      openPortalCta: 'രജിസ്ട്രേഷൻ പോർട്ടൽ തുറക്കുക',
      emptyTitle: 'വരാനിരിക്കുന്ന മെഡിക്കൽ ക്യാമ്പ് അറിയിപ്പുകളില്ല',
      emptyDesc:
        'പുതിയ മെഡിക്കൽ ക്യാമ്പ് തീയതികളും സ്ഥലവിവരങ്ങളും പ്രഖ്യാപിക്കുന്ന മുറയ്ക്ക് ഇവിടെ പ്രസിദ്ധീകരിക്കുന്നതാണ്.',
      featured: {
        title: 'പൂമുഖം - മലങ്കര മെഡിക്കൽ മിഷൻ സംയുക്ത സൗജന്യ മെഗാ മെഡിക്കൽ ക്യാമ്പ്',
        description: 'ഐ.എം.എ, കുന്നംകുളം പാലിയേറ്റീവ് കെയർ എന്നിവരുടെ സഹകരണത്തോടെ',
        date: '2027 ജനുവരി 10, ഞായറാഴ്ച',
        hours: 'രാവിലെ 9:00 – ഉച്ചയ്ക്ക് 1:00',
        venue: 'കൊച്ചന്നൂർ ഗവ. ഹയർ സെക്കൻഡറി സ്കൂൾ',
      },
    },
    contact: {
      kicker: 'ബന്ധപ്പെടാൻ',
      heading: 'ബന്ധപ്പെടുക',
      subtitle:
        'പൂമുഖം ചാരിറ്റബിൾ ട്രസ്റ്റിനെക്കുറിച്ചോ കൊച്ചന്നൂരിലെ സാമൂഹ്യ പ്രവർത്തനങ്ങളെക്കുറിച്ചോ അറിയുന്നതിന് ഇമെയിൽ വഴിയോ ഔദ്യോഗിക യൂട്യൂബ് ചാനൽ വഴിയോ ബന്ധപ്പെടുക.',
      emailLabel: 'ഇമെയിൽ',
      youtubeLabel: 'ഔദ്യോഗിക യൂട്യൂബ്',
    },
    footer: {
      location: 'കൊച്ചന്നൂർ, കേരളം',
      tagline: 'നല്ലൊരു സമൂഹത്തിനായി ഒന്നിച്ചു',
      linksTitle: 'നാവിഗേഷൻ & പോർട്ടൽ',
      aboutLink: 'പൂമുഖത്തെക്കുറിച്ച്',
      campLink: 'മെഡിക്കൽ ക്യാമ്പ് അറിയിപ്പുകൾ',
      registrationLink: 'മെഡിക്കൽ ക്യാമ്പ് രജിസ്ട്രേഷൻ',
      adminLink: 'മെഡിക്കൽ ക്യാമ്പ് അഡ്മിൻ പോർട്ടൽ',
      connectTitle: 'ബന്ധപ്പെടുക',
      languageTitle: 'ഭാഷ / Language',
      rights: 'പൂമുഖം ചാരിറ്റബിൾ ട്രസ്റ്റ്, കൊച്ചന്നൂർ, കേരളം. എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.',
      officialWebsite: 'ഔദ്യോഗിക വെബ്സൈറ്റ്',
    },
  },
};
