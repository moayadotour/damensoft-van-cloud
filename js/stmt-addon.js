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
      if (ch !== null && ch !== undefined) node.appendChild(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
    });
    return node;
  }

  function syncButtons() {
    if (!window.VanDB) return;
    const db = VanDB.load();
    if (!Array.isArray(db.settings.homeButtons)) return;
    let ch = false;
    db.settings.homeButtons.forEach(b => {
      if (b.id === 'rep_cust' && b.title !== 'كشف حساب زبون') { b.title = 'كشف حساب زبون'; ch = true; }
      if (b.id === 'rep_supp' && b.title !== 'كشف حساب مورد') { b.title = 'كشف حساب مورد'; ch = true; }
    });
    if (!db.settings.homeButtons.some(b => b.id === 'rep_cust_bal')) {
      db.settings.homeButtons.push({ id: 'rep_cust_bal', group: 'rep', title: 'أرصدة الزبائن', bgLight: '#fef3c7', color: '#b45309', ic: 'icUsers', visible: true });
      ch = true;
    }
    if (!db.settings.homeButtons.some(b => b.id === 'rep_supp_bal')) {
      db.settings.homeButtons.push({ id: 'rep_supp_bal', group: 'rep', title: 'أرصدة الموردين', bgLight: '#fee2e2', color: '#b91c1c', ic: 'icTruck', visible: true });
      ch = true;
    }
    if (ch) VanDB.save();
  }

  function toAccVal(amt, docCurr, docRate, accCurr, fallbackRate) {
    const r = Number(docRate) || Number(fallbackRate) || 1;
    if (docCurr === accCurr) return accCurr === 'SYP' ? Math.round(amt) : +Number(amt).toFixed(2);
    return accCurr === 'SYP' ? Math.round(amt * r) : +(amt / r).toFixed(2);
  }

  function renderStatement(mode) {
    const db = VanDB.load(), rate = Number(db.settings.exchangeRate) || 1, isCust = (mode === 'customers');
    const list = ((isCust ? db.customers : db.suppliers) || new Array()).filter(x => Number(x.id) > 1);
    const view = document.getElementById('app-view');
    const topBack = document.getElementById('topBackBtn');
    if (topBack) topBack.style.display = 'inline-flex';

    const sel = el('select', { style: 'margin-bottom:8px;font-weight:900;' },
      list.length ? list.map(p => el('option', { value: p.id }, p.name + ' [' + (p.currency === 'SYP' ? 'ل.س' : 'USD') + ']'))
                  : [el('option', { value: '' }, isCust ? '-- لا يوجد زبائن --' : '-- لا يوجد موردين --')]
    );
    const dFrom = el('input', { type: 'date', value: '2020-01-01', style: 'margin:0;' });
    const dTo   = el('input', { type: 'date', value: todayStr(), style: 'margin:0;' });
    const box   = el('div');

    const draw = () => {
      box.innerHTML = '';
      const party = list.find(x => Number(x.id) === Number(sel.value));
      if (!party) { box.appendChild(el('div', { style: 'text-align:center;color:#94a3b8;padding:16px;' }, 'أضف حساباً أولاً')); return; }
      const accCurr = party.currency || 'SYP', sym = accCurr === 'SYP' ? ' ل.س' : ' $', entries = new Array();

      if (isCust) {
        (db.invoices || new Array()).filter(i => Number(i.customerId) === Number(party.id)).forEach(i => {
          const v = toAccVal(i.totalDisplay, i.currency, i.rate, accCurr, rate);
          const fx = i.currency !== accCurr ? (' [' + fmt(i.totalDisplay) + (i.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
          entries.push({ date: i.date, ord: 1, id: Number(i.id) || 0, desc: (i.payMode === 'cash' ? '🧾 فاتورة نقدي #' : '📝 فاتورة دين #') + i.id + fx, plus: v, minus: 0 });
          if (i.payMode === 'cash' && v > 0) entries.push({ date: i.date, ord: 2, id: Number(i.id) || 0, desc: '💵 تسديد نقدي فوري #' + i.id, plus: 0, minus: v });
        });
        (db.returns || new Array()).filter(r => Number(r.customerId) === Number(party.id)).forEach(r => {
          const v = toAccVal(r.totalDisplay, r.currency, r.rate, accCurr, rate);
          const fx = r.currency !== accCurr ? (' [' + fmt(r.totalDisplay) + (r.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
          entries.push({ date: r.date, ord: 3, id: Number(r.id) || 0, desc: '🔄 مرتجع #' + r.id + fx + (r.retKind === 'cash' ? ' (كاش)' : ''), plus: 0, minus: r.retKind === 'cash' ? 0 : v });
        });
        (db.receipts || new Array()).filter(r => Number(r.customerId) === Number(party.id)).forEach(r => {
          const v = r.accDelta !== undefined ? Number(r.accDelta) : toAccVal(r.amountDisplay, r.currency, r.rate, accCurr, rate);
          const fx = r.currency !== accCurr ? (' [' + fmt(r.amountDisplay) + (r.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
          entries.push({ date: r.date, ord: 4, id: Number(r.id) || 0, desc: (r.invoiceId ? ('💵 دفعة فاتورة #' + r.invoiceId) : ('💵 سند قبض #' + r.id)) + fx, plus: 0, minus: v });
        });
      } else {
        (db.moves || new Array()).filter(m => m.type === 'load' && Number(m.supplierId) === Number(party.id)).forEach(m => {
          const it = (db.items || new Array()).find(x => Number(x.id) === Number(m.itemId));
          const qTxt = m.unitName ? (m.unitQty + ' ' + m.unitName) : ('+' + m.qty);
          const v = toAccVal(m.totalDisplay || 0, m.currency || 'USD', rate, accCurr, rate);
          const fx = (m.currency && m.currency !== accCurr && m.totalDisplay > 0) ? (' [' + fmt(m.totalDisplay) + (m.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
          if (m.source === 'credit_purchase') {
            entries.push({ date: m.date, ord: 1, id: Number(m.id) || 0, desc: '📦 شراء آجل: ' + (it ? it.name : '') + ' (' + qTxt + ')' + fx, plus: v, minus: 0 });
            if (Number(m.paidDisplay) > 0) entries.push({ date: m.date, ord: 2, id: Number(m.id) || 0, desc: '💵 دفعة مقدمة شراء #' + m.id, plus: 0, minus: toAccVal(m.paidDisplay, m.currency || 'USD', rate, accCurr, rate) });
          } else if (m.source === 'purchase') {
            entries.push({ date: m.date, ord: 1, id: Number(m.id) || 0, desc: '💵 شراء نقدي: ' + (it ? it.name : '') + ' (' + qTxt + ')' + fx, plus: v, minus: v });
          } else {
            entries.push({ date: m.date, ord: 1, id: Number(m.id) || 0, desc: '🚚 تحميل أمانة: ' + (it ? it.name : '') + ' (' + qTxt + ')', plus: 0, minus: 0 });
          }
        });
        (db.payments || new Array()).filter(p => Number(p.supplierId) === Number(party.id)).forEach(p => {
          const v = p.accDelta !== undefined ? Number(p.accDelta) : toAccVal(p.amountDisplay, p.currency, p.rate, accCurr, rate);
          const fx = p.currency !== accCurr ? (' [' + fmt(p.amountDisplay) + (p.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
          entries.push({ date: p.date, ord: 3, id: Number(p.id) || 0, desc: '💸 سند دفع #' + p.id + fx, plus: 0, minus: v });
        });
      }

      entries.sort((a, b) => (a.date !== b.date ? a.date.localeCompare(b.date) : (a.ord !== b.ord ? a.ord - b.ord : a.id - b.id)));
      let openBal = 0; const inRange = new Array();
      entries.forEach(e => {
        if (e.date < dFrom.value) openBal = +(openBal + e.plus - e.minus).toFixed(accCurr === 'SYP' ? 0 : 2);
        else if (e.date <= dTo.value) inRange.push(e);
      });

      let runBal = openBal, sumPlus = 0, sumMinus = 0;
      const trs = new Array();
      trs.push(el('tr', { style: 'background:#f8fafc;' }, [
        el('td', { style: 'font-size:11px;color:#64748b;' }, dFrom.value),
        el('td', { style: 'font-weight:800;color:#475569;' }, 'رصيد سابق (مدوّر)'),
        el('td', { style: 'text-align:center;color:#94a3b8;' }, '-'),
        el('td', { style: 'text-align:center;color:#94a3b8;' }, '-'),
        el('td', { style: 'font-weight:900;direction:ltr;text-align:left;color:' + (runBal > 0 ? '#dc2626' : '#16a34a') }, fmt(runBal))
      ]));

      inRange.forEach(e => {
        sumPlus += e.plus; sumMinus += e.minus;
        runBal = +(runBal + e.plus - e.minus).toFixed(accCurr === 'SYP' ? 0 : 2);
        trs.push(el('tr', {}, [
          el('td', { style: 'font-size:11px;white-space:nowrap;' }, e.date),
          el('td', { style: 'font-size:12px;font-weight:700;' }, e.desc),
          el('td', { style: 'text-align:center;color:#dc2626;font-weight:800;' }, e.plus > 0 ? fmt(e.plus) : '-'),
          el('td', { style: 'text-align:center;color:#16a34a;font-weight:800;' }, e.minus > 0 ? fmt(e.minus) : '-'),
          el('td', { style: 'font-weight:900;direction:ltr;text-align:left;color:' + (runBal > 0 ? '#dc2626' : (runBal < 0 ? '#0284c7' : '#16a34a')) }, fmt(runBal))
        ]));
      });

      const finalBal = Number(party.balance !== undefined ? party.balance : runBal);
      const lblPlus = isCust ? 'عليه' : 'له', lblMinus = isCust ? 'له' : 'مدفوع';
      const statusTxt = isCust
        ? (finalBal > 0 ? ('عليه (مدين): ' + fmt(finalBal) + sym) : (finalBal < 0 ? ('له رصيد (دائن): ' + fmt(Math.abs(finalBal)) + sym) : ('0' + sym + ' (الحساب خالص)')))
        : (finalBal > 0 ? ('له بذمتنا: ' + fmt(finalBal) + sym) : (finalBal < 0 ? ('لنا عنده: ' + fmt(Math.abs(finalBal)) + sym) : ('0' + sym + ' (الحساب خالص)')));

      const shareWa = () => {
        const lines = [
          (isCust ? '📋 كشف حساب زبون' : '🏭 كشف حساب مورد'),
          'الاسم: ' + party.name, 'العملة: ' + (accCurr === 'SYP' ? 'ليرة سورية' : 'دولار USD'),
'الفترة: ' + dFrom.value + ' إلى ' + dTo.value, '-----------------------',
'• الرصيد السابق: ' + fmt(openBal) + sym,
'• إجمالي (' + lblPlus + '): ' + fmt(sumPlus) + sym,
'• إجمالي (' + lblMinus + '): ' + fmt(sumMinus) + sym,
'-----------------------', '💰 الرصيد النهائي: ' + statusTxt
];
const ph = String(party.phone || '').replace(/[^0-9]/g, '');
window.open('https://' + 'wa.me/' + ph + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
};
const printStmt = () => {
if (window.VanHW && VanHW.printReceiptXprinter) {
VanHW.printReceiptXprinter({ id: 'كشف', date: todayStr(), time: nowTime(), voucherType: isCust ? 'receipt' : 'payment', customerName: party.name + ' (' + dFrom.value + ' -> ' + dTo.value + ')', supplierName: party.name + ' (' + dFrom.value + ' -> ' + dTo.value + ')', currency: accCurr, amountDisplay: Math.abs(finalBal), balanceAfter: finalBal, note: statusTxt }, db.settings);
} else window.print();
};
box.append(
el('div', { style: 'display:flex;justify-content:space-between;align-items:center;background:#f0f9ff;border:1.5px solid #7dd3fc;border-radius:10px;padding:10px;margin-bottom:8px;' }, [
el('div', {}, [
el('div', { style: 'font-size:11.5px;color:#0369a1;font-weight:800;' }, 'عملة الحساب: ' + (accCurr === 'SYP' ? '🇸🇾 ليرة سورية' : '🇺🇸 دولار (USD)')),
el('strong', { style: 'font-size:15px;color:' + (finalBal > 0 ? '#dc2626;' : '#15803d;') }, statusTxt)
]),
el('div', { style: 'display:flex;gap:6px;' }, [
el('button', { type: 'button', className: 'btn btn-dark', style: 'height:36px;padding:0 10px;font-size:12px;', onClick: printStmt }, '🖨️ طباعة'),
el('button', { type: 'button', className: 'btn', style: 'height:36px;padding:0 10px;font-size:12px;background:#128c7e;color:#fff;', onClick: shareWa }, '💬 واتساب')
])
]),
el('div', { style: 'overflow-x:auto;' }, [
el('table', { style: 'font-size:12px;' }, [
el('thead', {}, el('tr', {}, [el('th', {}, 'التاريخ'), el('th', {}, 'البيان'), el('th', { style: 'text-align:center;' }, lblPlus), el('th', { style: 'text-align:center;' }, lblMinus), el('th', { style: 'text-align:left;' }, 'الرصيد')])),
el('tbody', {}, trs)
])
]),
el('div', { style: 'margin-top:8px;padding:8px 10px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:12px;font-weight:900;' }, [
el('span', { style: 'color:#dc2626;' }, 'إجمالي ' + lblPlus + ': ' + fmt(sumPlus) + sym),
el('span', { style: 'color:#16a34a;' }, 'إجمالي ' + lblMinus + ': ' + fmt(sumMinus) + sym)
])
);
};
sel.onchange = draw; dFrom.onchange = draw; dTo.onchange = draw;
const btnAll = el('button', { type: 'button', className: 'btn btn-outline', style: 'height:32px;font-size:11.5px;padding:0 8px;', onClick: () => { dFrom.value = '2020-01-01'; dTo.value = todayStr(); draw(); } }, 'كل الحركات');
const btnMon = el('button', { type: 'button', className: 'btn btn-outline', style: 'height:32px;font-size:11.5px;padding:0 8px;', onClick: () => { const n = new Date(); dFrom.value = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-01'; dTo.value = todayStr(); draw(); } }, 'هذا الشهر');
view.innerHTML = '';
view.appendChild(el('div', { className: 'card' }, [
el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;' }, [
el('strong', { style: 'font-size:15px;color:#0f4c5c;' }, isCust ? '📑 كشف حساب زبون تفصيلي' : '🏭 كشف حساب مورد تفصيلي'),
el('div', { style: 'display:flex;gap:4px;' }, [btnMon, btnAll])
]),
el('label', {}, isCust ? 'اختر الزبون' : 'اختر المورد'), sel,
el('div', { className: 'grid-2', style: 'margin-bottom:10px;' }, [
el('div', {}, [el('label', {}, 'من تاريخ'), dFrom]),
el('div', {}, [el('label', {}, 'إلى تاريخ'), dTo])
]),
box
]));
draw();
}
function renderBalances(mode) {
    const db = VanDB.load(), isCust = (mode === 'customers');
    const rawList = ((isCust ? db.customers : db.suppliers) || new Array()).filter(x => Number(x.id) > 1);
    const view = document.getElementById('app-view');
    const topBack = document.getElementById('topBackBtn');
    if (topBack) topBack.style.display = 'inline-flex';

    // تصفية الحسابات حسب الحركة والرصيد فقط
    const activeList = rawList.filter(p => {
      const bal = Number(p.balance !== undefined ? p.balance : (p.balanceUsd || 0));
      if (Math.abs(bal) > 0) return true;
      if (isCust) {
        return (db.invoices || new Array()).some(i => Number(i.customerId) === Number(p.id)) ||
               (db.receipts || new Array()).some(r => Number(r.customerId) === Number(p.id)) ||
               (db.returns || new Array()).some(t => Number(t.customerId) === Number(p.id));
      } else {
        return (db.moves || new Array()).some(m => m.type === 'load' && Number(m.supplierId) === Number(p.id)) ||
               (db.payments || new Array()).some(y => Number(y.supplierId) === Number(p.id));
      }
    });

    const rows = activeList.map(p => {
      const bal = Number(p.balance !== undefined ? p.balance : (p.balanceUsd || 0));
      const isSyp = (p.currency === 'SYP');
      const currLabel = isSyp ? 'ليرة سورية' : 'USD';
      const valStr = isSyp ? fmt(Math.round(bal)) : fmt(+bal.toFixed(2));
      const color = bal > 0 ? '#dc2626;' : (bal < 0 ? '#0284c7;' : '#16a34a;');

      return el('tr', { style: 'cursor:pointer;', onClick: () => renderStatement(isCust ? 'customers' : 'suppliers') }, [
        el('td', { style: 'font-weight:900;' }, p.name),
        el('td', { style: 'text-align:center;font-weight:900;direction:ltr;color:' + color }, valStr),
        el('td', { style: 'text-align:left;' }, el('span', { className: 'badge', style: isSyp ? 'background:#dcfce7;color:#166534;' : 'background:#dbeafe;color:#1e40af;' }, currLabel))
      ]);
    });

    view.innerHTML = '';
    view.appendChild(el('div', { className: 'card' }, [
      el('strong', { style: 'font-size:15.5px;color:#0f4c5c;display:block;margin-bottom:10px;' }, isCust ? '👥 أرصدة الزبائن' : '🏭 أرصدة الموردين'),
      el('table', {}, [
        el('thead', {}, el('tr', {}, [
          el('th', {}, isCust ? 'اسم الزبون' : 'اسم المورد'),
          el('th', { style: 'text-align:center;' }, 'الرصيد'),
          el('th', { style: 'text-align:left;' }, 'العملة')
        ])),
        el('tbody', {}, rows.length ? rows : [el('tr', {}, el('td', { colSpan: 3, style: 'text-align:center;color:#94a3b8;padding:16px;' }, 'لا توجد أرصدة أو حركات مسجلة'))])
      ])
    ]));
  }

  window.__handleAddonReports = function(sub) { if (sub === 'customers' || sub === 'suppliers') { renderStatement(sub); return true; } if (sub === 'cust_bal') { renderBalances('customers'); return true; } if (sub === 'supp_bal') { renderBalances('suppliers'); return true; } return false; };
  const origRun = window.runVanAction;
window.runVanAction = function(id) {
if (id === 'rep_cust' || id === 'rep_acc') { renderStatement('customers'); return; }
if (id === 'rep_supp') { renderStatement('suppliers'); return; }
if (id === 'rep_cust_bal') { renderBalances('customers'); return; }
if (id === 'rep_supp_bal') { renderBalances('suppliers'); return; }
if (typeof origRun === 'function') origRun(id);
};
setTimeout(syncButtons, 150);
})();
