export type Language = 'my' | 'en';

export interface ScheduleCopy {
  index: string;
  title: string;
  time: string;
  location: string;
  description: string;
}

export interface GalleryCopy {
  figure: string;
  title: string;
  detail: string;
}

export interface TranslationDict {
  metaTitle: string;
  couple: string;
  partnerOne: string;
  partnerTwo: string;
  nav: {
    schedule: string;
    gallery: string;
    rsvp: string;
    rsvpCta: string;
  };
  hero: {
    kicker: string;
    lead: string;
    dateDisplay: string;
    shortDate: string;
    time: string;
    venueName: string;
    venueCity: string;
    primaryCta: string;
    secondaryCta: string;
    imageCaption: string;
  };
  countdown: {
    label: string;
    arrivedTitle: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  quote: string;
  scheduleSection: {
    kicker: string;
    heading: string;
    intro: string;
    venueLabel: string;
    venueAddress: string;
    attireLabel: string;
    dressCode: string;
    mapsButton: string;
    calendarButton: string;
    items: ScheduleCopy[];
  };
  gallerySection: {
    kicker: string;
    heading: string;
    intro: string;
    previous: string;
    next: string;
    closeAria: string;
    viewFullscreen: string;
    items: Record<'bouquet' | 'path' | 'chairs' | 'table', GalleryCopy>;
  };
  rsvpSection: {
    kicker: string;
    heading: string;
    intro: string;
    optionalNotice: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailOptional: string;
    emailPlaceholder: string;
    attendingLegend: string;
    attendingOptional: string;
    yesLabel: string;
    noLabel: string;
    unspecifiedLabel: string;
    guestsLabel: string;
    guestsDisabledOption: string;
    guestSingular: string;
    guestPlural: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitButton: string;
    submittingButton: string;
    submitError: string;
    validation: {
      nameRequired: string;
      nameTooLong: string;
      emailInvalid: string;
      guestsRange: string;
      notesTooLong: string;
    };
    confirm: {
      yesHeading: string;
      noHeading: string;
      unspecifiedHeading: string;
      yesSummary: (name: string, count: number) => string;
      noSummary: (name: string) => string;
      unspecifiedSummary: (name: string) => string;
      rowName: string;
      rowEmail: string;
      rowStatus: string;
      rowGuests: string;
      statusYes: string;
      statusNo: string;
      statusUnspecified: string;
      notProvided: string;
      addCalendar: string;
      submitAnother: string;
    };
  };
  footer: {
    hostAccess: string;
  };
  hostModal: {
    kicker: string;
    title: string;
    signOut: string;
    closeAria: string;
    checkingAuth: string;
    signInHeading: string;
    signInDesc: string;
    signInBtn: string;
    signingInBtn: string;
    authError: string;
    tabClient: string;
    tabOwner: string;
    clientSignInHeading: string;
    clientSignInDesc: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    clientSignInBtn: string;
    clientAuthError: string;
    emailPasswordDisabledHint: string;
    ownerEmailInClientHint: string;
    switchToOwnerBtn: string;
    clientSetupHintPrefix: string;
    clientSetupHintLink: string;
    clientTooManyAttempts: string;
    clientReadOnlyBadge: string;
    ownerRoleBadge: string;
    ownerWeddingLabel: string;
    addWeddingBtn: string;
    copyLinkBtn: string;
    copiedLink: string;
    createWeddingTitle: string;
    slugLabel: string;
    coupleMyLabel: string;
    coupleEnLabel: string;
    dateMyLabel: string;
    dateEnLabel: string;
    saveWeddingBtn: string;
    weddingSavedNotice: string;
    clientAccessTitle: string;
    clientAccessDesc: string;
    createClientUsernamePlaceholder: string;
    createClientPasswordPlaceholder: string;
    createClientLabelPlaceholder: string;
    createClientBtn: string;
    creatingClientBtn: string;
    clientEmailPreviewPrefix: string;
    clientCreatedNotice: (username: string) => string;
    clientPasswordTooShort: string;
    clientUsernameTaken: string;
    clientInvalidUsername: string;
    clientCreateError: string;
    toggleManualUidLink: string;
    hideManualUidLink: string;
    hostUidPlaceholder: string;
    hostUsernamePlaceholder: string;
    hostLabelPlaceholder: string;
    assignHostBtn: string;
    noHostsYet: string;
    removeHostBtn: string;
    hostAssignedNotice: string;
    hostInvalidUid: string;
    legacyBanner: (count: number) => string;
    importLegacyBtn: string;
    legacyImported: (count: number) => string;
    unauthorizedHeading: string;
    unauthorizedPrefix: string;
    unauthorizedSuffix: string;
    unauthorizedUidLabel: string;
    copyUidBtn: string;
    copiedUid: string;
    switchAccount: string;
    kpiResponses: string;
    kpiTotalGuests: string;
    kpiAttending: string;
    kpiPending: string;
    kpiDeclined: string;
    searchPlaceholder: string;
    filterAll: string;
    filterYes: string;
    filterUnspecified: string;
    filterNo: string;
    refresh: string;
    exportCsv: string;
    loading: string;
    emptyTitle: string;
    emptyDesc: string;
    noMatchTitle: string;
    noMatchDesc: string;
    colGuest: string;
    colStatus: string;
    colGuests: string;
    colNotes: string;
    colSubmitted: string;
    colAction: string;
    statusYes: string;
    statusNo: string;
    statusUnspecified: string;
    justNow: string;
    deleteTitle: string;
    deleteDescPrefix: string;
    deleteDescSuffix: string;
    cancel: string;
    confirmDelete: string;
    removing: string;
    loadError: string;
    deleteError: string;
    sheets: {
      heading: string;
      connectedPrefix: string;
      notConnected: string;
      createBtn: string;
      creatingBtn: string;
      syncBtn: string;
      syncingBtn: string;
      openBtn: string;
      linkPlaceholder: string;
      linkBtn: string;
      reauthNotice: string;
      reconnectBtn: string;
      syncConfirmTitle: string;
      syncConfirmDesc: (count: number, sheetTitle: string) => string;
      syncConfirmBtn: string;
      syncSuccess: (count: number) => string;
      createSuccess: string;
      linkSuccess: string;
      invalidLink: string;
      apiError: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  my: {
    metaTitle: 'ထင်လင်း & နှင်း — ဧပြီ ၂၀၂၇ မင်္ဂလာဖိတ်စာ',
    couple: 'ထင်လင်း & နှင်း',
    partnerOne: 'ထင်လင်း',
    partnerTwo: 'နှင်း',
    nav: {
      schedule: 'အစီအစဉ်',
      gallery: 'ဓာတ်ပုံများ',
      rsvp: 'RSVP',
      rsvpCta: 'စာရင်းပေးသွင်းရန်',
    },
    hero: {
      kicker: 'မိဘနှစ်ပါးနှင့်အတူ ဖိတ်ကြားအပ်ပါသည်',
      lead: 'နွေဦးပန်းဥယျာဉ်နှင့် မှန်ပန်းခြံအတွင်း ကျင်းပမည့် ကျွန်ုပ်တို့နှစ်ဦး၏ မင်္ဂလာအခမ်းအနားသို့ ကြွရောက်ချီးမြှင့်ပေးပါရန် လေးစားစွာ ဖိတ်ကြားအပ်ပါသည်။',
      dateDisplay: '၂၀၂၇ ခုနှစ်၊ ဧပြီလ ၁၇ ရက် (စနေနေ့)',
      shortDate: 'ဧပြီ ၁၇၊ ၂၀၂၇',
      time: 'ညနေ ၃:၃၀ နာရီ',
      venueName: 'The Botanical Conservatory Pavilion',
      venueCity: 'ရန်ကုန်မြို့၊ ဥယျာဉ်ရပ်ကွက်',
      primaryCta: 'တက်ရောက်မှု ဖြည့်သွင်းရန်',
      secondaryCta: 'အစီအစဉ် ကြည့်ရှုရန်',
      imageCaption: 'ပုံ (၀၀) — မှန်ပန်းခြံ မင်္ဂလာမုခ်ဦး',
    },
    countdown: {
      label: 'မင်္ဂလာနေ့ရက်သို့ ရောက်ရှိရန်',
      arrivedTitle: 'ယနေ့သည် ထင်လင်း နှင့် နှင်း တို့၏ မင်္ဂလာနေ့ရက် ဖြစ်ပါသည်',
      days: 'ရက်',
      hours: 'နာရီ',
      minutes: 'မိနစ်',
      seconds: 'စက္ကန့်',
    },
    quote:
      'ကျွန်ုပ်တို့၏ ဘဝခရီးတစ်လျှောက် မေတ္တာဖြင့် ဝိုင်းရံပေးကြသူများနှင့်အတူ နွေဦးအလင်းအောက်တွင် ဆုံစည်းကြမည့် မင်္ဂလာနေ့ရက်။',
    scheduleSection: {
      kicker: 'ပွဲအစီအစဉ် အသေးစိတ်',
      heading: 'အချိန်အစီအစဉ် နှင့် နေရာ',
      intro:
        'မင်္ဂလာအခမ်းအနားနှင့် ညစာစားပွဲ နှစ်ခုလုံးကို ပန်းဥယျာဉ်နှင့် မှန်ဆောင်အတွင်း တစ်နေရာတည်းတွင် ကျင်းပမည်ဖြစ်ပါသည်။',
      venueLabel: 'ကျင်းပမည့်နေရာ',
      venueAddress: 'အမှတ် ၁၄၂၊ ဂါးဒင်းတဲရေ့စ်လမ်း၊ ဘလော့ဆမ်ဟေးလ်ဥယျာဉ်',
      attireLabel: 'ဝတ်စားဆင်ယင်မှု',
      dressCode: 'ဆင်စွယ်ရောင်၊ အစိမ်းနု (Sage)၊ ရွှေဖျော့ရောင် သို့မဟုတ် ဥယျာဉ်ပွဲနှင့်လိုက်ဖက်သော ယဉ်ကျေးသောဝတ်စုံ',
      mapsButton: 'Google Maps တွင် ကြည့်ရန်',
      calendarButton: 'Google Calendar တွင် မှတ်သားရန်',
      items: [
        {
          index: '၀၁',
          title: 'မင်္ဂလာလက်ထပ်ပွဲ အခမ်းအနား',
          time: 'ညနေ ၃:၃၀ – ၄:၃၀ နာရီ',
          location: 'တောင်ဘက် မှန်ဆောင်မြက်ခင်းပြင်',
          description:
            'အခမ်းအနား မစတင်မီ မိနစ် ၂၀ ခန့် ကြိုတင်ရောက်ရှိပြီး မင်္ဂလာမုခ်ဦးရှေ့တွင် နေရာယူပေးပါရန် မေတ္တာရပ်ခံအပ်ပါသည်။',
        },
        {
          index: '၀၂',
          title: 'ဥယျာဉ်အတွင်း နားနေဧည့်ခံချိန်',
          time: 'ညနေ ၄:၄၅ – ၆:၀၀ နာရီ',
          location: 'ဟိုက်ဒရန်ဂျာ ဥယျာဉ်ကွက်',
          description:
            'ညနေခင်း အလင်းအောက်တွင် အအေးနှင့် အဆာပြေမုန့်များ သုံးဆောင်ရင်း အမှတ်တရ ဓာတ်ပုံများ ရိုက်ကူးနိုင်ပါသည်။',
        },
        {
          index: '၀၃',
          title: 'မင်္ဂလာညစာစားပွဲ',
          time: 'ညနေ ၆:၁၅ – ည ၁၀:၀၀ နာရီ',
          location: 'Conservatory Pavilion',
          description:
            'ဖယောင်းတိုင်မီးရောင်၊ တေးဂီတသံစဉ်များနှင့်အတူ နွေးထွေးသော မင်္ဂလာညစာစားပွဲဖြင့် တည်ခင်းဧည့်ခံပါမည်။',
        },
      ],
    },
    gallerySection: {
      kicker: 'ဓာတ်ပုံပြခန်း',
      heading: 'ဥယျာဉ်ပန်းအလှ မြင်ကွင်းများ',
      intro:
        'ဆင်စွယ်ရောင်၊ အစိမ်းနုနှင့် ရွှေဖျော့ရောင်တို့ဖြင့် ဖွဲ့စည်းထားသော နွေဦးပန်းဥယျာဉ် မင်္ဂလာအပြင်အဆင် နမူနာများဖြစ်ပါသည်။',
      previous: 'ရှေ့သို့',
      next: 'နောက်သို့',
      closeAria: 'ဓာတ်ပုံမြင်ကွင်း ပိတ်ရန်',
      viewFullscreen: 'အပြည့်ကြည့်ရန်',
      items: {
        bouquet: {
          figure: 'ပုံ (၀၁)',
          title: 'မင်္ဂလာပန်းစည်း',
          detail: 'အဖြူရောင် နှင်းဆီနှင့် ရွှေဖျော့ဖဲပြား',
        },
        path: {
          figure: 'ပုံ (၀၂)',
          title: 'ပန်းခင်းလမ်းကလေး',
          detail: 'မှန်ဆောင်သို့ ဦးတည်သော နံနက်ခင်းဥယျာဉ်လမ်း',
        },
        chairs: {
          figure: 'ပုံ (၀၃)',
          title: 'အခမ်းအနား မြက်ခင်းပြင်',
          detail: 'သဘာဝပန်းများဖြင့် အလှဆင်ထားသော ဧည့်ပရိသတ်နေရာ',
        },
        table: {
          figure: 'ပုံ (၀၄)',
          title: 'မင်္ဂလာညစာ စားပွဲခင်း',
          detail: 'အစိမ်းနုလက်သုတ်ပဝါနှင့် ကြေးဝါဖယောင်းတိုင်တိုင်များ',
        },
      },
    },
    rsvpSection: {
      kicker: 'အကြောင်းပြန်ကြားရန်',
      heading: 'RSVP ဖြည့်သွင်းရန်',
      intro:
        'တက်ရောက်မှု အတည်ပြုခြင်းကို ၂၀၂၇ ခုနှစ် မတ်လ ၁၅ ရက်နေ့ မတိုင်မီ ပေးပို့နိုင်ပါသည်။',
      optionalNotice:
        'တက်ရောက်မှု ရွေးချယ်ခြင်းနှင့် အီးမေးလ်ဖြည့်သွင်းခြင်းသည် မဖြစ်မနေ မလိုအပ်ပါ။ အမည်နှင့် ဆုမွန်ကောင်းစကားသာ ထားခဲ့နိုင်ပါသည်။',
      nameLabel: 'အမည်အပြည့်အစုံ',
      namePlaceholder: 'ဥပမာ — မေသူအောင်',
      emailLabel: 'အီးမေးလ်လိပ်စာ',
      emailOptional: 'မထည့်လည်းရပါသည်',
      emailPlaceholder: 'you@example.com',
      attendingLegend: 'တက်ရောက်မှု အခြေအနေ',
      attendingOptional: 'မထည့်လည်းရပါသည်',
      yesLabel: 'တက်ရောက်ပါမည်',
      noLabel: 'မတက်ရောက်နိုင်ပါ',
      unspecifiedLabel: 'နောက်မှ အကြောင်းပြန်မည်',
      guestsLabel: 'လူဦးရေ',
      guestsDisabledOption: '၀ — နောက်မှသတ်မှတ်မည် / မတက်ရောက်ပါ',
      guestSingular: 'ဦး',
      guestPlural: 'ဦး',
      notesLabel: 'အစားအသောက် မှတ်ချက် သို့မဟုတ် ဆုမွန်ကောင်း (မထည့်လည်းရပါသည်)',
      notesPlaceholder: 'ဓာတ်မတည့်သည့် အစားအစာ သို့မဟုတ် ထင်လင်းနှင့် နှင်းတို့အတွက် ဆုမွန်ကောင်း ရေးသားနိုင်ပါသည်',
      submitButton: 'RSVP ပေးပို့ရန်',
      submittingButton: 'ပေးပို့နေပါသည်...',
      submitError: 'ယခုအချိန်တွင် ပေးပို့၍ မရသေးပါ။ အင်တာနက်ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံကြိုးစားပါ။',
      validation: {
        nameRequired: 'ကျေးဇူးပြု၍ အမည်ဖြည့်သွင်းပေးပါ။',
        nameTooLong: 'အမည်သည် စာလုံး ၁၀၀ ထက် မပိုရပါ။',
        emailInvalid: 'မှန်ကန်သော အီးမေးလ်လိပ်စာ ဖြည့်သွင်းပါ (သို့မဟုတ် အလွတ်ထားနိုင်ပါသည်)။',
        guestsRange: 'ဧည့်သည်အရေအတွက်ကို ၁ ဦးမှ ၆ ဦးအတွင်း ရွေးချယ်ပါ။',
        notesTooLong: 'မှတ်ချက်သည် စာလုံး ၃၀၀ ထက် မပိုရပါ။',
      },
      confirm: {
        yesHeading: 'မင်္ဂလာပွဲတွင် ဆုံတွေ့ရန် စောင့်မျှော်နေပါသည်',
        noHeading: 'အကြောင်းပြန်ကြားပေးသည့်အတွက် ကျေးဇူးတင်ပါသည်',
        unspecifiedHeading: 'စာရင်းပေးသွင်းမှုကို လက်ခံရရှိပါပြီ',
        yesSummary: (name, count) => `${name} အတွက် ဧည့်သည် ${count} ဦး တက်ရောက်မည်ဟု မှတ်တမ်းတင်ပြီးပါပြီ။`,
        noSummary: (name) => `${name} ၏ အကြောင်းပြန်ကြားမှုကို မှတ်တမ်းတင်ပြီးပါပြီ။ သတိရလျက် ရှိပါမည်။`,
        unspecifiedSummary: (name) =>
          `${name} ၏ စာရင်းနှင့် ဆုမွန်ကောင်းစကားကို လက်ခံရရှိပါပြီ။ အဆင်ပြေသည့်အခါ တက်ရောက်မှုကို အတည်ပြုနိုင်ပါသည်။`,
        rowName: 'အမည်',
        rowEmail: 'အီးမေးလ်',
        rowStatus: 'အခြေအနေ',
        rowGuests: 'လူဦးရေ',
        statusYes: 'တက်ရောက်မည်',
        statusNo: 'မတက်ရောက်နိုင်ပါ',
        statusUnspecified: 'မသတ်မှတ်ရသေးပါ',
        notProvided: 'မဖြည့်ထားပါ',
        addCalendar: 'Google Calendar တွင် မှတ်သားရန်',
        submitAnother: 'နောက်တစ်ဦးအတွက် ထပ်မံဖြည့်ရန်',
      },
    },
    footer: {
      hostAccess: 'မင်္ဂလာရှင်များ ဝင်ရောက်ရန် (Google Sheets)',
    },
    hostModal: {
      kicker: 'မင်္ဂလာရှင်များ စီမံခန့်ခွဲမှု',
      title: 'ထင်လင်း & နှင်း ဧည့်သည်စာရင်း',
      signOut: 'ထွက်မည်',
      closeAria: 'စာရင်းဝင်းဒိုး ပိတ်ရန်',
      checkingAuth: 'Google အကောင့် စစ်ဆေးနေပါသည်...',
      signInHeading: 'RSVP စာရင်းနှင့် Google Sheets ကြည့်ရန် ဝင်ရောက်ပါ',
      signInDesc:
        'ဧည့်သည်များ၏ အချက်အလက်များကို လုံခြုံစွာ သိမ်းဆည်းထားပါသည်။ မင်္ဂလာရှင် Google အကောင့်ဖြင့် ဝင်ရောက်၍ စာရင်းကြည့်ရှုခြင်းနှင့် Google Sheets သို့ ချိတ်ဆက်သိမ်းဆည်းခြင်းများ ပြုလုပ်နိုင်ပါသည်။',
      signInBtn: 'Google ဖြင့် ဝင်ရောက်ရန်',
      signingInBtn: 'ဝင်ရောက်နေပါသည်...',
      authError: 'ဝင်ရောက်မှု မအောင်မြင်ပါ။ Pop-up ခွင့်ပြုပြီး ထပ်မံကြိုးစားပါ။',
      tabClient: 'မင်္ဂလာမောင်နှံ ဝင်ရောက်ရန်',
      tabOwner: 'ဝဘ်ဆိုဒ်တာဝန်ခံ (Google)',
      clientSignInHeading: 'ဧည့်သည်စာရင်း ကြည့်ရှုရန် ဝင်ရောက်ပါ',
      clientSignInDesc:
        'သင့်မင်္ဂလာပွဲ၏ RSVP ဧည့်သည်စာရင်းကို ကြည့်ရှုရန်နှင့် CSV ထုတ်ယူရန် ပေးအပ်ထားသော Username နှင့် Password ဖြင့် ဝင်ရောက်ပါ။',
      usernameLabel: 'အသုံးပြုသူအမည် (Username သို့မဟုတ် Email)',
      usernamePlaceholder: 'ဥပမာ — htinlin-hnin',
      passwordLabel: 'စကားဝှက် (Password)',
      passwordPlaceholder: 'စကားဝှက် ထည့်ပါ',
      clientSignInBtn: 'ဝင်ရောက်မည်',
      clientAuthError: 'Username သို့မဟုတ် Password မမှန်ပါ။ ထပ်မံစစ်ဆေးကြည့်ပါ။',
      emailPasswordDisabledHint:
        'Firebase Console တွင် Email/Password Sign-in ကို ဖွင့်ရန် လိုအပ်ပါသည်။ (Authentication → Sign-in method → Email/Password)',
      ownerEmailInClientHint:
        'ဤအီးမေးလ်သည် ဝဘ်ဆိုဒ်တာဝန်ခံ Google အကောင့် ဖြစ်ပါသည်။ ကျေးဇူးပြု၍ "ဝဘ်ဆိုဒ်တာဝန်ခံ (Google)" မှတဆင့် ဝင်ရောက်ပါ။',
      switchToOwnerBtn: 'ဝဘ်ဆိုဒ်တာဝန်ခံ (Google) သို့ သွားမည်',
      clientSetupHintPrefix: 'ဝဘ်ဆိုဒ်တာဝန်ခံ ဖြစ်ပါက Client အကောင့် အသစ်ဖန်တီးရန် ',
      clientSetupHintLink: 'Google ဖြင့် ဝင်ရောက်ပါ',
      clientTooManyAttempts: 'အကြိမ်ရေ များလွန်းနေပါသည်။ တစ်မိနစ်ခန့်စောင့်ပြီး ထပ်မံကြိုးစားပါ။',
      clientReadOnlyBadge: 'ကြည့်ရှုခွင့်နှင့် CSV ထုတ်ယူခွင့်သာ',
      ownerRoleBadge: 'ဝဘ်ဆိုဒ်တာဝန်ခံ',
      ownerWeddingLabel: 'ရွေးချယ်ထားသော မင်္ဂလာပွဲ',
      addWeddingBtn: 'မင်္ဂလာပွဲအသစ် ထည့်ရန်',
      copyLinkBtn: 'ဖိတ်စာလင့်ခ် ကူးရန်',
      copiedLink: 'ကူးပြီးပါပြီ',
      createWeddingTitle: 'Client မင်္ဂလာပွဲ အသစ်ထည့်သွင်းရန်',
      slugLabel: 'URL Slug (ဥပမာ — aung-su)',
      coupleMyLabel: 'မောင်နှံအမည် (မြန်မာ)',
      coupleEnLabel: 'Couple Name (English)',
      dateMyLabel: 'နေ့ရက် (မြန်မာ)',
      dateEnLabel: 'Date (English)',
      saveWeddingBtn: 'သိမ်းဆည်းမည်',
      weddingSavedNotice: 'မင်္ဂလာပွဲ အချက်အလက်ကို သိမ်းဆည်းပြီးပါပြီ။',
      clientAccessTitle: 'မင်္ဂလာမောင်နှံ ဝင်ရောက်ခွင့် စီမံရန်',
      clientAccessDesc:
        'ဤမင်္ဂလာပွဲအတွက် Client Username နှင့် Password ကို ဤနေရာတွင် တိုက်ရိုက်ဖန်တီးပြီး ချိတ်ဆက်နိုင်ပါသည်။ ဖန်တီးပြီးပါက အဆိုပါအချက်အလက်များကို မောင်နှံထံ မျှဝေပေးပါ။',
      createClientUsernamePlaceholder: 'Username (ဥပမာ — htinlin-hnin)',
      createClientPasswordPlaceholder: 'Password (အနည်းဆုံး ၆ လုံး)',
      createClientLabelPlaceholder: 'အမည်မှတ်စု (ဥပမာ — မောင်နှံ)',
      createClientBtn: 'Client အကောင့် ဖန်တီးမည်',
      creatingClientBtn: 'ဖန်တီးနေပါသည်...',
      clientEmailPreviewPrefix: 'ဝင်ရောက်မည့် အီးမေးလ်ပုံစံ — ',
      clientCreatedNotice: (username) =>
        `Client အကောင့် "${username}" ကို အောင်မြင်စွာ ဖန်တီးပြီး ဤမင်္ဂလာပွဲသို့ ချိတ်ဆက်ပြီးပါပြီ။`,
      clientPasswordTooShort: 'စကားဝှက်သည် အနည်းဆုံး စာလုံး ၆ လုံး ရှိရပါမည်။',
      clientUsernameTaken:
        'ဤ Username ကို အသုံးပြုပြီးသား ဖြစ်ပါသည်။ အခြား Username ရွေးပါ သို့မဟုတ် အောက်ရှိ UID ချိတ်ဆက်မှုကို အသုံးပြုပါ။',
      clientInvalidUsername: 'မှန်ကန်သော Username (အင်္ဂလိပ်စာလုံး/နံပါတ်) သို့မဟုတ် Email ထည့်ပေးပါ။',
      clientCreateError: 'Client အကောင့် ဖန်တီး၍ မရပါ။ ထပ်မံကြိုးစားပါ။',
      toggleManualUidLink: 'ရှိပြီးသား Firebase User UID ဖြင့် ချိတ်ဆက်မည်',
      hideManualUidLink: 'UID ချိတ်ဆက်မှု ပိတ်မည်',
      hostUidPlaceholder: 'Firebase User UID ထည့်ပါ',
      hostUsernamePlaceholder: 'Username (ဥပမာ — htinlin-hnin)',
      hostLabelPlaceholder: 'အမည်မှတ်စု (ဥပမာ — သတို့သား/သတို့သမီး)',
      assignHostBtn: 'ချိတ်ဆက်မည်',
      noHostsYet: 'Client အကောင့် မချိတ်ဆက်ရသေးပါ။',
      removeHostBtn: 'ဖယ်ရှားမည်',
      hostAssignedNotice: 'Client ဝင်ရောက်ခွင့်ကို သတ်မှတ်ပြီးပါပြီ။',
      hostInvalidUid: 'မှန်ကန်သော Firebase User UID ထည့်ပေးပါ။',
      legacyBanner: (count) => `ယခင်စမ်းသပ်ထားသော RSVP စာရင်း ${count} ခု တွေ့ရှိပါသည်။`,
      importLegacyBtn: 'ဤမင်္ဂလာပွဲသို့ ကူးယူရန်',
      legacyImported: (count) => `ယခင် RSVP စာရင်း ${count} ခုကို အောင်မြင်စွာ ကူးယူပြီးပါပြီ။`,
      unauthorizedHeading: 'မင်္ဂလာရှင် အကောင့် လိုအပ်ပါသည်',
      unauthorizedPrefix: 'လက်ရှိ ဝင်ရောက်ထားသော အကောင့် ',
      unauthorizedSuffix: ' တွင် ဧည့်သည်စာရင်း ကြည့်ရှုခွင့် မရှိပါ။',
      unauthorizedUidLabel: 'ချိတ်ဆက်ရန် သင့် User UID',
      copyUidBtn: 'UID ကူးရန်',
      copiedUid: 'ကူးပြီးပါပြီ',
      switchAccount: 'အခြားအကောင့် ပြောင်းရန်',
      kpiResponses: 'စုစုပေါင်း စာရင်း',
      kpiTotalGuests: 'စုစုပေါင်း လူဦးရေ',
      kpiAttending: 'တက်ရောက်မည်',
      kpiPending: 'မသတ်မှတ်ရသေး',
      kpiDeclined: 'မတက်ရောက်ပါ',
      searchPlaceholder: 'အမည် သို့မဟုတ် အီးမေးလ် ရှာရန်...',
      filterAll: 'အားလုံး',
      filterYes: 'တက်ရောက်မည်',
      filterUnspecified: 'မသတ်မှတ်သေး',
      filterNo: 'မတက်ပါ',
      refresh: 'ပြန်ဖတ်ရန်',
      exportCsv: 'CSV ထုတ်ရန်',
      loading: 'ဧည့်သည်စာရင်း ဖတ်ယူနေပါသည်...',
      emptyTitle: 'RSVP စာရင်း မရှိသေးပါ',
      emptyDesc: 'ဧည့်သည်များ အကြောင်းပြန်ကြားသည့်အခါ ဤနေရာတွင် ပေါ်လာပါမည်။',
      noMatchTitle: 'ရှာဖွေမှုနှင့် ကိုက်ညီသောစာရင်း မရှိပါ',
      noMatchDesc: 'ရှာဖွေစာသား သို့မဟုတ် အမျိုးအစား ရွေးချယ်မှုကို ပြန်လည်ပြင်ဆင်ကြည့်ပါ။',
      colGuest: 'ဧည့်သည်',
      colStatus: 'အခြေအနေ',
      colGuests: 'လူဦးရေ',
      colNotes: 'မှတ်ချက်',
      colSubmitted: 'ပေးပို့သည့်ရက်',
      colAction: 'လုပ်ဆောင်ချက်',
      statusYes: 'တက်ရောက်မည်',
      statusNo: 'မတက်ရောက်ပါ',
      statusUnspecified: 'မသတ်မှတ်သေး',
      justNow: 'ယခုပဲ',
      deleteTitle: 'ဤ RSVP စာရင်းကို ဖျက်မလား?',
      deleteDescPrefix: 'ဤလုပ်ဆောင်ချက်သည် ',
      deleteDescSuffix: ' ၏ စာရင်းကို အပြီးတိုင် ဖျက်ပစ်ပါမည်။ ပြန်လည်မရနိုင်ပါ။',
      cancel: 'မလုပ်တော့ပါ',
      confirmDelete: 'ဖျက်မည်',
      removing: 'ဖျက်နေပါသည်...',
      loadError: 'ဧည့်သည်စာရင်း ဖတ်ယူ၍ မရပါ။ ထပ်မံကြိုးစားပါ။',
      deleteError: 'ဤစာရင်းကို ဖျက်၍ မရပါ။ ထပ်မံကြိုးစားပါ။',
      sheets: {
        heading: 'Google Sheets စာရင်းချိတ်ဆက်မှု',
        connectedPrefix: 'ချိတ်ဆက်ထားသော Sheet: ',
        notConnected: 'Google Sheets နှင့် မချိတ်ဆက်ရသေးပါ။ အသစ်ဖန်တီးနိုင် သို့မဟုတ် ရှိပြီးသား Sheet လင့်ခ်ထည့်နိုင်ပါသည်။',
        createBtn: 'Google Sheet အသစ်ဖန်တီးရန်',
        creatingBtn: 'ဖန်တီးနေပါသည်...',
        syncBtn: 'Google Sheet သို့ သိမ်းဆည်းရန်',
        syncingBtn: 'သိမ်းဆည်းနေပါသည်...',
        openBtn: 'Sheet ဖွင့်ကြည့်ရန်',
        linkPlaceholder: 'ရှိပြီးသား Google Sheet URL သို့မဟုတ် ID ထည့်ပါ',
        linkBtn: 'ချိတ်ဆက်ရန်',
        reauthNotice: 'Google Sheets အသုံးပြုခွင့် သက်တမ်းကုန်နေပါသည်။ ပြန်လည်ချိတ်ဆက်ပေးပါ။',
        reconnectBtn: 'Google Sheets ပြန်ချိတ်ရန်',
        syncConfirmTitle: 'Google Sheet ကို အပ်ဒိတ်လုပ်မလား?',
        syncConfirmDesc: (count, sheetTitle) =>
          `လက်ရှိ RSVP စာရင်း ${count} ခုဖြင့် "${sheetTitle}" Google Sheet အတွင်းရှိ ဒေတာများကို အပ်ဒိတ်လုပ်ပါမည်။ ဆက်လုပ်မလား?`,
        syncConfirmBtn: 'အတည်ပြုပြီး သိမ်းဆည်းမည်',
        syncSuccess: (count) => `RSVP စာရင်း ${count} ခုကို Google Sheet သို့ အောင်မြင်စွာ သိမ်းဆည်းပြီးပါပြီ။`,
        createSuccess: 'Google Sheet အသစ်ကို အောင်မြင်စွာ ဖန်တီးပြီး ချိတ်ဆက်ပြီးပါပြီ။',
        linkSuccess: 'Google Sheet ကို အောင်မြင်စွာ ချိတ်ဆက်ပြီးပါပြီ။',
        invalidLink: 'မှန်ကန်သော Google Sheet URL သို့မဟုတ် Spreadsheet ID ထည့်ပေးပါ။',
        apiError: 'Google Sheets နှင့် ချိတ်ဆက်၍ မရပါ။ ပြန်လည်ကြိုးစားပါ။',
      },
    },
  },
  en: {
    metaTitle: 'Htin Lin & Hnin — April 2027 Wedding Invitation',
    couple: 'Htin Lin & Hnin',
    partnerOne: 'Htin Lin',
    partnerTwo: 'Hnin',
    nav: {
      schedule: 'Schedule',
      gallery: 'Gallery',
      rsvp: 'RSVP',
      rsvpCta: 'RSVP Now',
    },
    hero: {
      kicker: 'Together with their families',
      lead: 'Request the honor of your presence as we celebrate our marriage amidst the spring gardens and sunlit glass pavilion.',
      dateDisplay: 'Saturday, April 17, 2027',
      shortDate: 'April 17, 2027',
      time: '3:30 PM',
      venueName: 'The Botanical Conservatory Pavilion',
      venueCity: 'Yangon Botanical District',
      primaryCta: 'Leave an RSVP',
      secondaryCta: 'View Event Details',
      imageCaption: 'Fig. 00 — The Glass Conservatory Arch',
    },
    countdown: {
      label: 'Counting down to our day',
      arrivedTitle: 'Today we celebrate Htin Lin & Hnin',
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
    quote:
      'Two lives gathered quietly in spring light, surrounded by the people who shaped our story.',
    scheduleSection: {
      kicker: 'Event Details',
      heading: 'Celebration Schedule & Venue',
      intro:
        'Both the ceremony and reception will take place within the gardens and glass pavilion, allowing guests to enjoy the entire evening in one serene setting.',
      venueLabel: 'Venue Address',
      venueAddress: '142 Garden Terrace Avenue, Blossom Hill Gardens',
      attireLabel: 'Attire',
      dressCode: 'Garden Formal in ivory, sage, warm champagne, or muted earth tones',
      mapsButton: 'Open in Google Maps',
      calendarButton: 'Save to Google Calendar',
      items: [
        {
          index: '01',
          title: 'The Ceremony',
          time: '3:30 PM – 4:30 PM',
          location: 'South Glasshouse Lawn',
          description:
            'Please arrive twenty minutes early to take your seat beneath the botanical arch before the processional begins.',
        },
        {
          index: '02',
          title: 'Garden Cocktail Hour',
          time: '4:45 PM – 6:00 PM',
          location: 'The Hydrangea Courtyard',
          description:
            'Light botanical refreshments, seasonal canapés, and portraits along the stone garden walkway as afternoon light softens.',
        },
        {
          index: '03',
          title: 'The Reception Dinner',
          time: '6:15 PM – 10:00 PM',
          location: 'The Conservatory Pavilion',
          description:
            'An intimate candlelit dinner beneath blooming trees with toasts, acoustic strings, and late-evening cake cutting.',
        },
      ],
    },
    gallerySection: {
      kicker: 'Floral Gallery',
      heading: 'Scenes from the Garden',
      intro:
        'A quiet preview of the spring palette, heirloom blooms, and sunlit conservatory spaces awaiting our celebration.',
      previous: 'Previous',
      next: 'Next',
      closeAria: 'Close gallery viewer',
      viewFullscreen: 'View fullscreen',
      items: {
        bouquet: {
          figure: 'Fig. 01',
          title: 'Heirloom Bridal Bouquet',
          detail: 'White ranunculus, garden roses & champagne silk',
        },
        path: {
          figure: 'Fig. 02',
          title: 'The Hydrangea Walkway',
          detail: 'Morning light leading to the glass pavilion',
        },
        chairs: {
          figure: 'Fig. 03',
          title: 'The Ceremony Lawn',
          detail: 'Wooden seating framed by ivory meadow florals',
        },
        table: {
          figure: 'Fig. 04',
          title: 'Candlelit Reception Table',
          detail: 'Sage linen napkins & antique brass tapers',
        },
      },
    },
    rsvpSection: {
      kicker: 'Kindly Reply',
      heading: 'RSVP Online',
      intro:
        'Please feel free to share your response by March 15, 2027. Confirmed entries sync to our guest database and Google Sheets.',
      optionalNotice:
        'Selecting an attendance status and entering an email are optional—you may simply leave your name and warm wishes.',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g., May Thu Aung',
      emailLabel: 'Email Address',
      emailOptional: 'Optional',
      emailPlaceholder: 'you@example.com',
      attendingLegend: 'Attendance Status',
      attendingOptional: 'Optional',
      yesLabel: 'Joyfully Accepts',
      noLabel: 'Regretfully Declines',
      unspecifiedLabel: 'Decide Later',
      guestsLabel: 'Number of Guests',
      guestsDisabledOption: '0 — Not specified / Not attending',
      guestSingular: 'Guest',
      guestPlural: 'Guests',
      notesLabel: 'Dietary Notes or Wishes (Optional)',
      notesPlaceholder: 'Share any allergies, accessibility requests, or a short note for Htin Lin & Hnin',
      submitButton: 'Send RSVP',
      submittingButton: 'Sending...',
      submitError:
        'We could not record your RSVP right now. Please check your connection and try again.',
      validation: {
        nameRequired: 'Please enter your full name.',
        nameTooLong: 'Name must be 100 characters or fewer.',
        emailInvalid: 'Please enter a valid email address or leave this field blank.',
        guestsRange: 'Please choose between 1 and 6 guests.',
        notesTooLong: 'Notes must be 300 characters or fewer.',
      },
      confirm: {
        yesHeading: 'We look forward to celebrating with you',
        noHeading: 'Thank you for letting us know',
        unspecifiedHeading: 'Thank you for your response',
        yesSummary: (name, count) =>
          `Your attendance for ${count} ${count === 1 ? 'guest' : 'guests'} has been recorded under ${name}.`,
        noSummary: (name) =>
          `Your response has been recorded under ${name}. You will be warmly missed on our wedding day.`,
        unspecifiedSummary: (name) =>
          `Your note has been recorded under ${name}. You can confirm your attendance whenever you are ready.`,
        rowName: 'Guest Name',
        rowEmail: 'Email',
        rowStatus: 'Status',
        rowGuests: 'Party Size',
        statusYes: 'Joyfully Attending',
        statusNo: 'Unable to Attend',
        statusUnspecified: 'Not Specified Yet',
        notProvided: 'Not provided',
        addCalendar: 'Add to Google Calendar',
        submitAnother: 'Submit Another Response',
      },
    },
    footer: {
      hostAccess: 'Host Access (Google Sheets)',
    },
    hostModal: {
      kicker: 'Host Attendance',
      title: 'Htin Lin & Hnin Guest List',
      signOut: 'Sign Out',
      closeAria: 'Close host dashboard',
      checkingAuth: 'Checking Google sign-in...',
      signInHeading: 'Sign in to manage RSVPs & Google Sheets',
      signInDesc:
        'Guest responses are kept private. Sign in with the authorized host Google account to review attendance and sync your database directly to Google Sheets.',
      signInBtn: 'Sign in with Google',
      signingInBtn: 'Signing in...',
      authError: 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.',
      tabClient: 'Client Sign-In',
      tabOwner: 'Owner (Google)',
      clientSignInHeading: 'Sign in to view your RSVP list',
      clientSignInDesc:
        'Enter the username and password provided for your wedding to view attendance totals and export your guest list as CSV.',
      usernameLabel: 'Username or Email',
      usernamePlaceholder: 'e.g., htinlin-hnin',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter password',
      clientSignInBtn: 'Sign In',
      clientAuthError: 'Invalid username or password. Please check your credentials and try again.',
      emailPasswordDisabledHint:
        'Please enable Email/Password Sign-in in Firebase Console (Authentication → Sign-in method → Email/Password).',
      ownerEmailInClientHint:
        'This email is the Site Owner Google account. Please sign in using the "Owner (Google)" tab instead.',
      switchToOwnerBtn: 'Switch to Owner (Google)',
      clientSetupHintPrefix: 'Are you the site owner setting up a couple login? ',
      clientSetupHintLink: 'Sign in with Google',
      clientTooManyAttempts: 'Too many attempts. Please wait a minute and try again.',
      clientReadOnlyBadge: 'View & Export Only',
      ownerRoleBadge: 'Site Owner',
      ownerWeddingLabel: 'Active Wedding',
      addWeddingBtn: 'Add Client Wedding',
      copyLinkBtn: 'Copy Share Link',
      copiedLink: 'Copied',
      createWeddingTitle: 'Add New Client Wedding',
      slugLabel: 'URL Slug (e.g., aung-su)',
      coupleMyLabel: 'Couple Name (Myanmar)',
      coupleEnLabel: 'Couple Name (English)',
      dateMyLabel: 'Date Display (Myanmar)',
      dateEnLabel: 'Date Display (English)',
      saveWeddingBtn: 'Save Wedding',
      weddingSavedNotice: 'Wedding event saved successfully.',
      clientAccessTitle: 'Client Login Access',
      clientAccessDesc:
        'Create a username and password for the couple right here. It will automatically link read-only access to this wedding so you can share the login with them.',
      createClientUsernamePlaceholder: 'Username (e.g., htinlin-hnin)',
      createClientPasswordPlaceholder: 'Password (min. 6 chars)',
      createClientLabelPlaceholder: 'Label (e.g., Couple Login)',
      createClientBtn: 'Create Login',
      creatingClientBtn: 'Creating...',
      clientEmailPreviewPrefix: 'Sign-in email format: ',
      clientCreatedNotice: (username) =>
        `Created client login "${username}" and linked read-only access to this wedding.`,
      clientPasswordTooShort: 'Password must be at least 6 characters long.',
      clientUsernameTaken:
        'That username is already registered. Choose another username or link its existing UID below.',
      clientInvalidUsername: 'Please enter a valid username (letters/numbers) or email address.',
      clientCreateError: 'Could not create the client login right now. Please try again.',
      toggleManualUidLink: 'Or link an existing Firebase User UID',
      hideManualUidLink: 'Hide manual UID linking',
      hostUidPlaceholder: 'Firebase User UID',
      hostUsernamePlaceholder: 'Username (e.g., htinlin-hnin)',
      hostLabelPlaceholder: 'Label (e.g., Couple Login)',
      assignHostBtn: 'Assign Access',
      noHostsYet: 'No client account linked to this wedding yet.',
      removeHostBtn: 'Remove',
      hostAssignedNotice: 'Client read-only access assigned.',
      hostInvalidUid: 'Please enter a valid Firebase User UID.',
      legacyBanner: (count) => `Found ${count} earlier RSVP record(s) from the previous path.`,
      importLegacyBtn: 'Copy Into This Wedding',
      legacyImported: (count) => `Copied ${count} legacy RSVP record(s) successfully.`,
      unauthorizedHeading: 'Host access required',
      unauthorizedPrefix: 'You are signed in as ',
      unauthorizedSuffix: ', which does not have host permission to view guest RSVP details.',
      unauthorizedUidLabel: 'Your User UID for linking',
      copyUidBtn: 'Copy UID',
      copiedUid: 'Copied',
      switchAccount: 'Switch Account',
      kpiResponses: 'Responses',
      kpiTotalGuests: 'Total Guests',
      kpiAttending: 'Attending',
      kpiPending: 'Undecided',
      kpiDeclined: 'Declined',
      searchPlaceholder: 'Search guest or email...',
      filterAll: 'All',
      filterYes: 'Attending',
      filterUnspecified: 'Undecided',
      filterNo: 'Declined',
      refresh: 'Refresh',
      exportCsv: 'Export CSV',
      loading: 'Loading guest responses...',
      emptyTitle: 'No RSVPs yet',
      emptyDesc: 'Guest submissions will appear here as soon as invitations are answered.',
      noMatchTitle: 'No matching guests',
      noMatchDesc: 'Try clearing your search term or switching the status filter.',
      colGuest: 'Guest',
      colStatus: 'Status',
      colGuests: 'Guests',
      colNotes: 'Notes',
      colSubmitted: 'Submitted',
      colAction: 'Action',
      statusYes: 'Attending',
      statusNo: 'Declined',
      statusUnspecified: 'Undecided',
      justNow: 'Just now',
      deleteTitle: 'Remove this RSVP?',
      deleteDescPrefix: 'This will permanently remove the response from ',
      deleteDescSuffix: '. This action cannot be undone.',
      cancel: 'Cancel',
      confirmDelete: 'Remove RSVP',
      removing: 'Removing...',
      loadError: 'Unable to load guest responses right now. Please try again.',
      deleteError: 'Could not delete this RSVP entry. Please try again.',
      sheets: {
        heading: 'Google Sheets RSVP Database',
        connectedPrefix: 'Connected Sheet: ',
        notConnected: 'No Google Sheet connected yet. Create a new sheet or paste an existing link below.',
        createBtn: 'Create Google Sheet',
        creatingBtn: 'Creating...',
        syncBtn: 'Sync to Google Sheet',
        syncingBtn: 'Syncing...',
        openBtn: 'Open Sheet',
        linkPlaceholder: 'Paste existing Google Sheet URL or ID',
        linkBtn: 'Link Sheet',
        reauthNotice: 'Google Sheets access needs to be refreshed. Please reconnect to sync.',
        reconnectBtn: 'Reconnect Google Sheets',
        syncConfirmTitle: 'Update Google Sheet?',
        syncConfirmDesc: (count, sheetTitle) =>
          `This will update "${sheetTitle}" in Google Sheets with all ${count} RSVP record(s). Do you want to continue?`,
        syncConfirmBtn: 'Confirm & Sync',
        syncSuccess: (count) => `Successfully synced ${count} RSVP record(s) to Google Sheets.`,
        createSuccess: 'Created and linked a new Google Sheet for your RSVP database.',
        linkSuccess: 'Connected your existing Google Sheet successfully.',
        invalidLink: 'Please enter a valid Google Sheets URL or Spreadsheet ID.',
        apiError: 'Could not communicate with Google Sheets. Please try again.',
      },
    },
  },
};
