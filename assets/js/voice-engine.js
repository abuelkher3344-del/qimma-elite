/* منصة القمة — Qimma Elite v2.2 | محرك الصوت الذكي: 6 متحدثين (2 معلمات + 4 معلمين) + لهجة مصرية + عربي فصيح + إنجليزي نقي */
(function () {
  const LS_VOICE = 'qimma_voice_settings';

  const SPEAKERS = [
    { id: 'f1', name: 'أ. سارة المنصوري', gender: 'female', role: 'معلمة الأحياء والعلوم (هادئ ومبسّط)', icon: '👩‍🏫', pitch: 1.12, rateMul: 0.98, prefLang: 'ar' },
    { id: 'f2', name: 'أ. ندى الشافعي', gender: 'female', role: 'معلمة اللغة الإنجليزية (نطق واضح وسلس)', icon: '👩‍🏫', pitch: 1.06, rateMul: 0.95, prefLang: 'en' },
    { id: 'm1', name: 'أ. أحمد أبو الخير', gender: 'male', role: 'معلم الفيزياء (شرح خطوة بخطوة)', icon: '👨‍🏫', pitch: 0.88, rateMul: 1.00, prefLang: 'ar' },
    { id: 'm2', name: 'أ. كريم عبد الرحمن', gender: 'male', role: 'معلم الكيمياء (تبسيط المعادلات والعضوية)', icon: '👨‍🏫', pitch: 0.82, rateMul: 1.02, prefLang: 'ar' },
    { id: 'm3', name: 'أ. طارق الحسيني', gender: 'male', role: 'معلم اللغة العربية (نحو وبلاغة بطلاقة)', icon: '👨‍🏫', pitch: 0.93, rateMul: 0.96, prefLang: 'ar' },
    { id: 'm4', name: 'م. يوسف النجار', gender: 'male', role: 'معلم الرياضيات والهندسة (حل سريع ومنظّم)', icon: '👨‍🏫', pitch: 0.86, rateMul: 1.04, prefLang: 'ar' }
  ];

  // Cleanly convert scientific symbols, formulas & abbreviations into smooth spoken Arabic so Arabic TTS never stutters
  const AR_REPLACEMENTS = [
    [/\bVB\b/g, 'القوة الدافعة للبطارية'],
    [/\bReq\b/g, 'المقاومة المكافئة'],
    [/\bRLC\b/g, 'دائرة المقاومة والملف والمكثف'],
    [/\bXL\b/g, 'المفاعلة الحثية'],
    [/\bXC\b/g, 'المفاعلة السعوية'],
    [/\bemf_max\b/gi, 'القوة الدافعة المستحثة العظمى'],
    [/\bemf_eff\b/gi, 'القوة الدافعة المستحثة الفعالة'],
    [/\bemf\b/gi, 'القوة الدافعة المستحثة'],
    [/\bmRNA\b/g, 'الحمض النووي الرسول'],
    [/\btRNA\b/g, 'الحمض النووي الناقل'],
    [/\bDNA\b/g, 'الحمض النووي دي إن إيه'],
    [/\bRNA\b/g, 'الحمض النووي آر إن إيه'],
    [/\bATP\b/g, 'جزيء الطاقة إيه تي بي'],
    [/\bADH\b/g, 'الهرمون المضاد لإدرار البول'],
    [/\bTSH\b/g, 'الهرمون المنبه للدرقية'],
    [/\bACTH\b/g, 'الهرمون المنبه لقشرة الكظرية'],
    [/\bFSH\b/g, 'الهرمون المنبه للحويصلة'],
    [/\bLH\b/g, 'الهرمون المصفر'],
    [/\bGH\b/g, 'هرمون النمو'],
    [/\bFe2O3\b/g, 'أكسيد الحديد الثلاثي الهيماتيت'],
    [/\bFe3O4\b/g, 'أكسيد الحديد المغناطيسي المجنتيت'],
    [/\bFeO\b/g, 'أكسيد الحديد الثنائي'],
    [/\bFeCl3\b/g, 'كلوريد الحديد الثلاثي'],
    [/\bH2SO4\b/g, 'حمض الكبريتيك'],
    [/\bHCl\b/g, 'حمض الهيدروكلوريك'],
    [/\bNaOH\b/g, 'هيدروكسيد الصوديوم'],
    [/\bCaO\b/g, 'أكسيد الكالسيوم'],
    [/\bNH4Cl\b/g, 'كلوريد الأمونيوم'],
    [/\bNa2CO3\b/g, 'كربونات الصوديوم'],
    [/\bC6H6\b/g, 'البنزين العطري'],
    [/\bC2H2\b/g, 'غاز الإيثاين'],
    [/\bCH4\b/g, 'غاز الميثان'],
    [/\bKsp\b/g, 'حاصل الإذابة'],
    [/\bKc\b/g, 'ثابت الاتزان'],
    [/\bKp\b/g, 'ثابت الاتزان للضغوط'],
    [/\bpH\b/g, 'الأس الهيدروجيني'],
    [/\bpOH\b/g, 'الأس الهيدروكسيدي'],
    [/\bKE\b/g, 'طاقة الحركة'],
    [/\bEw\b/g, 'دالة الشغل'],
    [/\bhν\b/g, 'طاقة الفوتون'],
    [/\bρe\b/g, 'المقاومة النوعية'],
    [/\bΦm\b/g, 'الفيض المغناطيسي'],
    [/\bI·r\b/g, 'الهبوط في الجهد الداخلي'],
    [/\bI²·R\b|\bI²R\b/g, 'القدرة الحرارية المفقودة'],
    [/\bV²\/R\b/g, 'مربع الجهد على المقاومة'],
    [/\bQ&A\b/g, 'سؤال وجواب'],
    [/\bOCR\b/g, 'القراءة الضوئية'],
    [/\bPWA\b/g, 'التطبيق التقدمي'],
    [/°C/g, ' درجة مئوية '],
    [/Ω/g, ' أوم '],
    [/\beV\b/g, ' إلكترون فولت '],
    [/π/g, ' باي '],
    [/√/g, ' جذر '],
    [/²/g, ' تربيع '],
    [/³/g, ' تكعيب '],
    [/→|⇒|⇐/g, ' يؤدي إلى '],
    [/⇄|⇌/g, ' في اتجاه عكسي مع '],
    [/=/g, ' يساوي '],
    [/×/g, ' في '],
    [/÷/g, ' على '],
    [/\*/g, ' في '],
    [/\|/g, ' ، '],
    [/[()[\]{}]/g, ' ']
  ];

  const EGYPTIAN_INTROS = [
    'ركّز معايا يا بطل في النقطة المهمة دي: ',
    'خد بالك كويس يا هندسة ويا دكتور: ',
    'خلّيني أبسّطلك الفكرة دي خطوة بخطوة: '
  ];

  let settings = {
    speakerId: 'm1',
    dialect: 'ar-eg', // 'ar-sa' (عربي فصيح), 'ar-eg' (لهجة مصرية مبسطة), 'en-us' (إنجليزي)
    rate: 1.0,
    volume: 1.0
  };

  try {
    const saved = JSON.parse(localStorage.getItem(LS_VOICE) || 'null');
    if (saved) settings = { ...settings, ...saved };
  } catch (_) {}

  let voicesCache = [];

  function refreshVoices() {
    if ('speechSynthesis' in window) {
      voicesCache = window.speechSynthesis.getVoices() || [];
    }
    updateVoiceIndicatorUI();
  }

  function saveSettings() {
    try { localStorage.setItem(LS_VOICE, JSON.stringify(settings)); } catch (_) {}
    updateVoiceIndicatorUI();
  }

  function isEnglishText(text) {
    const enChars = (text.match(/[A-Za-z]/g) || []).length;
    const arChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
    return enChars > arChars * 1.4;
  }

  function cleanTextForSpeech(rawText, mode, paraIndex) {
    let text = String(rawText || '').trim();
    if (!text) return '';

    if (mode === 'en-us' || isEnglishText(text)) {
      return text.replace(/[【】★•]/g, ' ').replace(/\s+/g, ' ').trim();
    }

    // Apply clean Arabic scientific replacements
    AR_REPLACEMENTS.forEach(([regex, rep]) => {
      text = text.replace(regex, ` ${rep} `);
    });

    // Replace stray isolated single Latin formula letters (like I, V, R, A, B, n) cleanly inside Arabic prose
    text = text
      .replace(/(^|\s)[A-Za-z](?=\s|[،.؟!]|$)/g, ' ')
      .replace(/[【】★•▪►#]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (mode === 'ar-eg' && paraIndex === 0 && !text.startsWith('أهلاً') && !text.startsWith('بص') && !text.startsWith('ركّز')) {
      const intro = EGYPTIAN_INTROS[Math.floor(Math.random() * EGYPTIAN_INTROS.length)];
      text = intro + text;
    }
    return text;
  }

  function pickSystemVoice(speaker, targetLangPrefix) {
    if (!voicesCache.length && 'speechSynthesis' in window) {
      voicesCache = window.speechSynthesis.getVoices() || [];
    }
    if (!voicesCache.length) return null;

    const langPool = voicesCache.filter((v) => (v.lang || '').toLowerCase().startsWith(targetLangPrefix));
    const pool = langPool.length ? langPool : voicesCache;

    // Prefer Egypt voice when ar-eg is chosen if available
    if (targetLangPrefix === 'ar' && settings.dialect === 'ar-eg') {
      const eg = pool.filter((v) => /eg|egypt|salma|shakir/i.test((v.lang || '') + ' ' + (v.name || '')));
      if (eg.length) {
        const gMatch = eg.find((v) => speaker.gender === 'female' ? /salma|hoda|female|zira|woman/i.test(v.name) : /shakir|naayf|male|david|man/i.test(v.name));
        if (gMatch) return gMatch;
        return eg[0];
      }
    }

    // Gender keyword preference
    const femaleRe = /female|woman|salma|hoda|laila|mariam|amira|zira|samantha|victoria|google us english|aria|jenny/i;
    const maleRe = /male|man|shakir|naayf|tariq|majed|david|mark|alex|daniel|guy|christopher/i;
    const genderPool = pool.filter((v) => speaker.gender === 'female' ? femaleRe.test(v.name) : maleRe.test(v.name));

    const speakerIdx = SPEAKERS.findIndex((s) => s.id === speaker.id);
    if (genderPool.length) return genderPool[speakerIdx % genderPool.length];
    return pool[speakerIdx % pool.length];
  }

  function getActiveSpeaker() {
    return SPEAKERS.find((s) => s.id === settings.speakerId) || SPEAKERS[0];
  }

  function updateVoiceIndicatorUI() {
    const sp = getActiveSpeaker();
    const langPrefix = settings.dialect === 'en-us' ? 'en' : 'ar';
    const sysVoice = pickSystemVoice(sp, langPrefix);
    const dialectLabel = settings.dialect === 'ar-eg' ? 'لهجة مصرية مبسطة' : settings.dialect === 'en-us' ? 'الإنجليزية' : 'العربية (أسلوب مدرس)';
    const voiceDesc = sysVoice ? `${sysVoice.name} (${sysVoice.lang})` : 'الصوت الافتراضي المدمج بالنظام';
    const summary = `${sp.icon} ${sp.name} • ${dialectLabel} — الصوت الفعلي: ${voiceDesc}`;

    const ind1 = document.getElementById('activeVoiceIndicator');
    if (ind1) ind1.textContent = summary;
    const ind2 = document.getElementById('audioBarVoiceBadge');
    if (ind2) ind2.textContent = `${sp.icon} ${sp.name}`;
  }

  function speakText(rawText, options = {}) {
    if (!('speechSynthesis' in window)) {
      if (window.qimmaToast) window.qimmaToast('القراءة الصوتية غير مدعومة في هذا المتصفح');
      return;
    }

    const sp = getActiveSpeaker();
    const forceLang = options.forceLang || null;
    const effectiveMode = forceLang === 'en-us' ? 'en-us' : (isEnglishText(rawText) && !forceLang ? 'en-us' : settings.dialect);
    const langPrefix = effectiveMode === 'en-us' ? 'en' : 'ar';
    const prepared = cleanTextForSpeech(rawText, effectiveMode, options.paraIndex || 0);
    if (!prepared) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(prepared);
    utter.lang = effectiveMode === 'en-us' ? 'en-US' : (effectiveMode === 'ar-eg' ? 'ar-EG' : 'ar-SA');
    utter.rate = Math.max(0.6, Math.min(2.0, (options.rate || settings.rate) * sp.rateMul));
    utter.pitch = sp.pitch;
    utter.volume = Math.max(0.1, Math.min(1.0, settings.volume));

    const sysVoice = pickSystemVoice(sp, langPrefix);
    if (sysVoice) utter.voice = sysVoice;

    if (options.onend) utter.onend = options.onend;
    if (options.onerror) utter.onerror = options.onerror;
    window.speechSynthesis.speak(utter);
    updateVoiceIndicatorUI();
  }

  window.QIMMA_VOICE = {
    SPEAKERS,
    getSettings: () => ({ ...settings }),
    setSpeaker: (id) => { settings.speakerId = id; saveSettings(); },
    setDialect: (d) => { settings.dialect = d; saveSettings(); },
    setRate: (r) => { settings.rate = Number(r) || 1.0; saveSettings(); },
    setVolume: (v) => { settings.volume = Number(v) || 1.0; saveSettings(); },
    speak: speakText,
    stop: () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); },
    testVoice: () => {
      const sp = getActiveSpeaker();
      const sample = settings.dialect === 'en-us'
        ? `Hello champion! I am ${sp.name}, ready to help you master your English lessons step by step.`
        : settings.dialect === 'ar-eg'
          ? `أهلاً بك يا بطل في منصة القمة! أنا ${sp.name}، وهشرحلك دروس تالتة ثانوي علمي خطوة بخطوة ببساطة ومن غير تعقيد.`
          : `مرحباً بك في منصة القمة. أنا ${sp.name}، سأساعدك في فهم القوانين والملخصات بوضوح وإتقان.`;
      speakText(sample, { paraIndex: 1 });
    },
    refreshVoices,
    updateVoiceIndicatorUI
  };

  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }
})();
