/* منصة القمة — Qimma Elite v2.0 | قسم اللغة الإنجليزية: دروس مبسطة بأسلوب مدرس + أداة حفظ الكلمات مع النطق الصوتي */
(function () {
  const LS_VOCAB_MASTERED = 'qimma_vocab_mastered';
  const LS_VOCAB_CUSTOM = 'qimma_vocab_custom';

  const DEFAULT_VOCAB = [
    { id: 'v1', unit: 'Unit 1: Read All About It', word: 'broadsheet', ar: 'جريدة رسمية رصينة (كبيرة الحجم)', ex: 'A broadsheet newspaper usually covers serious political and economic news.' },
    { id: 'v2', unit: 'Unit 1: Read All About It', word: 'tabloid', ar: 'صحيفة شعبية (تركز على الإثارة والصور)', ex: 'Tabloids often use short sensational headlines to attract readers.' },
    { id: 'v3', unit: 'Unit 1: Read All About It', word: 'piracy', ar: 'القرصنة الإلكترونية (سرقة حقوق النشر)', ex: 'Digital piracy harms authors and publishing companies worldwide.' },
    { id: 'v4', unit: 'Unit 1: Read All About It', word: 'bias', ar: 'تحيّز (عدم موضوعية في عرض الخبر)', ex: 'Good journalists avoid bias by presenting both sides of the story.' },
    { id: 'v5', unit: 'Unit 2: Her Story', word: 'pioneer', ar: 'رائد / رائدة في مجال ما', ex: 'Dr. Samira Moussa was a true pioneer in nuclear physics.' },
    { id: 'v6', unit: 'Unit 2: Her Story', word: 'stereotype', ar: 'صورة نمطية شائعة', ex: 'Successful female engineers have broken the old stereotype.' },
    { id: 'v7', unit: 'Unit 2: Her Story', word: 'determination', ar: 'إصرار وعزيمة قوية', ex: 'With hard work and determination, you can join any summit college.' },
    { id: 'v8', unit: 'Unit 3: Beyond Imagination', word: 'immersive', ar: 'غامر (يجعلك تعيش التجربة بالكامل)', ex: 'Virtual reality creates an immersive learning experience for students.' },
    { id: 'v9', unit: 'Unit 3: Beyond Imagination', word: 'implement', ar: 'ينفّذ / يطبّق خطة أو نظاماً', ex: 'The ministry decided to implement new digital exams nationwide.' },
    { id: 'v10', unit: 'Unit 3: Beyond Imagination', word: 'artificial intelligence', ar: 'الذكاء الاصطناعي', ex: 'Artificial intelligence helps doctors diagnose diseases faster.' },
    { id: 'v11', unit: 'Unit 4: Taking Care of Ourselves', word: 'burnout', ar: 'إرهاق واحتراق نفسي ودراسي', ex: 'Taking short study breaks prevents burnout before final exams.' },
    { id: 'v12', unit: 'Unit 4: Taking Care of Ourselves', word: 'well-being', ar: 'الصحة النفسية والجسدية / العافية', ex: 'Good sleep and balanced nutrition improve your mental well-being.' },
    { id: 'v13', unit: 'Unit 5: The Future of Work', word: 'procrastinate', ar: 'يسوّف / يؤجل المذاكرة والمهام', ex: 'Never procrastinate your physics revision until the night before the exam.' },
    { id: 'v14', unit: 'Unit 5: The Future of Work', word: 'efficiently', ar: 'بكفاءة وإتقان دون إهدار وقت', ex: 'Organizing your daily schedule helps you study more efficiently.' },
    { id: 'v15', unit: 'Unit 6: Environment & Science', word: 'sustainable', ar: 'مستدام (صديق للبيئة ويدوم طويلاً)', ex: 'Solar energy is a clean and sustainable source of electricity.' },
    { id: 'v16', unit: 'Unit 6: Environment & Science', word: 'breakthrough', ar: 'إنجاز أو اختراق علمي كبير', ex: 'Scientists announced a major breakthrough in renewable energy.' }
  ];

  const GRAMMAR_LESSONS = [
    {
      id: 'eng-g1',
      title: 'الدرس 1 (بأسلوب مدرس): الفرق الذهبي بين Past Simple و Present Perfect و Past Perfect',
      steps: [
        'بص يا بطل: أي حدث حصل وخلص في وقت محدد في الماضي (زي yesterday / last week / in 2020) استخدم فوراً الماضي البسيط (Past Simple) مثل: I finished Chapter 1 yesterday.',
        'أما لو الحدث بدأ في الماضي ولسه أثره موجود دلوقتي أو معاه كلمات زي (since / for / just / already / yet)، هنا نستخدم المضارع التام (have / has + P.P) مثل: I have studied Physics for three hours.',
        'طب لو عندي حدثين اتنين في الماضي؟ الحدث الأقدم (اللي حصل الأول) ياخد ماضي تام (had + P.P)، والحدث الأحدث ياخد ماضي بسيط! مثال: After I had revised the laws, I solved the exam.',
        'تريكة الامتحان: بعد since ييجي تاريخ محدد أو جملة ماضي بسيط، وقبلها مضارع تام — ومع By the time + ماضي بسيط استخدم ماضي تام في الجملة التانية!'
      ]
    },
    {
      id: 'eng-g2',
      title: 'الدرس 2 (بأسلوب مدرس): روابط التناقض والسببية (Although / Despite / Causative)',
      steps: [
        'أول قاعدة مضمونة في امتحان تالتة ثانوي: Although / Even though ييجي بعدهم جملة كاملة (فاعل + فعل)، مثال: Although it was raining, he went to the lesson.',
        'أما Despite / In spite of فييجي بعدهم اسم (Noun) أو فعل آخره ing (V-ing) فقط! مثال: Despite the heavy rain, he went to the lesson.',
        'نيجي للسببية (Causative): لو حد تاني عمل لك الحاجة (مثلاً الميكانيكي صلح عربيتك)، بنقول: have / get + المفعول + التصريف الثالث (P.P). مثال: I had my laptop repaired yesterday.',
        'ولو ذكرت الشخص اللي عمل الفعل: have + شخص + مصدر بدون to، أما get + شخص + to + المصدر!'
      ]
    },
    {
      id: 'eng-g3',
      title: 'الدرس 3 (بأسلوب مدرس): الاستنتاج في الحاضر والماضي (Modal Deduction)',
      steps: [
        'لو متأكد بنسبة 100% إن حاجة حصلت في الماضي: استخدم must have + P.P. مثال: He got 60/60; he must have studied very hard.',
        'لو متأكد إن الحاجة مستحيل تكون حصلت في الماضي: استخدم can\'t have + P.P (وإياك تستخدم mustn\'t have في الاستنتاج!).',
        'لو مش متأكد (مجرد احتمال): استخدم might / may / could have + P.P.'
      ]
    }
  ];

  let mastered = [];
  let customVocab = [];
  let selectedUnit = 'all';
  let activeSubTab = 'vocab';

  try {
    mastered = JSON.parse(localStorage.getItem(LS_VOCAB_MASTERED) || '[]');
    customVocab = JSON.parse(localStorage.getItem(LS_VOCAB_CUSTOM) || '[]');
  } catch (_) {}

  function saveState() {
    try {
      localStorage.setItem(LS_VOCAB_MASTERED, JSON.stringify(mastered));
      localStorage.setItem(LS_VOCAB_CUSTOM, JSON.stringify(customVocab));
    } catch (_) {}
  }

  function speakEnglish(text) {
    if (window.QIMMA_VOICE) {
      window.QIMMA_VOICE.speak(text, { forceLang: 'en-us' });
      return;
    }
    if (!('speechSynthesis' in window)) {
      if (window.qimmaToast) window.qimmaToast('النطق الصوتي غير مدعوم في هذا المتصفح');
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  }

  function getAllVocab() {
    return [...customVocab, ...DEFAULT_VOCAB];
  }

  function renderEnglishHub() {
    const host = document.getElementById('englishHubBody');
    if (!host) return;

    document.querySelectorAll('[data-engtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.engtab === activeSubTab);
    });

    const allWords = getAllVocab();
    const masteredCount = allWords.filter((w) => mastered.includes(w.id)).length;
    const progEl = document.getElementById('engVocabProgress');
    if (progEl) progEl.textContent = `المحفوظ: ${masteredCount} / ${allWords.length}`;

    if (activeSubTab === 'vocab') {
      const units = ['all', ...new Set(allWords.map((w) => w.unit))];
      const q = (document.getElementById('engSearchInp')?.value || '').trim().toLowerCase();
      const filtered = allWords.filter((w) => {
        if (selectedUnit === 'review' && mastered.includes(w.id)) return false;
        if (selectedUnit !== 'all' && selectedUnit !== 'review' && w.unit !== selectedUnit) return false;
        if (q && !(w.word + ' ' + w.ar + ' ' + w.ex).toLowerCase().includes(q)) return false;
        return true;
      });

      host.innerHTML = `
        <div class="search-row">
          <input type="search" id="engSearchInp" class="input" value="${q.replace(/"/g, '&quot;')}" placeholder="ابحث عن كلمة إنجليزية أو معناها...">
          <select id="engUnitSel" class="select" style="max-width:170px">
            <option value="all" ${selectedUnit === 'all' ? 'selected' : ''}>كل الوحدات (${allWords.length})</option>
            <option value="review" ${selectedUnit === 'review' ? 'selected' : ''}>🔁 تحتاج مراجعة فقط</option>
            ${units.filter((u) => u !== 'all').map((u) => `<option value="${u}" ${selectedUnit === u ? 'selected' : ''}>${u}</option>`).join('')}
          </select>
        </div>

        <details class="card" style="margin-bottom:12px;padding:12px 14px">
          <summary style="cursor:pointer;font-weight:800;font-size:.92rem;color:var(--primary)">➕ أضف كلمة إنجليزية جديدة لقائمة حفظك</summary>
          <div style="display:grid;gap:8px;margin-top:10px">
            <input type="text" id="newEnWord" class="input" dir="ltr" placeholder="English word (e.g. perseverance)">
            <input type="text" id="newArMean" class="input" placeholder="المعنى بالعربية (مثال: المثابرة والإصرار)">
            <input type="text" id="newEnEx" class="input" dir="ltr" placeholder="Example sentence (optional)">
            <button class="btn btn-primary btn-sm" id="addCustomWordBtn" type="button">💾 حفظ الكلمة بالنطق الصوتي</button>
          </div>
        </details>

        <div class="grid-2">
          ${filtered.map((w) => {
            const isM = mastered.includes(w.id);
            return `
              <article class="vocab-card ${isM ? 'mastered' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                  <span class="tag blue" style="font-size:.7rem">${w.unit}</span>
                  <button class="btn btn-blue btn-sm" type="button" data-speak-en="${w.word.replace(/"/g, '&quot;')}" title="نطق الكلمة">🔊 نطق</button>
                </div>
                <div class="vocab-word-en">${w.word}</div>
                <div style="font-size:.94rem;font-weight:800;color:var(--text)">${w.ar}</div>
                ${w.ex ? `<div style="font-size:.82rem;color:var(--text-soft);direction:ltr;text-align:left;background:var(--bg-soft);padding:7px 9px;border-radius:9px">${w.ex}</div>` : ''}
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">
                  ${w.ex ? `<button class="btn btn-secondary btn-sm" type="button" data-speak-en="${w.ex.replace(/"/g, '&quot;')}">🎧 نطق المثال</button>` : ''}
                  <button class="btn ${isM ? 'btn-primary' : 'btn-gold'} btn-sm" type="button" data-toggle-master="${w.id}">${isM ? '✅ تم الحفظ' : '🔁 قيد المراجعة'}</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;

      document.getElementById('engSearchInp').addEventListener('input', () => renderEnglishHub());
      document.getElementById('engUnitSel').addEventListener('change', (e) => {
        selectedUnit = e.target.value;
        renderEnglishHub();
      });
      document.getElementById('addCustomWordBtn').addEventListener('click', () => {
        const word = document.getElementById('newEnWord').value.trim();
        const ar = document.getElementById('newArMean').value.trim();
        const ex = document.getElementById('newEnEx').value.trim();
        if (!word || !ar) {
          if (window.qimmaToast) window.qimmaToast('يرجى كتابة الكلمة الإنجليزية ومعناها');
          return;
        }
        customVocab.unshift({ id: 'vc' + Date.now(), unit: 'كلماتي الخاصة', word, ar, ex });
        saveState();
        renderEnglishHub();
        if (window.qimmaToast) window.qimmaToast('تمت إضافة الكلمة لقائمة الحفظ');
      });

      host.querySelectorAll('[data-speak-en]').forEach((b) => {
        b.addEventListener('click', () => speakEnglish(b.dataset.speakEn));
      });
      host.querySelectorAll('[data-toggle-master]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.toggleMaster;
          if (mastered.includes(id)) mastered = mastered.filter((x) => x !== id);
          else mastered.push(id);
          saveState();
          renderEnglishHub();
        });
      });
    } else if (activeSubTab === 'grammar') {
      host.innerHTML = GRAMMAR_LESSONS.map((g) => `
        <article class="card" style="margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <h3 style="margin:0;font-size:1rem;color:var(--primary-dark)">${g.title}</h3>
            <button class="btn btn-gold btn-sm" type="button" data-listen-gr="${g.id}">🎧 استمع لشرح المدرس</button>
          </div>
          ${g.steps.map((st, idx) => `
            <div class="law-box" style="margin-bottom:8px"><strong>خطوة ${idx + 1}:</strong> ${st}</div>
          `).join('')}
        </article>
      `).join('');

      host.querySelectorAll('[data-listen-gr]').forEach((b) => {
        b.addEventListener('click', () => {
          const item = GRAMMAR_LESSONS.find((x) => x.id === b.dataset.listenGr);
          if (item && window.qimmaStartAudio) {
            window.qimmaStartAudio(item.id, item.title, item.steps);
          }
        });
      });
    } else if (activeSubTab === 'quiz') {
      const pool = allWords.slice(0, 12);
      const qWord = pool[Math.floor(Math.random() * pool.length)];
      const distractors = pool.filter((x) => x.id !== qWord.id).sort(() => Math.random() - 0.5).slice(0, 3);
      const choices = [qWord, ...distractors].sort(() => Math.random() - 0.5);

      host.innerHTML = `
        <div class="card" style="text-align:center">
          <span class="tag gold">اختبار سريع لحفظ الكلمات</span>
          <div class="vocab-word-en" style="text-align:center;font-size:1.6rem;margin:12px 0">${qWord.word}</div>
          <button class="btn btn-blue btn-sm" type="button" id="quizSpeakBtn" style="margin-bottom:14px">🔊 استمع للنطق</button>
          <div style="display:grid;gap:8px;max-width:440px;margin:0 auto">
            ${choices.map((c) => `
              <button class="exam-option" style="justify-content:center" type="button" data-qchoice="${c.id}">${c.ar}</button>
            `).join('')}
          </div>
          <div id="vocabQuizFeedback" style="margin-top:12px;font-weight:800"></div>
          <button class="btn btn-primary btn-sm" type="button" id="nextVocabQuizBtn" style="margin-top:10px">السؤال التالي ←</button>
        </div>
      `;

      document.getElementById('quizSpeakBtn').addEventListener('click', () => speakEnglish(qWord.word));
      document.getElementById('nextVocabQuizBtn').addEventListener('click', () => renderEnglishHub());
      host.querySelectorAll('[data-qchoice]').forEach((b) => {
        b.addEventListener('click', () => {
          const ok = b.dataset.qchoice === qWord.id;
          b.classList.add(ok ? 'correct' : 'wrong');
          document.getElementById('vocabQuizFeedback').innerHTML = ok
            ? `<span style="color:var(--primary)">✅ إجابة صحيحة! أحسنت يا بطل.</span>`
            : `<span style="color:var(--danger)">❌ الإجابة الصحيحة هي: ${qWord.ar}</span>`;
        });
      });
    }
  }

  window.openQimmaEnglishHub = function (subTab = 'vocab') {
    activeSubTab = subTab;
    renderEnglishHub();
  };

  window.initQimmaEnglishHub = function () {
    document.querySelectorAll('[data-engtab]').forEach((b) => {
      b.addEventListener('click', () => {
        activeSubTab = b.dataset.engtab;
        renderEnglishHub();
      });
    });
    renderEnglishHub();
  };
})();
