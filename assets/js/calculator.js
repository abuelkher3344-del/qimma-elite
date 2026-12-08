/* منصة القمة — Qimma Elite v2.2 | الآلة الحاسبة العلمية الفائقة الوضوح بكافة مشتملاتها */
(function () {
  const CONSTANTS = [
    { symbol: 'c', name: 'سرعة الضوء في الفراغ (m/s)', value: '3e8' },
    { symbol: 'h', name: 'ثابت بلانك (J·s)', value: '6.625e-34' },
    { symbol: 'e', name: 'شحنة الإلكترون (C)', value: '1.6e-19' },
    { symbol: 'me', name: 'كتلة الإلكترون (kg)', value: '9.1e-31' },
    { symbol: 'NA', name: 'عدد أفوجادرو (mol⁻¹)', value: '6.02e23' },
    { symbol: 'F', name: 'ثابت فاراداي (C/mol)', value: '96500' },
    { symbol: 'R', name: 'ثابت الغازات العام (J/mol·K)', value: '8.314' },
    { symbol: 'g', name: 'عجلة الجاذبية الأرضية (m/s²)', value: '9.8' },
    { symbol: 'μ₀', name: 'النفاذية المغناطيسية للهواء', value: '1.256637e-6' },
    { symbol: 'ε₀', name: 'السماحية الكهربية للفراغ', value: '8.854e-12' }
  ];

  const CONVERSIONS = [
    { id: 'ev-j', label: 'إلكترون فولت (eV) → جول (J)', fn: (v) => v * 1.6e-19, unit: 'J' },
    { id: 'j-ev', label: 'جول (J) → إلكترون فولت (eV)', fn: (v) => v / 1.6e-19, unit: 'eV' },
    { id: 'c-k', label: 'سيليزيوس (°C) → كلفن (K)', fn: (v) => v + 273.15, unit: 'K' },
    { id: 'k-c', label: 'كلفن (K) → سيليزيوس (°C)', fn: (v) => v - 273.15, unit: '°C' },
    { id: 'kmh-ms', label: 'كم/ساعة → متر/ثانية', fn: (v) => (v * 5) / 18, unit: 'm/s' },
    { id: 'ms-kmh', label: 'متر/ثانية → كم/ساعة', fn: (v) => (v * 18) / 5, unit: 'km/h' },
    { id: 'deg-rad', label: 'درجة (DEG) → راديان (RAD)', fn: (v) => (v * Math.PI) / 180, unit: 'rad' },
    { id: 'rad-deg', label: 'راديان (RAD) → درجة (DEG)', fn: (v) => (v * 180) / Math.PI, unit: '°' },
    { id: 'atm-pa', label: 'ضغط جوي (atm) → باسكال (Pa)', fn: (v) => v * 101325, unit: 'Pa' },
    { id: 'kgf-n', label: 'ثقل كجم → نيوتن (N)', fn: (v) => v * 9.8, unit: 'N' }
  ];

  let expr = '';
  let lastAns = '0';
  let lastNumeric = 0;
  let showFraction = false;
  let angleMode = 'DEG';
  let activeSubTab = 'pad';
  let history = [];

  try {
    history = JSON.parse(localStorage.getItem('qimma_calc_history') || '[]');
  } catch (_) {
    history = [];
  }

  function factorial(n) {
    if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }

  function toFraction(x) {
    if (!Number.isFinite(x) || Number.isInteger(x)) return String(x);
    const sign = x < 0 ? '-' : '';
    const absX = Math.abs(x);
    let bestNum = 1, bestDen = 1, bestErr = Math.abs(absX - 1);
    for (let den = 1; den <= 1000; den++) {
      const num = Math.round(absX * den);
      const err = Math.abs(absX - num / den);
      if (err < bestErr) {
        bestErr = err;
        bestNum = num;
        bestDen = den;
        if (err < 1e-9) break;
      }
    }
    return bestErr < 1e-6 ? `${sign}${bestNum}/${bestDen}` : formatNumber(x);
  }

  function formatNumber(num) {
    if (!Number.isFinite(num)) return 'خطأ رياضي';
    if (Math.abs(num) === 0) return '0';
    if (Math.abs(num) >= 1e10 || Math.abs(num) < 1e-5) {
      return num.toExponential(6).replace(/\.?0+e/, 'e');
    }
    return String(Number(num.toPrecision(12)));
  }

  function evaluateExpression(raw) {
    if (!raw.trim()) return { str: '0', num: 0 };
    const toRad = angleMode === 'DEG' ? (x) => (x * Math.PI) / 180 : (x) => x;
    const fromRad = angleMode === 'DEG' ? (x) => (x * 180) / Math.PI : (x) => x;

    let js = raw
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, 'Math.PI')
      .replace(/\bAns\b/g, `(${lastAns})`)
      .replace(/(\d+(?:\.\d+)?)%/g, '($1/100)')
      .replace(/\^/g, '**')
      .replace(/(\d+(?:\.\d+)?)!/g, 'fact($1)')
      .replace(/asin\(/g, '__asin(')
      .replace(/acos\(/g, '__acos(')
      .replace(/atan\(/g, '__atan(')
      .replace(/sin\(/g, '__sin(')
      .replace(/cos\(/g, '__cos(')
      .replace(/tan\(/g, '__tan(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/cbrt\(/g, 'Math.cbrt(')
      .replace(/abs\(/g, 'Math.abs(');

    const fn = new Function(
      '__sin', '__cos', '__tan', '__asin', '__acos', '__atan', 'fact', 'e',
      `"use strict"; return (${js});`
    );

    const val = fn(
      (x) => Math.sin(toRad(x)),
      (x) => Math.cos(toRad(x)),
      (x) => Math.tan(toRad(x)),
      (x) => fromRad(Math.asin(x)),
      (x) => fromRad(Math.acos(x)),
      (x) => fromRad(Math.atan(x)),
      factorial,
      Math.E
    );
    return { str: formatNumber(val), num: val };
  }

  function updateDisplay(resultText) {
    const exprEl = document.getElementById('calcExpr');
    const resEl = document.getElementById('calcRes');
    if (exprEl) exprEl.textContent = expr || '0';
    if (resEl && resultText !== undefined) resEl.textContent = resultText;
  }

  function renderSubPanel() {
    const panel = document.getElementById('calcSubPanel');
    if (!panel) return;

    if (activeSubTab === 'pad') {
      panel.innerHTML = `
        <div class="calc-grid">
          <button class="calc-btn fn" data-ins="sin(">sin</button>
          <button class="calc-btn fn" data-ins="cos(">cos</button>
          <button class="calc-btn fn" data-ins="tan(">tan</button>
          <button class="calc-btn fn" data-ins="log(">log</button>
          <button class="calc-btn fn" data-ins="ln(">ln</button>

          <button class="calc-btn fn" data-ins="asin(">sin⁻¹</button>
          <button class="calc-btn fn" data-ins="acos(">cos⁻¹</button>
          <button class="calc-btn fn" data-ins="atan(">tan⁻¹</button>
          <button class="calc-btn fn" data-ins="sqrt(">√</button>
          <button class="calc-btn fn" data-ins="cbrt(">∛</button>

          <button class="calc-btn fn" data-ins="10^">10ˣ</button>
          <button class="calc-btn fn" data-ins="e^">eˣ</button>
          <button class="calc-btn fn" data-ins="abs(">|x|</button>
          <button class="calc-btn fn" data-ins="1/(">1/x</button>
          <button class="calc-btn fn" data-act="frac">S⇔D</button>

          <button class="calc-btn fn" data-ins="(">(</button>
          <button class="calc-btn fn" data-ins=")">)</button>
          <button class="calc-btn fn" data-ins="^2">x²</button>
          <button class="calc-btn fn" data-ins="^">xʸ</button>
          <button class="calc-btn fn" data-ins="!">n!</button>

          <button class="calc-btn" data-ins="7">7</button>
          <button class="calc-btn" data-ins="8">8</button>
          <button class="calc-btn" data-ins="9">9</button>
          <button class="calc-btn clr" data-act="back">⌫</button>
          <button class="calc-btn clr" data-act="clear">AC</button>

          <button class="calc-btn" data-ins="4">4</button>
          <button class="calc-btn" data-ins="5">5</button>
          <button class="calc-btn" data-ins="6">6</button>
          <button class="calc-btn op" data-ins="×">×</button>
          <button class="calc-btn op" data-ins="÷">÷</button>

          <button class="calc-btn" data-ins="1">1</button>
          <button class="calc-btn" data-ins="2">2</button>
          <button class="calc-btn" data-ins="3">3</button>
          <button class="calc-btn op" data-ins="+">+</button>
          <button class="calc-btn op" data-ins="-">−</button>

          <button class="calc-btn" data-ins="0">0</button>
          <button class="calc-btn" data-ins=".">.</button>
          <button class="calc-btn fn" data-ins="π">π</button>
          <button class="calc-btn fn" data-ins="Ans">Ans</button>
          <button class="calc-btn eq" data-act="eval">=</button>
        </div>
      `;
    } else if (activeSubTab === 'constants') {
      panel.innerHTML = `
        <div class="grid-1" style="gap:7px">
          ${CONSTANTS.map((c) => `
            <button class="exam-option" style="justify-content:space-between;margin:0" data-const="${c.value}">
              <span><strong>${c.symbol}</strong> — ${c.name}</span>
              <span class="formula-ltr">${c.value}</span>
            </button>
          `).join('')}
        </div>
      `;
    } else if (activeSubTab === 'units') {
      panel.innerHTML = `
        <div class="card" style="background:#ffffff;box-shadow:none;color:#0f172a">
          <label style="font-size:.88rem;font-weight:800;display:block;margin-bottom:6px">اختر التحويل:</label>
          <select id="unitSelect" class="select" style="margin-bottom:8px;background:#f8fafd;color:#0f172a">
            ${CONVERSIONS.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
          </select>
          <div style="display:flex;gap:8px;margin-bottom:10px">
            <input id="unitInput" type="number" step="any" class="input" style="background:#f8fafd;color:#0f172a" placeholder="أدخل القيمة الرقمية..." value="1">
            <button id="unitRunBtn" class="btn btn-primary" type="button">تحويل</button>
          </div>
          <div id="unitResult" class="law-box" style="margin:0;text-align:center;font-weight:900;font-size:1.05rem">النتيجة ستظهر هنا</div>
        </div>
      `;
      const runConv = () => {
        const sel = document.getElementById('unitSelect').value;
        const val = parseFloat(document.getElementById('unitInput').value);
        const conv = CONVERSIONS.find((x) => x.id === sel);
        const outEl = document.getElementById('unitResult');
        if (!conv || Number.isNaN(val)) {
          outEl.textContent = 'أدخل رقماً صحيحاً';
          return;
        }
        outEl.innerHTML = `<span class="formula-ltr">${formatNumber(conv.fn(val))} ${conv.unit}</span>`;
      };
      document.getElementById('unitRunBtn').addEventListener('click', runConv);
      document.getElementById('unitSelect').addEventListener('change', runConv);
      runConv();
    } else if (activeSubTab === 'history') {
      panel.innerHTML = history.length
        ? `<div class="grid-1" style="gap:7px">
            ${history.map((h) => `
              <button class="exam-option" style="justify-content:space-between;margin:0;direction:ltr" data-const="${h.res}">
                <span style="color:#475569;font-size:.9rem">${h.expr}</span>
                <strong style="color:#059669;font-size:1.02rem">= ${h.res}</strong>
              </button>
            `).join('')}
            <button id="clearCalcHist" class="btn btn-danger btn-sm" type="button">مسح سجل العمليات</button>
          </div>`
        : `<p style="text-align:center;color:#475569;font-size:.92rem">لا توجد عمليات محفوظة بعد.</p>`;
      const clr = document.getElementById('clearCalcHist');
      if (clr) {
        clr.addEventListener('click', () => {
          history = [];
          localStorage.setItem('qimma_calc_history', '[]');
          renderSubPanel();
        });
      }
    }

    panel.querySelectorAll('[data-ins]').forEach((btn) => {
      btn.addEventListener('click', () => {
        expr += btn.dataset.ins;
        showFraction = false;
        updateDisplay();
      });
    });

    panel.querySelectorAll('[data-const]').forEach((btn) => {
      btn.addEventListener('click', () => {
        expr += btn.dataset.const;
        activeSubTab = 'pad';
        syncCalcTabs();
        renderSubPanel();
        updateDisplay();
      });
    });

    panel.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'clear') {
          expr = '';
          lastNumeric = 0;
          showFraction = false;
          updateDisplay('0');
        } else if (act === 'back') {
          expr = expr.slice(0, -1);
          updateDisplay();
        } else if (act === 'frac') {
          showFraction = !showFraction;
          updateDisplay(showFraction ? toFraction(lastNumeric) : formatNumber(lastNumeric));
        } else if (act === 'eval') {
          try {
            const out = evaluateExpression(expr);
            if (out.str !== 'خطأ رياضي') {
              lastAns = out.str;
              lastNumeric = out.num;
              showFraction = false;
              history.unshift({ expr, res: out.str });
              history = history.slice(0, 20);
              localStorage.setItem('qimma_calc_history', JSON.stringify(history));
            }
            updateDisplay(out.str);
          } catch (_) {
            updateDisplay('صيغة غير صحيحة');
          }
        }
      });
    });
  }

  function syncCalcTabs() {
    document.querySelectorAll('[data-calctab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.calctab === activeSubTab);
    });
  }

  window.initQimmaCalculator = function () {
    const modeBtn = document.getElementById('calcAngleBtn');
    if (modeBtn) {
      modeBtn.addEventListener('click', () => {
        angleMode = angleMode === 'DEG' ? 'RAD' : 'DEG';
        modeBtn.textContent = angleMode;
      });
    }
    document.querySelectorAll('[data-calctab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSubTab = btn.dataset.calctab;
        syncCalcTabs();
        renderSubPanel();
      });
    });
    renderSubPanel();
    updateDisplay('0');
  };
})();
