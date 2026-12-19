(function() {
  const fmt = (n) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const nowTime = () => new Date().toTimeString().slice(0, 5);

  function el(tag, props, children) {
    const node = document.createElement(tag);
    if (props) Object.keys(props).forEach(k => {
      if (k === 'style') node.style.cssText = props[k];
      else if (k === 'className') node.className = props[k];
      else if (k.startsWith('on') && typeof props[k] === 'function') node.addEventListener(k.slice(2).toLowerCase(), props[k]);
      else node[k] = props[k];
    });
    if (children) (Array.isArray(children) ? children : [children]).forEach(ch => {
      if (ch === null || ch !== undefined) node.appendChild(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
    });
    return node;
  }

  window.__openEndOfDay = function() {
    const db = VanDB.load();
    const rate = Number(db.settings.exchangeRate) || 1;
    const today = todayStr();
    const view = document.getElementById('app-view');
    const topBack = document.getElementById('topBackBtn');
    if (topBack) topBack.style.display = 'inline-flex';

    // تجميع حركات اليوم فقط
    const invs = (db.invoices || new Array()).filter(x => x.date === today);
    const rets = (db.returns || new Array()).filter(x => x.date === today);
    const recs = (db.receipts || new Array()).filter(x => x.date === today);
    const pays = (db.payments || new Array()).filter(x => x.date === today);
    const exps = (db.expenses || new Array()).filter(x => x.date === today);

    let cashSalesSyp = 0, cashSalesUsd = 0, credSalesSyp = 0, credSalesUsd = 0;
    invs.forEach(x => {
      const v = Number(x.totalDisplay || 0);
      if (x.payMode === 'cash') {
        if (x.currency === 'SYP') cashSalesSyp += v; else cashSalesUsd += v;
      } else {
        if (x.currency === 'SYP') credSalesSyp += v; else credSalesUsd += v;
      }
    });

    let recSyp = 0, recUsd = 0;
    recs.forEach(r => {
      const v = Number(r.amountDisplay || 0);
      if (r.currency === 'SYP') recSyp += v; else recUsd += v;
    });

    let expSyp = 0, expUsd = 0;
    exps.forEach(e => {
      if (e.currency === 'SYP') expSyp += Number(e.amountSyp || Math.round(Number(e.amountUsd || 0) * rate));
      else expUsd += Number(e.amountUsd || 0);
    });

    const netDaySyp = (cashSalesSyp + recSyp) - expSyp;
    const netDayUsd = +((cashSalesUsd + recUsd) - expUsd).toFixed(2);

    const summaryLines = [
      '📊 *ملخص إغلاق جولة اليوم*',
      'الشركة: ' + (db.settings.companyName || 'الضامن للموزعين'),
      'التاريخ: ' + today + ' (' + nowTime() + ')',
      'عدد الفواتير: ' + invs.length + ' | المرتجعات: ' + rets.length,
      '------------------------',
      '🇸🇾 *حركة الليرة السورية:*',
      '• مبيعات كاش: ' + fmt(cashSalesSyp) + ' ل.س',
      '• مبيعات دين: ' + fmt(credSalesSyp) + ' ل.س',
      '• مقبوضات ودفعات: ' + fmt(recSyp) + ' ل.س',
      '• مصاريف ومشتريات: ' + fmt(expSyp) + ' ل.س',
      '✅ *صافي كاش اليوم (ل.س): ' + fmt(netDaySyp) + ' ل.س*',
      '------------------------',
      '🇺🇸 *حركة الدولار (USD):*',
      '• مبيعات كاش: ' + fmt(cashSalesUsd) + ' $',
      '• مبيعات دين: ' + fmt(credSalesUsd) + ' $',
      '• مقبوضات ودفعات: ' + fmt(recUsd) + ' $',
      '• مصاريف ومشتريات: ' + fmt(expUsd) + ' $',
      '✅ *صافي كاش اليوم ($): ' + fmt(netDayUsd) + ' $*'
    ];

    const shareWa = () => {
      const baseWa = 'https://' + 'wa.me/';
      window.open(baseWa + '?text=' + encodeURIComponent(summaryLines.join('\n')), '_blank');
    };

    const printEod = () => {
      if (window.VanHW && VanHW.printReceiptXprinter) {
        VanHW.printReceiptXprinter({
          id: 'جرد اليوم', date: today, time: nowTime(),
          customerName: 'إغلاق جولة (' + invs.length + ' فاتورة)',
          currency: 'SYP', amountDisplay: netDaySyp,
          note: 'صافي دولار اليوم: ' + fmt(netDayUsd) + ' $'
        }, db.settings);
      } else window.print();
    };

    view.innerHTML = '';
    view.appendChild(el('div', { className: 'card' }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;' }, [
        el('strong', { style: 'font-size:15.5px;color:#0f4c5c;' }, '📊 إغلاق جولة اليوم (' + today + ')'),
        el('span', { className: 'badge', style: 'background:#e0f2fe;color:#0369a1;' }, invs.length + ' فاتورة')
      ]),
      el('div', { style: 'background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:10px;margin-bottom:10px;' }, [
        el('strong', { style: 'color:#166534;display:block;margin-bottom:6px;' }, '🇸🇾 ملخص الليرة السورية اليوم'),
        el('div', { style: 'font-size:12.5px;line-height:1.8;' }, [
          el('div', {}, '• مبيعات كاش: ' + fmt(cashSalesSyp) + ' ل.س | مبيعات دين: ' + fmt(credSalesSyp) + ' ل.س'),
          el('div', {}, '• مقبوضات: ' + fmt(recSyp) + ' ل.س | مصاريف ومشتريات: ' + fmt(expSyp) + ' ل.س'),
          el('strong', { style: 'display:block;margin-top:4px;font-size:15px;color:#15803d;' }, '✅ صافي كاش اليوم: ' + fmt(netDaySyp) + ' ل.س')
        ])
      ]),
      el('div', { style: 'background:#eff6ff;border:1.5px solid #93c5fd;border-radius:12px;padding:10px;margin-bottom:12px;' }, [
        el('strong', { style: 'color:#1e40af;display:block;margin-bottom:6px;' }, '🇺🇸 ملخص الدولار (USD) اليوم'),
        el('div', { style: 'font-size:12.5px;line-height:1.8;' }, [
          el('div', {}, '• مبيعات كاش: ' + fmt(cashSalesUsd) + ' $ | مبيعات دين: ' + fmt(credSalesUsd) + ' $'),
          el('div', {}, '• مقبوضات: ' + fmt(recUsd) + ' $ | مصاريف ومشتريات: ' + fmt(expUsd) + ' $'),
          el('strong', { style: 'display:block;margin-top:4px;font-size:15px;color:#1d4ed8;' }, '✅ صافي كاش اليوم: ' + fmt(netDayUsd) + ' $')
        ])
      ]),
      el('div', { className: 'grid-2' }, [
        el('button', { type: 'button', className: 'btn btn-dark', onClick: printEod }, '🖨️ طباعة الجرد'),
        el('button', { type: 'button', className: 'btn', style: 'background:#128c7e;color:#fff;', onClick: shareWa }, '💬 إرسال واتساب')
      ])
    ]));
  };
})();