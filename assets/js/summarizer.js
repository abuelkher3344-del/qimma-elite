/* منصة القمة — Qimma Elite | محرك «الملخِّص الذكي» الفوري (أوفلاين 100% بدون API) */
(function () {
  const STOP_WORDS = new Set([
    'في', 'من', 'على', 'إلى', 'عن', 'مع', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي',
    'الذين', 'اللواتي', 'هو', 'هي', 'هم', 'هن', 'كان', 'كانت', 'يكون', 'تكون', 'إن',
    'أن', 'لأن', 'كما', 'أو', 'ثم', 'بل', 'لكن', 'حتى', 'منذ', 'عند', 'عندما', 'حيث',
    'كل', 'بعض', 'بين', 'فوق', 'تحت', 'أمام', 'خلف', 'خلال', 'عبر', 'بعد', 'قبل', 'ما',
    'لا', 'لم', 'لن', 'قد', 'فقط', 'أي', 'أيضاً', 'أكثر', 'أقل', 'جداً', 'وهو', 'وهي',
    'والتي', 'والذي', 'فيها', 'فيه', 'منها', 'منه', 'عليها', 'عليه', 'لها', 'له',
    'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'of', 'and', 'or', 'for',
    'with', 'by', 'as', 'that', 'this', 'it', 'be', 'from', 'an', 'a'
  ]);

  const EDU_BOOST_TERMS = [
    'قانون', 'قاعدة', 'تعريف', 'يُعرف', 'يعرف', 'يتناسب', 'يساوي', 'تساوي', 'ينتج',
    'بسبب', 'نتيجة', 'يتميز', 'تتميز', 'وظيفة', 'أهمية', 'شرط', 'ملاحظة', 'تريكة',
    'المعادلة', 'الوحدة', 'الفرق', 'أنواع', 'تنقسم', 'يتكون', 'تتكون', 'العلاقة',
    'طردياً', 'عكسياً', 'ثابت', 'عظمى', 'صغرى', 'صفراً', 'أكسدة', 'اختزال', 'هرمون',
    'law', 'formula', 'because', 'equals', 'proportional', 'definition'
  ];

  const SAMPLES = {
    physics: 'قانون أوم للدائرة المغلقة ينص على أن شدة التيار الكلي المار في الدائرة تساوي القوة الدافعة الكهربية للبطارية مقسومة على المقاومة الكلية للدائرة (I = VB / (Req + r)). ويتوقف فرق الجهد بين طرفي البطارية في حالة التفريغ على شدة التيار والمقاومة الداخلية من العلاقة V = VB - I·r. لذلك عند زيادة المقاومة الخارجية يقل التيار الكلي فيقل الهبوط في الجهد الداخلي I·r ويزداد فرق الجهد بين طرفي البطارية. أما المقاومة النوعية للموصل ρe فهي خاصية فيزيائية مميزة للمادة لا تتغير بطول السلك أو مساحته، وإنما تتوقف فقط على نوع المادة ودرجة الحرارة. وعند سحب سلك بانتظام يظل حجمه ثابتاً فتتناسب مقاومته طردياً مع مربع الطول وعكسياً مع مربع المساحة.',
    biology: 'تُعد الغدة النخامية سيدة الغدد الصماء في جسم الإنسان لأنها تتحكم في نشاط معظم الغدد الأخرى، وتنقسم إلى جزء غدي (الفص الأمامي والأوسط) وجزء عصبي (الفص الخلفي). يفرز الفص الأمامي هرمون النمو GH وهرمونات منبهة للغدد مثل TSH للدرقية و ACTH لقشرة الكظرية و FSH و LH للمناسل. بينما يخزن الفص الخلفي ويحرر هرمونين تفرزهما خلايا عصبية في منطقة تحت المهاد هما: الهرمون المضاد لإدرار البول ADH الذي يقلل كمية البول ويرفع ضغط الدم، وهرمون الأوكسيتوسين المنظم لتقلصات الرحم. كما تفرز الغدة الدرقية هرمون الثيروكسين المسؤول عن الأيض الأساسي ويحتاج إلى عنصر اليود، وهرمون الكالسيتونين الذي يخفض نسبة الكالسيوم في الدم.'
  };

  let lastPlainSummary = '';
  let lastSummaryParagraphs = [];

  function normalizeWord(w) {
    return w
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[^\u0600-\u06FFa-z0-9]/gi, '');
  }

  function splitSentences(text) {
    const cleaned = text.replace(/\r/g, '\n').replace(/[ \t]+/g, ' ').trim();
    if (!cleaned) return [];
    const chunks = cleaned
      .split(/(?<=[.!؟?\n])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 12);
    if (chunks.length <= 1 && cleaned.length > 140) {
      return cleaned
        .split(/[،,؛;]\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 12);
    }
    return chunks.length ? chunks : [cleaned];
  }

  function scoreSentences(sentences) {
    const freq = new Map();
    const tokenized = sentences.map((s) => {
      const words = s.split(/\s+/).map(normalizeWord).filter((w) => w.length > 2 && !STOP_WORDS.has(w));
      words.forEach((w) => freq.set(w, (freq.get(w) || 0) + 1));
      return words;
    });

    const maxFreq = Math.max(1, ...freq.values());

    return sentences.map((text, idx) => {
      const words = tokenized[idx];
      let score = 0;
      words.forEach((w) => {
        score += (freq.get(w) || 0) / maxFreq;
      });
      if (words.length > 0) score = score / Math.sqrt(words.length);

      // Position bonus (first & last sentences carry thesis/conclusion)
      if (idx === 0) score += 0.45;
      else if (idx === sentences.length - 1) score += 0.2;

      // Educational keywords & formula bonus
      const lower = text.toLowerCase();
      EDU_BOOST_TERMS.forEach((term) => {
        if (lower.includes(term)) score += 0.35;
      });
      if (/[=÷×√∑∫]|->|→|\d+\s*(%|°|Ω|eV|mol|Hz|m\/s|V|A|J)/i.test(text)) {
        score += 0.65;
      }

      return { idx, text, score };
    });
  }

  function pickCount(total, ratioKey) {
    if (total <= 1) return total;
    const ratios = { short: 0.35, medium: 0.58, detailed: 0.82 };
    const mins = { short: 2, medium: 3, detailed: 5 };
    const maxs = { short: 3, medium: 5, detailed: 8 };
    const raw = Math.round(total * (ratios[ratioKey] || 0.58));
    return Math.max(Math.min(mins[ratioKey] || 2, total), Math.min(maxs[ratioKey] || 5, Math.min(total, raw)));
  }

  function extractFormulas(text) {
    const matches = [];
    const lines = splitSentences(text);
    lines.forEach((s) => {
      const eq = s.match(/[A-Za-z0-9\u0600-\u06FF\s()·/*+-]{2,28}=\s*[A-Za-z0-9\u0600-\u06FF\s()·/*+-^√π]{1,36}/g);
      if (eq) eq.forEach((m) => { const t = m.trim(); if (t.length >= 5 && !matches.includes(t)) matches.push(t); });
    });
    return matches.slice(0, 6);
  }

  function buildQuickQuestions(selected) {
    return selected.map((item, i) => {
      const s = item.text;
      let q = '';
      if (s.includes('لأن') || s.includes('بسبب')) {
        const parts = s.split(/لأن|بسبب/);
        q = `علّل / فسّر: ${parts[0].replace(/[،,:.]+$/, '').trim()}؟`;
      } else if (s.includes('ينص على') || s.includes('تُعد') || s.includes('هي ') || s.includes('هو ')) {
        const lead = s.split(/ينص على|تُعد|هي |هو /)[0].trim();
        q = lead.length >= 4 && lead.length <= 55
          ? `ما المقصود أو القاعدة الأساسية حول: «${lead}»؟`
          : `اذكر المفهوم العلمي الدقيق المستفاد من النقطة (${i + 1}):`;
      } else if (s.includes('=')) {
        q = `ما العلاقة الرياضية أو القانون المرتبط بهذه الجزئية (${i + 1})؟`;
      } else if (s.includes('تنقسم') || s.includes('يتكون') || s.includes('أنواع')) {
        const lead = s.split(/تنقسم|يتكون|أنواع/)[0].trim();
        q = `ما أقسام أو مكونات ${lead || 'هذا المفهوم'}؟`;
      } else {
        const preview = s.split(/\s+/).slice(0, 6).join(' ');
        q = `اشرح بإيجاز الفكرة الرئيسية حول: «${preview}...»؟`;
      }
      return { q, a: s };
    });
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function runSummarize() {
    const inputEl = document.getElementById('sumInput');
    const mode = document.getElementById('sumMode').value;
    const level = document.getElementById('sumLevel').value;
    const outWrap = document.getElementById('sumOutputWrap');
    const outBody = document.getElementById('sumOutputBody');
    const statsEl = document.getElementById('sumOutputStats');

    const raw = (inputEl.value || '').trim();
    if (raw.length < 25) {
      if (window.qimmaToast) window.qimmaToast('يرجى إدخال نص أو فقرة دراسية (25 حرفاً على الأقل)');
      return;
    }

    const sentences = splitSentences(raw);
    const scored = scoreSentences(sentences);
    const k = pickCount(sentences.length, level);
    const selected = scored
      .slice()
      .sort((a, b) => b.score - a.score)
      .slice(0, k)
      .sort((a, b) => a.idx - b.idx);

    const origWords = raw.split(/\s+/).filter(Boolean).length;
    const formulas = extractFormulas(raw);

    if (mode === 'comprehensive') {
      const topComprehensive = scored
        .slice()
        .sort((a, b) => b.score - a.score)
        .slice(0, Math.min(sentences.length, Math.max(k + 2, 4)))
        .sort((a, b) => a.idx - b.idx);
      const overview = selected.map((x) => x.text).join(' ');
      const takeaways = topComprehensive.map((x) => x.text);
      const lessons = topComprehensive
        .filter((x, idx) => idx < 4)
        .map((x) => x.text);
      const qaPairs = buildQuickQuestions(selected.slice(0, Math.min(selected.length, 4)));

      lastSummaryParagraphs = [
        'الملخص الشامل: ' + overview,
        ...lessons.map((l, i) => `الدرس المستفاد ${i + 1}: ${l}`),
        ...qaPairs.map((p, i) => `سؤال مراجعة ${i + 1}: ${p.q} الإجابة: ${p.a}`)
      ];

      lastPlainSummary = [
        '=== الملخص الشامل ===',
        overview,
        '',
        '=== الجمل المفيدة والمفاهيم الأساسية ===',
        ...takeaways.map((t, i) => `${i + 1}. ${t}`),
        ...(formulas.length ? ['', '=== القوانين والعلاقات ===', ...formulas.map((f) => `• ${f}`)] : []),
        '',
        '=== الدروس المستفادة والنتائج الرئيسية ===',
        ...lessons.map((l) => `★ ${l}`),
        '',
        '=== أسئلة مراجعة سريعة (سؤال وجواب) ===',
        ...qaPairs.map((p, i) => `س${i + 1}: ${p.q}\nج: ${p.a}`)
      ].join('\n');

      const sumWords = overview.split(/\s+/).filter(Boolean).length;
      statsEl.textContent = `تحليل شامل • ${takeaways.length} مفاهيم • ${qaPairs.length} أسئلة`;

      outBody.innerHTML = `
        <div style="margin-bottom:12px">
          <h4 style="margin:0 0 6px;font-size:.92rem;color:var(--primary-dark)">📘 الملخص الشامل</h4>
          <div class="law-box" style="margin:0;line-height:1.8">${escapeHtml(overview)}</div>
        </div>

        <div style="margin-bottom:12px">
          <h4 style="margin:0 0 6px;font-size:.92rem;color:var(--blue)">💡 الجمل المفيدة والمفاهيم الأساسية والقوانين</h4>
          <ul style="margin:0 0 8px;padding-right:18px;font-size:.88rem;line-height:1.75">
            ${takeaways.map((t) => `<li style="margin-bottom:5px">${escapeHtml(t)}</li>`).join('')}
          </ul>
          ${formulas.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px">${formulas.map((f) => `<span class="formula-ltr">${escapeHtml(f)}</span>`).join('')}</div>` : ''}
        </div>

        <div style="margin-bottom:12px">
          <h4 style="margin:0 0 6px;font-size:.92rem;color:var(--gold)">🎯 الدروس المستفادة والنتائج الرئيسية</h4>
          ${lessons.map((l) => `<div class="trick-box" style="margin-bottom:7px;font-size:.88rem">★ ${escapeHtml(l)}</div>`).join('')}
        </div>

        <div>
          <h4 style="margin:0 0 6px;font-size:.92rem;color:var(--purple)">❓ أسئلة مراجعة سريعة (سؤال وجواب)</h4>
          ${qaPairs.map((p, i) => `
            <div class="qa-card" style="margin-bottom:8px;padding:10px 12px">
              <div style="font-weight:800;font-size:.88rem;margin-bottom:6px">س${i + 1}: ${escapeHtml(p.q)}</div>
              <button class="btn btn-secondary btn-sm" type="button" data-sum-qa="comp-${i}">👁️ عرض الإجابة</button>
              <div class="qa-ans" id="sum-qa-comp-${i}" style="display:none;font-size:.86rem">${escapeHtml(p.a)}</div>
            </div>
          `).join('')}
        </div>
      `;

      outBody.querySelectorAll('[data-sum-qa]').forEach((b) => {
        b.addEventListener('click', () => {
          const box = document.getElementById('sum-qa-' + b.dataset.sumQa);
          const open = box.style.display === 'none';
          box.style.display = open ? 'block' : 'none';
          b.textContent = open ? '🙈 إخفاء الإجابة' : '👁️ عرض الإجابة';
        });
      });
    } else if (mode === 'concise') {
      const merged = selected.map((x) => x.text).join(' ');
      lastPlainSummary = merged;
      lastSummaryParagraphs = selected.map((x) => x.text);
      const sumWords = merged.split(/\s+/).filter(Boolean).length;
      const savedPct = Math.max(0, Math.round((1 - sumWords / Math.max(1, origWords)) * 100));
      statsEl.textContent = `اختصار ${savedPct}% • ${sumWords} كلمة من أصل ${origWords}`;
      outBody.innerHTML = `
        <div class="law-box" style="margin:0 0 10px;font-size:.88rem;line-height:1.8">${escapeHtml(merged)}</div>
        ${formulas.length ? `<div style="margin-top:8px"><strong style="font-size:.82rem">📐 قوانين/علاقات مستخرجة:</strong><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${formulas.map((f) => `<span class="formula-ltr">${escapeHtml(f)}</span>`).join('')}</div></div>` : ''}
      `;
    } else if (mode === 'bullets') {
      lastSummaryParagraphs = selected.map((x) => x.text);
      lastPlainSummary = selected.map((x, i) => `${i + 1}. ${x.text}`).join('\n')
        + (formulas.length ? '\n\nالقوانين والعلاقات:\n' + formulas.map((f) => `• ${f}`).join('\n') : '');
      const sumWords = lastPlainSummary.split(/\s+/).filter(Boolean).length;
      statsEl.textContent = `${selected.length} نقاط رئيسية • ${formulas.length} قوانين`;
      outBody.innerHTML = `
        <ul style="margin:0 0 10px;padding-right:18px;font-size:.87rem;line-height:1.75">
          ${selected.map((x) => `<li style="margin-bottom:6px">${escapeHtml(x.text)}</li>`).join('')}
        </ul>
        ${formulas.length ? `<div class="trick-box" style="margin:0"><strong>📐 القوانين والعلاقات المستخرجة:</strong><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${formulas.map((f) => `<span class="formula-ltr">${escapeHtml(f)}</span>`).join('')}</div></div>` : ''}
      `;
    } else {
      const qaPairs = buildQuickQuestions(selected);
      lastSummaryParagraphs = qaPairs.map((p, i) => `السؤال ${i + 1}: ${p.q} الإجابة: ${p.a}`);
      lastPlainSummary = qaPairs.map((p, i) => `س${i + 1}: ${p.q}\nج: ${p.a}`).join('\n\n');
      statsEl.textContent = `${qaPairs.length} أسئلة مراجعة سريعة`;
      outBody.innerHTML = qaPairs.map((p, i) => `
        <div class="qa-card" style="margin-bottom:8px;padding:10px 12px">
          <div style="font-weight:800;font-size:.86rem;margin-bottom:6px">س${i + 1}: ${escapeHtml(p.q)}</div>
          <button class="btn btn-secondary btn-sm" type="button" data-sum-qa="${i}">👁️ عرض الإجابة</button>
          <div class="qa-ans" id="sum-qa-${i}" style="display:none;font-size:.84rem">${escapeHtml(p.a)}</div>
        </div>
      `).join('');

      outBody.querySelectorAll('[data-sum-qa]').forEach((b) => {
        b.addEventListener('click', () => {
          const box = document.getElementById('sum-qa-' + b.dataset.sumQa);
          const open = box.style.display === 'none';
          box.style.display = open ? 'block' : 'none';
          b.textContent = open ? '🙈 إخفاء الإجابة' : '👁️ عرض الإجابة';
        });
      });
    }

    outWrap.style.display = 'block';
    outWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  window.qimmaRunSummarize = runSummarize;
  window.initQimmaSummarizer = function () {
    const inputEl = document.getElementById('sumInput');
    const counterEl = document.getElementById('sumWordCounter');
    const subjSel = document.getElementById('sumSaveSubject');
    if (!inputEl || !subjSel) return;

    // Populate subjects dropdown
    subjSel.innerHTML = (window.QIMMA_SUBJECTS || [])
      .map((s) => `<option value="${s.id}">${s.emoji} ${s.name}</option>`)
      .join('');

    const updateCount = () => {
      const txt = inputEl.value.trim();
      const words = txt ? txt.split(/\s+/).filter(Boolean).length : 0;
      const sents = txt ? splitSentences(txt).length : 0;
      counterEl.textContent = `${words} كلمة • ${sents} جمل`;
    };
    inputEl.addEventListener('input', updateCount);

    document.getElementById('sumSamplePhyBtn').addEventListener('click', () => {
      inputEl.value = SAMPLES.physics;
      updateCount();
      runSummarize();
    });
    document.getElementById('sumSampleBioBtn').addEventListener('click', () => {
      inputEl.value = SAMPLES.biology;
      updateCount();
      runSummarize();
    });

    document.getElementById('sumRunBtn').addEventListener('click', runSummarize);

    document.getElementById('sumClearBtn').addEventListener('click', () => {
      inputEl.value = '';
      lastPlainSummary = '';
      lastSummaryParagraphs = [];
      document.getElementById('sumOutputWrap').style.display = 'none';
      updateCount();
      if (window.qimmaToast) window.qimmaToast('تم تفريغ النص');
    });

    document.getElementById('sumCopyBtn').addEventListener('click', () => {
      if (!lastPlainSummary) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastPlainSummary)
          .then(() => window.qimmaToast && window.qimmaToast('تم نسخ الملخص بنجاح'))
          .catch(() => fallbackCopy(lastPlainSummary));
      } else {
        fallbackCopy(lastPlainSummary);
      }
    });

    document.getElementById('sumListenBtn').addEventListener('click', () => {
      if (!lastSummaryParagraphs.length) return;
      if (window.qimmaStartAudio) {
        window.qimmaStartAudio('smart-summary', 'الملخِّص الذكي — قراءة صوتية', lastSummaryParagraphs);
      }
    });

    document.getElementById('sumSaveBtn').addEventListener('click', () => {
      if (!lastPlainSummary) return;
      const subjectId = subjSel.value;
      const customTitle = (document.getElementById('sumSaveTitle').value || '').trim();
      const modeText = document.getElementById('sumMode').selectedOptions[0].textContent;
      const title = customTitle || `ملخص ذكي (${modeText})`;
      if (window.qimmaSaveSubjectNote) {
        window.qimmaSaveSubjectNote(subjectId, title, lastPlainSummary);
        document.getElementById('sumSaveTitle').value = '';
      }
    });
  };

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    if (window.qimmaToast) window.qimmaToast('تم نسخ الملخص بنجاح');
  }
})();
