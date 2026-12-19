window.__renderPartyStatement = function(mode, db, rate, body, el, fmt, todayStr, nowTime) {
  const isCust = (mode === 'customers');
  const list = (isCust ? db.customers : db.suppliers) || new Array();
  const validList = list.filter(x => Number(x.id) > 1);
  const sel = el('select', { style: 'margin-bottom:8px;font-weight:900;' }, validList.length ? validList.map(p =>
    el('option', { value: p.id }, p.name + ' [' + (p.currency === 'SYP' ? 'ل.س' : 'USD') + ']')
  ) : [el('option', { value: '' }, isCust ? '-- لا يوجد زبائن --' : '-- لا يوجد موردين --')]);
  const dFrom = el('input', { type: 'date', value: '2020-01-01', style: 'margin:0;' });
  const dTo = el('input', { type: 'date', value: todayStr(), style: 'margin:0;' });
  const stmtBox = el('div');

  const toAccVal = (amt, docCurr, docRate, accCurr) => {
    const r = Number(docRate) || rate || 1;
    if (docCurr === accCurr) return accCurr === 'SYP' ? Math.round(amt) : +Number(amt).toFixed(2);
    return accCurr === 'SYP' ? Math.round(amt * r) : +(amt / r).toFixed(2);
  };

  const draw = () => {
    stmtBox.innerHTML = '';
    const party = validList.find(x => Number(x.id) === Number(sel.value));
    if (!party) { stmtBox.appendChild(el('div', { style: 'text-align:center;color:#94a3b8;padding:16px;' }, 'أضف حساباً أولاً لعرض كشف حسابه')); return; }
    const accCurr = party.currency || 'SYP';
    const sym = accCurr === 'SYP' ? ' ل.س' : ' $';
    const entries = new Array();

    if (isCust) {
      (db.invoices || new Array()).filter(inv => Number(inv.customerId) === Number(party.id)).forEach(inv => {
        const totAcc = toAccVal(inv.totalDisplay, inv.currency, inv.rate, accCurr);
        const fx = inv.currency !== accCurr ? (' [' + fmt(inv.totalDisplay) + (inv.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
        entries.push({ date: inv.date, ord: 1, id: Number(inv.id) || 0, desc: (inv.payMode === 'cash' ? '🧾 فاتورة نقدي #' : '📝 فاتورة دين #') + inv.id + fx, plus: totAcc, minus: 0 });
        if (inv.payMode === 'cash' && totAcc > 0) {
          entries.push({ date: inv.date, ord: 2, id: Number(inv.id) || 0, desc: '💵 تسديد نقدي فوري #' + inv.id, plus: 0, minus: totAcc });
        }
      });
      (db.returns || new Array()).filter(ret => Number(ret.customerId) === Number(party.id)).forEach(ret => {
        const totAcc = toAccVal(ret.totalDisplay, ret.currency, ret.rate, accCurr);
        const fx = ret.currency !== accCurr ? (' [' + fmt(ret.totalDisplay) + (ret.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
        entries.push({ date: ret.date, ord: 3, id: Number(ret.id) || 0, desc: '🔄 مرتجع #' + ret.id + fx + (ret.retKind === 'cash' ? ' (كاش)' : ''), plus: 0, minus: ret.retKind === 'cash' ? 0 : totAcc });
      });
      (db.receipts || new Array()).filter(r => Number(r.customerId) === Number(party.id)).forEach(r => {
        const valAcc = r.accDelta !== undefined ? Number(r.accDelta) : toAccVal(r.amountDisplay, r.currency, r.rate, accCurr);
        const fx = r.currency !== accCurr ? (' [' + fmt(r.amountDisplay) + (r.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
        entries.push({ date: r.date, ord: 4, id: Number(r.id) || 0, desc: (r.invoiceId ? ('💵 دفعة فاتورة #' + r.invoiceId) : ('💵 سند قبض #' + r.id)) + fx, plus: 0, minus: valAcc });
      });
    } else {
      (db.moves || new Array()).filter(m => m.type === 'load' && Number(m.supplierId) === Number(party.id)).forEach(m => {
        const it = db.items.find(x => Number(x.id) === Number(m.itemId));
        const qTxt = m.unitName ? (m.unitQty + ' ' + m.unitName) : ('+' + m.qty);
        const totAcc = toAccVal(m.totalDisplay || 0, m.currency || 'USD', rate, accCurr);
        const fx = (m.currency && m.currency !== accCurr && m.totalDisplay > 0) ? (' [' + fmt(m.totalDisplay) + (m.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
        if (m.source === 'credit_purchase') {
          entries.push({ date: m.date, ord: 1, id: Number(m.id) || 0, desc: '📦 شراء آجل: ' + (it ? it.name : '') + ' (' + qTxt + ')' + fx, plus: totAcc, minus: 0 });
          if (Number(m.paidDisplay) > 0) {
            entries.push({ date: m.date, ord: 2, id: Number(m.id) || 0, desc: '💵 دفعة مقدمة شراء #' + m.id, plus: 0, minus: toAccVal(m.paidDisplay, m.currency || 'USD', rate, accCurr) });
          }
        } else if (m.source === 'purchase') {
          entries.push({ date: m.date, ord: 1, id: Number(m.id) || 0, desc: '💵 شراء نقدي: ' + (it ? it.name : '') + ' (' + qTxt + ')' + fx, plus: totAcc, minus: totAcc });
        } else {
          entries.push({ date: m.date, ord: 1, id: Number(m.id) || 0, desc: '🚚 تحميل أمانة: ' + (it ? it.name : '') + ' (' + qTxt + ')', plus: 0, minus: 0 });
        }
      });
      (db.payments || new Array()).filter(p => Number(p.supplierId) === Number(party.id)).forEach(p => {
        const valAcc = p.accDelta !== undefined ? Number(p.accDelta) : toAccVal(p.amountDisplay, p.currency, p.rate, accCurr);
        const fx = p.currency !== accCurr ? (' [' + fmt(p.amountDisplay) + (p.currency === 'SYP' ? ' ل.س' : ' $') + ']') : '';
        entries.push({ date: p.date, ord: 3, id: Number(p.id) || 0, desc: '💸 سند دفع #' + p.id + fx, plus: 0, minus: valAcc });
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
    const lblPlus = isCust ? 'عليه' : 'له';
    const lblMinus = isCust ? 'له' : 'مدفوع';
    const statusTxt = isCust
      ? (finalBal > 0 ? ('عليه: ' + fmt(finalBal) + sym) : (finalBal < 0 ? ('له رصيد: ' + fmt(Math.abs(finalBal)) + sym) : ('0' + sym + ' (خالص)')))
      : (finalBal > 0 ? ('له بذمتنا: ' + fmt(finalBal) + sym) : (finalBal < 0 ? ('لنا عنده: ' + fmt(Math.abs(finalBal)) + sym) : ('0' + sym + ' (خالص)')));

    const shareWa = () => {
      const lines = [
        (isCust ? '📋 كشف حساب زبون' : '🏭 كشف حساب مورد'),
        'الاسم: ' + party.name,
        'العملة: ' + (accCurr === 'SYP' ? 'ليرة سورية' : 'دولار USD'),
        'الفترة: ' + dFrom.value + ' إلى ' + dTo.value,
        '-----------------------',
        '• الرصيد السابق: ' + fmt(openBal) + sym,
        '• إجمالي (' + lblPlus + '): ' + fmt(sumPlus) + sym,
        '• إجمالي (' + lblMinus + '): ' + fmt(sumMinus) + sym,
        '-----------------------',
        '💰 الرصيد النهائي: ' + statusTxt
      ];
      const ph = String(party.phone || '').replace(/[^0-9]/g, '');
      window.open('https://' + 'wa.me/' + ph + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
    };

    const printStmt = () => {
      if (window.VanHW && VanHW.printReceiptXprinter) {
        VanHW.printReceiptXprinter({
          id: 'كشف', date: todayStr(), time: nowTime(), voucherType: isCust ? 'receipt' : 'payment',
          customerName: party.name + ' (' + dFrom.value + ' -> ' + dTo.value + ')',
          supplierName: party.name + ' (' + dFrom.value + ' -> ' + dTo.value + ')',
          currency: accCurr, amountDisplay: Math.abs(finalBal), balanceAfter: finalBal, note: statusTxt
        }, db.settings);
      } else { window.print(); }
    };

    stmtBox.append(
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
el('thead', {}, el('tr', {}, [
el('th', {}, 'التاريخ'), el('th', {}, 'البيان'),
el('th', { style: 'text-align:center;' }, lblPlus),
el('th', { style: 'text-align:center;' }, lblMinus),
el('th', { style: 'text-align:left;' }, 'الرصيد')
])),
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
const btnMon = el('button', { type: 'button', className: 'btn btn-outline', style: 'height:32px;font-size:11.5px;padding:0 8px;', onClick: () => { const n = new Date(); dFrom.value = n.getFullYear() + '-' + String(n.getMonth()+1).padStart(2,'0') + '-01'; dTo.value = todayStr(); draw(); } }, 'هذا الشهر');
body.append(el('div', { className: 'card' }, [
el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;' }, [
el('strong', { style: 'font-size:15px;color:#0f4c5c;' }, isCust ? '📑 كشف حساب زبون تفصيلي' : '🏭 كشف حساب مورد تفصيلي'),
el('div', { style: 'display:flex;gap:4px;' }, [btnMon, btnAll])
]),
el('label', {}, isCust ? 'اختر الزبون' : 'اختر المورد'), sel,
el('div', { className: 'grid-2', style: 'margin-bottom:10px;' }, [
el('div', {}, [el('label', {}, 'من تاريخ'), dFrom]),
el('div', {}, [el('label', {}, 'إلى تاريخ'), dTo])
]),
stmtBox
]));
draw();
};