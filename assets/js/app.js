/* منصة القمة — Qimma Elite | وحدة التحكم التفاعلية الكاملة */
(function () {
  const LS = {
    track: 'qimma_track',
    theme: 'qimma_theme',
    fontScale: 'qimma_font_scale',
    highContrast: 'qimma_high_contrast',
    favs: 'qimma_favs',
    notes: 'qimma_notes',
    mistakes: 'qimma_mistakes',
    reminders: 'qimma_reminders',
    todos: 'qimma_todos',
    scores: 'qimma_scores'
  };

  const load = (k, def) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : def;
    } catch (_) {
      return def;
    }
  };
  const save = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
  };

  const state = {
    trackId: load(LS.track, 'g3-sci'),
    theme: load(LS.theme, 'light'),
    fontScale: load(LS.fontScale, 100),
    highContrast: load(LS.highContrast, false),
    favs: load(LS.favs, []),
    notes: load(LS.notes, {}),
    mistakes: load(LS.mistakes, []),
    reminders: load(LS.reminders, [
      { id: 'r1', title: 'مراجعة قوانين وتريكات الفيزياء (30 دقيقة)', type: 'جلسة مذاكرة', day: 'يومياً', time: '16:00', done: false },
      { id: 'r2', title: 'حصة الكيمياء العضوية وحل تدريبات الامتحان', type: 'حصة درس', day: 'السبت والثلاثاء', time: '18:30', done: false }
    ]),
    todos: load(LS.todos, [
      { id: 't1', text: 'قراءة واستماع ملخص الفصل الأول فيزياء', done: false },
      { id: 't2', text: 'حل نموذج امتحان مقترح ومراجعة دفتر الأخطاء', done: false }
    ]),
    scores: load(LS.scores, []),
    currentView: 'home',
    activeSubjectId: null,
    activeSubjectTab: 'chapters',
    libFilter: 'all',
    readerFontSize: 16,
    readerItemId: null,
    audio: {
      active: false,
      paused: false,
      itemId: null,
      title: '',
      paragraphs: [],
      index: 0,
      speed: 1.0
    },
    examSession: null
  };

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('appToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // ---------- Theme, Font Scale & Contrast ----------
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.style.fontSize = `${Math.round(16 * (state.fontScale / 100))}px`;
    if (state.highContrast) document.documentElement.setAttribute('data-contrast', 'high');
    else document.documentElement.removeAttribute('data-contrast');
    const ico = document.getElementById('themeIcon');
    if (ico) ico.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  // ---------- Navigation ----------
  function switchView(viewName) {
    state.currentView = viewName;
    document.querySelectorAll('.view-section').forEach((s) => {
      s.classList.toggle('active', s.id === `view-${viewName}`);
    });
    document.querySelectorAll('[data-nav]').forEach((b) => {
      b.classList.toggle('active', b.dataset.nav === viewName);
    });
    if (viewName === 'subjects' && !state.activeSubjectId) {
      document.getElementById('subjectsListWrap').style.display = 'block';
      document.getElementById('subjectDetailWrap').style.display = 'none';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
  }
  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
  }

  // ---------- Track & Subjects ----------
  function getTrackSubjects() {
    return window.QIMMA_SUBJECTS.filter((s) => s.tracks.includes(state.trackId));
  }

  function renderTracks() {
    const bar = document.getElementById('trackBar');
    bar.innerHTML = window.QIMMA_TRACKS.map((t) => `
      <button class="track-pill ${t.id === state.trackId ? 'active' : ''}" type="button" data-track="${t.id}">
        ${t.short}
      </button>
    `).join('');

    bar.querySelectorAll('[data-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.trackId = btn.dataset.track;
        save(LS.track, state.trackId);
        state.activeSubjectId = null;
        renderTracks();
        renderHome();
        renderSubjectsGrid();
        showToast('تم التبديل إلى مسار: ' + btn.textContent.trim());
      });
    });

    const cur = window.QIMMA_TRACKS.find((t) => t.id === state.trackId) || window.QIMMA_TRACKS[0];
    document.getElementById('heroTrackBadge').textContent = cur.badge;
    document.getElementById('heroTitle').textContent = cur.heroTitle;
    document.getElementById('heroDesc').textContent = cur.heroDesc;
  }

  function subjectCardHtml(s) {
    const userNotesCount = (state.notes[s.id] || []).length;
    return `
      <article class="subject-card" data-open-subject="${s.id}" role="button" tabindex="0">
        <div class="subject-top">
          <div class="subject-emoji" style="background:${s.color}22;color:${s.color}">${s.emoji}</div>
          <div style="min-width:0;flex:1">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap">
              <h3 class="subject-name">${s.name}</h3>
              ${s.nonGraded ? '<span class="tag gold" style="font-size:.66rem;padding:2px 7px">خارج المجموع</span>' : ''}
            </div>
            <div class="subject-meta">${s.chapters.length} أبواب/وحدات ${userNotesCount ? `• ${userNotesCount} ملاحظة` : ''}</div>
          </div>
        </div>
        <div style="font-size:.82rem;color:var(--text-soft)">${s.tagline}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, 35 + s.chapters.length * 12)}%"></div></div>
      </article>
    `;
  }

  function bindSubjectCards(container) {
    container.querySelectorAll('[data-open-subject]').forEach((el) => {
      const open = () => openSubjectDetail(el.dataset.openSubject);
      el.addEventListener('click', open);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(); });
    });
  }

  function renderHome() {
    const subs = getTrackSubjects();
    const homeGrid = document.getElementById('homeSubjectsGrid');
    homeGrid.innerHTML = subs.map(subjectCardHtml).join('');
    bindSubjectCards(homeGrid);

    document.getElementById('heroMistakeCount').textContent = `دفتر الأخطاء: ${state.mistakes.length}`;

    const feat = document.getElementById('homeFeaturedLib');
    feat.innerHTML = window.QIMMA_LIBRARY.slice(0, 3).map(libCardHtml).join('');
    bindLibCards(feat);
  }

  function renderSubjectsGrid() {
    const subs = getTrackSubjects();
    const grid = document.getElementById('allSubjectsGrid');
    grid.innerHTML = subs.map(subjectCardHtml).join('');
    bindSubjectCards(grid);
  }

  function openSubjectDetail(subjectId) {
    const s = window.QIMMA_SUBJECTS.find((x) => x.id === subjectId);
    if (!s) return;
    state.activeSubjectId = subjectId;
    state.activeSubjectTab = 'chapters';
    switchView('subjects');
    document.getElementById('subjectsListWrap').style.display = 'none';
    document.getElementById('subjectDetailWrap').style.display = 'block';
    document.getElementById('detailSubjectBadge').textContent = s.enName;
    document.getElementById('detailEmoji').textContent = s.emoji;
    document.getElementById('detailEmoji').style.background = `${s.color}22`;
    document.getElementById('detailTitle').textContent = s.name;
    document.getElementById('detailTagline').textContent = s.tagline;
    renderSubjectDetailTab();
  }

  function renderSubjectDetailTab() {
    const s = window.QIMMA_SUBJECTS.find((x) => x.id === state.activeSubjectId);
    if (!s) return;
    document.querySelectorAll('[data-stab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.stab === state.activeSubjectTab);
    });

    const box = document.getElementById('subjectDetailContent');
    if (state.activeSubjectTab === 'chapters') {
      box.innerHTML = s.chapters.map((ch) => `
        <article class="card" style="margin-bottom:12px">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:10px">
            <h3 style="margin:0;font-size:.98rem;color:var(--primary)">${ch.title}</h3>
            <button class="btn btn-gold btn-sm" type="button" data-listen-ch="${ch.id}">🎧 استماع</button>
          </div>

          <h4 style="margin:8px 0 6px;font-size:.86rem">📌 الملخص المركّز</h4>
          <ul style="margin:0 0 12px;padding-right:18px;font-size:.85rem;color:var(--text-soft)">
            ${ch.summary.map((p) => `<li style="margin-bottom:5px">${p}</li>`).join('')}
          </ul>

          <h4 style="margin:8px 0 6px;font-size:.86rem">🗺️ خريطة المفاهيم</h4>
          <div class="concept-flow" style="margin-bottom:12px">
            ${ch.conceptMap.map((node, i) => `<span class="concept-node">${i + 1}. ${node}</span>`).join('')}
          </div>

          <h4 style="margin:8px 0 6px;font-size:.86rem">📐 القوانين والثوابت الأساسية</h4>
          ${ch.laws.map((l) => `
            <div class="law-box">
              <div style="font-weight:800;font-size:.83rem;margin-bottom:4px">${l.title}</div>
              <div class="formula-ltr">${l.formula}</div>
            </div>
          `).join('')}

          <h4 style="margin:8px 0 6px;font-size:.86rem">💡 تريكات امتحانات الثانوية العامة</h4>
          ${ch.tricks.map((tr) => `<div class="trick-box" style="font-size:.84rem">${tr}</div>`).join('')}
        </article>
      `).join('');

      box.querySelectorAll('[data-listen-ch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ch = s.chapters.find((c) => c.id === btn.dataset.listenCh);
          if (ch) {
            startAudio(ch.id, `${s.name} — ${ch.title}`, [...ch.summary, ...ch.tricks]);
          }
        });
      });
    } else if (state.activeSubjectTab === 'books') {
      box.innerHTML = `
        <div class="card" style="margin-bottom:10px;border-color:var(--border-strong)">
          <h3 style="margin:0 0 6px;font-size:.95rem">📚 دليل الكتب الخارجية وتقسيم المذاكرة في ${s.name}</h3>
          <p style="margin:0;font-size:.83rem;color:var(--text-soft)">خطة عملية معتمدة لطلاب الثانوية العامة المصرية لاختيار الكتب المناسبة وتجنب التشتت:</p>
        </div>
        ${s.booksGuide.map((b, idx) => `
          <div class="card" style="margin-bottom:10px">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
              <span class="tag gold">مرجع ${idx + 1}</span>
              <strong style="font-size:.94rem">${b.name}</strong>
            </div>
            <p style="margin:0 0 6px;font-size:.84rem"><strong>الدور:</strong> ${b.role}</p>
            <div class="law-box" style="margin:0;font-size:.83rem"><strong>خطة المذاكرة والمراجعة:</strong> ${b.plan}</div>
          </div>
        `).join('')}
      `;
    } else if (state.activeSubjectTab === 'notes') {
      const list = state.notes[s.id] || [];
      box.innerHTML = `
        <div class="card" style="margin-bottom:12px">
          <h3 style="margin:0 0 8px;font-size:.95rem">✍️ أضف ملخصك أو ملاحظتك الخاصة في ${s.name}</h3>
          <input type="text" id="noteTitleInp" class="input" placeholder="عنوان الملاحظة أو الملخص..." style="margin-bottom:8px">
          <textarea id="noteBodyInp" class="textarea" placeholder="اكتب القانون أو التريكة أو رابط ملفك الدراسي ليُحفظ محلياً على جهازك..."></textarea>
          <button class="btn btn-primary btn-block" id="saveNoteBtn" type="button" style="margin-top:8px">💾 حفظ الملاحظة محلياً</button>
        </div>
        ${list.length ? list.map((n) => `
          <div class="card" style="margin-bottom:9px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
              <strong>${n.title}</strong>
              <button class="btn btn-danger btn-sm" data-del-note="${n.id}" type="button">حذف</button>
            </div>
            <p style="margin:0;font-size:.86rem;white-space:pre-wrap;color:var(--text-soft)">${n.body}</p>
          </div>
        `).join('') : '<p style="text-align:center;color:var(--muted);font-size:.86rem">لا توجد ملاحظات محفوظة لهذه المادة بعد.</p>'}
      `;

      document.getElementById('saveNoteBtn').addEventListener('click', () => {
        const title = document.getElementById('noteTitleInp').value.trim();
        const body = document.getElementById('noteBodyInp').value.trim();
        if (!title || !body) { showToast('يرجى كتابة العنوان والمحتوى'); return; }
        state.notes[s.id] = state.notes[s.id] || [];
        state.notes[s.id].unshift({ id: 'n' + Date.now(), title, body });
        save(LS.notes, state.notes);
        renderSubjectDetailTab();
        renderHome();
        showToast('تم حفظ ملاحظتك محلياً بنجاح');
      });

      box.querySelectorAll('[data-del-note]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.notes[s.id] = (state.notes[s.id] || []).filter((x) => x.id !== btn.dataset.delNote);
          save(LS.notes, state.notes);
          renderSubjectDetailTab();
          renderHome();
        });
      });
    }
  }

  // ---------- Library (Readable + Audible) ----------
  function libCardHtml(item) {
    const isFav = state.favs.includes(item.id);
    return `
      <article class="lib-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="tag emerald">${item.subjectName}</span>
          <span class="tag gold">${item.type} • ${item.duration}</span>
        </div>
        <h3 style="margin:0;font-size:.96rem">${item.title}</h3>
        <p style="margin:0;font-size:.83rem;color:var(--text-soft)">${item.paragraphs[0].slice(0, 120)}...</p>
        <div class="lib-actions">
          <button class="btn btn-primary btn-sm" type="button" data-read-lib="${item.id}">📖 قراءة مريحة</button>
          <button class="btn btn-gold btn-sm" type="button" data-listen-lib="${item.id}">🎧 استماع</button>
          <button class="btn btn-secondary btn-sm" type="button" data-fav-lib="${item.id}">${isFav ? '⭐ بالمفضلة' : '☆ مفضلة'}</button>
        </div>
      </article>
    `;
  }

  function bindLibCards(container) {
    container.querySelectorAll('[data-read-lib]').forEach((b) => {
      b.addEventListener('click', () => openReader(b.dataset.readLib));
    });
    container.querySelectorAll('[data-listen-lib]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = window.QIMMA_LIBRARY.find((x) => x.id === b.dataset.listenLib);
        if (item) startAudio(item.id, item.title, item.paragraphs);
      });
    });
    container.querySelectorAll('[data-fav-lib]').forEach((b) => {
      b.addEventListener('click', () => toggleFav(b.dataset.favLib));
    });
  }

  function toggleFav(id) {
    if (state.favs.includes(id)) state.favs = state.favs.filter((x) => x !== id);
    else state.favs.push(id);
    save(LS.favs, state.favs);
    renderLibrary();
    renderHome();
    if (state.readerItemId === id) {
      document.getElementById('readerFavBtn').textContent = state.favs.includes(id) ? '⭐ محفوظ بالمفضلة' : '☆ حفظ بالمفضلة';
    }
    showToast(state.favs.includes(id) ? 'أُضيف إلى المفضلة' : 'أُزيل من المفضلة');
  }

  function renderLibrary() {
    const q = (document.getElementById('libSearchInput').value || '').trim().toLowerCase();
    const list = window.QIMMA_LIBRARY.filter((item) => {
      if (state.libFilter === 'favorites' && !state.favs.includes(item.id)) return false;
      if (state.libFilter !== 'all' && state.libFilter !== 'favorites' && item.type !== state.libFilter) return false;
      if (q && !(item.title + item.subjectName + item.paragraphs.join(' ')).toLowerCase().includes(q)) return false;
      return true;
    });
    const el = document.getElementById('libraryList');
    el.innerHTML = list.length ? list.map(libCardHtml).join('') : '<p style="text-align:center;color:var(--muted)">لا توجد نتائج مطابقة.</p>';
    bindLibCards(el);
  }

  function openReader(id) {
    const item = window.QIMMA_LIBRARY.find((x) => x.id === id);
    if (!item) return;
    state.readerItemId = id;
    document.getElementById('readerModalTitle').textContent = item.title;
    document.getElementById('readerFavBtn').textContent = state.favs.includes(id) ? '⭐ محفوظ بالمفضلة' : '☆ حفظ بالمفضلة';
    renderReaderContent(item);
    openModal('readerModal');
  }

  function renderReaderContent(item) {
    const body = document.getElementById('readerBody');
    body.style.fontSize = `${state.readerFontSize}px`;
    body.innerHTML = `
      <div style="margin-bottom:10px;display:flex;gap:6px;flex-wrap:wrap">
        <span class="tag emerald">${item.subjectName}</span>
        <span class="tag gold">${item.type}</span>
      </div>
      ${item.paragraphs.map((p, idx) => `
        <div class="reader-para ${state.audio.active && state.audio.itemId === item.id && state.audio.index === idx ? 'speaking' : ''}" data-pidx="${idx}">
          ${p}
        </div>
      `).join('')}
      <h4 style="margin:14px 0 8px">💡 أبرز القوانين والنقاط الذهبية</h4>
      ${item.highlights.map((h) => `<div class="law-box">${h}</div>`).join('')}
    `;
  }

  // ---------- Audio Player (Web Speech API) ----------
  function startAudio(itemId, title, paragraphs, startIdx = 0) {
    stopAudio(false);
    state.audio = {
      active: true,
      paused: false,
      itemId,
      title,
      paragraphs,
      index: startIdx,
      speed: state.audio.speed || 1.0
    };
    document.getElementById('audioBar').classList.add('visible');
    document.body.classList.add('has-audio-bar');
    speakCurrentParagraph();
  }

  function speakCurrentParagraph() {
    const a = state.audio;
    if (!a.active || !a.paragraphs.length) return;
    document.getElementById('audioBarTitle').textContent = `🎧 ${a.title}`;
    document.getElementById('audioParaCounter').textContent = `${a.index + 1}/${a.paragraphs.length}`;
    document.getElementById('audioPlayPauseBtn').textContent = a.paused ? '▶ تشغيل' : '⏸ إيقاف';
    document.getElementById('audioSpeedBtn').textContent = `${a.speed}x`;

    if (state.readerItemId === a.itemId) {
      document.querySelectorAll('.reader-para').forEach((el) => {
        el.classList.toggle('speaking', Number(el.dataset.pidx) === a.index);
      });
    }

    if (window.QIMMA_VOICE) {
      window.QIMMA_VOICE.speak(a.paragraphs[a.index], {
        rate: a.speed,
        paraIndex: a.index,
        onend: () => {
          if (state.audio.active && !state.audio.paused) {
            if (state.audio.index + 1 < state.audio.paragraphs.length) {
              state.audio.index++;
              speakCurrentParagraph();
            } else {
              showToast('انتهت المراجعة الصوتية بنجاح');
              state.audio.paused = true;
              document.getElementById('audioPlayPauseBtn').textContent = '▶ إعادة';
            }
          }
        }
      });
      return;
    }

    if (!('speechSynthesis' in window)) {
      showToast('القراءة الصوتية غير مدعومة في هذا المتصفح، يمكنك متابعة القراءة النصية.');
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(a.paragraphs[a.index]);
    utter.lang = 'ar-EG';
    utter.rate = a.speed;
    utter.onend = () => {
      if (state.audio.active && !state.audio.paused) {
        if (state.audio.index + 1 < state.audio.paragraphs.length) {
          state.audio.index++;
          speakCurrentParagraph();
        } else {
          showToast('انتهت المراجعة الصوتية بنجاح');
          state.audio.paused = true;
          document.getElementById('audioPlayPauseBtn').textContent = '▶ إعادة';
        }
      }
    };
    window.speechSynthesis.speak(utter);
  }

  function stopAudio(hideBar = true) {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    state.audio.active = false;
    state.audio.paused = false;
    if (hideBar) {
      document.getElementById('audioBar').classList.remove('visible');
      document.body.classList.remove('has-audio-bar');
    }
  }

  // ---------- Q&A Bank ----------
  function renderQA() {
    const q = (document.getElementById('qaSearchInput').value || '').trim().toLowerCase();
    const sub = document.getElementById('qaSubjectFilter').value;
    const filtered = window.QIMMA_QA.filter((item) => {
      if (sub !== 'all' && item.subjectId !== sub) return false;
      if (q && !(item.question + item.answer + item.explanation + item.chapter).toLowerCase().includes(q)) return false;
      return true;
    });

    const el = document.getElementById('qaList');
    el.innerHTML = filtered.length ? filtered.map((item) => `
      <article class="qa-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
          <span class="tag emerald">${item.subjectName} • ${item.chapter}</span>
          <span class="tag blue">${item.level}</span>
        </div>
        <div class="qa-q">${item.question}</div>
        <button class="btn btn-secondary btn-sm" type="button" data-toggle-qa="${item.id}">👁️ عرض الإجابة النموذجية والشرح</button>
        <div class="qa-ans" id="ans-${item.id}" style="display:none">
          <div style="color:var(--primary);font-weight:800;margin-bottom:5px">✅ الإجابة: ${item.answer}</div>
          <div style="color:var(--text-soft)"><strong>لماذا؟</strong> ${item.explanation}</div>
        </div>
      </article>
    `).join('') : '<p style="text-align:center;color:var(--muted)">لا توجد أسئلة مطابقة للبحث.</p>';

    el.querySelectorAll('[data-toggle-qa]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const box = document.getElementById('ans-' + btn.dataset.toggleQa);
        const open = box.style.display === 'none';
        box.style.display = open ? 'block' : 'none';
        btn.textContent = open ? '🙈 إخفاء الإجابة' : '👁️ عرض الإجابة النموذجية والشرح';
      });
    });
  }

  // ---------- Suggested Exams & Smart Mistake Notebook ----------
  let examTimer = null;

  function renderExamList() {
    const wrap = document.getElementById('examListWrap');
    const histHtml = state.scores.length ? `
      <div class="card" style="margin-bottom:12px">
        <h3 style="margin:0 0 8px;font-size:.94rem">📊 تحليل مستواك في آخر النماذج</h3>
        ${state.scores.slice(0, 4).map((sc) => `
          <div style="margin-bottom:8px">
            <div style="display:flex;justify-content:space-between;font-size:.82rem;margin-bottom:3px">
              <span>${sc.title}</span><strong>${sc.pct}% (${sc.right}/${sc.total})</strong>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${sc.pct}%"></div></div>
          </div>
        `).join('')}
      </div>
    ` : '';

    wrap.innerHTML = histHtml + window.QIMMA_EXAMS.map((ex) => `
      <div class="card" style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
          <span class="tag emerald">${ex.subjectName}</span>
          <span class="tag gold">⏱️ ${ex.minutes} دقيقة • ${ex.questions.length} أسئلة</span>
        </div>
        <h3 style="margin:0 0 10px;font-size:.98rem">${ex.title}</h3>
        <button class="btn btn-primary btn-block" type="button" data-start-exam="${ex.id}">🚀 ابدأ الامتحان بمؤقت</button>
      </div>
    `).join('');

    wrap.querySelectorAll('[data-start-exam]').forEach((b) => {
      b.addEventListener('click', () => startExam(b.dataset.startExam));
    });
  }

  function startExam(examId) {
    const ex = window.QIMMA_EXAMS.find((x) => x.id === examId);
    if (!ex) return;
    clearInterval(examTimer);
    state.examSession = {
      exam: ex,
      answers: {},
      submitted: false,
      secondsLeft: ex.minutes * 60
    };
    document.getElementById('examListWrap').style.display = 'none';
    document.getElementById('examRunnerWrap').style.display = 'block';
    renderExamRunner();
    examTimer = setInterval(() => {
      if (!state.examSession || state.examSession.submitted) { clearInterval(examTimer); return; }
      state.examSession.secondsLeft--;
      const tEl = document.getElementById('examClock');
      if (tEl) {
        const m = String(Math.floor(state.examSession.secondsLeft / 60)).padStart(2, '0');
        const s = String(state.examSession.secondsLeft % 60).padStart(2, '0');
        tEl.textContent = `⏱️ ${m}:${s}`;
      }
      if (state.examSession.secondsLeft <= 0) submitExam();
    }, 1000);
  }

  function renderExamRunner() {
    const ses = state.examSession;
    const ex = ses.exam;
    const m = String(Math.floor(ses.secondsLeft / 60)).padStart(2, '0');
    const s = String(ses.secondsLeft % 60).padStart(2, '0');

    const wrap = document.getElementById('examRunnerWrap');
    wrap.innerHTML = `
      <div class="card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div>
          <strong style="font-size:.94rem">${ex.title}</strong>
          <div style="font-size:.78rem;color:var(--muted)">أجب ثم اضغط تصحيح فوري (تُحفظ الأخطاء تلقائياً في دفتر الأخطاء)</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="tag gold" id="examClock">⏱️ ${m}:${s}</span>
          <button class="btn btn-secondary btn-sm" id="exitExamBtn" type="button">خروج</button>
        </div>
      </div>

      ${ex.questions.map((q, qi) => `
        <div class="card" style="margin-bottom:10px">
          <div style="font-weight:800;font-size:.92rem;margin-bottom:10px">س${qi + 1}: ${q.q}</div>
          ${q.options.map((opt, oi) => {
            let cls = 'exam-option';
            if (ses.answers[q.id] === oi) cls += ' selected';
            if (ses.submitted) {
              if (oi === q.correct) cls += ' correct';
              else if (ses.answers[q.id] === oi && oi !== q.correct) cls += ' wrong';
            }
            return `<button class="${cls}" type="button" data-qid="${q.id}" data-oi="${oi}" ${ses.submitted ? 'disabled' : ''}>
              <span>${['أ', 'ب', 'ج', 'د'][oi]})</span> <span>${opt}</span>
            </button>`;
          }).join('')}
          ${ses.submitted ? `<div class="law-box" style="margin:8px 0 0;font-size:.83rem"><strong>الشرح:</strong> ${q.explanation}</div>` : ''}
        </div>
      `).join('')}

      ${!ses.submitted
        ? `<button class="btn btn-primary btn-block" id="submitExamBtn" type="button">✅ تصحيح الامتحان فوراً</button>`
        : `<div class="card" style="text-align:center;border-color:var(--primary)">
            <h3 style="margin:0 0 6px;color:var(--primary)">النتيجة: ${ses.right} من ${ex.questions.length} (${ses.pct}%)</h3>
            <p style="margin:0 0 10px;font-size:.84rem;color:var(--text-soft)">تمت إضافة أي أسئلة أخطأت فيها تلقائياً إلى «دفتر الأخطاء الذكي» لمراجعتها وإتقانها.</p>
            <button class="btn btn-gold" id="backToExamsAfterBtn" type="button">العودة لنماذج الامتحانات</button>
          </div>`
      }
    `;

    document.getElementById('exitExamBtn').addEventListener('click', () => {
      clearInterval(examTimer);
      document.getElementById('examRunnerWrap').style.display = 'none';
      document.getElementById('examListWrap').style.display = 'block';
    });

    wrap.querySelectorAll('[data-qid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ses.answers[btn.dataset.qid] = Number(btn.dataset.oi);
        renderExamRunner();
      });
    });

    const subBtn = document.getElementById('submitExamBtn');
    if (subBtn) subBtn.addEventListener('click', submitExam);

    const backBtn = document.getElementById('backToExamsAfterBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        document.getElementById('examRunnerWrap').style.display = 'none';
        document.getElementById('examListWrap').style.display = 'block';
        renderExamList();
      });
    }
  }

  function submitExam() {
    const ses = state.examSession;
    if (!ses || ses.submitted) return;
    clearInterval(examTimer);
    ses.submitted = true;
    let right = 0;
    ses.exam.questions.forEach((q) => {
      if (ses.answers[q.id] === q.correct) {
        right++;
      } else {
        if (!state.mistakes.some((m) => m.id === q.id)) {
          state.mistakes.unshift({
            id: q.id,
            subjectName: ses.exam.subjectName,
            q: q.q,
            options: q.options,
            correct: q.correct,
            explanation: q.explanation
          });
        }
      }
    });
    ses.right = right;
    ses.pct = Math.round((right / ses.exam.questions.length) * 100);
    state.scores.unshift({ title: ses.exam.title, right, total: ses.exam.questions.length, pct: ses.pct });
    state.scores = state.scores.slice(0, 12);
    save(LS.scores, state.scores);
    save(LS.mistakes, state.mistakes);
    renderHome();
    renderMistakes();
    renderExamRunner();
    showToast(`نتيجتك: ${ses.pct}% — تم تحديث دفتر الأخطاء`);
  }

  function renderMistakes() {
    const wrap = document.getElementById('mistakesListWrap');
    if (!state.mistakes.length) {
      wrap.innerHTML = `
        <div class="card" style="text-align:center">
          <div style="font-size:2rem;margin-bottom:6px">🏆</div>
          <h3 style="margin:0 0 6px">دفتر الأخطاء فارغ حالياً!</h3>
          <p style="margin:0;font-size:.84rem;color:var(--muted)">عند حل نماذج الامتحانات، سيجمع التطبيق تلقائياً أي سؤال تخطئ فيه هنا لتعيد حله حتى تتقنه 100%.</p>
        </div>
      `;
      return;
    }
    wrap.innerHTML = state.mistakes.map((m) => `
      <div class="card" style="margin-bottom:10px;border-color:rgba(244,63,94,.3)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
          <span class="tag danger">${m.subjectName}</span>
          <button class="btn btn-primary btn-sm" type="button" data-master-mistake="${m.id}">✅ أتقنته (إزالة)</button>
        </div>
        <div style="font-weight:800;font-size:.9rem;margin-bottom:8px">${m.q}</div>
        <div class="law-box" style="margin:0;font-size:.84rem">
          <strong>الإجابة الصحيحة:</strong> ${m.options[m.correct]}<br>
          <strong>الشرح:</strong> ${m.explanation}
        </div>
      </div>
    `).join('');

    wrap.querySelectorAll('[data-master-mistake]').forEach((b) => {
      b.addEventListener('click', () => {
        state.mistakes = state.mistakes.filter((x) => x.id !== b.dataset.masterMistake);
        save(LS.mistakes, state.mistakes);
        renderMistakes();
        renderHome();
        showToast('رائع! تم نقل السؤال لقائمة المتقَن');
      });
    });
  }

  // ---------- Reminders & Daily Tasks ----------
  function renderReminders() {
    const badge = document.getElementById('remCountBadge');
    const activeCount = state.reminders.filter((r) => !r.done).length;
    if (badge) {
      badge.textContent = activeCount;
      badge.style.display = activeCount ? 'inline-flex' : 'none';
    }
    const list = document.getElementById('remindersList');
    if (!list) return;
    list.innerHTML = state.reminders.length ? state.reminders.map((r) => `
      <div class="card" style="margin-bottom:8px;padding:11px 13px;opacity:${r.done ? '.6' : '1'}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <span class="tag gold">${r.type}</span>
            <span class="tag blue">${r.day} • ${r.time}</span>
          </div>
          <div style="display:flex;gap:5px">
            <button class="btn btn-secondary btn-sm" type="button" data-toggle-rem="${r.id}">${r.done ? '↺' : '✓'}</button>
            <button class="btn btn-danger btn-sm" type="button" data-del-rem="${r.id}">✕</button>
          </div>
        </div>
        <div style="font-weight:700;font-size:.9rem;margin-top:6px;text-decoration:${r.done ? 'line-through' : 'none'}">${r.title}</div>
      </div>
    `).join('') : '<p style="text-align:center;color:var(--muted);font-size:.85rem">لا توجد مواعيد مضافة بعد.</p>';

    list.querySelectorAll('[data-toggle-rem]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = state.reminders.find((x) => x.id === b.dataset.toggleRem);
        if (item) { item.done = !item.done; save(LS.reminders, state.reminders); renderReminders(); }
      });
    });
    list.querySelectorAll('[data-del-rem]').forEach((b) => {
      b.addEventListener('click', () => {
        state.reminders = state.reminders.filter((x) => x.id !== b.dataset.delRem);
        save(LS.reminders, state.reminders);
        renderReminders();
      });
    });
  }

  function renderTodos() {
    const el = document.getElementById('todoList');
    el.innerHTML = state.todos.length ? state.todos.map((t) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--border)">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:.88rem;text-decoration:${t.done ? 'line-through' : 'none'};opacity:${t.done ? '.6' : '1'}">
          <input type="checkbox" data-chk-todo="${t.id}" ${t.done ? 'checked' : ''}>
          <span>${t.text}</span>
        </label>
        <button class="btn btn-danger btn-sm" type="button" data-del-todo="${t.id}">✕</button>
      </div>
    `).join('') : '<p style="margin:0;font-size:.84rem;color:var(--muted)">أضف أول مهمة مذاكرة لليوم.</p>';

    el.querySelectorAll('[data-chk-todo]').forEach((c) => {
      c.addEventListener('change', () => {
        const item = state.todos.find((x) => x.id === c.dataset.chkTodo);
        if (item) { item.done = c.checked; save(LS.todos, state.todos); renderTodos(); }
      });
    });
    el.querySelectorAll('[data-del-todo]').forEach((b) => {
      b.addEventListener('click', () => {
        state.todos = state.todos.filter((x) => x.id !== b.dataset.delTodo);
        save(LS.todos, state.todos);
        renderTodos();
      });
    });
  }

  // ---------- Pomodoro Timer ----------
  let pomoSecs = 25 * 60;
  let pomoInt = null;
  function updatePomoUI() {
    const m = String(Math.floor(pomoSecs / 60)).padStart(2, '0');
    const s = String(pomoSecs % 60).padStart(2, '0');
    document.getElementById('pomoDisplay').textContent = `${m}:${s}`;
  }

  // ---------- Init ----------
  function init() {
    applyTheme();
    renderTracks();
    renderHome();
    renderSubjectsGrid();
    renderLibrary();
    renderQA();
    renderExamList();
    renderMistakes();
    renderReminders();
    renderTodos();
    if (window.initQimmaCalculator) window.initQimmaCalculator();
    window.qimmaToast = showToast;
    window.qimmaStartAudio = startAudio;
    window.qimmaSaveSubjectNote = function (subjectId, title, body) {
      state.notes[subjectId] = state.notes[subjectId] || [];
      state.notes[subjectId].unshift({ id: 'n' + Date.now(), title, body });
      save(LS.notes, state.notes);
      renderHome();
      renderSubjectsGrid();
      const s = window.QIMMA_SUBJECTS.find((x) => x.id === subjectId);
      showToast(`تم حفظ الملخص في مادة: ${s ? s.name : subjectId}`);
    };
    if (window.initQimmaSummarizer) window.initQimmaSummarizer();
    if (window.initQimmaScanner) window.initQimmaScanner();
    if (window.initQimmaEnglishHub) window.initQimmaEnglishHub();

    // Rich Organized Dropdown Menus
    const closeAllDropdowns = () => {
      document.querySelectorAll('.dd-group.open').forEach((g) => {
        g.classList.remove('open');
        const tr = g.querySelector('.dd-trigger');
        if (tr) tr.setAttribute('aria-expanded', 'false');
      });
    };
    document.querySelectorAll('.dd-trigger').forEach((tr) => {
      tr.addEventListener('click', (e) => {
        e.stopPropagation();
        const grp = tr.closest('.dd-group');
        const wasOpen = grp.classList.contains('open');
        closeAllDropdowns();
        if (!wasOpen) {
          grp.classList.add('open');
          tr.setAttribute('aria-expanded', 'true');
        }
      });
    });
    document.addEventListener('click', closeAllDropdowns);

    document.querySelectorAll('[data-dd-subject]').forEach((b) => {
      b.addEventListener('click', () => {
        closeAllDropdowns();
        openSubjectDetail(b.dataset.ddSubject);
      });
    });
    document.querySelectorAll('[data-dd-lib]').forEach((b) => {
      b.addEventListener('click', () => {
        closeAllDropdowns();
        state.libFilter = b.dataset.ddLib;
        document.querySelectorAll('[data-lfilter]').forEach((x) => x.classList.toggle('active', x.dataset.lfilter === state.libFilter));
        renderLibrary();
        switchView('library');
      });
    });
    document.querySelectorAll('[data-dd-eng]').forEach((b) => {
      b.addEventListener('click', () => {
        closeAllDropdowns();
        if (window.openQimmaEnglishHub) window.openQimmaEnglishHub(b.dataset.ddEng);
        switchView('english');
      });
    });
    document.querySelectorAll('[data-dd-action]').forEach((b) => {
      b.addEventListener('click', () => {
        closeAllDropdowns();
        const act = b.dataset.ddAction;
        if (act === 'calc') openModal('calcModal');
        else if (act === 'reminders') openModal('remindersModal');
        else if (act === 'summarizer') switchView('tools');
        else if (act === 'exams') switchView('exams');
        else if (act === 'mistakes') { switchView('exams'); activateExamSubTab('mistakes'); }
        else if (act === 'settings') { if (window.QIMMA_VOICE) window.QIMMA_VOICE.updateVoiceIndicatorUI(); openModal('settingsModal'); }
      });
    });

    // Header & Quick triggers
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      save(LS.theme, state.theme);
      applyTheme();
    });
    document.getElementById('openSettingsBtn').addEventListener('click', () => {
      if (window.QIMMA_VOICE) window.QIMMA_VOICE.updateVoiceIndicatorUI();
      openModal('settingsModal');
    });
    const audioSetBtn = document.getElementById('audioOpenVoiceSettings');
    if (audioSetBtn) {
      audioSetBtn.addEventListener('click', () => {
        if (window.QIMMA_VOICE) window.QIMMA_VOICE.updateVoiceIndicatorUI();
        openModal('settingsModal');
      });
    }

    // Wire Settings Panel controls
    if (window.QIMMA_VOICE) {
      const spSel = document.getElementById('speakerSelect');
      const diSel = document.getElementById('dialectSelect');
      const rateR = document.getElementById('voiceRateRange');
      const volR = document.getElementById('voiceVolRange');
      const vs = window.QIMMA_VOICE.getSettings();

      if (spSel) {
        spSel.innerHTML = window.QIMMA_VOICE.SPEAKERS.map((s) =>
          `<option value="${s.id}" ${s.id === vs.speakerId ? 'selected' : ''}>${s.icon} ${s.name} — ${s.role}</option>`
        ).join('');
        spSel.addEventListener('change', () => {
          window.QIMMA_VOICE.setSpeaker(spSel.value);
          showToast('تم تغيير المتحدث بنجاح');
        });
      }
      if (diSel) {
        diSel.value = vs.dialect;
        diSel.addEventListener('change', () => {
          window.QIMMA_VOICE.setDialect(diSel.value);
          showToast('تم تحديث لغة ولهجة الشرح');
        });
      }
      if (rateR) {
        rateR.value = vs.rate;
        document.getElementById('voiceRateVal').textContent = `${vs.rate}x`;
        rateR.addEventListener('input', () => {
          window.QIMMA_VOICE.setRate(rateR.value);
          state.audio.speed = Number(rateR.value);
          document.getElementById('voiceRateVal').textContent = `${rateR.value}x`;
        });
      }
      if (volR) {
        volR.value = vs.volume;
        document.getElementById('voiceVolVal').textContent = `${Math.round(vs.volume * 100)}%`;
        volR.addEventListener('input', () => {
          window.QIMMA_VOICE.setVolume(volR.value);
          document.getElementById('voiceVolVal').textContent = `${Math.round(volR.value * 100)}%`;
        });
      }
      const testBtn = document.getElementById('testVoiceBtn');
      if (testBtn) testBtn.addEventListener('click', () => window.QIMMA_VOICE.testVoice());
      window.QIMMA_VOICE.updateVoiceIndicatorUI();
    }

    document.getElementById('setLightThemeBtn').addEventListener('click', () => {
      state.theme = 'light'; save(LS.theme, 'light'); applyTheme(); showToast('تم تفعيل الوضع النهاري المشرق');
    });
    document.getElementById('setDarkThemeBtn').addEventListener('click', () => {
      state.theme = 'dark'; save(LS.theme, 'dark'); applyTheme(); showToast('تم تفعيل الوضع الليلي المريح');
    });
    document.querySelectorAll('[data-fscale]').forEach((b) => {
      b.classList.toggle('btn-primary', Number(b.dataset.fscale) === state.fontScale);
      b.classList.toggle('btn-secondary', Number(b.dataset.fscale) !== state.fontScale);
      b.addEventListener('click', () => {
        state.fontScale = Number(b.dataset.fscale);
        save(LS.fontScale, state.fontScale);
        applyTheme();
        document.querySelectorAll('[data-fscale]').forEach((x) => {
          x.classList.toggle('btn-primary', x === b);
          x.classList.toggle('btn-secondary', x !== b);
        });
        showToast('تم تحديث حجم الخط');
      });
    });
    const hcChk = document.getElementById('highContrastChk');
    if (hcChk) {
      hcChk.checked = !!state.highContrast;
      hcChk.addEventListener('change', () => {
        state.highContrast = hcChk.checked;
        save(LS.highContrast, state.highContrast);
        applyTheme();
      });
    }
    const setTrk = document.getElementById('settingsTrackSel');
    if (setTrk) {
      setTrk.value = state.trackId;
      setTrk.addEventListener('change', () => {
        state.trackId = setTrk.value;
        save(LS.track, state.trackId);
        renderTracks();
        renderHome();
        renderSubjectsGrid();
        showToast('تم تغيير الشعبة الافتراضية');
      });
    }
    document.getElementById('settingsExportBtn').addEventListener('click', () => {
      document.getElementById('exportBackupBtn').click();
    });
    document.getElementById('settingsResetBtn').addEventListener('click', () => {
      state.theme = 'light'; state.fontScale = 100; state.highContrast = false;
      save(LS.theme, 'light'); save(LS.fontScale, 100); save(LS.highContrast, false);
      applyTheme();
      showToast('تمت إعادة ضبط إعدادات العرض');
    });

    document.getElementById('brandHomeBtn').addEventListener('click', () => switchView('home'));
    document.getElementById('openCalcBtn').addEventListener('click', () => openModal('calcModal'));
    document.getElementById('quickCalcTile').addEventListener('click', () => openModal('calcModal'));
    document.getElementById('toolsOpenCalc').addEventListener('click', () => openModal('calcModal'));
    document.getElementById('openRemindersBtn').addEventListener('click', () => openModal('remindersModal'));
    document.getElementById('quickRemTile').addEventListener('click', () => openModal('remindersModal'));
    document.getElementById('heroRemBtn').addEventListener('click', () => openModal('remindersModal'));
    document.getElementById('toolsOpenRem').addEventListener('click', () => openModal('remindersModal'));

    // Bottom nav & quick go buttons
    document.querySelectorAll('[data-nav]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.nav === 'subjects') state.activeSubjectId = null;
        switchView(b.dataset.nav);
      });
    });
    document.querySelectorAll('[data-go]').forEach((b) => {
      b.addEventListener('click', () => {
        switchView(b.dataset.go);
        if (b.dataset.subtab) activateExamSubTab(b.dataset.subtab);
      });
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close]').forEach((b) => {
      b.addEventListener('click', () => closeModal(b.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((m) => {
      m.addEventListener('click', (e) => { if (e.target === m) closeModal(m.id); });
    });

    // Subject detail controls
    document.getElementById('backToSubjectsBtn').addEventListener('click', () => {
      state.activeSubjectId = null;
      document.getElementById('subjectDetailWrap').style.display = 'none';
      document.getElementById('subjectsListWrap').style.display = 'block';
    });
    document.querySelectorAll('[data-stab]').forEach((b) => {
      b.addEventListener('click', () => {
        state.activeSubjectTab = b.dataset.stab;
        renderSubjectDetailTab();
      });
    });

    // Library filters & search
    document.getElementById('libSearchInput').addEventListener('input', renderLibrary);
    document.querySelectorAll('[data-lfilter]').forEach((b) => {
      b.addEventListener('click', () => {
        state.libFilter = b.dataset.lfilter;
        document.querySelectorAll('[data-lfilter]').forEach((x) => x.classList.toggle('active', x === b));
        renderLibrary();
      });
    });

    // Reader controls
    document.getElementById('fontIncBtn').addEventListener('click', () => {
      state.readerFontSize = Math.min(24, state.readerFontSize + 2);
      document.getElementById('readerBody').style.fontSize = `${state.readerFontSize}px`;
    });
    document.getElementById('fontDecBtn').addEventListener('click', () => {
      state.readerFontSize = Math.max(13, state.readerFontSize - 2);
      document.getElementById('readerBody').style.fontSize = `${state.readerFontSize}px`;
    });
    document.getElementById('readerFavBtn').addEventListener('click', () => {
      if (state.readerItemId) toggleFav(state.readerItemId);
    });
    document.getElementById('readerListenBtn').addEventListener('click', () => {
      const item = window.QIMMA_LIBRARY.find((x) => x.id === state.readerItemId);
      if (item) startAudio(item.id, item.title, item.paragraphs);
    });

    // Audio player bar controls
    document.getElementById('audioCloseBtn').addEventListener('click', () => stopAudio(true));
    document.getElementById('audioPlayPauseBtn').addEventListener('click', () => {
      if (!state.audio.active) return;
      if (state.audio.paused) {
        state.audio.paused = false;
        speakCurrentParagraph();
      } else {
        state.audio.paused = true;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        document.getElementById('audioPlayPauseBtn').textContent = '▶ تشغيل';
      }
    });
    document.getElementById('audioNextBtn').addEventListener('click', () => {
      if (state.audio.index + 1 < state.audio.paragraphs.length) {
        state.audio.index++;
        state.audio.paused = false;
        speakCurrentParagraph();
      }
    });
    document.getElementById('audioPrevBtn').addEventListener('click', () => {
      if (state.audio.index > 0) {
        state.audio.index--;
        state.audio.paused = false;
        speakCurrentParagraph();
      }
    });
    document.getElementById('audioSpeedBtn').addEventListener('click', () => {
      const speeds = [0.75, 1.0, 1.25, 1.5, 1.75];
      const next = speeds[(speeds.indexOf(state.audio.speed) + 1) % speeds.length];
      state.audio.speed = next;
      document.getElementById('audioSpeedBtn').textContent = `${next}x`;
      if (state.audio.active && !state.audio.paused) speakCurrentParagraph();
    });

    // Exams & Q&A tabs
    function activateExamSubTab(tab) {
      document.querySelectorAll('[data-etab]').forEach((b) => b.classList.toggle('active', b.dataset.etab === tab));
      ['qa', 'mock', 'mistakes'].forEach((t) => {
        document.getElementById('etab-' + t).style.display = t === tab ? 'block' : 'none';
      });
    }
    document.querySelectorAll('[data-etab]').forEach((b) => {
      b.addEventListener('click', () => activateExamSubTab(b.dataset.etab));
    });
    document.getElementById('qaSearchInput').addEventListener('input', renderQA);
    document.getElementById('qaSubjectFilter').addEventListener('change', renderQA);

    // Reminders form
    document.getElementById('reminderForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('remTitle').value.trim();
      if (!title) return;
      state.reminders.unshift({
        id: 'r' + Date.now(),
        title,
        type: document.getElementById('remType').value,
        day: document.getElementById('remDay').value.trim() || 'يومياً',
        time: document.getElementById('remTime').value || '17:00',
        done: false
      });
      save(LS.reminders, state.reminders);
      document.getElementById('remTitle').value = '';
      renderReminders();
      showToast('تمت إضافة الموعد بنجاح');
    });

    document.getElementById('enableNotifBtn').addEventListener('click', () => {
      if (!('Notification' in window)) { showToast('التنبيهات داخل التطبيق مفعّلة تلقائياً'); return; }
      Notification.requestPermission().then((p) => {
        showToast(p === 'granted' ? 'تم تفعيل إشعارات المتصفح بنجاح' : 'ستصلك التنبيهات داخل التطبيق');
      });
    });

    // Todos
    document.getElementById('addTodoBtn').addEventListener('click', () => {
      const inp = document.getElementById('todoInput');
      const txt = inp.value.trim();
      if (!txt) return;
      state.todos.unshift({ id: 't' + Date.now(), text: txt, done: false });
      save(LS.todos, state.todos);
      inp.value = '';
      renderTodos();
    });

    // Pomodoro
    document.getElementById('pomoStartBtn').addEventListener('click', () => {
      clearInterval(pomoInt);
      document.getElementById('pomoStatus').textContent = 'تركيز نشط 🔥';
      pomoInt = setInterval(() => {
        if (pomoSecs > 0) { pomoSecs--; updatePomoUI(); }
        else { clearInterval(pomoInt); document.getElementById('pomoStatus').textContent = 'أحسنت! خذ راحة 5د'; showToast('انتهت جلسة المذاكرة المركزة!'); }
      }, 1000);
    });
    document.getElementById('pomoPauseBtn').addEventListener('click', () => {
      clearInterval(pomoInt);
      document.getElementById('pomoStatus').textContent = 'متوقف مؤقتاً';
    });
    document.getElementById('pomoResetBtn').addEventListener('click', () => {
      clearInterval(pomoInt); pomoSecs = 25 * 60; updatePomoUI();
      document.getElementById('pomoStatus').textContent = 'جاهز للبدء';
    });
    document.getElementById('pomoLongBtn').addEventListener('click', () => {
      clearInterval(pomoInt); pomoSecs = 50 * 60; updatePomoUI();
      document.getElementById('pomoStatus').textContent = 'جلسة 50 دقيقة';
    });

    // Export backup
    document.getElementById('exportBackupBtn').addEventListener('click', () => {
      const data = { notes: state.notes, reminders: state.reminders, todos: state.todos, mistakes: state.mistakes, scores: state.scores };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'qimma-elite-backup.json';
      a.click();
      showToast('تم تصدير نسخة احتياطية من بياناتك');
    });

    // Handle URL hash shortcuts (#calculator, #reminders, #exams, #summarizer, #english)
    if (location.hash === '#calculator') openModal('calcModal');
    else if (location.hash === '#reminders') openModal('remindersModal');
    else if (location.hash === '#exams') switchView('exams');
    else if (location.hash === '#summarizer' || location.hash === '#scanner') switchView('tools');
    else if (location.hash === '#english') switchView('english');

    // Register Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
