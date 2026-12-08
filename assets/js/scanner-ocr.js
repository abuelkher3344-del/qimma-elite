/* منصة القمة — Qimma Elite v2.1 | الماسح الضوئي والملخِّص الذكي بالكاميرا (Multi-Page Client-Side OCR) */
(function () {
  const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  let pages = []; // [{ id, file, url, name }]
  let isProcessing = false;
  let tesseractLoaded = false;

  function loadTesseract() {
    if (window.Tesseract) {
      tesseractLoaded = true;
      return Promise.resolve(window.Tesseract);
    }
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${TESSERACT_CDN}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve(window.Tesseract));
        existing.addEventListener('error', reject);
        return;
      }
      const s = document.createElement('script');
      s.src = TESSERACT_CDN;
      s.async = true;
      s.onload = () => {
        tesseractLoaded = true;
        resolve(window.Tesseract);
      };
      s.onerror = () => reject(new Error('تعذر تحميل محرك القراءة الضوئية (تحقق من الاتصال بالإنترنت في أول استخدام).'));
      document.head.appendChild(s);
    });
  }

  // Enhance contrast & convert to crisp grayscale before OCR to boost book/handout accuracy
  function preprocessImageForOCR(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const tmpUrl = URL.createObjectURL(file);
      img.onload = () => {
        try {
          const maxDim = 1600;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          const imgData = ctx.getImageData(0, 0, w, h);
          const d = imgData.data;
          // Compute luminance min/max for gentle auto-contrast stretching
          let minL = 255;
          let maxL = 0;
          for (let i = 0; i < d.length; i += 4) {
            const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            if (lum < minL) minL = lum;
            if (lum > maxL) maxL = lum;
          }
          const range = Math.max(20, maxL - minL);
          const contrast = 1.22;
          for (let i = 0; i < d.length; i += 4) {
            let lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            lum = ((lum - minL) / range) * 255;
            lum = (lum - 128) * contrast + 128;
            lum = Math.max(0, Math.min(255, lum));
            d[i] = d[i + 1] = d[i + 2] = lum;
          }
          ctx.putImageData(imgData, 0, 0);
          URL.revokeObjectURL(tmpUrl);
          resolve(canvas);
        } catch (err) {
          URL.revokeObjectURL(tmpUrl);
          reject(err);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(tmpUrl);
        reject(new Error('تعذر قراءة الصورة المختارة'));
      };
      img.src = tmpUrl;
    });
  }

  function addFiles(fileList) {
    if (!fileList || !fileList.length) return;
    let added = 0;
    Array.from(fileList).forEach((file) => {
      if (!file.type || file.type.startsWith('image/')) {
        pages.push({
          id: 'pg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
          file,
          url: URL.createObjectURL(file),
          name: file.name || `صفحة ${pages.length + 1}`
        });
        added++;
      }
    });
    if (added > 0) {
      renderQueue();
      if (window.qimmaToast) {
        window.qimmaToast(`تمت إضافة ${added} ${added === 1 ? 'صفحة' : 'صفحات'} — الإجمالي: ${pages.length}`);
      }
    }
  }

  function movePage(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= pages.length) return;
    const tmp = pages[index];
    pages[index] = pages[target];
    pages[target] = tmp;
    renderQueue();
  }

  function removePage(id) {
    const found = pages.find((p) => p.id === id);
    if (found) URL.revokeObjectURL(found.url);
    pages = pages.filter((p) => p.id !== id);
    renderQueue();
  }

  function clearPages() {
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    pages = [];
    renderQueue();
  }

  function renderQueue() {
    const wrap = document.getElementById('scanQueueWrap');
    const grid = document.getElementById('scanThumbGrid');
    const countBadge = document.getElementById('scanPageCount');
    const runBtn = document.getElementById('scanRunOcrBtn');
    if (!wrap || !grid) return;

    if (!pages.length) {
      wrap.style.display = 'none';
      grid.innerHTML = '';
      if (countBadge) countBadge.textContent = '0 صفحة';
      return;
    }

    wrap.style.display = 'block';
    if (countBadge) countBadge.textContent = `${pages.length} ${pages.length === 1 ? 'صفحة' : 'صفحات'}`;
    if (runBtn) {
      runBtn.disabled = isProcessing;
      runBtn.textContent = isProcessing
        ? '⏳ جاري القراءة والتلخيص...'
        : `🔍 استخراج النص وتلخيص (${pages.length} ${pages.length === 1 ? 'صفحة' : 'صفحات'})`;
    }

    grid.innerHTML = pages.map((p, idx) => `
      <div class="scan-thumb-card" data-pgid="${p.id}">
        <span class="scan-pg-num">صفحة ${idx + 1}</span>
        <img src="${p.url}" alt="معاينة صفحة ${idx + 1}" class="scan-thumb-img">
        <div class="scan-thumb-actions">
          <button type="button" class="scan-mini-btn" data-move-prev="${idx}" title="تقديم الصفحة" ${idx === 0 ? 'disabled' : ''}>→</button>
          <button type="button" class="scan-mini-btn" data-move-next="${idx}" title="تأخير الصفحة" ${idx === pages.length - 1 ? 'disabled' : ''}>←</button>
          <button type="button" class="scan-mini-btn danger" data-del-pg="${p.id}" title="حذف الصفحة">✕</button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-move-prev]').forEach((b) => {
      b.addEventListener('click', () => movePage(Number(b.dataset.movePrev), -1));
    });
    grid.querySelectorAll('[data-move-next]').forEach((b) => {
      b.addEventListener('click', () => movePage(Number(b.dataset.moveNext), 1));
    });
    grid.querySelectorAll('[data-del-pg]').forEach((b) => {
      b.addEventListener('click', () => removePage(b.dataset.delPg));
    });
  }

  function setProgress(show, text, pct) {
    const box = document.getElementById('scanProgressBox');
    const lbl = document.getElementById('scanProgressText');
    const bar = document.getElementById('scanProgressBar');
    if (!box) return;
    box.style.display = show ? 'block' : 'none';
    if (lbl && text !== undefined) lbl.textContent = text;
    if (bar && pct !== undefined) bar.style.width = `${Math.max(4, Math.min(100, pct))}%`;
  }

  async function runMultiPageOCR() {
    if (isProcessing || !pages.length) return;
    isProcessing = true;
    renderQueue();

    const lang = (document.getElementById('scanLangSel')?.value) || 'ara+eng';
    const total = pages.length;
    let worker = null;

    try {
      setProgress(true, '⏳ جاري تجهيز محرك القراءة الضوئية (عربي + إنجليزي)...', 8);
      const Tesseract = await loadTesseract();

      worker = await Tesseract.createWorker(lang, 1, {
        logger: (m) => {
          if (m && m.status === 'loading language traineddata') {
            const p = Math.round((m.progress || 0) * 100);
            setProgress(true, `⏳ جاري تحميل حزمة اللغة لأول مرة... (${p}%)`, 10 + Math.round(p * 0.15));
          }
        }
      });

      const extractedBlocks = [];
      for (let i = 0; i < total; i++) {
        const pageNum = i + 1;
        const basePct = 25 + Math.round((i / total) * 70);
        setProgress(true, `📖 جاري قراءة صفحة ${pageNum} من ${total}...`, basePct);

        const canvas = await preprocessImageForOCR(pages[i].file);
        const { data } = await worker.recognize(canvas);
        const cleanText = (data && data.text ? data.text : '')
          .replace(/[ \t]+/g, ' ')
          .replace(/\n{3,}/g, '\n\n')
          .trim();

        if (cleanText) {
          extractedBlocks.push(total > 1 ? `【صفحة ${pageNum}】\n${cleanText}` : cleanText);
        }
      }

      setProgress(true, '✨ اكتملت قراءة جميع الصفحات! جاري إعداد التلخيص الشامل...', 98);

      const mergedText = extractedBlocks.join('\n\n').trim();
      const sumInput = document.getElementById('sumInput');
      if (sumInput) {
        if (mergedText) {
          sumInput.value = mergedText;
          sumInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }

      if (mergedText.length >= 20) {
        const modeSel = document.getElementById('sumMode');
        if (modeSel) modeSel.value = 'comprehensive';
        if (window.qimmaRunSummarize) {
          window.qimmaRunSummarize();
        }
        if (window.qimmaToast) {
          window.qimmaToast(`تم استخراج النص وتلخيص ${total} ${total === 1 ? 'صفحة' : 'صفحات'} بنجاح!`);
        }
      } else {
        if (window.qimmaToast) {
          window.qimmaToast('لم يُعثر على نص واضح في الصور — جرّب إضاءة أوضح أو عدّل النص يدوياً');
        }
      }
      setProgress(false);
    } catch (err) {
      setProgress(false);
      if (window.qimmaToast) {
        window.qimmaToast(err && err.message ? err.message : 'حدث خطأ أثناء قراءة الصفحات');
      }
    } finally {
      if (worker) {
        try { await worker.terminate(); } catch (_) {}
      }
      isProcessing = false;
      renderQueue();
    }
  }

  window.initQimmaScanner = function () {
    const camBtn = document.getElementById('scanCameraBtn');
    const galBtn = document.getElementById('scanGalleryBtn');
    const camInp = document.getElementById('scanCameraInput');
    const galInp = document.getElementById('scanGalleryInput');
    const runBtn = document.getElementById('scanRunOcrBtn');
    const clearBtn = document.getElementById('scanClearPagesBtn');
    if (!camBtn || !galBtn || !camInp || !galInp) return;

    camBtn.addEventListener('click', () => camInp.click());
    galBtn.addEventListener('click', () => galInp.click());

    camInp.addEventListener('change', (e) => {
      addFiles(e.target.files);
      e.target.value = '';
    });
    galInp.addEventListener('change', (e) => {
      addFiles(e.target.files);
      e.target.value = '';
    });

    if (runBtn) runBtn.addEventListener('click', runMultiPageOCR);
    if (clearBtn) clearBtn.addEventListener('click', () => {
      clearPages();
      if (window.qimmaToast) window.qimmaToast('تم مسح الصفحات المصورة');
    });
  };
})();
