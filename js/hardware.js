window.VanHW = (() => {
  async function scanBarcode(onDetected) {
    document.querySelectorAll('.van-scan-modal').forEach(el => el.remove());
    const modal = document.createElement('div');
    modal.className = 'van-scan-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0f172a;display:flex;flex-direction:column;direction:rtl;';
    modal.innerHTML = `
      <div style="padding:12px 16px;background:#1e293b;color:#fff;display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:15px;">📷 وجّه الكاميرا نحو الباركود</strong>
        <button type="button" id="van-scan-close" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 14px;font-weight:800;font-size:14px;">إغلاق ✕</button>
      </div>
      <div style="flex:1;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;">
        <video id="van-scan-video" autoplay playsinline style="width:100%;height:100%;object-fit:cover;"></video>
        <div style="position:absolute;width:78%;height:150px;border:3px solid #22c55e;border-radius:14px;box-shadow:0 0 0 9999px rgba(0,0,0,0.45);"></div>
      </div>
      <div style="padding:12px;background:#1e293b;color:#cbd5e1;text-align:center;font-size:13px;">سيتم التقاط المادة وإضافتها تلقائياً فور قراءة الرمز</div>
    `;
    document.body.appendChild(modal);
    let stream = null, active = true;
    const stop = () => { active = false; if (stream) stream.getTracks().forEach(t => t.stop()); modal.remove(); };
    modal.querySelector('#van-scan-close').onclick = stop;
    const beep = () => { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const osc = ctx.createOscillator(); osc.frequency.value = 880; osc.connect(ctx.destination); osc.start(); setTimeout(() => { osc.stop(); ctx.close(); }, 110); } catch (e) {} };
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const video = modal.querySelector('#van-scan-video'); video.srcObject = stream;
      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'qr_code', 'upc_a'] });
        const loop = async () => {
          if (!active) return;
          try {
            const codes = await detector.detect(video);
            if (codes && codes.length > 0 && codes[0].rawValue) { beep(); const val = codes[0].rawValue.trim(); stop(); onDetected(val); return; }
          } catch (e) {}
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      } else { alert('متصفحك الحالي لا يدعم القراءة المباشرة للباركود'); stop(); }
    } catch (err) { alert('تعذر الوصول إلى الكاميرا'); stop(); }
  }

  function canvasToEscPosBytes(canvas) {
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
    out.set(footer, offset); return out;
  }

  function selectBluetoothPrinter(onSelected) {
    if (window.DamensoftNative && window.DamensoftNative.requestBluetoothAccess) window.DamensoftNative.requestBluetoothAccess();
    if (!window.bluetoothSerial) { alert('ميزة البلوتوث تعمل على تطبيق الأندرويد.'); return; }
    window.bluetoothSerial.isEnabled(() => {
      window.bluetoothSerial.list(async (devices) => {
        if (!devices || !devices.length) { alert('لا توجد طابعات مقترنة! اقترن بالطابعة من إعدادات الهاتف أولاً.'); return; }
        const choice = await new Promise((resolve) => {
          const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
          const box = document.createElement('div'); box.style.cssText = 'background:#fff;border-radius:22px;width:100%;max-width:390px;max-height:80vh;display:flex;flex-direction:column;padding:16px;';
          const title = document.createElement('div'); title.style.cssText = 'font-size:16px;font-weight:900;color:#0f4c5c;margin-bottom:10px;text-align:center;padding-bottom:8px;border-bottom:1.5px solid #e2e8f0;'; title.textContent = '🖨️ المس الطابعة المطلوبة';
          const listWrap = document.createElement('div'); listWrap.style.cssText = 'overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:8px;';
          devices.forEach((d, idx) => {
            const btn = document.createElement('button'); btn.type = 'button';
            btn.style.cssText = 'width:100%;text-align:right;background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:14px;padding:10px 12px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;';
            btn.innerHTML = '<div><div style="font-weight:900;font-size:14px;">' + (idx + 1) + '. ' + (d.name || d.address) + '</div><div style="font-size:11.5px;color:#64748b;direction:ltr;">' + (d.address || '') + '</div></div><span style="background:#e0f2fe;color:#0284c7;padding:4px 10px;border-radius:8px;font-size:12px;font-weight:900;">اختيار</span>';
            btn.onclick = () => { ov.remove(); resolve(String(idx + 1)); }; listWrap.appendChild(btn);
          });
          const cancelBtn = document.createElement('button'); cancelBtn.type = 'button'; cancelBtn.style.cssText = 'margin-top:12px;width:100%;height:42px;background:#fee2e2;color:#b91c1c;border:none;border-radius:12px;font-weight:900;'; cancelBtn.textContent = '✕ إلغاء'; cancelBtn.onclick = () => { ov.remove(); resolve(null); };
          box.append(title, listWrap, cancelBtn); ov.appendChild(box); document.body.appendChild(ov);
        });
        const idx = (Number(choice) || 0) - 1;
        if (idx >= 0 && devices[idx]) { if (onSelected) onSelected(devices[idx]); alert('✔ تم ربط الطابعة: ' + (devices[idx].name || devices[idx].address)); }
      }, (err) => alert('خطأ: ' + err));
    }, () => alert('يرجى تشغيل البلوتوث في الهاتف أولاً!'));
  }

  function sendToThermalPrinter(canvas, settings) {
    const mac = settings && settings.printerMac;
    if (window.bluetoothSerial) {
      if (!mac) { alert('حدد طابعة البلوتوث من الضبط أولاً!'); return; }
      const bytes = canvasToEscPosBytes(canvas);
      const write = () => window.bluetoothSerial.write(bytes.buffer, () => {}, (e) => alert('فشل الطباعة: ' + e));
      window.bluetoothSerial.isConnected(write, () => window.bluetoothSerial.connect(mac, write, (e) => alert('تعذر الاتصال بالطابعة: ' + e)));
      return;
    }
    const win = window.open('', '_blank', 'width=420,height=650');
    if (win) { win.document.write('<html dir="rtl"><body style="margin:0;display:flex;justify-content:center;background:#f1f5f9;"><img src="' + canvas.toDataURL('image/png') + '" style="max-width:100%;background:#fff;" onload="window.print()" /></body></html>'); win.document.close(); }
  }

  function buildReceiptCanvas(inv, settings) {
    const is80 = Number(settings.printerWidth) === 80, w = is80 ? 576 : 384, scale = is80 ? 1.25 : 1.0, fSize = (px) => Math.round(px * scale), lineH = Math.round(32 * scale);
    const extraH = (inv.payMode === 'credit' ? Math.round(115 * scale) : 0) + (inv.currency === 'USD' ? Math.round(36 * scale) : 0);
    const totalH = Math.round(330 * scale) + (inv.items.length * Math.round(62 * scale)) + extraH;
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = totalH;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, totalH); ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; ctx.direction = 'rtl'; ctx.textAlign = 'center';
    const drawDivider = (yy) => { ctx.beginPath(); ctx.moveTo(6, yy); ctx.lineTo(w - 6, yy); ctx.stroke(); };
    let y = Math.round(38 * scale);
    ctx.font = '900 ' + fSize(27) + 'px Tahoma, Arial'; ctx.fillText(settings.companyName || 'الضامن للموزعين', w / 2, y); y += Math.round(32 * scale);
    if (settings.phone) { ctx.font = 'bold ' + fSize(19) + 'px Tahoma, Arial'; ctx.fillText('هاتف: ' + settings.phone, w / 2, y); y += Math.round(28 * scale); }
    drawDivider(y); y += Math.round(30 * scale);
    const modeLabel = inv.payMode === 'return' ? (inv.retKind === 'cash' ? 'مرتجع كاش' : 'مرتجع ذمة') : (inv.payMode === 'cash' ? 'نقدي (كاش)' : 'آجل (ذمة)');
    const currSym = inv.currency === 'SYP' ? 'ل.س' : '$';
    ctx.textAlign = 'right'; ctx.font = '900 ' + fSize(20) + 'px Tahoma, Arial';
    ctx.fillText((inv.payMode === 'return' ? 'مرتجع #' : 'فاتورة #') + inv.id + ' (' + modeLabel + ')', w - 8, y); y += lineH;
    ctx.font = 'bold ' + fSize(18) + 'px Tahoma, Arial';
    ctx.fillText('التاريخ: ' + inv.date + ' ' + (inv.time || ''), w - 8, y); y += lineH;
    ctx.fillText('الزبون: ' + inv.customerName, w - 8, y); y += Math.round(22 * scale);
    drawDivider(y); y += Math.round(28 * scale);
    inv.items.forEach(it => {
      ctx.font = '900 ' + fSize(20) + 'px Tahoma, Arial'; ctx.fillText('▪ ' + it.name, w - 8, y); y += Math.round(28 * scale);
ctx.font = 'bold ' + fSize(19) + 'px Tahoma, Arial'; ctx.fillText(it.qty + ' × ' + Number(it.priceDisplay).toLocaleString() + ' = ' + Number(it.totalDisplay).toLocaleString() + ' ' + currSym, w - 16, y); y += Math.round(32 * scale);
});
drawDivider(y); y += Math.round(32 * scale);
ctx.font = '900 ' + fSize(24) + 'px Tahoma, Arial'; ctx.fillText((inv.payMode === 'return' ? 'إجمالي المرتجع: ' : 'الإجمالي: ') + Number(inv.totalDisplay).toLocaleString() + ' ' + currSym, w - 8, y); y += Math.round(34 * scale);
if (inv.payMode === 'credit') {
ctx.font = 'bold ' + fSize(19) + 'px Tahoma, Arial';
ctx.fillText('المدفوع: ' + Number(inv.paidDisplay || 0).toLocaleString() + ' ' + currSym, w - 8, y); y += Math.round(28 * scale);
ctx.fillText('المتبقي من الفاتورة: ' + Number(inv.remainingDisplay || 0).toLocaleString() + ' ' + currSym, w - 8, y); y += Math.round(28 * scale);
if (inv.customerNewBalance !== undefined) {
const cSym = (inv.customerCurrency || inv.currency) === 'SYP' ? 'ل.س' : '$';
ctx.font = '900 ' + fSize(20) + 'px Tahoma, Arial';
ctx.fillText('إجمالي الذمة الحالية: ' + Number(inv.customerNewBalance).toLocaleString() + ' ' + cSym, w - 8, y); y += Math.round(30 * scale);
}
}
ctx.textAlign = 'center'; ctx.font = '900 ' + fSize(19) + 'px Tahoma, Arial'; ctx.fillText('شكراً لتعاملكم معنا', w / 2, y + Math.round(14 * scale));
return canvas;
}
function buildVoucherCanvas(rec, settings) {
const is80 = Number(settings.printerWidth) === 80, w = is80 ? 576 : 384, scale = is80 ? 1.25 : 1.0, fSize = (px) => Math.round(px * scale), totalH = Math.round(410 * scale);
const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = totalH;
const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, totalH); ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; ctx.direction = 'rtl'; ctx.textAlign = 'center';
const drawDivider = (yy) => { ctx.beginPath(); ctx.moveTo(6, yy); ctx.lineTo(w - 6, yy); ctx.stroke(); };
let y = Math.round(38 * scale);
ctx.font = '900 ' + fSize(27) + 'px Tahoma, Arial'; ctx.fillText(settings.companyName || 'الضامن للموزعين', w / 2, y); y += Math.round(32 * scale);
drawDivider(y); y += Math.round(32 * scale);
const currSym = rec.currency === 'SYP' ? 'ل.س' : '$', isPay = rec.voucherType === 'payment';
ctx.font = '900 ' + fSize(23) + 'px Tahoma, Arial'; ctx.fillText((isPay ? 'سند دفع لمورد #' : 'سند قبض نقدي #') + rec.id, w / 2, y); y += Math.round(36 * scale);
ctx.textAlign = 'right'; ctx.font = 'bold ' + fSize(19) + 'px Tahoma, Arial';
ctx.fillText('التاريخ: ' + rec.date + ' ' + (rec.time || ''), w - 8, y); y += Math.round(32 * scale);
ctx.fillText((isPay ? 'دفعنا إلى: ' : 'وصلنا من: ') + (rec.supplierName || rec.customerName), w - 8, y); y += Math.round(34 * scale);
ctx.font = '900 ' + fSize(23) + 'px Tahoma, Arial'; ctx.fillText((isPay ? 'المبلغ المدفوع: ' : 'المبلغ المقبوض: ') + Number(rec.amountDisplay).toLocaleString() + ' ' + currSym, w - 8, y); y += Math.round(34 * scale);
if (rec.balanceAfter !== undefined) {
const aSym = (rec.accountCurrency || rec.currency) === 'SYP' ? 'ل.س' : '$';
ctx.font = '900 ' + fSize(20) + 'px Tahoma, Arial';
ctx.fillText('الرصيد المتبقي: ' + Number(rec.balanceAfter).toLocaleString() + ' ' + aSym, w - 8, y); y += Math.round(32 * scale);
}
drawDivider(y); y += Math.round(32 * scale); ctx.textAlign = 'center'; ctx.font = '900 ' + fSize(19) + 'px Tahoma, Arial'; ctx.fillText('توقيع المستلم', w / 2, y);
return canvas;
}
function printInvoiceXprinter(inv, settings) { sendToThermalPrinter(buildReceiptCanvas(inv, settings), settings); }
function printReceiptXprinter(rec, settings) { sendToThermalPrinter(buildVoucherCanvas(rec, settings), settings); }
function formatSyrianWaPhone(rawPhone) {
let p = String(rawPhone || '').replace(/[^0-9]/g, '');
if (!p) return ''; if (p.startsWith('00')) p = p.slice(2);
if (p.startsWith('09') && p.length === 10) p = '963' + p.slice(1);
else if (p.startsWith('9') && p.length === 9) p = '963' + p;
return p;
}
function openWhatsAppWithText(phone, text, accObj) {
let rawPhone = phone;
if (!formatSyrianWaPhone(rawPhone)) {
const entered = prompt('أدخل رقم الواتساب (مثال: 0933123456) وسيتم حفظه تلقائياً، أو اتركه فارغاً:', '');
if (entered && entered.trim()) { rawPhone = entered.trim(); if (accObj && Number(accObj.id) > 1 && window.VanDB) { accObj.phone = rawPhone; VanDB.save(); } }
}
const cleanPhone = formatSyrianWaPhone(rawPhone), enc = encodeURIComponent(text);
window.location.href = cleanPhone ? ('whatsapp://send?phone=' + cleanPhone + '&text=' + enc) : ('whatsapp://send?text=' + enc);
}
function sendInvoiceWhatsApp(inv, customer, settings) {
const currSym = inv.currency === 'SYP' ? 'ل.س' : '$';
const modeLabel = inv.payMode === 'return' ? (inv.retKind === 'cash' ? 'مرتجع كاش' : 'مرتجع من الذمة') : (inv.payMode === 'cash' ? 'نقدي (كاش)' : 'آجل (ذمة)');
const lines = [(settings.companyName || 'الضامن للموزعين'), (inv.payMode === 'return' ? '🔄 إيصال مرتجع #' : '🧾 فاتورة مبيعات #') + inv.id + ' (' + modeLabel + ')', '📅 التاريخ: ' + inv.date + ' ' + (inv.time || ''), '👤 الزبون: ' + inv.customerName, '------------------------'];
(inv.items || []).forEach(it => lines.push('▪️ ' + it.name + ': ' + it.qty + ' × ' + Number(it.priceDisplay).toLocaleString() + ' = ' + Number(it.totalDisplay).toLocaleString() + ' ' + currSym));
lines.push('------------------------', '💰 الإجمالي: ' + Number(inv.totalDisplay).toLocaleString() + ' ' + currSym);
if (inv.payMode === 'credit') {
lines.push('💵 المدفوع: ' + Number(inv.paidDisplay || 0).toLocaleString() + ' ' + currSym, '📝 المتبقي من الفاتورة: ' + Number(inv.remainingDisplay || 0).toLocaleString() + ' ' + currSym);
if (inv.customerNewBalance !== undefined) {
const cSym = (inv.customerCurrency || inv.currency) === 'SYP' ? 'ل.س' : '$';
lines.push('📊 إجمالي الذمة الحالية: ' + Number(inv.customerNewBalance).toLocaleString() + ' ' + cSym);
}
}
lines.push('شكراً لتعاملكم معنا 🙏'); openWhatsAppWithText(customer && customer.phone, lines.join('\n'), customer);
}
function sendReceiptWhatsApp(rec, acc, settings) {
const currSym = rec.currency === 'SYP' ? 'ل.س' : '$', isPay = rec.voucherType === 'payment';
const lines = [(settings.companyName || 'الضامن للموزعين'), (isPay ? '💸 سند دفع لمورد #' : '💵 سند قبض نقدي #') + rec.id, '📅 التاريخ: ' + rec.date + ' ' + (rec.time || ''), (isPay ? '🏭 المورد: ' : '👤 الزبون: ') + (rec.supplierName || rec.customerName), '💰 المبلغ: ' + Number(rec.amountDisplay).toLocaleString() + ' ' + currSym];
if (rec.balanceAfter !== undefined) {
const aSym = (rec.accountCurrency || rec.currency) === 'SYP' ? 'ل.س' : '$';
lines.push('📊 الرصيد المتبقي: ' + Number(rec.balanceAfter).toLocaleString() + ' ' + aSym);
}
lines.push('شكراً لتعاملكم معنا 🙏'); openWhatsAppWithText(acc && acc.phone, lines.join('\n'), acc);
}
return { scanBarcode, selectBluetoothPrinter, printInvoiceXprinter, printReceiptXprinter, sendInvoiceWhatsApp, sendReceiptWhatsApp };
})();