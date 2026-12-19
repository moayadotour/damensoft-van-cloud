(function() {
  const DEF_CFG = {
    headerSub: '',
    showPhone: true,
    showPayMode: true,
    showUnit: true,
    showUnitPrice: true,
    showCustBalance: true,
    showVoucherNote: true,
    showVoucherBal: true,
    fontScale: 1.0,
    invFooter: 'شكراً لتعاملكم معنا',
    vocFooter: 'توقيع المستلم'
  };

  function getPrintCfg(settings) {
    return Object.assign({}, DEF_CFG, (settings && settings.printDesign) || {});
  }

  function el(tag, props, children) {
    const node = document.createElement(tag);
    if (props) Object.keys(props).forEach(k => {
      if (k === 'style') node.style.cssText = props[k];
      else if (k === 'className') node.className = props[k];
      else if (k.startsWith('on') && typeof props[k] === 'function') node.addEventListener(k.slice(2).toLowerCase(), props[k]);
      else node[k] = props[k];
    });
    if (children) (Array.isArray(children) ? children : [children]).forEach(ch => {
      if (ch === null || ch === undefined) return;
      node.appendChild(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
    });
    return node;
  }

  function buildCustomInvoiceCanvas(inv, settings) {
    const cfg = getPrintCfg(settings);
    const is80 = Number(settings.printerWidth) === 80;
    const w = is80 ? 576 : 384;
    const scale = (is80 ? 1.25 : 1.0) * (Number(cfg.fontScale) || 1.0);
    const fSize = (px) => Math.round(px * scale);
    const lineH = Math.round(30 * scale);
    const items = inv.items || new Array();

    let estH = Math.round(260 * scale) + (items.length * Math.round(62 * scale));
    if (cfg.headerSub) estH += Math.round(30 * scale);
    if (inv.payMode === 'credit') estH += Math.round(115 * scale);
    if (inv.note) estH += Math.round(32 * scale);

    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = estH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, estH);
    ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5;
    ctx.direction = 'rtl'; ctx.textAlign = 'center';

    const div = (yy) => { ctx.beginPath(); ctx.moveTo(6, yy); ctx.lineTo(w - 6, yy); ctx.stroke(); };
    let y = Math.round(36 * scale);

    ctx.font = '900 ' + fSize(26) + 'px Tahoma, Arial';
    ctx.fillText(settings.companyName || 'الضامن للموزعين', w / 2, y); y += Math.round(30 * scale);

    if (cfg.headerSub) {
      ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
      ctx.fillText(cfg.headerSub, w / 2, y); y += Math.round(26 * scale);
    }
    if (cfg.showPhone && settings.phone) {
      ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
      ctx.fillText('هاتف: ' + settings.phone, w / 2, y); y += Math.round(26 * scale);
    }
    div(y); y += Math.round(28 * scale);

    const modeLabel = inv.payMode === 'return' ? (inv.retKind === 'cash' ? 'مرتجع كاش' : 'مرتجع ذمة') : (inv.payMode === 'cash' ? 'نقدي (كاش)' : 'آجل (ذمة)');
    const currSym = inv.currency === 'SYP' ? 'ل.س' : '$';
    ctx.textAlign = 'right';
    ctx.font = '900 ' + fSize(20) + 'px Tahoma, Arial';
    const titleHead = (inv.payMode === 'return' ? 'مرتجع #' : 'فاتورة #') + inv.id + (cfg.showPayMode ? ' (' + modeLabel + ')' : '');
    ctx.fillText(titleHead, w - 8, y); y += lineH;

    ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
    ctx.fillText('التاريخ: ' + inv.date + ' ' + (inv.time || ''), w - 8, y); y += lineH;
    ctx.fillText('الزبون: ' + inv.customerName, w - 8, y); y += Math.round(20 * scale);
    div(y); y += Math.round(26 * scale);

    items.forEach(it => {
      let itemName = String(it.name || '');
      if (!cfg.showUnit) itemName = itemName.replace(/\s*\([^)]*\)\s*$/, '');
      ctx.font = '900 ' + fSize(19) + 'px Tahoma, Arial';
      ctx.fillText('▪ ' + itemName, w - 8, y); y += Math.round(26 * scale);

      ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
      const lineTxt = cfg.showUnitPrice
        ? (it.qty + ' × ' + Number(it.priceDisplay).toLocaleString() + ' = ' + Number(it.totalDisplay).toLocaleString() + ' ' + currSym)
        : ('الكمية: ' + it.qty + '  |  المجموع: ' + Number(it.totalDisplay).toLocaleString() + ' ' + currSym);
      ctx.fillText(lineTxt, w - 16, y); y += Math.round(30 * scale);
    });

    div(y); y += Math.round(30 * scale);
    ctx.font = '900 ' + fSize(23) + 'px Tahoma, Arial';
    ctx.fillText((inv.payMode === 'return' ? 'إجمالي المرتجع: ' : 'الإجمالي: ') + Number(inv.totalDisplay).toLocaleString() + ' ' + currSym, w - 8, y); y += Math.round(32 * scale);

    if (inv.payMode === 'credit') {
      ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
      ctx.fillText('المدفوع: ' + Number(inv.paidDisplay || 0).toLocaleString() + ' ' + currSym, w - 8, y); y += Math.round(26 * scale);
      ctx.fillText('المتبقي من الفاتورة: ' + Number(inv.remainingDisplay || 0).toLocaleString() + ' ' + currSym, w - 8, y); y += Math.round(26 * scale);
      if (cfg.showCustBalance && inv.customerNewBalance !== undefined) {
        const cSym = (inv.customerCurrency || inv.currency) === 'SYP' ? 'ل.س' : '$';
        ctx.font = '900 ' + fSize(19) + 'px Tahoma, Arial';
        ctx.fillText('إجمالي الذمة الحالية: ' + Number(inv.customerNewBalance).toLocaleString() + ' ' + cSym, w - 8, y); y += Math.round(28 * scale);
      }
    }

    if (cfg.invFooter) {
      ctx.textAlign = 'center';
      ctx.font = '900 ' + fSize(18) + 'px Tahoma, Arial';
      ctx.fillText(cfg.invFooter, w / 2, y + Math.round(12 * scale));
      y += Math.round(32 * scale);
    }

    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = w; finalCanvas.height = y + Math.round(16 * scale);
    finalCanvas.getContext('2d').drawImage(canvas, 0, 0);
    return finalCanvas;
  }

  function buildCustomVoucherCanvas(rec, settings) {
    const cfg = getPrintCfg(settings);
    const is80 = Number(settings.printerWidth) === 80;
    const w = is80 ? 576 : 384;
    const scale = (is80 ? 1.25 : 1.0) * (Number(cfg.fontScale) || 1.0);
    const fSize = (px) => Math.round(px * scale);
    const estH = Math.round(480 * scale);

    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = estH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, estH);
    ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5;
    ctx.direction = 'rtl'; ctx.textAlign = 'center';

    const div = (yy) => { ctx.beginPath(); ctx.moveTo(6, yy); ctx.lineTo(w - 6, yy); ctx.stroke(); };
    let y = Math.round(36 * scale);

    ctx.font = '900 ' + fSize(26) + 'px Tahoma, Arial';
    ctx.fillText(settings.companyName || 'الضامن للموزعين', w / 2, y); y += Math.round(30 * scale);

    if (cfg.headerSub) {
      ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
      ctx.fillText(cfg.headerSub, w / 2, y); y += Math.round(26 * scale);
    }
    if (cfg.showPhone && settings.phone) {
      ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
      ctx.fillText('هاتف: ' + settings.phone, w / 2, y); y += Math.round(26 * scale);
    }
    div(y); y += Math.round(30 * scale);

    const currSym = rec.currency === 'SYP' ? 'ل.س' : '$';
    const isPay = rec.voucherType === 'payment';
    ctx.font = '900 ' + fSize(22) + 'px Tahoma, Arial';
    ctx.fillText((isPay ? 'سند دفع لمورد #' : 'سند قبض نقدي #') + rec.id, w / 2, y); y += Math.round(34 * scale);

    ctx.textAlign = 'right';
    ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
    ctx.fillText('التاريخ: ' + rec.date + ' ' + (rec.time || ''), w - 8, y); y += Math.round(30 * scale);
    ctx.fillText((isPay ? 'دفعنا إلى: ' : 'وصلنا من: ') + (rec.supplierName || rec.customerName), w - 8, y); y += Math.round(32 * scale);

    ctx.font = '900 ' + fSize(22) + 'px Tahoma, Arial';
    ctx.fillText((isPay ? 'المبلغ المدفوع: ' : 'المبلغ المقبوض: ') + Number(rec.amountDisplay).toLocaleString() + ' ' + currSym, w - 8, y); y += Math.round(32 * scale);

    if (cfg.showVoucherNote && rec.note) {
      ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
      ctx.fillText('البيان: ' + rec.note, w - 8, y); y += Math.round(30 * scale);
    }

    if (cfg.showVoucherBal && rec.balanceAfter !== undefined) {
      const aSym = (rec.accountCurrency || rec.currency) === 'SYP' ? 'ل.س' : '$';
      ctx.font = '900 ' + fSize(19) + 'px Tahoma, Arial';
      ctx.fillText('الرصيد المتبقي: ' + Number(rec.balanceAfter).toLocaleString() + ' ' + aSym, w - 8, y); y += Math.round(30 * scale);
    }

    div(y); y += Math.round(28 * scale);
    if (cfg.vocFooter) {
      ctx.textAlign = 'center';
      ctx.font = '900 ' + fSize(18) + 'px Tahoma, Arial';
      ctx.fillText(cfg.vocFooter, w / 2, y);
      y += Math.round(24 * scale);
    }

    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = w; finalCanvas.height = y + Math.round(14 * scale);
    finalCanvas.getContext('2d').drawImage(canvas, 0, 0);
    return finalCanvas;
  }

  // ربط دوال الطباعة في VanHW بالتصميم المخصص
  function patchVanHW() {
    if (!window.VanHW) return;
    const sendThermal = (canvas, settings) => {
      const mac = settings && settings.printerMac;
      if (window.bluetoothSerial) {
        if (!mac) { alert('حدد طابعة البلوتوث من الضبط أولاً!'); return; }
        const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height, imgData = ctx.getImageData(0, 0, w, h).data, bytesPerRow = Math.ceil(w / 8);
        const header = [0x1B, 0x40, 0x1D, 0x76, 0x30, 0x00, bytesPerRow & 0xFF, (bytesPerRow >> 8) & 0xFF, h & 0xFF, (h >> 8) & 0xFF];
        const footer = [0x1B, 0x64, 0x04, 0x1D, 0x56, 0x41, 0x00];
        const out = new Uint8Array(header.length + (bytesPerRow * h) + footer.length); out.set(header, 0);
        let offset = header.length;
        for (let y = 0; y < h; y++) {
for (let bx = 0; bx < bytesPerRow; bx++) {
let byteVal = 0;
for (let bit = 0; bit < 8; bit++) {
const x = bx * 8 + bit;
if (x < w) {
const idx = (y * w + x) * 4;
if ((imgData[idx] * 0.299 + imgData[idx + 1] * 0.587 + imgData[idx + 2] * 0.114) < 215) byteVal |= (0x80 >> bit);
}
}
out[offset++] = byteVal;
}
}
out.set(footer, offset);
const write = () => window.bluetoothSerial.write(out.buffer, () => {}, (e) => alert('فشل الطباعة: ' + e));
window.bluetoothSerial.isConnected(write, () => window.bluetoothSerial.connect(mac, write, (e) => alert('تعذر الاتصال بالطابعة: ' + e)));
return;
}
const win = window.open('', '_blank', 'width=420,height=650');
if (win) { win.document.write('<img src="' + canvas.toDataURL('image/png') + '" style="max-width:100%;" onload="window.print()" />'); win.document.close(); }
};
window.VanHW.printInvoiceXprinter = function(inv, settings) {
sendThermal(buildCustomInvoiceCanvas(inv, settings), settings);
};
window.VanHW.printReceiptXprinter = function(rec, settings) {
sendThermal(buildCustomVoucherCanvas(rec, settings), settings);
};
}
// شاشة تصميم الطباعة والمعاينة الحية
window.__openPrintDesigner = openPrintDesigner;
function openPrintDesigner() {
const db = VanDB.load();
const cfg = getPrintCfg(db.settings);
const view = document.getElementById('app-view');
const topBack = document.getElementById('topBackBtn');
if (topBack) topBack.style.display = 'inline-flex';
let previewMode = 'inv';
const previewImg = el('img', { style: 'max-width:100%;border:1.5px solid #cbd5e1;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.08);background:#fff;' });
const refreshPreview = () => {
const tempSettings = Object.assign({}, db.settings, { printDesign: cfg });
if (previewMode === 'inv') {
const sampleInv = {
id: 105, date: '2026-12-19', time: '10:30', customerName: 'سوبر ماركت الأمل',
payMode: 'credit', currency: 'SYP', totalDisplay: 185000, paidDisplay: 100000,
remainingDisplay: 85000, customerNewBalance: 350000, customerCurrency: 'SYP',
items: [
{ name: 'زيت دوار الشمس (عبوة 1 لتر)', qty: 2, priceDisplay: 50000, totalDisplay: 100000 },
{ name: 'سكر أبيض (كيس 5 كغ)', qty: 1, priceDisplay: 85000, totalDisplay: 85000 }
]
};
previewImg.src = buildCustomInvoiceCanvas(sampleInv, tempSettings).toDataURL('image/png');
} else {
const sampleRec = {
id: 42, date: '2026-12-19', time: '11:15', customerName: 'سوبر ماركت الأمل',
currency: 'SYP', amountDisplay: 150000, note: 'دفعة على الحساب نقداً',
balanceAfter: 200000, accountCurrency: 'SYP'
};
previewImg.src = buildCustomVoucherCanvas(sampleRec, tempSettings).toDataURL('image/png');
}
};
const mkChk = (label, key) => {
const inp = el('input', {
type: 'checkbox', checked: !!cfg[key],
style: 'width:19px;height:19px;margin:0;cursor:pointer;',
onChange: () => { cfg[key] = inp.checked; refreshPreview(); }
});
return el('label', { style: 'display:flex;align-items:center;gap:8px;padding:6px 8px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;cursor:pointer;margin-bottom:6px;' }, [inp, el('span', { style: 'font-size:12.5px;font-weight:800;color:#1e293b;' }, label)]);
};
const inpHeaderSub = el('input', { value: cfg.headerSub, placeholder: 'سطر إضافي تحت اسم المحل (العنوان / الاختصاص)...', style: 'margin-bottom:8px;', onInput: () => { cfg.headerSub = inpHeaderSub.value; refreshPreview(); } });
const inpInvFooter = el('input', { value: cfg.invFooter, placeholder: 'نص تذييل الفاتورة...', style: 'margin-bottom:8px;', onInput: () => { cfg.invFooter = inpInvFooter.value; refreshPreview(); } });
const inpVocFooter = el('input', { value: cfg.vocFooter, placeholder: 'نص تذييل السند...', style: 'margin-bottom:8px;', onInput: () => { cfg.vocFooter = inpVocFooter.value; refreshPreview(); } });
const selFont = el('select', { style: 'margin-bottom:8px;', onChange: () => { cfg.fontScale = Number(selFont.value) || 1.0; refreshPreview(); } }, [
el('option', { value: '0.88', selected: cfg.fontScale === 0.88 }, 'خط مضغوط (صغير)'),
el('option', { value: '1', selected: cfg.fontScale === 1 }, 'خط قياسي (متوسط)'),
el('option', { value: '1.14', selected: cfg.fontScale === 1.14 }, 'خط كبير وواضح')
]);
const btnPrevInv = el('button', { type: 'button', className: 'seg-btn active', style: 'height:32px !important;font-size:12px !important;' }, '🧾 معاينة فاتورة');
const btnPrevVoc = el('button', { type: 'button', className: 'seg-btn', style: 'height:32px !important;font-size:12px !important;' }, '💵 معاينة سند');
btnPrevInv.onclick = () => { previewMode = 'inv'; btnPrevInv.className = 'seg-btn active'; btnPrevVoc.className = 'seg-btn'; refreshPreview(); };
btnPrevVoc.onclick = () => { previewMode = 'voc'; btnPrevVoc.className = 'seg-btn active'; btnPrevInv.className = 'seg-btn'; refreshPreview(); };
const saveBtn = el('button', {
type: 'button', className: 'btn btn-success', style: 'width:100%;height:46px;font-size:15px;margin-top:8px;',
onClick: () => {
db.settings.printDesign = cfg;
VanDB.save();
alert('✔ تم حفظ تصميم الطباعة بنجاح وسيُطبق على جميع الفواتير والسندات!');
}
}, '💾 حفظ تصميم الطباعة');
view.innerHTML = '';
view.append(
el('div', { className: 'card' }, [
el('strong', { style: 'font-size:15.5px;color:#0f4c5c;display:block;margin-bottom:8px;' }, '🎨 تخصيص تصميم الطباعة (Xprinter)'),
el('label', {}, 'سطر الترويسة الإضافي (اختياري)'), inpHeaderSub,
el('label', {}, 'حجم خط الطباعة'), selFont,
el('div', { style: 'font-size:12.5px;font-weight:900;color:#0369a1;margin:8px 0 4px;' }, 'عناصر الفاتورة:'),
mkChk('إظهار رقم هاتف المحل', 'showPhone'),
mkChk('إظهار نوع الفاتورة (نقدي / آجل)', 'showPayMode'),
mkChk('إظهار اسم الوحدة بجانب المادة (قطعة/كرتونة)', 'showUnit'),
mkChk('إظهار السعر الإفرادي (الكمية × السعر)', 'showUnitPrice'),
mkChk('إظهار إجمالي الذمة الحالية للزبون', 'showCustBalance'),
el('label', {}, 'نص تذييل الفاتورة'), inpInvFooter,
el('div', { style: 'font-size:12.5px;font-weight:900;color:#b45309;margin:8px 0 4px;' }, 'عناصر سندات القبض والدفع:'),
mkChk('إظهار حقل البيان / الملاحظة في السند', 'showVoucherNote'),
mkChk('إظهار الرصيد المتبقي بعد السند', 'showVoucherBal'),
el('label', {}, 'نص تذييل السند'), inpVocFooter,
saveBtn
]),
el('div', { className: 'card' }, [
el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;' }, [
el('strong', { style: 'font-size:14.5px;color:#0f4c5c;' }, '👁️ معاينة حية لشكل الورقة'),
el('div', { className: 'seg-group', style: 'width:auto;' }, [btnPrevInv, btnPrevVoc])
]),
el('div', { style: 'text-align:center;background:#f1f5f9;padding:12px;border-radius:12px;' }, previewImg)
])
);
refreshPreview();
}
// إضافة زر "تصميم الطباعة" في مجلد الإدارة والتعريفات
function syncDesignButton() {
if (!window.VanDB) return;
const db = VanDB.load();
if (!Array.isArray(db.settings.homeButtons)) return;
if (!db.settings.homeButtons.some(b => b.id === 'adm_print_design')) {
db.settings.homeButtons.push({
id: 'adm_print_design', group: 'adm', title: 'تصميم الطباعة',
bgLight: '#f3e8ff', color: '#7e22ce', ic: 'icSettings', visible: true
});
VanDB.save();
}
}
const prevRun = window.runVanAction;
window.runVanAction = function(id) {
if (id === 'adm_print_design') { openPrintDesigner(); return; }
if (typeof prevRun === 'function') prevRun(id);
};
setTimeout(() => { patchVanHW(); syncDesignButton(); }, 200);
})();