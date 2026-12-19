(() => {
  const view = document.getElementById('app-view');
  const rateBtn = document.getElementById('btn-rate');
  let activeTab = 'home';
  const cart = [];
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
  const nowTime = () => new Date().toTimeString().slice(0, 5);
  const fmt = (n) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  function el(tag, props, children) {
    const node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(k => {
        if (k === 'style') node.style.cssText = props[k];
        else if (k === 'className') node.className = props[k];
        else if (k.startsWith('on') && typeof props[k] === 'function') node.addEventListener(k.slice(2).toLowerCase(), props[k]);
        else node[k] = props[k];
      });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(ch => {
        if (ch === null || ch === undefined) return;
        node.appendChild(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
      });
    }
    return node;
  }
  const hdrTitleEl = document.getElementById('hdr-title');
  const topBackBtn = document.createElement('button'); topBackBtn.id = 'topBackBtn'; topBackBtn.id = 'topBackBtn';
  topBackBtn.type = 'button';
  topBackBtn.style.cssText = 'display:none;align-items:center;gap:4px;background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.35);color:#fff;border-radius:10px;padding:4px 10px;font-family:inherit;font-size:12.5px;font-weight:900;cursor:pointer;margin-left:6px;';
  topBackBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg><span>رجوع</span>';
  topBackBtn.onclick = () => switchTab('home');
  if (hdrTitleEl && hdrTitleEl.parentNode) {
    hdrTitleEl.parentNode.insertBefore(topBackBtn, hdrTitleEl);
  }
  function syncTopBackVisibility() {
    if (topBackBtn) topBackBtn.style.display = (activeTab === 'home') ? 'none' : 'inline-flex';
  }
  function refreshTop() {
    const s = VanDB.load().settings;
    document.getElementById('hdr-title').textContent = '🚐 ' + (s.companyName || 'الضامن للموزعين');
    rateBtn.textContent = '1$ = ' + fmt(s.exchangeRate) + ' ل.س ✎';
  }
  rateBtn.onclick = () => {
    const db = VanDB.load();
    const ans = prompt('سعر صرف الدولار مقابل الليرة السورية:', String(db.settings.exchangeRate));
    if (ans !== null && Number(ans) > 0) {
      db.settings.exchangeRate = Number(ans);
      VanDB.save();
      document.addEventListener('backbutton', (ev) => {
    if (activeTab !== 'home') {
      ev.preventDefault();
      switchTab('home');
    }
  });
  
  

  
  

  
  window.__confirmExitApp = (function() {
    let lastT = 0;
    return function() {
      const now = Date.now();
      if (now - lastT < 2200) {
        const ap = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
        if (ap && ap.exitApp) ap.exitApp();
      } else {
        lastT = now;
        const t = el('div', { style: 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.92);color:#fff;padding:10px 20px;border-radius:16px;font-size:13px;font-weight:900;z-index:100000;' }, 'اضغط رجوع مرة أخرى للخروج');
        document.body.appendChild(t);
        setTimeout(() => { if (t.parentNode) t.remove(); }, 2000);
      }
    };
  })();
  
    
  
  

  refreshTop();
      render();
    }
  };
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTab = btn.dataset.tab;
      render();
    };
  });
  function switchTab(tab) {
    activeTab = tab;
    render();
  }
  function svgIcon(svgBody, size = 22) {
    const wrap = document.createElement('span');
    wrap.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;';
    wrap.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + svgBody + '</svg>';
    return wrap;
  }
    const iconsMap = {
    icCash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    icCred: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    icTruck: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    icRet: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    icWallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
    icBox: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
    icUsers: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    icChart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    icSettings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
  };
  const DEFAULT_HOME_BTNS = [
    { id: 'sale_cash', group: 'ops', title: 'فاتورة بيع كاش', sub: 'مبيع نقدي مباشر', bg: 'linear-gradient(135deg,#10b981,#059669)', ic: 'icCash', visible: true },
    { id: 'sale_cred', group: 'ops', title: 'فاتورة بيع دين', sub: 'تسجيل ذمة على الزبون', bg: 'linear-gradient(135deg,#f59e0b,#d97706)', ic: 'icCred', visible: true },
    { id: 'load_wh',   group: 'ops', title: 'تحميل وشراء بضاعة', sub: 'مستودع أو شراء كاش', bg: 'linear-gradient(135deg,#0ea5e9,#0284c7)', ic: 'icTruck', visible: true },
    { id: 'sale_ret',  group: 'ops', title: 'مرتجع من زبون', sub: 'إرجاع بضاعة للسيارة', bg: 'linear-gradient(135deg,#8b5cf6,#6d28d9)', ic: 'icRet', visible: true },
    { id: 'rec_pay',   group: 'ops', title: 'سند قبض من زبون', sub: 'تحصيل دفعة من دين', bg: 'linear-gradient(135deg,#334155,#0f172a)', ic: 'icWallet', visible: true },
    { id: 'rep_stock', group: 'rep', title: 'شو باقي بالسيارة', bgLight: '#e0f2fe', color: '#0284c7', ic: 'icBox', visible: true },
    { id: 'rep_cash', group: 'rep', title: 'رصيد الصندوق', bgLight: '#dcfce7', color: '#16a34a', ic: 'icCash', visible: true },
    { id: 'rep_cust',  group: 'rep', title: 'كشف ديون الزبائن', bgLight: '#fef3c7', color: '#d97706', ic: 'icUsers', visible: true },
    { id: 'rep_supp',  group: 'rep', title: 'كشف ديون الموردين', bgLight: '#fee2e2', color: '#dc2626', ic: 'icTruck', visible: true },
    { id: 'rep_log',   group: 'rep', title: 'سجل الحركات', bgLight: '#f1f5f9', color: '#334155', ic: 'icBox', visible: true },
    { id: 'rep_prof',  group: 'rep', title: 'الأرباح والمبيعات', bgLight: '#fef3c7', color: '#b45309', ic: 'icChart', visible: true },
    { id: 'adm_items', group: 'adm', title: 'المواد', bgLight: '#e0f2fe', color: '#0284c7', ic: 'icBox', visible: true },
    { id: 'adm_custs', group: 'adm', title: 'الزبائن', bgLight: '#fef3c7', color: '#d97706', ic: 'icUsers', visible: true },
    { id: 'adm_supps', group: 'adm', title: 'الموردين', bgLight: '#e0e7ff', color: '#4338ca', ic: 'icTruck', visible: true },
    { id: 'adm_sys',   group: 'adm', title: 'الضبط', bgLight: '#f1f5f9', color: '#334155', ic: 'icSettings', visible: true }
  ];
  function getHomeButtonsConfig(db) {
    if (!Array.isArray(db.settings.homeButtons) || db.settings.homeButtons.length !== DEFAULT_HOME_BTNS.length || db.settings.homeButtons.some(x => x.id === 'rep_cash_syp' || x.title === 'الحركات والأرباح' || x.id === 'op_purch')) {
      db.settings.homeButtons = JSON.parse(JSON.stringify(DEFAULT_HOME_BTNS));
    }
    db.settings.homeButtons = db.settings.homeButtons.filter(x => x.id !== 'load_pu');
    db.settings.homeButtons = db.settings.homeButtons.filter(x => x.id !== 'sale_cred'); db.settings.homeButtons.forEach(x => { if (x.id === 'sale_cash') x.title = 'فاتورة مبيعات'; if (x.id === 'load_wh') { x.title = 'تحميل وشراء بضاعة'; x.sub = 'أمانة / كاش / آجل'; } });
if (!db.settings.homeButtons.some(x => x.id === 'op_pay')) db.settings.homeButtons.push({ id: 'op_pay', group: 'ops', title: 'سند دفع لمورد', bgLight: '#fef3c7', color: '#d97706', ic: 'icWallet', visible: true });
if (!db.settings.homeButtons.some(x => x.id === 'adm_supps')) db.settings.homeButtons.push({ id: 'adm_supps', group: 'adm', title: 'الموردين', bgLight: '#e0e7ff', color: '#4338ca', ic: 'icTruck', visible: true });
    if (!db.settings.homeButtons.some(x => x.id === 'adm_print_design')) db.settings.homeButtons.push({ id: 'adm_print_design', group: 'adm', title: 'تصميم الطباعة', bgLight: '#f3e8ff', color: '#7e22ce', ic: 'icSettings', visible: true });
if (!db.settings.homeButtons.some(x => x.id === 'rep_supp')) db.settings.homeButtons.push({ id: 'rep_supp', group: 'rep', title: 'كشف ديون الموردين', bgLight: '#fee2e2', color: '#dc2626', ic: 'icTruck', visible: true });
    if (!db.settings.homeButtons.some(x => x.id === 'rep_cust_bal')) db.settings.homeButtons.push({ id: 'rep_cust_bal', group: 'rep', title: 'أرصدة الزبائن', bgLight: '#fef3c7', color: '#b45309', ic: 'icUsers', visible: true });
    if (!db.settings.homeButtons.some(x => x.id === 'rep_supp_bal')) db.settings.homeButtons.push({ id: 'rep_supp_bal', group: 'rep', title: 'أرصدة الموردين', bgLight: '#fee2e2', color: '#b91c1c', ic: 'icTruck', visible: true });
    if (!db.settings.homeButtons.some(x => x.id === 'rep_eod')) db.settings.homeButtons.push({ id: 'rep_eod', group: 'rep', title: 'إغلاق جولة اليوم', bgLight: '#dcfce7', color: '#15803d', ic: 'icChart', visible: true });
    return db.settings.homeButtons;
  }
  window.runVanAction = runHomeAction;
  function runHomeAction(id) {
    try {
      if (id === 'sale_cash' || id === 'sale_cred') { activeTab = 'sale'; renderSale('cash'); }
      else if (id === 'load_wh') { activeTab = 'load'; renderLoad('warehouse'); }
      else if (id === 'load_pu') { activeTab = 'load'; renderLoad('purchase'); }
      else if (id === 'sale_ret') { activeTab = 'sale'; renderSale('return'); }
      else if (id === 'rec_pay') { activeTab = 'reports'; renderReports('rec_voucher'); }
      else if (id === 'op_pay') { activeTab = 'reports'; renderReports('pay_voucher'); }
      else if (id === 'rep_stock') { activeTab = 'reports'; renderReports('stock'); }
      else if (id === 'rep_cash' || id === 'rep_cash_syp' || id === 'rep_cash_usd') { activeTab = 'reports'; renderReports('cash'); }
      else if (id === 'rep_cust_bal') { activeTab = 'reports'; renderReports('cust_bal'); } else if (id === 'rep_supp_bal') { activeTab = 'reports'; renderReports('supp_bal'); } else if (id === 'rep_cust' || id === 'rep_acc') { activeTab = 'reports'; renderReports('customers'); }
      else if (id === 'rep_cust_bal') { activeTab = 'reports'; renderReports('cust_bal'); } else if (id === 'rep_supp_bal') { activeTab = 'reports'; renderReports('supp_bal'); } else if (id === 'rep_supp') { activeTab = 'reports'; renderReports('suppliers'); }
      else if (id === 'rep_log') { activeTab = 'reports'; renderReports('log', 'all'); }
      else if (id === 'rep_prof') { activeTab = 'reports'; renderReports('profit'); }
      else if (id === 'rep_eod' && window.__openEndOfDay) { activeTab = 'reports'; window.__openEndOfDay(); }
      else if (id === 'rep_admin_all') { if (localStorage.getItem('ds_van_id') !== 'admin') { alert('👑 هذه الشاشة مخصصة للمدير فقط!'); return; } if (window.__openAdminDashboard) { activeTab = 'reports'; window.__openAdminDashboard(); } }
      else if (id === 'adm_items') { activeTab = 'setup'; renderSetup('items', null); }
      else if (id === 'adm_custs') { activeTab = 'setup'; renderSetup('custs', null); }
      else if (id === 'adm_supps') { activeTab = 'setup'; renderSetup('supps', null); }
      else if (id === 'adm_sys') { activeTab = 'setup'; renderSetup('sys', null); }
      else if (id === 'adm_print_design' && window.__openPrintDesigner) { activeTab = 'setup'; window.__openPrintDesigner(); }
      else {
        const btnObj = (VanDB.load().settings.homeButtons || []).find(x => x.id === id);
        const t = (btnObj && btnObj.title) || '';
        if (t.includes('مورد')) { activeTab = 'reports'; renderReports('suppliers'); }
        else if (t.includes('حساب') || t.includes('ديون') || t.includes('زبون')) { activeTab = 'reports'; renderReports('customers'); }
        else if (id === 'rep_admin_all' || t.includes('مراقبة السيارات')) { if (localStorage.getItem('ds_van_id') !== 'admin') { alert('👑 مخصص للمدير فقط'); return; } if (window.__openAdminDashboard) { activeTab = 'reports'; window.__openAdminDashboard(); } else { alert('⏳ جاري تحميل لوحة المراقبة، حاول بعد ثانية'); } }
        else alert('زر غير مربوط: ' + id + ' (' + t + ')');
      }
    } catch (err) {
      alert('ERR [' + id + ']: ' + err.message);
    }
  }
  function renderCustomizeButtons() {
    if (typeof topBackBtn !== 'undefined') topBackBtn.style.display = 'inline-flex';
    activeTab = 'custom'; syncTopBackVisibility();
    const db = VanDB.load();
    const list = getHomeButtonsConfig(db);
    const backBtn = el('button', {
      type: 'button', className: 'btn btn-outline',
      style: 'width:100%;margin-bottom:10px;background:#fff;border-color:#cbd5e1;color:#0f172a;font-weight:900;',
      onClick: () => switchTab('home')
    }, '🏠 حفظ ورجوع للشاشة الرئيسية');
    const rows = list.map((b, idx) => {
      const chk = el('input', {
        type: 'checkbox', checked: b.visible !== false,
        style: 'width:20px;height:20px;margin:0;cursor:pointer;',
        onChange: () => { b.visible = chk.checked; VanDB.save(); }
      });
      const upBtn = el('button', {
        type: 'button', className: 'btn btn-outline',
        style: 'height:32px;width:34px;padding:0;font-size:13px;' + (idx === 0 ? 'opacity:0.35;' : ''),
        disabled: idx === 0,
        onClick: () => {
          if (idx > 0) {
            const tmp = list[idx - 1]; list[idx - 1] = list[idx]; list[idx] = tmp;
            VanDB.save(); renderCustomizeButtons();
          }
        }
      }, '▲');
      const dnBtn = el('button', {
        type: 'button', className: 'btn btn-outline',
        style: 'height:32px;width:34px;padding:0;font-size:13px;' + (idx === list.length - 1 ? 'opacity:0.35;' : ''),
        disabled: idx === list.length - 1,
        onClick: () => {
          if (idx < list.length - 1) {
            const tmp = list[idx + 1]; list[idx + 1] = list[idx]; list[idx] = tmp;
            VanDB.save(); renderCustomizeButtons();
          }
        }
      }, '▼');
      const grpName = b.group === 'ops' ? 'عمليات' : (b.group === 'rep' ? 'تقارير' : 'إدارة');
      return el('tr', {}, [
        el('td', { style: 'width:32px;text-align:center;' }, chk),
        el('td', {}, [el('strong', { style: 'font-size:13px;' }, b.title), el('span', { style: 'font-size:10.5px;color:#64748b;margin-right:6px;' }, '(' + grpName + ')')]),
        el('td', { style: 'width:76px;text-align:left;' }, el('div', { style: 'display:flex;gap:4px;justify-content:flex-end;' }, [upBtn, dnBtn]))
      ]);
    });
    const resetBtn = el('button', {
      type: 'button', className: 'btn btn-warn', style: 'width:100%;margin-top:10px;',
      onClick: () => {
        if (!confirm('إرجاع جميع الأزرار للترتيب الافتراضي؟')) return;
        db.settings.homeButtons = JSON.parse(JSON.stringify(DEFAULT_HOME_BTNS));
        VanDB.save(); renderCustomizeButtons();
      }
    }, '🔄 استعادة الترتيب الافتراضي');
    const backHomeSale = el('button', {
      type: 'button', className: 'btn btn-outline',
      style: 'width:100%;margin-bottom:8px;background:#fff;border-color:#cbd5e1;color:#0f172a;font-weight:900;',
      onClick: () => switchTab('home')
    }, '🏠 رجوع للشاشة الرئيسية');
    const card = el('div', { className: 'card' }, [
      el('strong', { style: 'font-size:15px;color:#0f4c5c;display:block;margin-bottom:4px;' }, '🎛️ تخصيص أزرار الشاشة الرئيسية'),
      el('div', { style: 'font-size:11.5px;color:#64748b;margin-bottom:8px;' }, 'فعّل الأزرار التي تحتاجها فقط ورتبها بالأسهم للأعلى أو الأسفل.'),
      el('table', {}, [el('tbody', {}, rows)]),
      resetBtn
    ]);
    backBtn.style.marginTop = '10px'; backBtn.style.marginBottom = '0'; view.innerHTML = ''; view.append(card, backBtn);
  }
  function renderHome() {
    if (typeof topBackBtn !== 'undefined') topBackBtn.style.display = 'none';
    const db = VanDB.load(), rate = Number(db.settings.exchangeRate) || 1, today = todayStr();
    const todayInvs = (db.invoices || []).filter(x => x.date === today);
    let totTodayUsd = 0, totTodaySyp = 0, rem = 0, liveSypIn = 0, liveUsdIn = 0, liveSypOut = 0, liveUsdOut = 0;
    todayInvs.forEach(x => { totTodayUsd += Number(x.totalUsd || 0); totTodaySyp += Number(x.totalSyp || Math.round(Number(x.totalUsd || 0) * rate)); });
    VanDB.getStockMap().forEach(v => { rem += Math.max(0, v.remaining); });
    (db.invoices || []).filter(x => x.payMode === 'cash').forEach(x => { if (x.currency === 'SYP') liveSypIn += Number(x.totalDisplay || x.totalSyp || 0); else liveUsdIn += Number(x.totalDisplay || x.totalUsd || 0); });
    (db.receipts || []).forEach(r => { if (r.currency === 'SYP') liveSypIn += Number(r.amountDisplay || 0); else liveUsdIn += Number(r.amountDisplay || 0); });
    (db.expenses || []).forEach(e => { if (e.currency === 'SYP') liveSypOut += Number(e.amountSyp || Math.round(Number(e.amountUsd || 0) * rate)); else liveUsdOut += Number(e.amountUsd || 0); });
    const liveNetSyp = liveSypIn - liveSypOut, liveNetUsd = liveUsdIn - liveUsdOut;

    const _isAdmHome = (localStorage.getItem('ds_van_id') === 'admin');
    let _rawBtns = getHomeButtonsConfig(db).filter(b => _isAdmHome || b.visible !== false);
    if (_isAdmHome && !_rawBtns.some(x => x.id === 'rep_admin_all')) {
      _rawBtns.unshift({ id: 'rep_admin_all', group: 'rep', title: '👑 مراقبة السيارات', bgLight: '#f3e8ff', color: '#7e22ce', ic: 'icChart', visible: true });
    }
    const allBtns = _isAdmHome ? _rawBtns : _rawBtns.filter(b => !['adm_items','adm_supps','adm_sys','rep_admin_all'].includes(b.id));
    const folders = [
      { title: 'العمليات اليومية', accent: '#0284c7', grad: 'linear-gradient(145deg,#fff,#e0f2fe)', sh: 'rgba(2,132,199,0.25)', items: allBtns.filter(b => b.group === 'ops') },
      { title: 'الكشوفات والتقارير', accent: '#16a34a', grad: 'linear-gradient(145deg,#fff,#dcfce7)', sh: 'rgba(22,163,74,0.25)', items: allBtns.filter(b => b.group === 'rep') },
      { title: 'الإدارة والتعريفات', accent: '#d97706', grad: 'linear-gradient(145deg,#fff,#fef3c7)', sh: 'rgba(217,119,6,0.25)', items: allBtns.filter(b => b.group === 'adm').concat([{ id: 'open_custom', title: 'ترتيب الأزرار', bgLight: '#f3e8ff', color: '#7e22ce', ic: 'icSettings' }]) }
    ];

    const openFolder = (f) => {
      const ov = el('div', { style: 'position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(6px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:18px;' });
      const box = el('div', { style: 'width:100%;max-width:380px;background:linear-gradient(160deg,#fff,#f8fafc);border-radius:26px;padding:18px;border:2px solid #fff;box-shadow:0 25px 50px -12px rgba(0,0,0,0.4);' });
      box.append(
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;padding-bottom:8px;border-bottom:1.5px solid #e2e8f0;' }, [
          el('strong', { style: 'font-size:16px;color:' + f.accent + ';font-weight:900;' }, '📂 ' + f.title),
          el('button', { type: 'button', style: 'width:30px;height:30px;border-radius:50%;border:none;background:#fee2e2;color:#b91c1c;font-weight:900;cursor:pointer;', onClick: () => ov.remove() }, '✕')
        ]),
        el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:10px;' }, f.items.map(b => el('button', {
          type: 'button', style: 'background:#fff;border:1.5px solid #e2e8f0;border-radius:18px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;box-shadow:0 4px 10px rgba(15,23,42,0.06);',
          onClick: () => { ov.remove(); if (b.id === 'open_custom') renderCustomizeButtons(); else runHomeAction(b.id); }
        }, [
          el('div', { style: 'width:44px;height:44px;border-radius:14px;background:' + (b.bg || b.bgLight || '#e0f2fe') + ';color:' + (b.bg ? '#fff' : (b.color || '#0284c7')) + ';display:flex;align-items:center;justify-content:center;' }, svgIcon(iconsMap[b.ic] || '', 22)),
          el('span', { style: 'font-size:12.5px;font-weight:900;color:#0f172a;text-align:center;' }, b.title)
        ])))
      );
      ov.appendChild(box); ov.onclick = (e) => { if (e.target === ov) ov.remove(); }; document.body.appendChild(ov);
    };

    const foldersGrid = el('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0 14px;' }, folders.map(f => {
      const m4 = f.items.slice(0, 4);
      const sq = el('div', { style: 'aspect-ratio:1/1;background:' + f.grad + ';border-radius:24px;padding:10px;border:2px solid #fff;box-shadow:0 10px 20px -5px ' + f.sh + ',inset 0 2px 3px rgba(255,255,255,0.9);transform:perspective(500px) rotateX(4deg);' }, [
        el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:6px;width:100%;height:100%;' }, [0,1,2,3].map(i => {
          const it = m4[i];
          if (!it) return el('div', { style: 'background:rgba(255,255,255,0.45);border-radius:10px;' });
          return el('div', { style: 'background:' + (it.bg || it.bgLight || '#e0f2fe') + ';color:' + (it.bg ? '#fff' : (it.color || '#0284c7')) + ';border-radius:11px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 6px rgba(0,0,0,0.12);' }, svgIcon(iconsMap[it.ic] || '', 17));
        }))
      ]);
      return el('button', { type: 'button', style: 'background:transparent;border:none;padding:0;display:flex;flex-direction:column;align-items:center;cursor:pointer;', onClick: () => openFolder(f) }, [
        sq, el('div', { style: 'margin-top:7px;font-size:12px;font-weight:900;color:#0f172a;text-align:center;' }, f.title)
      ]);
    }));

    const glassStyle = 'background:linear-gradient(145deg,rgba(255,255,255,0.92),rgba(241,245,249,0.85));backdrop-filter:blur(12px);border-radius:22px;padding:14px;margin-bottom:12px;border:1.5px solid #fff;box-shadow:0 12px 24px -6px rgba(15,23,42,0.12),inset 0 2px 3px rgba(255,255,255,0.95);';
    const innerGlass = 'background:rgba(255,255,255,0.88);padding:10px;border-radius:15px;border:1.5px solid #fff;box-shadow:0 4px 10px rgba(15,23,42,0.05);';

    const summary = el('div', { style: glassStyle }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;' }, [
        el('strong', { style: 'font-size:14px;color:#0f172a;' }, '📊 ملخص جولة اليوم (' + today + ')'),
        el('span', { className: 'badge', style: 'background:#e0f2fe;color:#0369a1;' }, todayInvs.length + ' فاتورة')
      ]),
      el('div', { className: 'grid-2' }, [
        el('div', { style: innerGlass }, [el('div', { style: 'font-size:11px;color:#64748b;' }, 'مبيعات اليوم'), el('strong', { style: 'font-size:14.5px;color:#0f4c5c;display:block;margin-top:2px;' }, fmt(totTodaySyp) + ' ل.س'), el('div', { style: 'font-size:11px;color:#0284c7;font-weight:800;' }, fmt(+totTodayUsd.toFixed(2)) + ' USD')]),
        el('div', { style: innerGlass }, [el('div', { style: 'font-size:11px;color:#64748b;' }, 'البضاعة المتبقية بالسيارة'), el('strong', { style: 'font-size:15px;color:#15803d;display:block;margin-top:2px;' }, fmt(rem) + ' وحدة'), el('div', { style: 'font-size:11px;color:#64748b;' }, 'جاهزة للتسليم')])
      ])
    ]);

    const cashSummary = el('div', { style: glassStyle + 'cursor:pointer;', onClick: () => runHomeAction('rep_cash') }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;' }, [
        el('strong', { style: 'font-size:14px;color:#0f172a;' }, '💰 أرصدة الصناديق'),
        el('span', { style: 'font-size:11px;color:#0284c7;font-weight:800;' }, 'التفاصيل ◀')
      ]),
      el('div', { className: 'grid-2' }, [
        el('div', { style: innerGlass }, [el('div', { style: 'font-size:11.5px;color:#166534;font-weight:800;' }, '🇸🇾 صندوق الليرة'), el('strong', { style: 'font-size:16px;color:' + (liveNetSyp < 0 ? '#dc2626;' : '#15803d;') + 'display:block;margin-top:2px;direction:ltr;text-align:right;' }, fmt(liveNetSyp) + ' ل.س')]),
        el('div', { style: innerGlass }, [el('div', { style: 'font-size:11.5px;color:#1e40af;font-weight:800;' }, '🇺🇸 صندوق الدولار'), el('strong', { style: 'font-size:16px;color:' + (liveNetUsd < 0 ? '#dc2626;' : '#1d4ed8;') + 'display:block;margin-top:2px;direction:ltr;text-align:right;' }, fmt(liveNetUsd) + ' USD')])
      ])
    ]);

    view.innerHTML = ''; view.append(foldersGrid, summary, cashSummary);
  }
          window.runVanEditSale = (inv) => {
    activeTab = 'sale';
    const mode = inv.payMode === 'return' ? 'return' : (inv.payMode === 'credit' ? 'credit' : 'cash');
    renderSale(mode);
    const db = VanDB.load(), rate = Number(db.settings.exchangeRate) || 13000;
    const v = document.getElementById('app-view');
    if (v) {
      const allSels = Array.from(v.querySelectorAll('select'));
      const custS = allSels.find(s => Array.from(s.options).some(o => Number(o.value) === Number(inv.customerId)));
      if (custS) { custS.value = String(inv.customerId); custS.dispatchEvent(new Event('change')); }
      const btns = Array.from(v.querySelectorAll('.seg-btn'));
      const cBtn = btns.find(b => inv.currency === 'USD' ? (b.textContent.includes('USD') || b.textContent.includes('دولار')) : (b.textContent.includes('ليرة') || b.textContent.includes('ل.س')));
      if (cBtn) cBtn.click();
    }
    cart.length = 0;
    (inv.items || []).forEach(it => {
      const dbIt = (db.items || []).find(x => Number(x.id) === Number(it.itemId));
      if (dbIt) VanDB.normalizeItemUnits(dbIt);
      const q = Number(it.qty) || 1, fac = Math.max(1, Math.round((Number(it.baseQty) || q) / q));
      let uIdx = 0;
      if (dbIt && dbIt.units) { const fIdx = dbIt.units.findIndex(u => Number(u.factor) === fac); if (fIdx >= 0) uIdx = fIdx; }
      const uObj = (dbIt && dbIt.units && dbIt.units[uIdx]) || { name: 'قطعة', factor: fac, costUsd: 0 };
      const pDisp = Number(it.priceDisplay) || 0;
      const pSyp = inv.currency === 'SYP' ? pDisp : Math.round(pDisp * rate);
      const pUsd = inv.currency === 'USD' ? pDisp : +(pDisp / rate).toFixed(4);
      cart.push({
        itemId: Number(it.itemId), name: dbIt ? dbIt.name : String(it.name || '').replace(/\s*\([^)]*\)$/, ''),
        unitIndex: uIdx, unitName: uObj.name, factor: fac, qty: q,
        priceUsd: pUsd, priceSyp: pSyp, costUsd: Number(uObj.costUsd) || 0
      });
    });
    const dInp = v && v.querySelector('input[placeholder*="المبلغ المقبوض"]');
    if (dInp && Number(inv.paidDisplay) > 0) dInp.value = inv.paidDisplay;
    if (typeof window._vanDrawCart === 'function') window._vanDrawCart();
  };
  function renderSale(initialMode = 'cash') {
    if (Array.isArray(cart)) cart.length = 0;
    if (typeof topBackBtn !== 'undefined') topBackBtn.style.display = 'inline-flex';
    const db = VanDB.load(), sMap = VanDB.getStockMap(), rate = Number(db.settings.exchangeRate) || 1;
    activeTab = 'sale'; syncTopBackVisibility();
    let payMode = initialMode || 'cash';
    let retKind = 'credit';
    let currency = 'SYP';
    const custSel = el('select', { style: 'margin-bottom:8px;' }, db.customers.map(c => el('option', { value: c.id }, c.name + (Number(c.id) > 1 ? ' [' + (c.currency === 'SYP' ? 'ل.س' : 'USD') + ']' : ''))));
    const downPayInp = el('input', { type: 'number', step: 'any', placeholder: 'المبلغ المقبوض الآن (والباقي دين)...', value: '' });
    const btnRetCred = el('button', { type: 'button', className: 'seg-btn active' }, '📝 تنزيل من دين الزبون');
    const btnRetCash = el('button', { type: 'button', className: 'seg-btn' }, '💵 إرجاع كاش من الصندوق');
    btnRetCred.onclick = () => { retKind = 'credit'; btnRetCred.className = 'seg-btn active'; btnRetCash.className = 'seg-btn'; };
    btnRetCash.onclick = () => { retKind = 'cash'; btnRetCash.className = 'seg-btn active'; btnRetCred.className = 'seg-btn'; };
    const retKindBox = el('div', { style: 'display:' + (payMode === 'return' ? 'block' : 'none') + ';margin-bottom:8px;' }, [
      el('label', {}, 'طريقة تسوية المرتجع مع الزبون:'),
      el('div', { className: 'seg-group' }, [btnRetCred, btnRetCash])
    ]);
    const downPayBox = el('div', { style: 'display:' + (payMode === 'credit' ? 'block' : 'none') + ';margin-bottom:10px;background:#fffbeb;padding:10px;border-radius:10px;border:1.5px solid #fcd34d;' }, [
      el('label', { style: 'color:#b45309;' }, '💵 دفعة مقدمة مقبوضة من الزبون (اختياري):'),
      downPayInp
    ]);
    const btnCash = el('button', { type: 'button', className: 'seg-btn active-green' }, '💵 كاش (نقدي)');
    const btnCred = el('button', { type: 'button', className: 'seg-btn' }, '📝 دين (على الزبون)');
    btnCash.onclick = () => {
      payMode = 'cash';
      btnCash.className = 'seg-btn active-green';
      btnCred.className = 'seg-btn';
      downPayBox.style.display = 'none';
      downPayInp.value = '';
    };
    btnCred.onclick = () => {
      payMode = 'credit';
      btnCred.className = 'seg-btn active-warn';
      btnCash.className = 'seg-btn';
      downPayBox.style.display = 'block';
    };
    const btnSyp = el('button', { type: 'button', className: 'seg-btn active', style: 'height:32px !important;padding:0 10px;font-size:12px !important;' }, '🇸🇾 ليرة سورية');
    const btnUsd = el('button', { type: 'button', className: 'seg-btn' }, '🇺🇸 دولار ($)');
    const itemSel = el('select', { style: 'margin:0;flex:1;' }, [el('option', { value: '' }, '-- اختر مادة من القائمة --')].concat(
      db.items.map(it => {
        VanDB.normalizeItemUnits(it);
        const remBase = (sMap.get(Number(it.id)) && sMap.get(Number(it.id)).remaining) || 0;
        const remTxt = VanDB.formatStockInUnits(it, remBase);
        return el('option', { value: it.id }, it.name + ' [' + remTxt + ']');
      })
    ));
    const tbody = el('tbody');
    const totBox = el('div', { style: 'margin-top:10px;padding:12px;background:#f0fdf4;border-radius:10px;border:1.5px solid #86efac;display:flex;justify-content:space-between;align-items:center;font-weight:900;' });
    const getBaseUsedInCart = (itemId, excludeIdx) => {
      let used = 0;
      cart.forEach((row, i) => {
        if (i !== excludeIdx && Number(row.itemId) === Number(itemId)) {
          used += (Number(row.qty) || 0) * (Number(row.factor) || 1);
        }
      });
      return used;
    };
    const drawCart = window._vanDrawCart = () => {
      const isSyp = currency === 'SYP';
      let sumUsd = 0, sumSyp = 0;
      tbody.innerHTML = '';
      if (!cart.length) {
        tbody.appendChild(el('tr', {}, el('td', { colSpan: 4, style: 'text-align:center;color:#94a3b8;padding:16px;font-weight:700;' }, 'اضغط على أي مادة فوق أو امسح الباركود لإضافتها للفاتورة')));
      }
      cart.forEach((c, idx) => {
        const it = db.items.find(x => Number(x.id) === Number(c.itemId));
        if (it) VanDB.normalizeItemUnits(it);
        const units = (it && it.units) || [{ name: c.unitName || 'قطعة', factor: c.factor || 1, priceUsd: c.priceUsd, priceSyp: c.priceSyp }];
        const unitPriceDisp = isSyp ? Math.round(Number(c.priceSyp) || 0) : +(Number(c.priceUsd) || 0).toFixed(2);
        const lineDisp = isSyp ? Math.round(c.qty * unitPriceDisp) : +(c.qty * unitPriceDisp).toFixed(2);
        const lineUsd = isSyp ? +(lineDisp / rate).toFixed(4) : lineDisp;
        sumUsd += lineUsd;
        sumSyp += isSyp ? lineDisp : Math.round(lineDisp * rate);
        const unitSel = el('select', {
          style: 'height:32px;margin:3px 0 0;padding:0 6px;font-size:12px;background:#f0f9ff;border-color:#7dd3fc;color:#0369a1;',
          onChange: (ev) => {
            const newIdx = Number(ev.target.value) || 0;
            const u = units[newIdx] || units[0];
            const newFactor = Number(u.factor) || 1;
            const remBase = (sMap.get(Number(c.itemId)) && sMap.get(Number(c.itemId)).remaining) || 0;
            const otherUsed = getBaseUsedInCart(c.itemId, idx);
            if (db.settings.preventNegativeStock && (otherUsed + c.qty * newFactor) > remBase) {
              alert('الكمية بالسيارة لا تكفي لهذه الوحدة! المتاح: ' + VanDB.formatStockInUnits(it, Math.max(0, remBase - otherUsed)));
              unitSel.value = c.unitIndex;
              return;
            }
            c.unitIndex = newIdx;
            c.unitName = u.name;
            c.factor = newFactor;
            c.priceUsd = Number(u.priceUsd) || 0;
            c.priceSyp = Number(u.priceSyp) || Math.round(c.priceUsd * rate);
            c.costUsd = Number(u.costUsd) || ((Number(it.costUsd) || 0) * newFactor);
            drawCart();
          }
        }, units.map((u, uIdx) => el('option', { value: uIdx, selected: uIdx === c.unitIndex }, u.name + (u.factor > 1 ? ' (×' + u.factor + ')' : ''))));
const changeQty = (newQ) => {
if (newQ <= 0) {
cart.splice(idx, 1);
drawCart();
return;
}
const remBase = (sMap.get(Number(c.itemId)) && sMap.get(Number(c.itemId)).remaining) || 0;
const otherUsed = getBaseUsedInCart(c.itemId, idx);
if (payMode !== 'return' && db.settings.preventNegativeStock && (otherUsed + newQ * c.factor) > remBase) {
alert('المتوفر بالسيارة لا يكفي! المتاح: ' + VanDB.formatStockInUnits(it, Math.max(0, remBase - otherUsed)));
return;
}
c.qty = newQ;
drawCart();
};
const qIn = el('input', { type: 'number', value: c.qty, style: 'width:46px !important;min-width:46px !important;height:34px !important;font-size:16px !important;font-weight:900;text-align:center;border:2px solid #0f4c5c;border-radius:8px;padding:0 !important;margin:0;', onFocus: (e) => e.target.select(), onChange: (e) => changeQty(Math.max(1, Math.floor(Number(e.target.value)||1))) });
const qtyControl = el('div', { style: 'display:flex;align-items:center;justify-content:center;gap:4px;' }, [el('button', { type: 'button', style: 'width:28px;height:34px;border-radius:8px;border:none;background:#bbf7d0;color:#14532d;font-size:20px;font-weight:900;', onClick: () => changeQty(c.qty + 1) }, '+'), qIn, el('button', { type: 'button', style: 'width:28px;height:34px;border-radius:8px;border:none;background:#fecaca;color:#7f1d1d;font-size:20px;font-weight:900;', onClick: () => changeQty(c.qty - 1) }, '-')]);
const pInp = el('input', {
type: 'number', step: 'any', value: unitPriceDisp,
style: 'height:32px;width:74px;margin:0;padding:0 4px;text-align:center;font-size:12.5px;',
onChange: (ev) => {
const v = Math.max(0, Number(ev.target.value) || 0);
if (isSyp) {
c.priceSyp = Math.round(v);
c.priceUsd = +(v / rate).toFixed(4);
} else {
c.priceUsd = v;
c.priceSyp = Math.round(v * rate);
}
drawCart();
}
});
tbody.appendChild(el('tr', {}, [
el('td', {}, [el('strong', { style: 'display:block;font-size:13px;' }, c.name), unitSel]),
el('td', {}, qtyControl),
el('td', {}, pInp),
el('td', {}, el('strong', { style: 'color:#0f4c5c;' }, fmt(lineDisp)))
]));
});
totBox.innerHTML = '';
totBox.append(
el('span', { style: 'font-size:14px;color:' + (payMode === 'return' ? '#6d28d9' : '#166534') + ';' }, payMode === 'return' ? '🔄 قيمة المرتجع للزبون:' : '💰 المطلوب من الزبون:'),
el('span', { style: 'color:#15803d;font-size:19px;' }, isSyp ? fmt(sumSyp) + ' ل.س' : fmt(+sumUsd.toFixed(2)) + ' $')
);
};
btnSyp.onclick = () => { currency = 'SYP'; btnSyp.className = 'seg-btn active'; btnUsd.className = 'seg-btn'; drawCart(); };
btnUsd.onclick = () => { currency = 'USD'; btnUsd.className = 'seg-btn active'; btnSyp.className = 'seg-btn'; drawCart(); };
    custSel.onchange = () => { const cu = db.customers.find(x => Number(x.id) === Number(custSel.value)); if (cu && cu.currency) { currency = cu.currency; btnSyp.className = currency === 'SYP' ? 'seg-btn active' : 'seg-btn'; btnUsd.className = currency === 'USD' ? 'seg-btn active' : 'seg-btn'; drawCart(); } };
custSel.onchange = () => { const cu = db.customers.find(x => Number(x.id) === Number(custSel.value)); if (cu && cu.currency) { currency = cu.currency; btnSyp.className = currency === 'SYP' ? 'seg-btn active' : 'seg-btn'; btnUsd.className = currency === 'USD' ? 'seg-btn active' : 'seg-btn'; drawCart(); } };
const addCart = (it, targetUnitIdx = 0) => {
if (!it) return;
VanDB.normalizeItemUnits(it);
const uIdx = (it.units[targetUnitIdx]) ? targetUnitIdx : 0;
const u = it.units[uIdx];
const fac = Number(u.factor) || 1;
const remBase = (sMap.get(Number(it.id)) && sMap.get(Number(it.id)).remaining) || 0;
const exIdx = cart.findIndex(x => Number(x.itemId) === Number(it.id) && Number(x.unitIndex) === uIdx);
const otherUsed = getBaseUsedInCart(it.id, exIdx);
const curQty = exIdx >= 0 ? cart[exIdx].qty : 0;
const nextQty = curQty + 1;
if (payMode !== 'return' && db.settings.preventNegativeStock && (otherUsed + nextQty * fac) > remBase) {
alert('الكمية غير متوفرة بالسيارة! المتبقي: ' + VanDB.formatStockInUnits(it, Math.max(0, remBase - otherUsed)));
return;
}
if (exIdx >= 0) {
cart[exIdx].qty = nextQty;
} else {
cart.push({
itemId: it.id, name: it.name,
unitIndex: uIdx, unitName: u.name, factor: fac, qty: 1,
priceUsd: Number(u.priceUsd) || 0,
priceSyp: Number(u.priceSyp) || Math.round((Number(u.priceUsd) || 0) * rate),
costUsd: Number(u.costUsd) || ((Number(it.costUsd) || 0) * fac)
});
}
drawCart();
};
// شريط الاختيار السريع للمواد المتوفرة بالسيارة
const availItems = db.items.filter(it => {
const rem = (sMap.get(Number(it.id)) && sMap.get(Number(it.id)).remaining) || 0;
return !db.settings.preventNegativeStock || rem > 0;
});
const quickStrip = el('div', { className: 'quick-strip' }, availItems.map(it => {
const rem = (sMap.get(Number(it.id)) && sMap.get(Number(it.id)).remaining) || 0;
return el('button', {
type: 'button', className: 'chip-btn',
onClick: () => addCart(it, 0)
}, [
el('div', {}, '➕ ' + it.name),
el('div', { style: 'font-size:10.5px;color:#475569;margin-top:2px;' }, VanDB.formatStockInUnits(it, rem))
]);
}));
let savedInvObj = null;
    const btnSavePrint = el('button', { type: 'button', className: 'btn btn-success', style: 'height:46px;font-size:13.5px;', onClick: () => commit('save_print') }, '🖨️ حفظ وطباعة');
    const btnSaveWa    = el('button', { type: 'button', className: 'btn btn-teal', style: 'height:46px;font-size:13.5px;', onClick: () => commit('save_wa') }, '💬 حفظ وإرسال واتس');
    const btnSaveOnly  = el('button', { type: 'button', className: 'btn btn-primary', style: 'height:42px;font-size:13.5px;', onClick: () => commit('save_only') }, '💾 حفظ');
    const btnPrintOnly = el('button', { type: 'button', className: 'btn btn-dark', style: 'height:42px;font-size:13.5px;', onClick: () => commit('print_only') }, '🖨️ طباعة');
    const btnNewInv    = el('button', { type: 'button', className: 'btn btn-outline', style: 'width:100%;height:42px;font-size:14px;border-color:#0284c7;color:#0369a1;background:#f0f9ff;font-weight:900;', onClick: () => renderSale(payMode) }, '➕ فاتورة جديدة');
    const lockAfterSave = (invNumber) => {
      [btnSavePrint, btnSaveWa, btnSaveOnly].forEach(b => {
        b.disabled = true;
        b.style.opacity = '0.45';
        b.style.cursor = 'not-allowed';
      });
      btnSaveOnly.textContent = '✔ تم الحفظ (#' + invNumber + ')';
      btnSaveOnly.style.background = '#16a34a';
      btnSaveOnly.style.opacity = '0.85';
      // تعطيل حقول الإدخال لمنع التعديل بعد الحفظ
      [custSel, downPayInp, itemSel, btnCash, btnCred, btnSyp, btnUsd].forEach(inp => { if (inp) inp.disabled = true; });
      quickStrip.style.pointerEvents = 'none';
      quickStrip.style.opacity = '0.5';
      tbody.style.pointerEvents = 'none';
    };
    const commit = (actionMode) => {
      // زر "طباعة" المستقل
      if (actionMode === 'print_only') {
        if (savedInvObj) {
          VanHW.printInvoiceXprinter(savedInvObj, db.settings);
          return;
        }
        // إذا ضغط طباعة قبل الحفظ، يحفظها ويطبعها ويقفل الأزرار تلقائياً
        actionMode = 'save_print';
      }
      if (savedInvObj) return;
      if (!cart.length) { alert('أضف مادة واحدة على الأقل'); return; }
      const custId = Number(custSel.value);
      const cust = db.customers.find(x => Number(x.id) === custId);
      if (payMode === 'credit' && custId === 1) { alert('يرجى اختيار زبون محدد للبيع بالدين (لا يمكن البيع بالدين للزبون النقدي العام)'); return; }
      if (payMode !== 'return') { const lossItem = cart.find(x => Number(x.costUsd) > 0 && Number(x.priceUsd) < Number(x.costUsd)); if (lossItem && !confirm('⚠️ تنبيه: سعر مبيع (' + lossItem.name + ') أقل من سعر التكلفة! هل تريد المتابعة والبيع بخسارة؟')) return; }
      const isSyp = currency === 'SYP';
      let totUsd = 0, totSyp = 0, totCostUsd = 0;
      cart.forEach(item => {
        const lineU = isSyp ? +(item.priceSyp / rate).toFixed(4) : Number(item.priceUsd);
        const lineS = isSyp ? Math.round(item.priceSyp) : Math.round(item.priceUsd * rate);
        totUsd += lineU * item.qty;
        totSyp += lineS * item.qty;
        totCostUsd += (Number(item.costUsd) || 0) * item.qty;
      });
      totUsd = +totUsd.toFixed(4);
      totSyp = Math.round(totSyp);
      const totDisp = isSyp ? totSyp : +totUsd.toFixed(2);
      if (payMode === 'return') {
        const retId = VanDB.nextId(db.returns);
        const retObj = {
          id: retId, date: todayStr(), time: nowTime(),
          customerId: custId, customerName: cust ? cust.name : 'زبون',
          retKind, currency, rate,
          totalDisplay: totDisp, totalUsd: totUsd, totalSyp: totSyp, totalCostUsd: +totCostUsd.toFixed(4),
          items: cart.map(x => {
            const pDisp = isSyp ? Math.round(x.priceSyp) : +Number(x.priceUsd).toFixed(2);
            return { itemId: x.itemId, name: x.name + ' (' + x.unitName + ')', qty: x.qty, baseQty: x.qty * x.factor, priceDisplay: pDisp, totalDisplay: +(pDisp * x.qty).toFixed(2) };
          })
        };
        db.returns.push(retObj);
        cart.forEach(x => {
          db.moves.push({ id: VanDB.nextId(db.moves), date: todayStr(), time: nowTime(), type: 'return', refId: retId, itemId: x.itemId, qty: x.qty * x.factor });
        });
        if (retKind === 'cash') {
          db.expenses.push({ id: VanDB.nextId(db.expenses), date: todayStr(), note: 'مرتجع نقدي #' + retId, currency, amountUsd: totUsd, amountSyp: isSyp ? totSyp : 0 });
        } else if (cust) {
          const d_ = cust.currency === currency ? totDisp : (cust.currency === 'SYP' ? Math.round(totDisp * rate) : +(totDisp / rate).toFixed(4)); cust.balance = +(Number(cust.balance || 0) - d_).toFixed(cust.currency === 'SYP' ? 0 : 4); cust.balanceUsd = cust.currency === 'SYP' ? +(cust.balance / rate).toFixed(4) : cust.balance;
        }
        VanDB.save();
        savedInvObj = Object.assign({ payMode: 'return' }, retObj);
        lockAfterSave(retId);
        if (actionMode === 'save_print') VanHW.printInvoiceXprinter(savedInvObj, db.settings);
        else if (actionMode === 'save_wa' && VanHW.sendInvoiceWhatsApp) VanHW.sendInvoiceWhatsApp(savedInvObj, cust, db.settings);
        return;
      }
      let paidDisp = totDisp, paidUsd = totUsd, remDisp = 0, remUsd = 0;
      if (payMode === 'credit') {
        paidDisp = Math.max(0, Number(downPayInp.value) || 0);
        if (paidDisp > totDisp) { alert('الدفعة المقدمة أكبر من إجمالي الفاتورة!'); return; }
        paidUsd = isSyp ? +(paidDisp / rate).toFixed(4) : paidDisp;
        remDisp = +(totDisp - paidDisp).toFixed(2);
        remUsd = +(totUsd - paidUsd).toFixed(4);
      }
      const invId = VanDB.nextId(db.invoices);
      const invObj = {
        id: invId, date: todayStr(), time: nowTime(),
        customerId: custId, customerName: cust ? cust.name : 'زبون نقدي',
        payMode, currency, rate,
        totalDisplay: totDisp, totalUsd: totUsd, totalSyp: totSyp, totalCostUsd: +totCostUsd.toFixed(4),
        paidDisplay: paidDisp, paidUsd: paidUsd,
        remainingDisplay: remDisp, remainingUsd: remUsd,
        items: cart.map(x => {
          const pDisp = isSyp ? Math.round(x.priceSyp) : +Number(x.priceUsd).toFixed(2);
          return { itemId: x.itemId, name: x.name + ' (' + x.unitName + ')', qty: x.qty, baseQty: x.qty * x.factor, priceDisplay: pDisp, totalDisplay: +(pDisp * x.qty).toFixed(2) };
        })
      };
      db.invoices.push(invObj);
      cart.forEach(x => {
        db.moves.push({ id: VanDB.nextId(db.moves), date: todayStr(), time: nowTime(), type: 'sale', refId: invId, itemId: x.itemId, qty: x.qty * x.factor });
      });
      if (payMode === 'credit' && cust) {
        const d_ = cust.currency === currency ? remDisp : (cust.currency === 'SYP' ? Math.round(remDisp * rate) : +(remDisp / rate).toFixed(4)); cust.balance = +(Number(cust.balance || 0) + d_).toFixed(cust.currency === 'SYP' ? 0 : 4); cust.balanceUsd = cust.currency === 'SYP' ? +(cust.balance / rate).toFixed(4) : cust.balance;
        invObj.customerNewBalanceUsd = cust.balanceUsd;
        if (paidUsd > 0) {
          db.receipts.push({ id: VanDB.nextId(db.receipts), date: todayStr(), time: nowTime(), invoiceId: invId, customerId: custId, customerName: cust.name, currency, rate, amountDisplay: paidDisp, amountUsd: paidUsd, note: 'دفعة مقدمة فاتورة #' + invId });
        }
      }
      VanDB.save();
      savedInvObj = invObj;
      lockAfterSave(invId);
      if (actionMode === 'save_print') {
        VanHW.printInvoiceXprinter(invObj, db.settings);
      } else if (actionMode === 'save_wa' && VanHW.sendInvoiceWhatsApp) {
        VanHW.sendInvoiceWhatsApp(invObj, cust, db.settings);
      }
    };
    const scanBtnReal = el('button', {
      type: 'button', className: 'btn btn-dark', style: 'padding:0 12px;height:42px;',
      onClick: () => VanHW.scanBarcode(code => {
        if (savedInvObj) return;
        const hit = VanDB.findItemAndUnitByBarcode(code);
        if (hit) addCart(hit.item, hit.unitIndex);
        else alert('الباركود غير مسجل: ' + code);
      })
    }, '📷 باركود');
    itemSel.onchange = () => {
      if (savedInvObj) return;
      const id = Number(itemSel.value);
      if (id) {
        const it = db.items.find(x => Number(x.id) === id);
        if (it) addCart(it, 0);
        itemSel.value = '';
      }
    };
    const card = el('div', { className: 'card' }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;' }, [
        el('strong', { style: 'font-size:15.5px;color:#0f4c5c;' }, payMode === 'return' ? '🔄 مرتجع من زبون' : (payMode === 'credit' ? '📝 فاتورة بيع دين (آجل)' : '💵 فاتورة بيع نقدي (كاش)')),
        el('div', { style: 'display:flex;gap:4px;' }, [btnSyp, btnUsd])
      ]),
      payMode !== 'return' ? el('div', { className: 'seg-group', style: 'margin-bottom:8px;' }, [btnCash, btnCred]) : null,
      el('label', {}, 'الزبون'), custSel,
      retKindBox,
      el('div', { style: 'display:flex;gap:6px;margin-bottom:8px;' }, [itemSel, scanBtnReal]),
      quickStrip,
      el('table', { style: 'margin-top:6px;' }, [
        el('thead', {}, el('tr', {}, [
          el('th', { style: 'width:28%;' }, 'المادة / الوحدة'),
          el('th', { style: 'width:28%;text-align:center;' }, 'الكمية'),
          el('th', { style: 'width:24%;text-align:center;' }, 'السعر'),
          el('th', { style: 'width:20%;' }, 'المجموع')
        ])),
        tbody
      ]),
      totBox,
      downPayBox,
      el('div', { style: 'margin-top:10px;display:flex;flex-direction:column;gap:6px;' }, [
        el('div', { className: 'grid-2' }, [btnSavePrint, btnSaveWa]),
        el('div', { className: 'grid-2' }, [btnSaveOnly, btnPrintOnly]),
        btnNewInv
      ])
    ]);
    view.innerHTML = ''; view.append(card); drawCart();
  }
  function renderLoad(initialSource = 'warehouse') {
    if (typeof topBackBtn !== 'undefined') topBackBtn.style.display = 'inline-flex';
    const db = VanDB.load(), sMap = VanDB.getStockMap(), rate = Number(db.settings.exchangeRate) || 1;
    let selectedUnitIdx = 0, currency = 'SYP', source = initialSource || 'warehouse';
    activeTab = 'load'; syncTopBackVisibility();

    const suppSel = el('select', { style: 'margin:0;' }, (db.suppliers || []).map(s => el('option', { value: s.id }, s.name + (Number(s.id) > 1 ? ' [' + (s.currency === 'SYP' ? 'ل.س' : 'USD') + ']' : ''))));
    const suppWrap = el('div', { style: 'display:none;margin-bottom:10px;background:#f8fafc;padding:10px;border-radius:12px;border:1px solid #e2e8f0;' }, [el('label', {}, '🏭 المورد / الجهة'), suppSel]);
    const downPayInp = el('input', { type: 'number', step: 'any', placeholder: '0 (اتركه فارغاً لكامل المبلغ ذمة)', style: 'margin:0;text-align:center;' });
    const downPayBox = el('div', { style: 'display:none;margin-bottom:10px;background:#fffbeb;padding:10px;border-radius:12px;border:1.5px solid #fcd34d;' }, [
      el('label', { style: 'color:#b45309;' }, '💵 دفعة مقدمة نقدية الآن (اختياري):'), downPayInp
    ]);

    const itemSel = el('select', { style: 'margin:0;' }, db.items.map(it => {
      VanDB.normalizeItemUnits(it);
      const rem = (sMap.get(Number(it.id)) && sMap.get(Number(it.id)).remaining) || 0;
      return el('option', { value: it.id }, it.name + ' (' + VanDB.formatStockInUnits(it, rem) + ')');
    }));
    const unitChipsBox = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;' });
    const qtyInp  = el('input', { type: 'number', value: 1, min: 1, style: 'text-align:center;font-size:16px;font-weight:900;margin:0;' });
    const costInp = el('input', { type: 'number', step: 'any', value: 0, style: 'text-align:center;font-weight:900;margin:0;' });
    const costWrap = el('div', {}, [el('label', {}, 'سعر الوحدة'), costInp]);

    const btnSyp = el('button', { type: 'button', className: 'seg-btn active', style: 'height:32px !important;padding:0 10px;font-size:12px !important;' }, '🇸🇾 ليرة سورية');
    const btnUsd = el('button', { type: 'button', className: 'seg-btn', style: 'height:32px !important;padding:0 10px;font-size:12px !important;' }, '🇺🇸 دولار (USD)');
    const btnWh  = el('button', { type: 'button', className: 'seg-btn active' }, '📦 أمانة');
    const btnPu  = el('button', { type: 'button', className: 'seg-btn' }, '💵 كاش');
    const btnCr  = el('button', { type: 'button', className: 'seg-btn' }, '📝 آجل');

    const totBox = el('div', { style: 'margin:10px 0;padding:12px 14px;background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border-radius:12px;border:1.5px solid #7dd3fc;display:flex;justify-content:space-between;align-items:center;font-weight:900;' });
    const srcHint = el('div', { style: 'font-size:12px;margin-bottom:10px;padding:8px 10px;border-radius:10px;font-weight:700;' });

    const updateLiveTotal = () => {
      const q = Math.max(0, Number(qtyInp.value) || 0), c = Math.max(0, Number(costInp.value) || 0), isSyp = currency === 'SYP';
      const totVal = isSyp ? Math.round(q * c) : +(q * c).toFixed(2);
      totBox.innerHTML = '';
      totBox.append(el('span', { style: 'color:#0369a1;' }, source === 'warehouse' ? 'قيمة الأمانة:' : 'إجمالي الفاتورة:'), el('span', { style: 'color:#0f4c5c;font-size:18px;' }, fmt(totVal) + (isSyp ? ' ل.س' : ' USD')));
      if (source === 'warehouse') { srcHint.style.background = '#f0f9ff'; srcHint.style.color = '#0369a1'; srcHint.textContent = '📦 تحميل أمانة: يزيد مخزون السيارة فقط دون أي أثر مالي على الصندوق أو المورد.'; }
      else if (source === 'purchase') { srcHint.style.background = '#fffbeb'; srcHint.style.color = '#b45309'; srcHint.textContent = '💵 شراء نقدي: يزيد مخزون السيارة ويُخصم المبلغ فوراً من الصندوق.'; }
      else { srcHint.style.background = '#fef2f2'; srcHint.style.color = '#b91c1c'; srcHint.textContent = '📝 شراء آجل: يزيد مخزون السيارة ويُرحّل الباقي كذمة للمورد المختار.'; }
    };
    const syncDefCost = () => {
      const it = db.items.find(x => Number(x.id) === Number(itemSel.value));
      if (it) {
        VanDB.normalizeItemUnits(it);
        const u = it.units[selectedUnitIdx] || it.units[0];
        costInp.value = source === 'warehouse' ? 0 : (currency === 'SYP' ? (Number(u.costSyp) || Math.round((Number(u.costUsd) || 0) * rate)) : (Number(u.costUsd) || 0));
      }
      updateLiveTotal();
    };
    const setCurrUI = (cur) => { currency = cur; btnSyp.className = cur === 'SYP' ? 'seg-btn active' : 'seg-btn'; btnUsd.className = cur === 'USD' ? 'seg-btn active' : 'seg-btn'; syncDefCost(); };
    suppSel.onchange = () => { const sp = (db.suppliers || []).find(x => Number(x.id) === Number(suppSel.value)); if (sp && sp.currency) setCurrUI(sp.currency); };
    const setSrcUI = (src) => {
      source = src;
      btnWh.className = src === 'warehouse' ? 'seg-btn active' : 'seg-btn';
      btnPu.className = src === 'purchase'  ? 'seg-btn active-warn' : 'seg-btn';
      btnCr.className = src === 'credit_purchase' ? 'seg-btn active-warn' : 'seg-btn';
      downPayBox.style.display = src === 'credit_purchase' ? 'block' : 'none';
      if (src !== 'credit_purchase') downPayInp.value = '';
      syncDefCost();
    };
    const rebuildUnitChips = () => {
      const it = db.items.find(x => Number(x.id) === Number(itemSel.value));
      unitChipsBox.innerHTML = ''; selectedUnitIdx = 0;
      if (it) {
        VanDB.normalizeItemUnits(it);
        it.units.forEach((u, idx) => {
          unitChipsBox.appendChild(el('button', {
            type: 'button', className: 'chip-btn' + (idx === 0 ? ' active-chip' : ''),
            onClick: () => { selectedUnitIdx = idx; Array.from(unitChipsBox.children).forEach((ch, cIdx) => { ch.className = 'chip-btn' + (cIdx === idx ? ' active-chip' : ''); }); syncDefCost(); }
          }, u.name + (u.factor > 1 ? ' (×' + u.factor + ')' : '')));
        });
      }
      syncDefCost();
    };
    btnSyp.onclick = () => setCurrUI('SYP'); btnUsd.onclick = () => setCurrUI('USD');
    btnWh.onclick  = () => setSrcUI('warehouse'); btnPu.onclick = () => setSrcUI('purchase'); btnCr.onclick = () => setSrcUI('credit_purchase');
    itemSel.onchange = () => { const it_ = db.items.find(x => Number(x.id) === Number(itemSel.value)); if (it_ && it_.currency && Number(suppSel.value) === 1) { currency = it_.currency; btnSyp.className = currency === 'SYP' ? 'seg-btn active' : 'seg-btn'; btnUsd.className = currency === 'USD' ? 'seg-btn active' : 'seg-btn'; } rebuildUnitChips(); }; qtyInp.oninput = updateLiveTotal; costInp.oninput = updateLiveTotal;
    rebuildUnitChips(); setSrcUI(source);
    const quickQtyRow = el('div', { style: 'display:flex;gap:6px;margin-bottom:10px;' }, [1, 5, 10, 20, 50].map(n =>
      el('button', { type: 'button', className: 'btn btn-outline', style: 'flex:1;height:34px;font-size:12.5px;padding:0;', onClick: () => { qtyInp.value = (Number(qtyInp.value) || 0) + n; updateLiveTotal(); } }, '+' + n)
    ));
    const saveBtn = el('button', {
      type: 'button', className: 'btn btn-primary', style: 'width:100%;height:48px;font-size:15px;',
      onClick: () => {
        const itemId = Number(itemSel.value), unitQty = Number(qtyInp.value) || 0, rawCost = Math.max(0, Number(costInp.value) || 0);
        const suppId = Number(suppSel.value) || 1, supp = (db.suppliers || []).find(x => Number(x.id) === suppId);
        if (!itemId || unitQty <= 0) { alert('أدخل كمية صحيحة'); return; }
        
if (source === 'purchase' && rawCost <= 0) { alert('⚠️ أدخل سعر تكلفة الشراء النقدي ليتم خصمه من الصندوق!'); return; }
if (source === 'credit_purchase' && (suppId === 1 || rawCost <= 0)) { alert('⚠️ للشراء الآجل: اختر مورداً محدداً وأدخل سعر التكلفة!'); return; }
        if (source === 'credit_purchase') {
          if (suppId === 1) { alert('⚠️ يرجى اختيار مورد محدد للشراء الآجل (أضف مورداً من الإدارة أولاً)'); return; }
          if (rawCost <= 0) { alert('⚠️ أدخل سعر تكلفة الشراء الآجل!'); return; }
        }
        const it = db.items.find(x => Number(x.id) === itemId); if (!it) return;
        VanDB.normalizeItemUnits(it);
        const u = it.units[selectedUnitIdx] || it.units[0], fac = Number(u.factor) || 1, baseQty = unitQty * fac;
const unitCostUsd = currency === 'SYP' ? +(rawCost / rate).toFixed(6) : rawCost;
const baseNewCostUsd = +(unitCostUsd / fac).toFixed(6);
const curRem = Math.max(0, (sMap.get(itemId) && sMap.get(itemId).remaining) || 0);
if (baseNewCostUsd > 0) {
const oldBaseCost = Number(it.units[0].costUsd || 0);
const avgBaseUsd = curRem > 0 ? +(((curRem * oldBaseCost) + (baseQty * baseNewCostUsd)) / (curRem + baseQty)).toFixed(6) : baseNewCostUsd;
it.units.forEach(unitObj => { const uf = Number(unitObj.factor) || 1; unitObj.costUsd = +(avgBaseUsd * uf).toFixed(4); unitObj.costSyp = Math.round(unitObj.costUsd * rate); });
it.costUsd = it.units[0].costUsd;
}
const isSyp = currency === 'SYP';
const totDisp = isSyp ? Math.round(unitQty * rawCost) : +(unitQty * rawCost).toFixed(2);
const totUsd = +(unitQty * unitCostUsd).toFixed(4);
let paidDisp = 0, remDisp = totDisp, suppDelta = 0;
if (source === 'credit_purchase' && supp) {
paidDisp = Math.max(0, Number(downPayInp.value) || 0);
if (paidDisp > totDisp) { alert('الدفعة المقدمة أكبر من إجمالي قيمة الشراء!'); return; }
remDisp = +(totDisp - paidDisp).toFixed(2);
suppDelta = supp.currency === currency ? remDisp : (supp.currency === 'SYP' ? Math.round(remDisp * rate) : +(remDisp / rate).toFixed(4));
supp.balance = +(Number(supp.balance || 0) + suppDelta).toFixed(supp.currency === 'SYP' ? 0 : 4);
supp.balanceUsd = supp.currency === 'SYP' ? +(supp.balance / rate).toFixed(4) : supp.balance;
}
const moveId = VanDB.nextId(db.moves);
db.moves.push({ id: moveId, date: todayStr(), time: nowTime(), type: 'load', itemId, supplierId: suppId, supplierName: supp ? supp.name : '', supplierId: suppId, supplierName: supp ? supp.name : '', qty: baseQty, unitName: u.name, unitQty, costUsd: baseNewCostUsd, currency, rawCost, totalDisplay: totDisp, totalUsd: totUsd, paidDisplay: paidDisp, suppDelta, source });
if (source === 'purchase' && totDisp > 0) {
db.expenses.push({ id: VanDB.nextId(db.expenses), date: todayStr(), moveId, note: 'شراء: ' + it.name + ' (' + unitQty + ' ' + u.name + ')' + (suppId > 1 && supp ? ' - ' + supp.name : ''), currency, amountUsd: totUsd, amountSyp: isSyp ? totDisp : 0 });
} else if (source === 'credit_purchase' && paidDisp > 0) {
db.expenses.push({ id: VanDB.nextId(db.expenses), date: todayStr(), moveId, note: 'شراء: دفعة مقدمة للمورد ' + (supp ? supp.name : '') + ' (' + it.name + ')', currency, amountUsd: isSyp ? +(paidDisp / rate).toFixed(4) : paidDisp, amountSyp: isSyp ? Math.round(paidDisp) : 0 });
}
VanDB.save(); alert('✔ تمت إضافة (' + unitQty + ' ' + u.name + ') لرصيد السيارة بنجاح!'); renderLoad(source);
}
}, '✔ إضافة لرصيد السيارة');
const formCard = el('div', { className: 'card' }, [
el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;' }, [el('strong', { style: 'font-size:15.5px;color:#0f4c5c;' }, '🚚 تحميل وشراء بضاعة'), el('div', { className: 'seg-group', style: 'width:auto;' }, [btnSyp, btnUsd])]),
el('label', {}, 'نوع العملية (المصدر)'), el('div', { className: 'seg-group', style: 'margin-bottom:8px;' }, [btnWh, btnPu, btnCr]),
el('label', {}, 'المورد / المستودع'), suppSel,
el('label', {}, 'المورد / المستودع'), suppSel,
el('label', {}, '1. اختر المادة'), itemSel,
el('label', {}, '2. اختر الوحدة'), unitChipsBox,
el('div', { className: 'grid-2', style: 'margin-bottom:8px;' }, [el('div', {}, [el('label', {}, 'الكمية'), qtyInp]), costWrap]),
quickQtyRow, srcHint, totBox, downPayBox, saveBtn
]);
const loads = db.moves.filter(m => m.type === 'load').slice(-10).reverse();
const histRows = loads.length ? loads.map(m => {
const it = db.items.find(x => Number(x.id) === Number(m.itemId));
const qtyLabel = m.unitName ? (m.unitQty + ' ' + m.unitName) : ('+' + m.qty);
const srcBadge = m.source === 'credit_purchase' ? 'آجل: ' + (m.supplierName || '') : (m.source === 'purchase' ? 'شراء كاش' : 'أمانة');
const valTxt = m.totalDisplay !== undefined ? (fmt(m.totalDisplay) + (m.currency === 'SYP' ? ' ل.س' : ' USD')) : (fmt(Number(m.qty) * Number(m.costUsd || 0)) + ' USD');
return el('tr', {}, [el('td', {}, [el('strong', {}, it ? it.name : ''), el('div', { style: 'font-size:10.5px;color:#64748b;' }, srcBadge)]), el('td', {}, qtyLabel), el('td', {}, valTxt)]);
}) : [el('tr', {}, el('td', { colSpan: 3, style: 'text-align:center;color:#94a3b8;' }, 'لا توجد حركات تحميل بعد'))];
view.innerHTML = ''; view.append(formCard, el('div', { className: 'card' }, [el('strong', { style: 'font-size:14.5px;color:#0f4c5c;display:block;margin-bottom:8px;' }, '📋 آخر حركات التحميل والشراء'), el('table', {}, [el('thead', {}, el('tr', {}, [el('th', {}, 'المادة / المصدر'), el('th', {}, 'الكمية'), el('th', {}, 'القيمة')])), el('tbody', {}, histRows)])]));
}
  function renderReports(sub = 'stock', initialFilter = 'all') { if (window.__handleAddonReports && window.__handleAddonReports(sub)) return; activeTab = 'reports'; activeTab = 'reports';
    if (typeof topBackBtn !== 'undefined') topBackBtn.style.display = 'inline-flex';
const db = VanDB.load(), rate = Number(db.settings.exchangeRate) || 1;
const tabs = [
{ id: 'stock', label: '📦 شو باقي بالسيارة' },
{ id: 'cash', label: '💰 الصندوق' },
{ id: 'customers', label: '👥 ديون الزبائن' },
{ id: 'profit', label: '📈 الأرباح' },
{ id: 'log', label: '↩️ آخر الحركات' }
];
const nav = el('button', {
      type: 'button',
      className: 'btn btn-outline',
      style: 'width:100%;margin-bottom:10px;background:#fff;border-color:#cbd5e1;color:#0f172a;font-weight:900;',
      onClick: () => switchTab('home')
    }, '🏠 رجوع للشاشة الرئيسية');
    const body = el('div');
if (sub === 'stock') {
let totValUsd = 0;
const rows = Array.from(VanDB.getStockMap().values()).map(v => {
VanDB.normalizeItemUnits(v.item);
const rem = Math.max(0, v.remaining);
const val = rem * Number(v.item.priceUsd || 0);
totValUsd += val;
const stockStr = VanDB.formatStockInUnits(v.item, rem);
const badgeColor = rem > 0 ? 'background:#dcfce7;color:#166534;' : 'background:#fee2e2;color:#991b1b;';
return el('tr', {}, [
el('td', {}, el('strong', {}, v.item.name)),
el('td', {}, el('span', { className: 'badge', style: badgeColor }, rem > 0 ? stockStr : 'نفذت الكمية')),
el('td', {}, fmt(val) + '$')
]);
});
body.appendChild(el('div', { className: 'card' }, [
el('strong', { style: 'font-size:15px;color:#0f4c5c;display:block;margin-bottom:8px;' }, '📦 جرد البضاعة المتبقية بالسيارة الآن'),
el('table', {}, [
el('thead', {}, el('tr', {}, [el('th', {}, 'المادة'), el('th', {}, 'الكمية المتبقية'), el('th', {}, 'القيمة')])),
el('tbody', {}, rows)
]),
el('div', { style: 'margin-top:10px;padding:10px;background:#f0f9ff;border-radius:8px;font-weight:900;color:#0369a1;display:flex;justify-content:space-between;' }, [
el('span', {}, 'إجمالي قيمة البضاعة بالسيارة:'),
el('span', {}, fmt(totValUsd) + '$ (' + fmt(Math.round(totValUsd * rate)) + ' ل.س)')
])
]));
} else if (sub === 'cash') {
      const today = todayStr();
      let sypIn = 0, usdIn = 0, sypPurch = 0, usdPurch = 0, sypExp = 0, usdExp = 0;
      // 1. المبيعات النقدية حسب عملتها الفعلية
      (db.invoices || []).filter(x => x.payMode === 'cash').forEach(x => {
        if (x.currency === 'SYP') sypIn += Number(x.totalDisplay || x.totalSyp || 0);
        else usdIn += Number(x.totalDisplay || x.totalUsd || 0);
      });
      // 2. سندات القبض والدفعات المقدمة والعهدة حسب عملتها الفعلية
      (db.receipts || []).forEach(r => {
        if (r.currency === 'SYP') sypIn += Number(r.amountDisplay || 0);
        else usdIn += Number(r.amountDisplay || 0);
      });
      // 3. المشتريات النقدية والمصاريف والمرتجعات النقدية حسب عملتها الفعلية
      (db.expenses || []).forEach(e => {
        const isPurch = String(e.note || '').startsWith('شراء:');
        if (e.currency === 'SYP') {
          const valSyp = Number(e.amountSyp || Math.round(Number(e.amountUsd || 0) * rate));
          if (isPurch) sypPurch += valSyp;
          else sypExp += valSyp;
        } else {
          const valUsd = Number(e.amountUsd || 0);
          if (isPurch) usdPurch += valUsd;
          else usdExp += valUsd;
        }
      });
      const netSyp = sypIn - (sypPurch + sypExp);
      const netUsd = usdIn - (usdPurch + usdExp);
      const expNote = el('input', { placeholder: 'بيان المصروف (بنزين، غداء، صيانة...)' });
      const expAmt = el('input', { type: 'number', step: 'any', placeholder: 'المبلغ' });
      const expCurr = el('select', {}, [el('option', { value: 'SYP' }, 'ل.س'), el('option', { value: 'USD' }, '$')]);
      const openCashBtn = el('button', {
        type: 'button', className: 'btn btn-outline',
        style: 'height:32px;font-size:11.5px;padding:0 10px;border-color:#0284c7;color:#0369a1;background:#f0f9ff;',
        onClick: () => {
          const curChoice = confirm('اضغط OK لإضافة عهدة بالليرة السورية، أو Cancel للدولار ($)') ? 'SYP' : 'USD';
          const val = Number(prompt('أدخل مبلغ العهدة الافتتاحية (' + (curChoice === 'SYP' ? 'ل.س' : '$') + '):', '0')) || 0;
          if (val <= 0) return;
          db.receipts.push({
            id: VanDB.nextId(db.receipts), date: today, time: nowTime(),
            customerId: 0, customerName: 'عهدة افتتاحية للصندوق', currency: curChoice, rate,
            amountDisplay: val, amountUsd: curChoice === 'SYP' ? +(val / rate).toFixed(4) : val,
            note: 'عهدة افتتاحية'
          });
          VanDB.save(); renderReports('cash');
        }
      }, '➕ عهدة افتتاحية');
      body.append(
        el('div', { className: 'card' }, [
          el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;' }, [
            el('strong', { style: 'font-size:14.5px;color:#0f4c5c;' }, '💰 رصيد الصندوق الفعلي'),
            openCashBtn
          ]),
          el('div', { className: 'grid-2' }, [
            el('div', { style: 'background:' + (netSyp < 0 ? '#fef2f2;border:1.5px solid #fca5a5;' : '#f0fdf4;border:1.5px solid #86efac;') + 'padding:10px;border-radius:10px;' }, [
              el('div', { style: 'font-size:12px;color:#166534;font-weight:800;' }, '🇸🇾 صندوق الليرة'),
              el('strong', { style: 'font-size:17px;color:' + (netSyp < 0 ? '#dc2626;' : '#15803d;') + 'display:block;margin-top:3px;direction:ltr;text-align:right;' }, fmt(netSyp) + ' ل.س'),
              el('div', { style: 'font-size:10.5px;color:#475569;margin-top:4px;' }, 'وارد: ' + fmt(sypIn) + ' | شراء: ' + fmt(sypPurch) + ' | مصروف: ' + fmt(sypExp))
            ]),
            el('div', { style: 'background:' + (netUsd < 0 ? '#fef2f2;border:1.5px solid #fca5a5;' : '#eff6ff;border:1.5px solid #93c5fd;') + 'padding:10px;border-radius:10px;' }, [
              el('div', { style: 'font-size:12px;color:#1e40af;font-weight:800;' }, '🇺🇸 صندوق الدولار'),
              el('strong', { style: 'font-size:17px;color:' + (netUsd < 0 ? '#dc2626;' : '#1d4ed8;') + 'display:block;margin-top:3px;direction:ltr;text-align:right;' }, fmt(netUsd) + ' $'),
              el('div', { style: 'font-size:10.5px;color:#475569;margin-top:4px;' }, 'وارد: ' + fmt(usdIn) + ' | شراء: ' + fmt(usdPurch) + ' | مصروف: ' + fmt(usdExp))
            ])
          ])
        ]),
        el('div', { className: 'card' }, [
          el('strong', { style: 'font-size:14px;color:#b45309;display:block;margin-bottom:6px;' }, '💸 تسجيل مصروف جولة (بنزين / طعام)'),
          expNote,
          el('div', { className: 'grid-2' }, [expAmt, expCurr]),
          el('button', {
            type: 'button', className: 'btn btn-warn', style: 'width:100%;',
            onClick: () => {
              const a = Number(expAmt.value) || 0;
              if (!expNote.value.trim() || a <= 0) { alert('أدخل البيان والمبلغ'); return; }
              db.expenses.push({
                id: VanDB.nextId(db.expenses), date: today, note: expNote.value.trim(), currency: expCurr.value,
                amountUsd: expCurr.value === 'USD' ? a : +(a / rate).toFixed(4),
                amountSyp: expCurr.value === 'SYP' ? Math.round(a) : 0
              });
              VanDB.save(); alert('✔ تم تسجيل المصروف'); renderReports('cash');
            }
          }, '➕ حفظ المصروف')
        ])      );
    } else if (sub === 'customers' || sub === 'rec_voucher') {
const isRecVoucher = (sub === 'rec_voucher');
const _c1 = (db.customers || []).find(x => Number(x.id) > 1); let rCurr = (_c1 && _c1.currency) || 'SYP';
const bSyp = el('button', { type: 'button', className: 'seg-btn' + (rCurr === 'SYP' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;' }, '🇸🇾 ليرة سورية');
const bUsd = el('button', { type: 'button', className: 'seg-btn' + (rCurr === 'USD' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;' }, '🇺🇸 دولار (USD)');
const creditCusts = (db.customers || []).filter(c => Number(c.id) > 1);
const custSel = el('select', { style: 'margin-bottom:8px;' }, creditCusts.length ? creditCusts.map(c => {
  const bal = Number(c.balance !== undefined ? c.balance : c.balanceUsd);
  return el('option', { value: c.id }, c.name + ' (الذمة: ' + fmt(bal) + (c.currency === 'SYP' ? ' ل.س' : ' USD') + ')');
}) : [el('option', { value: '' }, '-- أضف زبوناً أولاً --')]);
const recAmt = el('input', { type: 'number', step: 'any', placeholder: 'المبلغ المقبوض من الزبون...', style: 'text-align:center;font-size:16px;font-weight:900;margin-bottom:8px;' });
const fxRateInp = el('input', { type: 'number', step: 'any', value: rate, style: 'text-align:center;font-weight:900;height:36px !important;margin:0;' });
const fxResLbl = el('strong', { style: 'color:#0369a1;font-size:14px;' }, '0');
const fxBox = el('div', { style: 'display:none;background:#f0f9ff;border:1.5px solid #7dd3fc;border-radius:10px;padding:8px 10px;margin-bottom:10px;' }, [
  el('div', { style: 'font-size:11.5px;color:#0369a1;font-weight:800;margin-bottom:6px;' }, '🔄 تحويل العملة (عملة الدفع تختلف عن عملة حساب الزبون):'),
  el('div', { className: 'grid-2', style: 'align-items:center;' }, [
    el('div', {}, [el('label', { style: 'font-size:11px;' }, 'سعر الصرف للسند'), fxRateInp]),
    el('div', { style: 'text-align:center;' }, [el('div', { style: 'font-size:11px;color:#475569;' }, 'يُنزّل من ذمة الزبون:'), fxResLbl])
  ])
]);
const calcCustDelta = () => {
  const cust = db.customers.find(x => Number(x.id) === Number(custSel.value));
  const a = Math.max(0, Number(recAmt.value) || 0), rUsed = Math.max(1, Number(fxRateInp.value) || rate);
  if (!cust || cust.currency === rCurr) { fxBox.style.display = 'none'; return a; }
  fxBox.style.display = 'block';
  const d = cust.currency === 'SYP' ? Math.round(a * rUsed) : +(a / rUsed).toFixed(4);
  fxResLbl.textContent = fmt(d) + (cust.currency === 'SYP' ? ' ل.س' : ' USD');
  return d;
};
const setRCurr = (cur) => { rCurr = cur; bSyp.className = cur === 'SYP' ? 'seg-btn active' : 'seg-btn'; bUsd.className = cur === 'USD' ? 'seg-btn active' : 'seg-btn'; calcCustDelta(); };
bSyp.onclick = () => setRCurr('SYP'); bUsd.onclick = () => setRCurr('USD');
custSel.onchange = () => { const cu = db.customers.find(x => Number(x.id) === Number(custSel.value)); if (cu && cu.currency) setRCurr(cu.currency); else calcCustDelta(); };
recAmt.oninput = calcCustDelta; fxRateInp.oninput = calcCustDelta;

const saveRec = (afterMode) => {
  const a = Number(recAmt.value) || 0; if (a <= 0) { alert('أدخل مبلغاً صحيحاً'); return; }
  const cust = db.customers.find(x => Number(x.id) === Number(custSel.value)); if (!cust) return;
  const rUsed = Math.max(1, Number(fxRateInp.value) || rate);
  const usd = rCurr === 'SYP' ? +(a / rUsed).toFixed(4) : a;
  const d = calcCustDelta();
  cust.balance = +(Number(cust.balance || 0) - d).toFixed(cust.currency === 'SYP' ? 0 : 4);
  cust.balanceUsd = cust.currency === 'SYP' ? +(cust.balance / rate).toFixed(4) : cust.balance;
  const recObj = { id: VanDB.nextId(db.receipts), date: todayStr(), time: nowTime(), customerId: cust.id, customerName: cust.name, currency: rCurr, rate: rUsed, amountDisplay: a, amountUsd: usd, accDelta: d, accountCurrency: cust.currency, balanceAfter: cust.balance, note: 'سند قبض مباشر' };
  db.receipts.push(recObj); VanDB.save();
  if (afterMode === 'print' && window.VanHW) VanHW.printReceiptXprinter(recObj, db.settings);
  else if (afterMode === 'wa' && window.VanHW) VanHW.sendReceiptWhatsApp(recObj, cust, db.settings);
  else alert('✔ تم تسجيل سند القبض وتنزيله من حساب الزبون!');
  renderReports(isRecVoucher ? 'rec_voucher' : 'customers');
};
const rows = creditCusts.map(c => {
  const bal = Number(c.balance !== undefined ? c.balance : c.balanceUsd), sym = c.currency === 'SYP' ? ' ل.س' : ' USD';
  return el('tr', {}, [el('td', {}, el('strong', {}, c.name)), el('td', { style: 'font-weight:900;color:' + (bal > 0 ? '#dc2626' : (bal < 0 ? '#0284c7' : '#16a34a')) }, (bal < 0 ? 'له رصيد: ' + fmt(Math.abs(bal)) : (bal > 0 ? 'عليه: ' + fmt(bal) : '0 (خالص)')) + sym)]);
});
if (isRecVoucher) body.append(el('div', { className: 'card' }, [
    el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;' }, [el('strong', { style: 'font-size:15px;color:#0f4c5c;' }, '💵 سند قبض من زبون'), el('div', { className: 'seg-group', style: 'width:auto;' }, [bSyp, bUsd])]),
    el('label', {}, 'الزبون'), custSel, el('label', {}, 'المبلغ المقبوض'), recAmt, fxBox,
    el('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
      el('div', { className: 'grid-2' }, [el('button', { type: 'button', className: 'btn btn-success', onClick: () => saveRec('print') }, '🖨️ حفظ وطباعة'), el('button', { type: 'button', className: 'btn', style: 'background:#128c7e;color:#fff;', onClick: () => saveRec('wa') }, '💬 حفظ وإرسال واتس')]),
      el('div', { className: 'grid-2' }, [el('button', { type: 'button', className: 'btn btn-primary', onClick: () => saveRec('save') }, '💾 حفظ السند'), el('button', { type: 'button', className: 'btn btn-dark', onClick: () => { const last = db.receipts[db.receipts.length - 1]; if (!last) { alert('لا يوجد سند محفوظ للطباعة'); return; } if (window.VanHW) VanHW.printReceiptXprinter(last, db.settings); } }, '🖨️ طباعة')]),
      el('button', { type: 'button', className: 'btn btn-outline', style: 'width:100%;', onClick: () => { recAmt.value = ''; calcCustDelta(); recAmt.focus(); } }, '➕ سند جديد')
    ])
  ]));
  body.append(el('div', { className: 'card' }, [el('strong', { style: 'font-size:14.5px;color:#0f4c5c;display:block;margin-bottom:8px;' }, '👥 كشف ديون الزبائن'), el('table', {}, [el('thead', {}, el('tr', {}, [el('th', {}, 'الزبون'), el('th', {}, 'الرصيد المتبقي عليه')])), el('tbody', {}, rows)])])
);
} else if (sub === 'suppliers' || sub === 'pay_voucher') {
const isPayVoucher = (sub === 'pay_voucher');
const supps = (db.suppliers || []).filter(s => Number(s.id) > 1);
let pCurr = (supps[0] && supps[0].currency) || 'SYP';
const bPSyp = el('button', { type: 'button', className: 'seg-btn' + (pCurr === 'SYP' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;' }, '🇸🇾 ليرة سورية');
const bPUsd = el('button', { type: 'button', className: 'seg-btn' + (pCurr === 'USD' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;' }, '🇺🇸 دولار (USD)');
const suppSel = el('select', { style: 'margin-bottom:8px;' }, supps.length ? supps.map(s => el('option', { value: s.id }, s.name + ' (له: ' + fmt(s.balance || 0) + (s.currency === 'SYP' ? ' ل.س' : ' USD') + ')')) : [el('option', { value: '' }, '-- أضف مورداً من الإدارة أولاً --')]);
const payAmt = el('input', { type: 'number', step: 'any', placeholder: 'المبلغ المدفوع للمورد...', style: 'text-align:center;font-size:16px;font-weight:900;margin-bottom:8px;' });
const pFxRateInp = el('input', { type: 'number', step: 'any', value: rate, style: 'text-align:center;font-weight:900;height:36px !important;margin:0;' });
const pFxResLbl = el('strong', { style: 'color:#b45309;font-size:14px;' }, '0');
const pFxBox = el('div', { style: 'display:none;background:#fffbeb;border:1.5px solid #fcd34d;border-radius:10px;padding:8px 10px;margin-bottom:10px;' }, [
  el('div', { style: 'font-size:11.5px;color:#b45309;font-weight:800;margin-bottom:6px;' }, '🔄 تحويل العملة (عملة الدفع تختلف عن عملة حساب المورد):'),
  el('div', { className: 'grid-2', style: 'align-items:center;' }, [
    el('div', {}, [el('label', { style: 'font-size:11px;' }, 'سعر الصرف للسند'), pFxRateInp]),
    el('div', { style: 'text-align:center;' }, [el('div', { style: 'font-size:11px;color:#475569;' }, 'يُنزّل من ذمة المورد:'), pFxResLbl])
  ])
]);
const calcSuppDelta = () => {
  const supp = supps.find(x => Number(x.id) === Number(suppSel.value));
  const a = Math.max(0, Number(payAmt.value) || 0), rUsed = Math.max(1, Number(pFxRateInp.value) || rate);
  if (!supp || supp.currency === pCurr) { pFxBox.style.display = 'none'; return a; }
  pFxBox.style.display = 'block';
  const d = supp.currency === 'SYP' ? Math.round(a * rUsed) : +(a / rUsed).toFixed(4);
  pFxResLbl.textContent = fmt(d) + (supp.currency === 'SYP' ? ' ل.س' : ' USD');
  return d;
};
const setPCurr = (cur) => { pCurr = cur; bPSyp.className = cur === 'SYP' ? 'seg-btn active' : 'seg-btn'; bPUsd.className = cur === 'USD' ? 'seg-btn active' : 'seg-btn'; calcSuppDelta(); };
bPSyp.onclick = () => setPCurr('SYP'); bPUsd.onclick = () => setPCurr('USD');
suppSel.onchange = () => { const sp = supps.find(x => Number(x.id) === Number(suppSel.value)); if (sp && sp.currency) setPCurr(sp.currency); else calcSuppDelta(); };
payAmt.oninput = calcSuppDelta; pFxRateInp.oninput = calcSuppDelta;

const savePay = (afterMode) => {
  const a = Number(payAmt.value) || 0; if (a <= 0) { alert('أدخل مبلغاً صحيحاً'); return; }
  const supp = supps.find(x => Number(x.id) === Number(suppSel.value)); if (!supp) { alert('اختر مورداً محدداً'); return; }
  const rUsed = Math.max(1, Number(pFxRateInp.value) || rate);
  const isSyp = pCurr === 'SYP', usd = isSyp ? +(a / rUsed).toFixed(4) : a;
  const d = calcSuppDelta();
  supp.balance = +(Number(supp.balance || 0) - d).toFixed(supp.currency === 'SYP' ? 0 : 4);
  supp.balanceUsd = supp.currency === 'SYP' ? +(supp.balance / rate).toFixed(4) : supp.balance;
const payId = VanDB.nextId(db.payments);
const payObj = { id: payId, date: todayStr(), time: nowTime(), voucherType: 'payment', supplierId: supp.id, supplierName: supp.name, currency: pCurr, rate: rUsed, amountDisplay: a, amountUsd: usd, accDelta: d, accountCurrency: supp.currency, balanceAfter: supp.balance };
db.payments.push(payObj);
db.expenses.push({ id: VanDB.nextId(db.expenses), date: todayStr(), payId, note: 'سند دفع للمورد #' + payId + ': ' + supp.name, currency: pCurr, amountUsd: usd, amountSyp: isSyp ? Math.round(a) : 0 });
VanDB.save();
if (afterMode === 'print' && window.VanHW) VanHW.printReceiptXprinter(payObj, db.settings);
else if (afterMode === 'wa' && window.VanHW) VanHW.sendReceiptWhatsApp(payObj, supp, db.settings);
else alert('✔ تم تسجيل سند الدفع وخصمه من الصندوق ومن ذمة المورد!');
renderReports(isPayVoucher ? 'pay_voucher' : 'suppliers');
};
const rows = supps.map(s => {
const bal = Number(s.balance || 0), sym = s.currency === 'SYP' ? ' ل.س' : ' USD';
return el('tr', {}, [el('td', {}, el('strong', {}, s.name)), el('td', { style: 'font-weight:900;color:' + (bal > 0 ? '#dc2626' : (bal < 0 ? '#0284c7' : '#16a34a')) }, (bal < 0 ? 'له رصيد: ' + fmt(Math.abs(bal)) : (bal > 0 ? 'عليه: ' + fmt(bal) : '0 (خالص)')) + sym)]);
});
if (isPayVoucher) body.append(el('div', { className: 'card' }, [
  el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;' }, [el('strong', { style: 'font-size:15px;color:#0f4c5c;' }, '💸 سند دفع لمورد'), el('div', { className: 'seg-group', style: 'width:auto;' }, [bPSyp, bPUsd])]),
  el('label', {}, 'المورد'), suppSel, el('label', {}, 'المبلغ المدفوع من الصندوق'), payAmt, pFxBox,
  el('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
    el('div', { className: 'grid-2' }, [el('button', { type: 'button', className: 'btn btn-success', onClick: () => savePay('print') }, '🖨️ حفظ وطباعة'), el('button', { type: 'button', className: 'btn', style: 'background:#128c7e;color:#fff;', onClick: () => savePay('wa') }, '💬 حفظ وإرسال واتس')]),
    el('div', { className: 'grid-2' }, [el('button', { type: 'button', className: 'btn btn-warn', onClick: () => savePay('save') }, '💾 حفظ السند'), el('button', { type: 'button', className: 'btn btn-dark', onClick: () => { const last = db.payments[db.payments.length - 1]; if (!last) { alert('لا يوجد سند محفوظ للطباعة'); return; } if (window.VanHW) VanHW.printReceiptXprinter(last, db.settings); } }, '🖨️ طباعة')]),
    el('button', { type: 'button', className: 'btn btn-outline', style: 'width:100%;', onClick: () => { payAmt.value = ''; calcSuppDelta(); payAmt.focus(); } }, '➕ سند جديد')
  ])
]));
body.append(el('div', { className: 'card' }, [el('strong', { style: 'font-size:14.5px;color:#0f4c5c;display:block;margin-bottom:8px;' }, '🏭 كشف ديون الموردين (المستحقات لهم)'), el('table', {}, [el('thead', {}, el('tr', {}, [el('th', {}, 'المورد'), el('th', {}, 'المتبقي له بذمتنا')])), el('tbody', {}, rows)])]));
} else if (sub === 'profit') {
      const toIsoLocal = (d) => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
      const f1 = el('input', { type: 'date', value: todayStr() });
      const f2 = el('input', { type: 'date', value: todayStr() });
      const resBox = el('div');
      let activeRange = 'today';
      const rangeBar = el('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;' });
      const ranges = [
        { id: 'today', label: '📅 اليوم' },
        { id: 'yesterday', label: '⏮️ أمس' },
        { id: 'week', label: '🗓️ آخر 7 أيام' },
        { id: 'month', label: '📆 هذا الشهر' }
      ];
      const renderRangeBtns = () => {
        rangeBar.innerHTML = '';
        ranges.forEach(r => {
          const isAct = activeRange === r.id;
          rangeBar.appendChild(el('button', {
            type: 'button',
            style: 'flex:1;min-width:72px;border:1.5px solid ' + (isAct ? '#0f4c5c' : '#cbd5e1') + ';background:' + (isAct ? '#0f4c5c' : '#fff') + ';color:' + (isAct ? '#fff' : '#334155') + ';border-radius:8px;padding:6px 4px;font-size:12px;font-weight:900;cursor:pointer;',
            onClick: () => {
              activeRange = r.id;
              const now = new Date();
              if (r.id === 'today') {
                f1.value = toIsoLocal(now); f2.value = toIsoLocal(now);
              } else if (r.id === 'yesterday') {
                const y = new Date(now); y.setDate(now.getDate() - 1);
                f1.value = toIsoLocal(y); f2.value = toIsoLocal(y);
              } else if (r.id === 'week') {
                const w = new Date(now); w.setDate(now.getDate() - 6);
                f1.value = toIsoLocal(w); f2.value = toIsoLocal(now);
              } else if (r.id === 'month') {
                const m = new Date(now.getFullYear(), now.getMonth(), 1);
                f1.value = toIsoLocal(m); f2.value = toIsoLocal(now);
              }
              renderRangeBtns();
              calc();
            }
          }, r.label));
        });
      };
      const calc = () => {
        const list = (db.invoices || []).filter(x => x.date >= f1.value && x.date <= f2.value);
        const retList = (db.returns || []).filter(x => x.date >= f1.value && x.date <= f2.value);
        const expList = (db.expenses || []).filter(x => x.date >= f1.value && x.date <= f2.value && !String(x.note || '').startsWith('شراء:'));
        // 1. حسابات الليرة السورية (SYP)
        const sypInvs = list.filter(x => x.currency === 'SYP');
        const sypRets = retList.filter(x => x.currency === 'SYP');
        const sypSales = Math.max(0,
          sypInvs.reduce((a, b) => a + Number(b.totalDisplay || b.totalSyp || 0), 0) -
          sypRets.reduce((a, b) => a + Number(b.totalDisplay || b.totalSyp || 0), 0)
        );
        const sypCosts = Math.max(0,
          sypInvs.reduce((a, b) => a + Math.round(Number(b.totalCostUsd || 0) * (Number(b.rate) || rate)), 0) -
          sypRets.reduce((a, b) => a + Math.round(Number(b.totalCostUsd || 0) * (Number(b.rate) || rate)), 0)
        );
        const sypExps = expList.filter(e => e.currency === 'SYP')
          .reduce((a, b) => a + Number(b.amountSyp || Math.round(Number(b.amountUsd || 0) * rate)), 0);
        const netSyp = sypSales - sypCosts - sypExps;
        // 2. حسابات الدولار الأمريكي (USD)
        const usdInvs = list.filter(x => x.currency !== 'SYP');
        const usdRets = retList.filter(x => x.currency !== 'SYP');
        const usdSales = Math.max(0,
          usdInvs.reduce((a, b) => a + Number(b.totalDisplay || b.totalUsd || 0), 0) -
          usdRets.reduce((a, b) => a + Number(b.totalDisplay || b.totalUsd || 0), 0)
        );
        const usdCosts = Math.max(0,
          usdInvs.reduce((a, b) => a + Number(b.totalCostUsd || 0), 0) -
          usdRets.reduce((a, b) => a + Number(b.totalCostUsd || 0), 0)
        );
        const usdExps = expList.filter(e => e.currency !== 'SYP')
          .reduce((a, b) => a + Number(b.amountUsd || 0), 0);
        const netUsd = +(usdSales - usdCosts - usdExps).toFixed(2);
        resBox.innerHTML = '';
        resBox.append(
          el('div', { style: 'background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:10px;margin-bottom:10px;' }, [
            el('strong', { style: 'font-size:14px;color:#166534;display:block;margin-bottom:6px;' }, '🇸🇾 أرباح ومبيعات الليرة السورية (SYP)'),
            el('table', { style: 'background:#fff;border-radius:8px;overflow:hidden;' }, el('tbody', {}, [
              el('tr', {}, [el('td', {}, 'صافي مبيعات الليرة'), el('td', { style: 'font-weight:900;' }, fmt(Math.round(sypSales)) + ' ل.س')]),
              el('tr', {}, [el('td', {}, 'تكلفة البضاعة المباعة'), el('td', { style: 'font-weight:900;' }, fmt(Math.round(sypCosts)) + ' ل.س')]),
              el('tr', {}, [el('td', {}, 'مصاريف الليرة'), el('td', { style: 'font-weight:900;color:#d97706;' }, fmt(Math.round(sypExps)) + ' ل.س')]),
              el('tr', { style: 'background:#dcfce7;' }, [
                el('td', { style: 'font-weight:900;' }, 'صافي ربح الليرة'),
                el('td', { style: 'font-weight:900;font-size:16px;direction:ltr;text-align:right;color:' + (netSyp < 0 ? '#dc2626;' : '#15803d;') }, fmt(Math.round(netSyp)) + ' ل.س')
              ])
            ]))
          ]),
          el('div', { style: 'background:#eff6ff;border:1.5px solid #93c5fd;border-radius:12px;padding:10px;' }, [
            el('strong', { style: 'font-size:14px;color:#1e40af;display:block;margin-bottom:6px;' }, '🇺🇸 أرباح ومبيعات الدولار ($)'),
            el('table', { style: 'background:#fff;border-radius:8px;overflow:hidden;' }, el('tbody', {}, [
              el('tr', {}, [el('td', {}, 'صافي مبيعات الدولار'), el('td', { style: 'font-weight:900;' }, fmt(+usdSales.toFixed(2)) + ' $')]),
              el('tr', {}, [el('td', {}, 'تكلفة البضاعة المباعة'), el('td', { style: 'font-weight:900;' }, fmt(+usdCosts.toFixed(2)) + ' $')]),
              el('tr', {}, [el('td', {}, 'مصاريف الدولار'), el('td', { style: 'font-weight:900;color:#d97706;' }, fmt(+usdExps.toFixed(2)) + ' $')]),
              el('tr', { style: 'background:#dbeafe;' }, [
                el('td', { style: 'font-weight:900;' }, 'صافي ربح الدولار'),
                el('td', { style: 'font-weight:900;font-size:16px;direction:ltr;text-align:right;color:' + (netUsd < 0 ? '#dc2626;' : '#1d4ed8;') }, fmt(netUsd) + ' $')
              ])
            ]))
          ])
        );
      };
      f1.onchange = () => { activeRange = 'custom'; renderRangeBtns(); calc(); }; f2.onchange = () => { activeRange = 'custom'; renderRangeBtns(); calc(); }; renderRangeBtns(); calc();
      body.appendChild(el('div', { className: 'card' }, [
        el('strong', { style: 'font-size:15px;color:#0f4c5c;display:block;margin-bottom:8px;' }, '📈 تقرير الأرباح والمبيعات حسب العملة'),
        rangeBar,
        el('div', { className: 'grid-2' }, [el('div', {}, [el('label', {}, 'من تاريخ'), f1]), el('div', {}, [el('label', {}, 'إلى تاريخ'), f2])]),
        resBox
      ]));
    } else if (sub === 'log') {
      let logFilter = initialFilter || 'all';
      const filterBar = el('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px;' });
      const logTableBody = el('tbody');
      const filterTypes = [
        { id: 'all', label: 'الكل' },
        { id: 'inv', label: '🧾 المبيعات' },
        { id: 'ret', label: '🔄 المرتجعات' },
        { id: 'rec', label: '💵 القبض' },
        { id: 'load', label: '🚚 التحميل' },
        { id: 'cash_ops', label: '💸 المصاريف والعهدة' }
      ];
      const events = [];
      (db.invoices || []).forEach(inv => events.push({
        kind: 'inv', id: Number(inv.id),
        title: '🧾 فاتورة #' + inv.id + ' (' + inv.customerName + ') — ' + fmt(inv.totalDisplay) + (inv.currency === 'SYP' ? ' ل.س' : ' $'),
        raw: inv
      }));
      (db.returns || []).forEach(ret => events.push({
        kind: 'ret', id: Number(ret.id),
        title: '🔄 مرتجع #' + ret.id + ' (' + ret.customerName + ') — ' + fmt(ret.totalDisplay) + (ret.currency === 'SYP' ? ' ل.س' : ' $'),
        raw: ret
      }));
      (db.moves || []).filter(m => m.type === 'load').forEach(m => {
        const it = db.items.find(x => Number(x.id) === Number(m.itemId));
        const qTxt = m.unitName ? (m.unitQty + ' ' + m.unitName) : ('+' + m.qty);
        events.push({
          kind: 'load', id: Number(m.id),
          title: '🚚 تحميل: ' + (it ? it.name : '') + ' (' + qTxt + ')',
          raw: m
        });
      });
      (db.receipts || []).filter(r => !r.invoiceId && Number(r.customerId) !== 0 && r.note !== 'عهدة افتتاحية').forEach(r => events.push({
        kind: 'rec', id: Number(r.id),
        title: '💵 سند قبض #' + r.id + ' (' + r.customerName + ') — ' + fmt(r.amountDisplay) + (r.currency === 'SYP' ? ' ل.س' : ' $'),
        raw: r
      }));
      (db.receipts || []).filter(r => Number(r.customerId) === 0 || r.note === 'عهدة افتتاحية').forEach(r => events.push({
        kind: 'cash_ops', subKind: 'opening', id: Number(r.id),
        title: '➕ عهدة افتتاحية #' + r.id + ' — ' + fmt(r.amountDisplay) + (r.currency === 'SYP' ? ' ل.س' : ' $'),
        raw: r
      }));
      (db.expenses || []).filter(e => !String(e.note || '').startsWith('شراء:')).forEach(e => {
        const valTxt = e.currency === 'SYP' ? fmt(e.amountSyp) + ' ل.س' : fmt(e.amountUsd) + ' $';
        events.push({
          kind: 'cash_ops', subKind: 'exp', id: Number(e.id),
          title: '💸 مصروف (' + e.note + ') — ' + valTxt,
          raw: e
        });
      });

      const renderFilteredLog = () => {
        filterBar.innerHTML = '';
        filterTypes.forEach(ft => {
          const isAct = logFilter === ft.id;
          filterBar.appendChild(el('button', {
            type: 'button',
            style: 'border:1.5px solid ' + (isAct ? '#0f4c5c' : '#cbd5e1') + ';background:' + (isAct ? '#0f4c5c' : '#fff') + ';color:' + (isAct ? '#fff' : '#334155') + ';border-radius:8px;padding:5px 10px;font-size:12px;font-weight:900;cursor:pointer;',
            onClick: () => { logFilter = ft.id; renderFilteredLog(); }
          }, ft.label));
        });
        const filtered = logFilter === 'all' ? events : events.filter(e => e.kind === logFilter);
        const lastEvents = filtered.slice(-25).reverse();
        logTableBody.innerHTML = '';
        if (!lastEvents.length) {
          logTableBody.appendChild(el('tr', {}, el('td', { colSpan: 2, style: 'text-align:center;color:#94a3b8;padding:14px;' }, 'لا توجد حركات مسجلة في هذا القسم')));
          return;
        }
        lastEvents.forEach((ev, idx) => {
          const isTop = idx === 0;
          const btnsBox = el('div', { style: 'display:flex;gap:4px;justify-content:flex-end;align-items:center;' });
          if (ev.kind === 'inv' || ev.kind === 'ret') {
            const docObj = ev.kind === 'ret' ? Object.assign({ payMode: 'return' }, ev.raw) : ev.raw;
            const custObj = db.customers.find(x => Number(x.id) === Number(docObj.customerId));
            btnsBox.append(
              el('button', {
                type: 'button', title: 'إعادة طباعة',
                style: 'border:none;background:#e0f2fe;color:#0369a1;border-radius:6px;padding:4px 8px;font-weight:900;cursor:pointer;',
                onClick: () => VanHW.printInvoiceXprinter(docObj, db.settings)
              }, '🖨️'),
              el('button', {
                type: 'button', title: 'إرسال واتساب',
                style: 'border:none;background:#ccfbf1;color:#0f766e;border-radius:6px;padding:4px 8px;font-weight:900;cursor:pointer;',
                onClick: () => { if (VanHW.sendInvoiceWhatsApp) VanHW.sendInvoiceWhatsApp(docObj, custObj, db.settings); }
              }, '💬')
            );
          } else if (ev.kind === 'cash_ops') {
                  if (ev.subKind === 'opening') {
                    db.receipts = db.receipts.filter(x => Number(x.id) !== ev.id);
                  } else {
                    db.expenses = db.expenses.filter(x => Number(x.id) !== ev.id);
                  }
                } else if (ev.kind === 'rec') {
            const custObj = db.customers.find(x => Number(x.id) === Number(ev.raw.customerId));
            btnsBox.append(
              el('button', {
                type: 'button', title: 'إعادة طباعة السند',
                style: 'border:none;background:#e0f2fe;color:#0369a1;border-radius:6px;padding:4px 8px;font-weight:900;cursor:pointer;',
                onClick: () => { if (VanHW.printReceiptXprinter) VanHW.printReceiptXprinter(ev.raw, db.settings); }
              }, '🖨️'),
              el('button', {
                type: 'button', title: 'إرسال واتساب',
                style: 'border:none;background:#ccfbf1;color:#0f766e;border-radius:6px;padding:4px 8px;font-weight:900;cursor:pointer;',
                onClick: () => { if (VanHW.sendReceiptWhatsApp) VanHW.sendReceiptWhatsApp(ev.raw, custObj, db.settings); }
              }, '💬')
            );
          }
          if (ev.kind !== 'cash_ops') {
            btnsBox.append(el('button', {
              type: 'button', title: 'تعديل الحركة بأمان',
              style: 'border:none;background:#fef3c7;color:#b45309;border-radius:8px;padding:5px 8px;font-weight:900;cursor:pointer;',
              onClick: () => { if (window.openSafeEditFromLog) window.openSafeEditFromLog(ev.kind, ev.raw); }
            }, '✏️'));
          }
          if (isTop) {
            btnsBox.append(el('button', {
              type: 'button',
              style: 'border:none;background:#fee2e2;color:#b91c1c;border-radius:8px;padding:5px 10px;font-weight:900;cursor:pointer;',
              onClick: () => {
                if (!confirm('هل تريد التراجع وإلغاء: ' + ev.title + '؟')) return;
                if (ev.kind === 'inv') {
                  db.invoices = db.invoices.filter(x => Number(x.id) !== ev.id);
                  db.moves = db.moves.filter(m => !(m.type === 'sale' && Number(m.refId) === ev.id));
                  if (ev.raw.payMode === 'credit') {
                    const cust = db.customers.find(c => Number(c.id) === Number(ev.raw.customerId));
                    if (cust) cust.balanceUsd = Math.max(0, +(Number(cust.balanceUsd || 0) - Number(ev.raw.remainingUsd || 0)).toFixed(4));
                    db.receipts = db.receipts.filter(r => Number(r.invoiceId) !== ev.id);
                  }
                } else if (ev.kind === 'load') {
                  const curRem = (VanDB.getStockMap().get(Number(ev.raw.itemId)) && VanDB.getStockMap().get(Number(ev.raw.itemId)).remaining) || 0;
                  if (curRem < Number(ev.raw.qty)) { alert('لا يمكن التراجع لأن جزءاً من البضاعة تم بيعه!'); return; }
                  db.moves = db.moves.filter(x => Number(x.id) !== ev.id);
                  if (ev.raw.source === 'purchase') {
                    const expAmt = Number(ev.raw.qty) * Number(ev.raw.costUsd || 0);
                    const eIdx = db.expenses.findIndex(e => e.date === ev.raw.date && Math.abs(Number(e.amountUsd) - expAmt) < 0.01);
                    if (eIdx >= 0) db.expenses.splice(eIdx, 1);
                  }
                } else if (ev.kind === 'ret') {
                  const sMapNow = VanDB.getStockMap();
                  for (const it of (ev.raw.items || [])) {
                    const remNow = (sMapNow.get(Number(it.itemId)) && sMapNow.get(Number(it.itemId)).remaining) || 0;
                    if (remNow < Number(it.baseQty || it.qty)) { alert('لا يمكن إلغاء المرتجع لأن البضاعة المُرجعة تم بيعها!'); return; }
                  }
                  db.returns = (db.returns || []).filter(x => Number(x.id) !== ev.id);
                  db.moves = db.moves.filter(m => !(m.type === 'return' && Number(m.refId) === ev.id));
                  if (ev.raw.retKind === 'cash') {
                    const eIdx = db.expenses.findIndex(e => e.date === ev.raw.date && Math.abs(Number(e.amountUsd) - Number(ev.raw.totalUsd)) < 0.01);
                    if (eIdx >= 0) db.expenses.splice(eIdx, 1);
                  } else {
                    const cust = db.customers.find(c => Number(c.id) === Number(ev.raw.customerId));
                    if (cust) cust.balanceUsd = +(Number(cust.balanceUsd || 0) + Number(ev.raw.totalUsd || 0)).toFixed(4);
                  }
                } else if (ev.kind === 'rec') {
                  db.receipts = db.receipts.filter(x => Number(x.id) !== ev.id);
                  const cust = db.customers.find(c => Number(c.id) === Number(ev.raw.customerId));
                  if (cust) cust.balanceUsd = +(Number(cust.balanceUsd || 0) + Number(ev.raw.amountUsd || 0)).toFixed(4);
                }
                VanDB.save();
                const evIdx = events.findIndex(x => x.kind === ev.kind && x.id === ev.id);
                if (evIdx >= 0) events.splice(evIdx, 1);
                renderFilteredLog();
              }
            }, 'تراجع ✕'));
          }
          logTableBody.appendChild(el('tr', { style: isTop ? 'background:#fffbeb;' : '' }, [
            el('td', { style: 'font-weight:700;' }, ev.title),
            el('td', { style: 'text-align:left;' }, btnsBox)
          ]));
        });
      };
      renderFilteredLog();
      body.appendChild(el('div', { className: 'card' }, [
        el('strong', { style: 'font-size:15px;color:#0f4c5c;display:block;margin-bottom:4px;' }, '↩️ سجل الحركات والتراجع التسلسلي'),
        el('div', { style: 'font-size:11.5px;color:#64748b;margin-bottom:8px;' }, 'اختر التصنيف أدناه، ويُسمح بالتراجع عن آخر حركة في كل قسم.'),
        filterBar,
        el('table', {}, [el('thead', {}, el('tr', {}, [el('th', {}, 'الحركة'), el('th', { style: 'text-align:left;' }, 'إجراء')])), logTableBody])
      ]));
    }
    view.innerHTML = '';
view.append(body);
}
window.runVanEditItem = (id) => { activeTab = 'setup'; renderSetup('items', id); };
  window.runVanEditParty = (tab, id) => { activeTab = 'setup'; renderSetup(tab, id); };
  function renderSetup(subTab = 'items', editItemId = null) { activeTab = 'setup'; activeTab = 'setup';
    if (typeof topBackBtn !== 'undefined') topBackBtn.style.display = 'inline-flex';
const db = VanDB.load();
const rate = Number(db.settings.exchangeRate) || 13000;
const topTabs = el('button', {
      type: 'button',
      className: 'btn btn-outline',
      style: 'width:100%;margin-bottom:10px;background:#fff;border-color:#cbd5e1;color:#0f172a;font-weight:900;',
      onClick: () => switchTab('home')
    }, '🏠 رجوع للشاشة الرئيسية');
    const body = el('div');
if (subTab === 'items') {
const editObj = editItemId ? db.items.find(x => Number(x.id) === Number(editItemId)) : null;
if (editObj) VanDB.normalizeItemUnits(editObj);
let itemCurr = editObj ? (editObj.currency || 'SYP') : 'SYP';
const niName = el('input', { value: editObj ? editObj.name : '', placeholder: 'اسم المادة...', style: 'margin:0;' });
const bItSyp = el('button', { type: 'button', className: 'seg-btn' + (itemCurr === 'SYP' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;' }, '🇸🇾 ليرة سورية');
const bItUsd = el('button', { type: 'button', className: 'seg-btn' + (itemCurr === 'USD' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;' }, '🇺🇸 دولار (USD)');
const unitRowsData = [], unitsContainer = el('div');
let visibleCount = editObj ? Math.max(1, editObj.units.length) : 1;

const syncCurrencyFields = () => {
  const isSyp = itemCurr === 'SYP';
  bItSyp.className = isSyp ? 'seg-btn active' : 'seg-btn';
  bItUsd.className = !isSyp ? 'seg-btn active' : 'seg-btn';
  unitRowsData.forEach(r => {
    r.uCostPrimary.placeholder = isSyp ? 'التكلفة (ل.س)' : 'التكلفة (USD)';
    r.uPricePrimary.placeholder = isSyp ? 'سعر المبيع (ل.س)' : 'سعر المبيع (USD)';
  });
};
bItSyp.onclick = () => { itemCurr = 'SYP'; syncCurrencyFields(); };
bItUsd.onclick = () => { itemCurr = 'USD'; syncCurrencyFields(); };

for (let idx = 0; idx < 5; idx++) {
  const isBase = idx === 0, existingU = (editObj && editObj.units[idx]) ? editObj.units[idx] : null;
  const uName = el('input', { value: existingU ? existingU.name : (isBase ? 'قطعة' : ''), placeholder: isBase ? 'الوحدة الأساسية (قطعة)' : 'اسم الوحدة (علبة/كرتونة)...', style: 'margin:0;' });
  const uFac = el('input', { type: 'number', step: 'any', value: isBase ? '1' : (existingU ? String(existingU.factor) : ''), disabled: isBase, style: 'margin:0;text-align:center;' + (isBase ? 'background:#e2e8f0;font-weight:900;' : ''), placeholder: 'التعبئة (مثلاً 12)' });
  const uBc = el('input', { value: existingU && existingU.barcodes ? existingU.barcodes.join(', ') : '', placeholder: 'الباركود...', style: 'margin:0;flex:1;' });
  const uScanBtn = el('button', { type: 'button', className: 'btn btn-dark', style: 'padding:0 12px;height:40px;', onClick: () => { if (window.VanHW && VanHW.scanBarcode) VanHW.scanBarcode(code => { const cur = uBc.value.trim(); uBc.value = cur ? (cur + ', ' + code) : code; }); else alert('الكاميرا متاحة على الأندرويد'); } }, '📷');
  const initCost = existingU ? (itemCurr === 'SYP' ? (existingU.costSyp || '') : (existingU.costUsd || '')) : '';
  const initPrice = existingU ? (itemCurr === 'SYP' ? (existingU.priceSyp || '') : (existingU.priceUsd || '')) : '';
  const uCostPrimary = el('input', { type: 'number', step: 'any', value: initCost || 0, disabled: true, title: 'تُحسب تلقائياً من فواتير الشراء', style: 'margin:0;background:#f1f5f9;color:#475569;font-weight:800;' });
  const uPricePrimary = el('input', { type: 'number', step: 'any', value: initPrice, placeholder: 'سعر المبيع', style: 'margin:0;border-color:#86efac;background:#f0fdf4;' });
  const box = el('div', { style: 'margin-top:8px;padding:10px;border-radius:12px;border:1.5px solid ' + (isBase ? '#7dd3fc;background:#f0f9ff;' : '#cbd5e1;background:#f8fafc;') + (idx >= visibleCount ? 'display:none;' : '') }, [
    el('strong', { style: 'font-size:12px;color:#0f4c5c;display:block;margin-bottom:6px;' }, isBase ? '1️⃣ الوحدة الأساسية (عامل التحويل = 1)' : '🔹 الوحدة رقم ' + (idx + 1)),
    el('div', { className: 'grid-2', style: 'margin-bottom:6px;' }, [uName, uFac]),
    el('div', { className: 'grid-2', style: 'margin-bottom:6px;' }, [uCostPrimary, uPricePrimary]),
    el('div', { style: 'display:flex;gap:5px;' }, [uBc, uScanBtn])
  ]);
  unitsContainer.appendChild(box);
  unitRowsData.push({ box, uName, uFac, uBc, uCostPrimary, uPricePrimary });
}
syncCurrencyFields();
const addUnitSlotBtn = el('button', {
type: 'button', className: 'btn btn-outline',
style: 'width:100%;margin-top:8px;font-size:13px;' + (visibleCount >= 5 ? 'display:none;' : ''),
onClick: () => {
if (visibleCount < 5) {
unitRowsData[visibleCount].box.style.display = 'block';
visibleCount++;
if (visibleCount === 5) addUnitSlotBtn.style.display = 'none';
else addUnitSlotBtn.textContent = '➕ إضافة وحدة إضافية (' + visibleCount + ' من 5)';
}
}
}, '➕ إضافة وحدة إضافية (' + visibleCount + ' من 5)');
const formBtns = [
el('button', {
type: 'button', className: 'btn btn-primary', style: 'flex:1;height:46px;',
onClick: () => {
try {
const name = niName.value.trim();
if (!name) throw new Error('أدخل اسم المادة أولاً.');
const isSyp = itemCurr === 'SYP'; const rawUnits = unitRowsData.map(r => ({ name: r.uName.value, factor: r.uFac.value, barcodesStr: r.uBc.value, costUsd: isSyp ? '' : r.uCostPrimary.value, costSyp: isSyp ? r.uCostPrimary.value : '', priceUsd: isSyp ? '' : r.uPricePrimary.value, priceSyp: isSyp ? r.uPricePrimary.value : '' }));
const cleanUnits = VanDB.validateAndPrepareUnits(rawUnits, editObj ? editObj.id : null);
if (editObj) {
editObj.name = name;
editObj.currency = itemCurr; editObj.units = cleanUnits;
editObj.barcode = cleanUnits[0].barcode || editObj.code;
editObj.costUsd = cleanUnits[0].costUsd;
editObj.priceUsd = cleanUnits[0].priceUsd;
VanDB.save();
alert('✔ تم تعديل المادة (' + name + ') بنجاح!');
} else {
const id = VanDB.nextId(db.items);
if (!cleanUnits[0].barcodes.length) {
cleanUnits[0].barcodes = [String(100 + id)];
cleanUnits[0].barcode = String(100 + id);
}
db.items.push({
id, code: String(100 + id), barcode: cleanUnits[0].barcode, name,
currency: itemCurr, costUsd: cleanUnits[0].costUsd, priceUsd: cleanUnits[0].priceUsd, units: cleanUnits
});
VanDB.save();
alert('✔ تمت إضافة المادة (' + name + ') بـ ' + cleanUnits.length + ' وحدة بنجاح!');
}
renderSetup('items', null);
} catch (err) {
alert('⚠️ ' + (err.message || err));
}
}
}, editObj ? '💾 حفظ التعديلات' : '💾 حفظ المادة')
];
if (editObj) {
formBtns.push(el('button', { type: 'button', className: 'btn btn-outline', style: 'height:46px;', onClick: () => renderSetup('items', null) }, 'إلغاء'));
}
body.append(
el('div', { className: 'card' }, [
el('strong', { style: 'color:#0f4c5c;display:block;margin-bottom:8px;font-size:15px;' }, editObj ? '✏️ تعديل المادة: ' + editObj.name : '📦 إضافة مادة جديدة (حتى 5 وحدات)'),
el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;' }, [el('label', { style: 'margin:0;' }, 'اسم المادة وعملة التسعير:'), el('div', { className: 'seg-group', style: 'width:auto;' }, [bItSyp, bItUsd])]), el('div', { style: 'margin-bottom:8px;' }, [niName]), 
unitsContainer,
addUnitSlotBtn,
el('div', { style: 'display:flex;gap:8px;margin-top:10px;' }, formBtns)
]),
el('div', { className: 'card' }, [
el('strong', { style: 'color:#0f4c5c;display:block;margin-bottom:8px;' }, '📋 المواد المسجلة (' + db.items.length + ')'),
el('table', {}, [
el('thead', {}, el('tr', {}, [el('th', {}, 'المادة والوحدات'), el('th', { style: 'width:85px;text-align:left;' }, 'إجراء')])),
el('tbody', {}, db.items.map(it => {
VanDB.normalizeItemUnits(it);
const desc = (it.units || []).map(u => {
const bcTxt = (u.barcodes && u.barcodes.length) ? ' [' + u.barcodes.join(', ') + ']' : '';
const pTxt = it.currency === 'USD' ? (fmt(u.priceUsd) + ' USD') : (fmt(u.priceSyp) + ' ل.س'); return u.name + ' (×' + u.factor + '): ' + pTxt + bcTxt;
}).join(' | ');
const act = el('div', { style: 'display:flex;gap:4px;justify-content:flex-end;' }, [
el('button', { type: 'button', style: 'border:none;background:#e0f2fe;color:#0369a1;border-radius:6px;padding:5px 8px;font-weight:800;cursor:pointer;', onClick: () => { renderSetup('items', it.id); window.scrollTo(0, 0); } }, '✎'),
el('button', {
type: 'button',
style: 'border:none;background:#fee2e2;color:#b91c1c;border-radius:6px;padding:5px 8px;font-weight:800;cursor:pointer;',
onClick: () => {
if (db.moves.some(m => Number(m.itemId) === Number(it.id))) { alert('لا يمكن حذف مادة عليها حركات بيع أو تحميل سابقة'); return; }
if (!confirm('حذف المادة (' + it.name + ') نهائياً؟')) return;
db.items = db.items.filter(x => Number(x.id) !== Number(it.id));
VanDB.save(); renderSetup('items', null);
}
}, '✕')
]);
return el('tr', {}, [
el('td', {}, [el('strong', { style: 'display:block;margin-bottom:2px;' }, it.name), el('div', { style: 'font-size:11px;color:#475569;' }, desc)]),
el('td', {}, act)
]);
}))
])
])
);
} else if (subTab === 'custs') {
const editC = editItemId ? db.customers.find(x => Number(x.id) === Number(editItemId)) : null;
let cCurr = editC ? (editC.currency || 'SYP') : 'SYP';
const ncName = el('input', { value: editC ? editC.name : '', placeholder: 'اسم الزبون / المحل...', style: 'margin:0;' });
const ncPhone = el('input', { type: 'tel', value: editC ? (editC.phone || '') : '', placeholder: 'رقم الواتساب...', style: 'margin:0;' });
const bSyp = el('button', { type: 'button', className: 'seg-btn' + (cCurr === 'SYP' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;', onClick: () => { cCurr = 'SYP'; bSyp.className = 'seg-btn active'; bUsd.className = 'seg-btn'; } }, '🇸🇾 ليرة سورية');
const bUsd = el('button', { type: 'button', className: 'seg-btn' + (cCurr === 'USD' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;', onClick: () => { cCurr = 'USD'; bUsd.className = 'seg-btn active'; bSyp.className = 'seg-btn'; } }, '🇺🇸 دولار (USD)');
const cancelCBtn = editC ? el('button', { type: 'button', className: 'btn btn-outline', style: 'margin-top:6px;width:100%;', onClick: () => renderSetup('custs', null) }, '✖ إلغاء التعديل') : null;
body.append(
el('div', { className: 'card' }, [
  el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;' }, [el('strong', { style: 'color:#0f4c5c;font-size:15px;' }, editC ? '✏️ تعديل زبون: ' + editC.name : '👥 إضافة زبون جديد'), el('div', { className: 'seg-group', style: 'width:auto;' }, [bSyp, bUsd])]),
  el('div', { className: 'grid-2', style: 'margin-bottom:8px;' }, [ncName, ncPhone]),
  el('button', { type: 'button', className: 'btn btn-warn', style: 'width:100%;height:42px;', onClick: () => {
    const name = ncName.value.trim(); if (!name) { alert('أدخل اسم الزبون'); return; }
    if (editC) {
      const hasCustMoves = (db.invoices || []).some(x => Number(x.customerId) === Number(editC.id)) || (db.receipts || []).some(x => Number(x.customerId) === Number(editC.id)) || (db.returns || []).some(x => Number(x.customerId) === Number(editC.id)); if (editC.currency !== cCurr && (Math.abs(Number(editC.balance || 0)) > 0 || hasCustMoves)) { alert('⚠️ لا يمكن تغيير عملة زبون لديه رصيد قائم أو حركات مسجلة مسبقاً!'); return; }
      editC.name = name; editC.phone = ncPhone.value.trim(); editC.currency = cCurr;
      VanDB.save(); alert('✔ تم حفظ تعديلات الزبون!'); renderSetup('custs', null);
    } else {
      db.customers.push({ id: VanDB.nextId(db.customers), name, phone: ncPhone.value.trim(), area: '', currency: cCurr, balance: 0, balanceUsd: 0 });
      VanDB.save(); renderSetup('custs', null);
    }
  } }, editC ? '✔ حفظ تعديل الزبون' : '➕ حفظ الزبون'), cancelCBtn
]),
el('div', { className: 'card' }, [
  el('strong', { style: 'color:#0f4c5c;display:block;margin-bottom:8px;font-size:14.5px;' }, '📋 قائمة الزبائن (' + db.customers.length + ')'),
  el('table', {}, [
    el('thead', {}, el('tr', {}, [el('th', {}, 'الزبون'), el('th', { style: 'text-align:center;' }, 'العملة'), el('th', { style: 'text-align:left;' }, 'الذمة عليه')])),
    el('tbody', {}, db.customers.map(c => {
      const bal = Number(c.balance !== undefined ? c.balance : c.balanceUsd);
      const canEditC = (localStorage.getItem('ds_van_id') === 'admin') || (c.vanId && c.vanId !== 'admin'); return el('tr', { style: canEditC ? 'cursor:pointer;' : 'opacity:0.95;', onClick: () => { if (!canEditC) { alert('🔒 هذا الزبون مضاف من الإدارة (للقراءة والبيع فقط)'); return; } renderSetup('custs', c.id); } }, [
        el('td', {}, [el('strong', { style: 'display:block;' }, c.name + ' ✎'), el('span', { style: 'font-size:11px;color:#0284c7;' }, c.phone ? '📞 ' + c.phone : 'اضغط للتعديل')]),
        el('td', { style: 'text-align:center;' }, el('span', { className: 'badge', style: c.currency === 'SYP' ? 'background:#dcfce7;color:#166534;' : 'background:#dbeafe;color:#1e40af;' }, c.currency === 'SYP' ? 'ل.س' : 'USD')),
        el('td', { style: 'text-align:left;font-weight:900;color:' + (bal > 0 ? '#dc2626;' : '#16a34a;') }, fmt(bal) + (c.currency === 'SYP' ? ' ل.س' : ' USD'))
      ]);
    }))
  ])
])
);
} else if (subTab === 'supps') {
const editS = editItemId ? (db.suppliers || []).find(x => Number(x.id) === Number(editItemId)) : null;
let sCurr = editS ? (editS.currency || 'SYP') : 'SYP';
const nsName = el('input', { value: editS ? editS.name : '', placeholder: 'اسم المورد / الشركة...', style: 'margin:0;' });
const nsPhone = el('input', { type: 'tel', value: editS ? (editS.phone || '') : '', placeholder: 'رقم الواتساب...', style: 'margin:0;' });
const bSyp = el('button', { type: 'button', className: 'seg-btn' + (sCurr === 'SYP' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;', onClick: () => { sCurr = 'SYP'; bSyp.className = 'seg-btn active'; bUsd.className = 'seg-btn'; } }, '🇸🇾 ليرة سورية');
const bUsd = el('button', { type: 'button', className: 'seg-btn' + (sCurr === 'USD' ? ' active' : ''), style: 'height:32px !important;padding:0 10px;font-size:12px !important;', onClick: () => { sCurr = 'USD'; bUsd.className = 'seg-btn active'; bSyp.className = 'seg-btn'; } }, '🇺🇸 دولار (USD)');
const cancelSBtn = editS ? el('button', { type: 'button', className: 'btn btn-outline', style: 'margin-top:6px;width:100%;', onClick: () => renderSetup('supps', null) }, '✖ إلغاء التعديل') : null;
body.append(
el('div', { className: 'card' }, [
  el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;' }, [el('strong', { style: 'color:#0f4c5c;font-size:15px;' }, editS ? '✏️ تعديل مورد: ' + editS.name : '🏭 إضافة مورد جديد'), el('div', { className: 'seg-group', style: 'width:auto;' }, [bSyp, bUsd])]),
  el('div', { className: 'grid-2', style: 'margin-bottom:8px;' }, [nsName, nsPhone]),
  el('button', { type: 'button', className: 'btn btn-primary', style: 'width:100%;height:42px;', onClick: () => {
    const name = nsName.value.trim(); if (!name) { alert('أدخل اسم المورد'); return; }
    if (editS) {
      const hasSuppMoves = (db.moves || []).some(x => x.type === 'load' && Number(x.supplierId) === Number(editS.id)) || (db.payments || []).some(x => Number(x.supplierId) === Number(editS.id)); if (editS.currency !== sCurr && (Math.abs(Number(editS.balance || 0)) > 0 || hasSuppMoves)) { alert('⚠️ لا يمكن تغيير عملة مورد لديه رصيد قائم أو حركات مسجلة مسبقاً!'); return; }
      editS.name = name; editS.phone = nsPhone.value.trim(); editS.currency = sCurr;
      VanDB.save(); alert('✔ تم حفظ تعديلات المورد!'); renderSetup('supps', null);
    } else {
      db.suppliers.push({ id: VanDB.nextId(db.suppliers), name, phone: nsPhone.value.trim(), currency: sCurr, balance: 0, balanceUsd: 0 });
      VanDB.save(); renderSetup('supps', null);
    }
  } }, editS ? '✔ حفظ تعديل المورد' : '➕ حفظ المورد'), cancelSBtn
]),
el('div', { className: 'card' }, [
  el('strong', { style: 'color:#0f4c5c;display:block;margin-bottom:8px;font-size:14.5px;' }, '📋 قائمة الموردين (' + (db.suppliers || []).length + ')'),
  el('table', {}, [
    el('thead', {}, el('tr', {}, [el('th', {}, 'المورد'), el('th', { style: 'text-align:center;' }, 'العملة'), el('th', { style: 'text-align:left;' }, 'الرصيد له')])),
    el('tbody', {}, (db.suppliers || []).map(s => el('tr', { style: 'cursor:pointer;', onClick: () => renderSetup('supps', s.id) }, [
      el('td', {}, [el('strong', { style: 'display:block;' }, s.name + ' ✎'), el('span', { style: 'font-size:11px;color:#0284c7;' }, s.phone ? '📞 ' + s.phone : 'اضغط للتعديل')]),
      el('td', { style: 'text-align:center;' }, el('span', { className: 'badge', style: s.currency === 'SYP' ? 'background:#dcfce7;color:#166534;' : 'background:#dbeafe;color:#1e40af;' }, s.currency === 'SYP' ? 'ل.س' : 'USD')),
      el('td', { style: 'text-align:left;font-weight:900;color:' + (Number(s.balance||0) > 0 ? '#dc2626;' : '#16a34a;') }, fmt(s.balance || 0) + (s.currency === 'SYP' ? ' ل.س' : ' USD'))
    ])))
  ])
])
);
} else if (subTab === 'sys') {
const stComp = el('input', { value: db.settings.companyName || '', placeholder: 'اسم المحل' });
const stPhone = el('input', { value: db.settings.phone || '', placeholder: 'هاتف المحل' });
const stPw = el('select', {}, [
el('option', { value: 58, selected: Number(db.settings.printerWidth) === 58 }, '58mm (طابعة صغيرة)'),
el('option', { value: 80, selected: Number(db.settings.printerWidth) === 80 }, '80mm (طابعة وسط)')
]);
const bkFile = el('input', {
type: 'file', accept: '.json', style: 'display:none;',
onChange: () => {
const f = bkFile.files && bkFile.files[0];
if (!f) return;
const rd = new FileReader();
rd.onload = () => {
try { VanDB.importJson(rd.result);   
  refreshTop(); alert('✔ تمت استعادة النسخة الاحتياطية بنجاح!'); render(); } catch (e) { alert(e.message); }
};
rd.readAsText(f, 'utf-8');
}
});
body.appendChild(el('div', { className: 'card' }, [
el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;' }, [el('strong', { style: 'color:#0f4c5c;' }, '⚙️ إعدادات المحل والنسخ الاحتياطي'), el('span', { className: 'badge', style: 'background:#e0f2fe;color:#0369a1;' }, 'الإصدار ' + (window.APP_VERSION ? window.APP_VERSION.name : '1.0.2'))]),
el('label', {}, 'اسم المحل (يظهر أعلى الفاتورة)'), stComp,
el('div', { className: 'grid-2' }, [el('div', {}, [el('label', {}, 'رقم الهاتف'), stPhone]), el('div', {}, [el('label', {}, 'عرض الطابعة'), stPw])]),
el('button', {
          type: 'button', className: 'btn btn-primary', style: 'width:100%;margin-bottom:8px;',
          onClick: () => {
            VanHW.selectBluetoothPrinter((dev) => {
              db.settings.printerMac = dev.address;
              db.settings.printerName = dev.name || dev.address;
              VanDB.save();
              renderSetup('sys', null);
            });
          }
        }, db.settings.printerMac ? '🖨️ الطابعة: ' + (db.settings.printerName || db.settings.printerMac) + ' (تغيير)' : '🖨️ ربط طابعة البلوتوث (Xprinter)'),
        el('button', {
          type: 'button', className: 'btn btn-outline',
          style: 'width:100%;margin-bottom:8px;height:36px;font-size:12.5px;border-color:#7dd3fc;background:#f0f9ff;color:#0369a1;',
          onClick: () => {
            const ov = document.createElement('div');
            ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.85);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
            const box = document.createElement('div');
            box.style.cssText = 'background:#fff;border-radius:16px;max-width:400px;width:100%;padding:18px;box-shadow:0 20px 40px rgba(0,0,0,0.35);';
            box.innerHTML = `
              <div style="font-size:16px;font-weight:900;color:#0f4c5c;margin-bottom:10px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;">📖 خطوات ربط طابعة Xprinter (مرة واحدة)</div>
              <div style="font-size:13px;color:#1e293b;line-height:1.7;margin-bottom:12px;">
                <div style="margin-bottom:8px;background:#f8fafc;padding:8px;border-radius:8px;border-right:4px solid #0284c7;">
                  <strong>1️⃣ الاقتران من الهاتف:</strong><br/>
                  شغّل الطابعة، ثم افتح <b>البلوتوث</b> في إعدادات الموبايل واقترن بالطابعة (الرمز السري غالباً <b>0000</b> أو <b>1234</b>).
                </div>
                <div style="margin-bottom:8px;background:#f8fafc;padding:8px;border-radius:8px;border-right:4px solid #16a34a;">
                  <strong>2️⃣ الربط داخل التطبيق:</strong><br/>
                  ارجع إلى شاشة <b>الضبط</b> واضغط الزر الأزرق <b>"ربط طابعة البلوتوث"</b> واختر اسم الطابعة من القائمة.
                </div>
                <div style="background:#fffbeb;padding:8px;border-radius:8px;border-right:4px solid #d97706;font-size:12px;color:#92400e;">
                  💡 <b>ملاحظة:</b> بعد الربط لأول مرة، سيطبع التطبيق الفواتير وسندات القبض تلقائياً بضغطة زر دون الحاجة لأي تطبيق خارجي.
                </div>
              </div>
            `;
            const closeB = document.createElement('button');
            closeB.type = 'button';
            closeB.className = 'btn btn-primary';
            closeB.style.width = '100%';
            closeB.textContent = 'فهمت، إغلاق';
            closeB.onclick = () => ov.remove();
            box.appendChild(closeB);
            ov.appendChild(box);
            document.body.appendChild(ov);
          }
        }, '📖 طريقة ربط طابعة البلوتوث (خطوة بخطوة)'),
        el('button', { type: 'button', className: 'btn btn-dark', style: 'width:100%;margin-bottom:10px;', onClick: () => { db.settings.companyName = stComp.value.trim(); db.settings.phone = stPhone.value.trim(); db.settings.printerWidth = Number(stPw.value) || 58; VanDB.save();   
  refreshTop(); alert('✔ تم حفظ الإعدادات!'); } }, '💾 حفظ الإعدادات'),
el('div', { className: 'grid-2' }, [
el('button', { type: 'button', className: 'btn btn-success', onClick: async () => {
try {
const jsonStr = VanDB.exportJson();
const fileName = 'Damensoft_Backup_' + todayStr() + '.txt';
const plugins = window.Capacitor && window.Capacitor.Plugins;
let savedToInternal = false;

// 1. حفظ مباشر في الذاكرة الداخلية (Download/Damensoft_Backup_Safe) عبر جسر Java الأصلي
if (window.DamensoftNative && window.DamensoftNative.saveBackup) {
  savedToInternal = window.DamensoftNative.saveBackup(fileName, jsonStr);
}

if (plugins && plugins.Filesystem) {
  if (!savedToInternal) {
    try {
      await plugins.Filesystem.writeFile({ path: 'Download/Damensoft_Backup_Safe/' + fileName, data: jsonStr, directory: 'EXTERNAL_STORAGE', encoding: 'utf8', recursive: true });
      savedToInternal = true;
    } catch (e) {}
  }
  if (savedToInternal) {
    alert('✔ تم حفظ النسخة الاحتياطية بنجاح في الذاكرة الداخلية للهاتف:\nDownload / Damensoft_Backup_Safe / ' + fileName);
  }
  if (plugins.Share) {
    try {
      await plugins.Filesystem.writeFile({ path: fileName, data: jsonStr, directory: 'CACHE', encoding: 'utf8' });
      const uriRes = await plugins.Filesystem.getUri({ path: fileName, directory: 'CACHE' });
      await plugins.Share.share({ title: 'نسخة احتياطية - الضامن للموزعين', text: 'ملف النسخة الاحتياطية بتاريخ ' + todayStr(), url: uriRes.uri, dialogTitle: 'مشاركة النسخة الاحتياطية (واتساب / ملفات)' });
    } catch (e) {}
  }
} else {
const a = document.createElement('a');
a.href = URL.createObjectURL(new Blob([jsonStr], { type: 'application/json' }));
a.download = fileName;
a.click();
}
} catch (err) { alert('تعذر تصدير النسخة الاحتياطية: ' + (err && err.message ? err.message : err)); }
} }, '📤 نسخة احتياطية'),
el('button', { type: 'button', className: 'btn btn-outline', onClick: () => bkFile.click() }, '📥 استعادة نسخة')
]),
bkFile
]));
}
view.innerHTML = '';
view.append(body);
}
function render() {
    syncTopBackVisibility();
if (activeTab === 'home') renderHome();
else if (activeTab === 'sale') renderSale();
else if (activeTab === 'load') renderLoad();
else if (activeTab === 'reports') renderReports('stock');
else if (activeTab === 'setup') renderSetup('items', null);
}
  
  refreshTop();
render();
  const _yr = new Date().getFullYear(); if (_yr < 2026 || _yr > 2030) { alert('⚠️ تنبيه هام: تاريخ هذا الجهاز (' + _yr + ') غير مضبوط! يرجى ضبط تاريخ ووقت الهاتف قبل تسجيل الفواتير.'); }

  
  window.__onNativeBackupPicked = function(b64) {
    try {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const jsonStr = new TextDecoder('utf-8').decode(bytes);
      VanDB.importJson(jsonStr);
      localStorage.setItem('ds_skip_restore_prompt', '1');
      const ov = document.getElementById('ds-restore-overlay');
      if (ov) ov.remove();
      alert('🎉 تمت استعادة بياناتك وتفعيلك بنجاح!');
      location.reload();
    } catch (e) {
      alert('❌ الملف المختار غير صالح! يرجى لمس ملف (Damensoft_Auto_YYYY-MM-DD.txt) الظاهر أمامك.');
    }
  };

  
  window.__onNativeBackupPicked = function(b64) {
    try {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const jsonStr = new TextDecoder('utf-8').decode(bytes);
      VanDB.importJson(jsonStr);
      localStorage.setItem('ds_skip_restore_prompt', '1');
      const ov = document.getElementById('ds-restore-overlay');
      if (ov) ov.remove();
      alert('🎉 تمت استعادة بياناتك وتفعيلك بنجاح!');
      location.reload();
    } catch (e) {
      alert('❌ الملف المختار غير صالح! يرجى لمس ملف (Damensoft_Auto_YYYY-MM-DD.txt) الظاهر أمامك.');
    }
  };

  function showFirstRunRestorePrompt() {
    if (localStorage.getItem('ds_skip_restore_prompt')) return;
    const rawSaved = localStorage.getItem('ds_van_data_v1');
    if (rawSaved && rawSaved.length > 20) return;

    const ov = el('div', {
      id: 'ds-restore-overlay',
      style: 'position:fixed;inset:0;background:rgba(15,23,42,0.92);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;'
    });

    const fallbackInput = el('input', {
      type: 'file',
      accept: '.txt,.json,*/*',
      style: 'display:none;',
      onChange: () => {
        const f = fallbackInput.files && fallbackInput.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          try {
            VanDB.importJson(rd.result);
            localStorage.setItem('ds_skip_restore_prompt', '1');
            ov.remove();
            alert('🎉 تمت استعادة بياناتك وتفعيلك بنجاح!');
            location.reload();
          } catch (e) {
            alert('❌ الملف المختار غير صالح! يرجى اختيار ملف (Damensoft_Auto_YYYY-MM-DD.txt).');
          }
        };
        rd.readAsText(f, 'utf-8');
      }
    });

    const box = el('div', {
      style: 'background:#fff;border-radius:20px;max-width:400px;width:100%;padding:20px;text-align:center;box-shadow:0 20px 40px rgba(0,0,0,0.4);'
    }, [
      el('div', { style: 'font-size:42px;margin-bottom:8px;' }, '🔄'),
      el('h3', { style: 'margin:0 0 8px;color:#0f4c5c;font-size:18px;font-weight:900;' }, 'استعادة النسخة الاحتياطية'),
      el('div', { style: 'margin:0 0 14px;color:#334155;font-size:13.5px;line-height:1.7;' }, [
        'اضغط على الزر الأخضر أدناه ليفتح لك مجلد التنزيلات مباشرة، ثم اختر أحدث ملف نسخة احتياطية بالتاريخ (مثل Damensoft_Auto_2026...):',
        el('div', { style: 'margin-top:8px;padding:8px 12px;background:#f0fdf4;border:1.5px dashed #16a34a;border-radius:10px;color:#15803d;font-weight:900;font-size:15px;direction:ltr;' }, 'Damensoft_Auto_YYYY-MM-DD.txt')
      ]),
      el('button', {
        type: 'button',
        className: 'btn btn-success',
        style: 'width:100%;height:48px;font-size:15px;margin-bottom:10px;',
        onClick: () => {
          if (window.DamensoftNative && window.DamensoftNative.openDirectDownloadsPicker) {
            window.DamensoftNative.openDirectDownloadsPicker();
          } else {
            fallbackInput.click();
          }
        }
      }, '📥 فتح مجلد التنزيلات واستعادة النسخة'),
      el('button', {
        type: 'button',
        className: 'btn btn-outline',
        style: 'width:100%;height:40px;font-size:13px;color:#64748b;',
        onClick: () => {
          localStorage.setItem('ds_skip_restore_prompt', '1');
          VanDB.save();
          ov.remove();
        }
      }, '🆕 مستخدم جديد (ابدأ من الصفر)'),
      fallbackInput
    ]);

    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  window.__confirmExitApp = (function() {
    let lastT = 0;
    return function() {
      const now = Date.now();
      if (now - lastT < 2200) {
        if (window.DamensoftNative && window.DamensoftNative.exitAppNow) {
          window.DamensoftNative.exitAppNow();
        } else {
          const ap = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
          if (ap && ap.exitApp) ap.exitApp();
        }
      } else {
        lastT = now;
        const t = document.createElement('div');
        t.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.94);color:#fff;padding:10px 20px;border-radius:16px;font-size:13.5px;font-weight:900;z-index:100000;box-shadow:0 8px 20px rgba(0,0,0,0.3);';
        t.textContent = 'اضغط رجوع مرة أخرى للخروج من التطبيق';
        document.body.appendChild(t);
        setTimeout(() => { if (t.parentNode) t.remove(); }, 2000);
      }
    };
  })();

  

  if (VanDB.tryAutoRestoreExternal) {
    VanDB.tryAutoRestoreExternal().then(ok => {
      if (ok) {
        refreshTop();
        render();
        alert('✔ تم العثور على بياناتك السابقة واستعادتها تلقائياً!');
      } else {
        showFirstRunRestorePrompt();
      }
    });
  } else {
    showFirstRunRestorePrompt();
  }

  window.__handleAndroidHardwareBack = function() {
    // 1. إغلاق أي نافذة منبثقة مفتوحة (مجلد / حافظة، كاميرا، طابعة، تفعيل)
    const allDivs = Array.from(document.querySelectorAll('div, #dv-license-modal'));
    const openModals = allDivs.filter(el => {
      if (el.id === 'ds-restore-overlay') return false;
      const st = el.getAttribute('style') || '';
      const z = window.getComputedStyle(el).zIndex;
      return (z && Number(z) >= 9000) || st.includes('z-index:9999') || el.classList.contains('van-scan-modal');
    });

    if (openModals.length > 0) {
      const top = openModals[openModals.length - 1];
      if (top.id === 'dv-license-modal' && !top.querySelector('#dv-close-btn')) return;
      if (top.classList.contains('van-scan-modal')) {
        const cls = top.querySelector('#van-scan-close');
        if (cls) { cls.click(); return; }
      }
      top.remove();
      return;
    }

    // 2. إذا كنا في أي شاشة غير الرئيسية، ارجع للرئيسية فوراً
    if (typeof activeTab !== 'undefined' && activeTab !== 'home') {
      switchTab('home');
      return;
    }

    // 3. في الشاشة الرئيسية فقط: تأكيد الخروج بضغطة ثانية
    if (window.__confirmExitApp) window.__confirmExitApp();
  };

  window.__onNativeBackupPicked = function(b64) {
    try {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      VanDB.importJson(new TextDecoder('utf-8').decode(bytes));
      localStorage.setItem('ds_skip_restore_prompt', '1');
      const ov = document.getElementById('ds-restore-overlay');
      if (ov) ov.remove();
      alert('🎉 تمت استعادة بياناتك وتفعيلك بنجاح!');
      location.reload();
    } catch (e) {
      alert('❌ الملف المختار غير صالح! يرجى لمس ملف (Damensoft_Auto_YYYY-MM-DD.txt) الظاهر أمامك.');
    }
  };

  function showFirstRunRestorePrompt() {
    if (localStorage.getItem('ds_skip_restore_prompt')) return;
    const rawSaved = localStorage.getItem('ds_van_data_v1');
    if (rawSaved && rawSaved.length > 20) return;

    const ov = el('div', {
      id: 'ds-restore-overlay',
      style: 'position:fixed;inset:0;background:rgba(15,23,42,0.92);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;'
    });

    const fallbackInput = el('input', {
      type: 'file', accept: '.txt,.json,*/*', style: 'display:none;',
      onChange: () => {
        const f = fallbackInput.files && fallbackInput.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          try {
            VanDB.importJson(rd.result);
            localStorage.setItem('ds_skip_restore_prompt', '1');
            ov.remove();
            alert('🎉 تمت استعادة بياناتك وتفعيلك بنجاح!');
            location.reload();
          } catch (e) {
            alert('❌ الملف المختار غير صالح! يرجى اختيار ملف (Damensoft_Auto_YYYY-MM-DD.txt).');
          }
        };
        rd.readAsText(f, 'utf-8');
      }
    });

    const box = el('div', {
      style: 'background:#fff;border-radius:20px;max-width:400px;width:100%;padding:20px;text-align:center;box-shadow:0 20px 40px rgba(0,0,0,0.4);'
    }, [
      el('div', { style: 'font-size:42px;margin-bottom:8px;' }, '🔄'),
      el('h3', { style: 'margin:0 0 8px;color:#0f4c5c;font-size:18px;font-weight:900;' }, 'استعادة النسخة الاحتياطية'),
      el('div', { style: 'margin:0 0 14px;color:#334155;font-size:13.5px;line-height:1.7;' }, [
        'اضغط على الزر الأخضر أدناه ليفتح لك مجلد التنزيلات مباشرة، ثم اختر أحدث ملف نسخة احتياطية بالتاريخ (مثل Damensoft_Auto_2026...):',
        el('div', { style: 'margin-top:8px;padding:8px 12px;background:#f0fdf4;border:1.5px dashed #16a34a;border-radius:10px;color:#15803d;font-weight:900;font-size:15px;direction:ltr;' }, 'Damensoft_Auto_YYYY-MM-DD.txt')
      ]),
      el('button', {
        type: 'button', className: 'btn btn-success',
        style: 'width:100%;height:48px;font-size:15px;margin-bottom:10px;',
        onClick: () => {
          if (window.DamensoftNative && window.DamensoftNative.openDirectDownloadsPicker) {
            window.DamensoftNative.openDirectDownloadsPicker();
          } else {
            fallbackInput.click();
          }
        }
      }, '📥 فتح مجلد التنزيلات واستعادة النسخة'),
      el('button', {
        type: 'button', className: 'btn btn-outline',
        style: 'width:100%;height:40px;font-size:13px;color:#64748b;',
        onClick: () => {
          localStorage.setItem('ds_skip_restore_prompt', '1');
          VanDB.save();
          ov.remove();
        }
      }, '🆕 مستخدم جديد (ابدأ من الصفر)'),
      fallbackInput
    ]);

    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  window.__handleAndroidHardwareBack = function() {
    const allDivs = Array.from(document.querySelectorAll('div, #dv-license-modal'));
    const openModals = allDivs.filter(el => {
      if (el.id === 'ds-restore-overlay') return false;
      const st = el.getAttribute('style') || '';
      const z = window.getComputedStyle(el).zIndex;
      return (z && Number(z) >= 9000) || st.includes('z-index:9999') || el.classList.contains('van-scan-modal');
    });

    if (openModals.length > 0) {
      const top = openModals[openModals.length - 1];
      if (top.id === 'dv-license-modal' && !top.querySelector('#dv-close-btn')) return;
      if (top.classList.contains('van-scan-modal')) {
        const cls = top.querySelector('#van-scan-close');
        if (cls) { cls.click(); return; }
      }
      top.remove();
      return;
    }

    if (typeof activeTab !== 'undefined' && activeTab !== 'home') {
      switchTab('home');
      return;
    }

    if (window.__confirmExitApp) window.__confirmExitApp();
  };

  // prevented premature prompt
})();
(function(){
  if (document.getElementById('ds-bottom-nav')) document.getElementById('ds-bottom-nav').remove();
  const bar = document.createElement('nav'); bar.id = 'ds-bottom-nav';
  bar.style.display = 'none';
  bar.innerHTML = '<button type="button" id="ds-nav-prev" class="ds-nav-btn">➡️ السابق</button><button type="button" id="ds-nav-info" class="ds-nav-btn ds-nav-home" style="font-size:12.5px;">سجل جديد</button><button type="button" id="ds-nav-next" class="ds-nav-btn">اللاحق ⬅️</button>';
  // removed old bar
  const bPrev = document.getElementById('ds-nav-prev'), bNext = document.getElementById('ds-nav-next'), bInfo = document.getElementById('ds-nav-info');
  let list = [], idx = -1, mode = '';

  const showPreview = () => {
    const v = document.getElementById('app-view'); if (!v || idx < 0 || !list[idx]) return;
    const rec = list[idx], db = VanDB.load();
    if (bPrev) bPrev.disabled = (idx <= 0); if (bNext) bNext.disabled = (idx >= list.length - 1);
    bInfo.textContent = (idx + 1) + ' / ' + list.length + ' (جديد ➕)';
    let html = '<div class="card" style="border:2px solid #0f4c5c;">';
    if (mode === 'sale') {
      const sym = rec.currency === 'SYP' ? ' ل.س' : ' USD';
      html += '<div style="display:flex;justify-content:space-between;margin-bottom:8px;"><strong style="color:#0f4c5c;font-size:16px;">🧾 فاتورة #' + rec.id + '</strong><span style="color:#64748b;font-size:12px;">' + rec.date + ' ' + (rec.time||'') + '</span></div>';
      html += '<div style="margin-bottom:8px;font-weight:800;">👤 الزبون: ' + rec.customerName + '</div><table><thead><tr><th>المادة</th><th>الكمية</th><th>المجموع</th></tr></thead><tbody>';
      (rec.items || []).forEach(it => { html += '<tr><td>' + it.name + '</td><td>' + it.qty + '</td><td>' + Number(it.totalDisplay).toLocaleString() + sym + '</td></tr>'; });
      html += '</tbody></table><div style="margin-top:10px;padding:10px;background:#f0fdf4;border-radius:10px;font-weight:900;color:#15803d;display:flex;justify-content:space-between;"><span>الإجمالي:</span><span>' + Number(rec.totalDisplay).toLocaleString() + sym + '</span></div>';
    } else if (mode === 'rec' || mode === 'pay') {
      const sym = rec.currency === 'SYP' ? ' ل.س' : ' USD';
      html += '<strong style="color:#0f4c5c;font-size:16px;display:block;margin-bottom:8px;">' + (mode === 'pay' ? '💸 سند دفع #' : '💵 سند قبض #') + rec.id + '</strong>';
      html += '<div style="margin-bottom:6px;">📅 التاريخ: <b>' + rec.date + ' ' + (rec.time||'') + '</b></div>';
      html += '<div style="margin-bottom:6px;">👤 الحساب: <b>' + (rec.supplierName || rec.customerName) + '</b></div>';
      html += '<div style="padding:10px;background:#f0f9ff;border-radius:10px;font-weight:900;color:#0369a1;font-size:16px;">💰 المبلغ: ' + Number(rec.amountDisplay).toLocaleString() + sym + '</div>';
    } else if (mode === 'card') {
      const sym = rec.currency === 'SYP' ? ' ل.س' : ' USD';
      html += '<strong style="color:#0f4c5c;font-size:16px;display:block;margin-bottom:8px;">📇 بطاقة: ' + rec.name + '</strong>';
      if (rec.phone !== undefined) html += '<div style="margin-bottom:6px;">📞 الهاتف: <b>' + (rec.phone || 'غير مسجل') + '</b></div>';
      if (rec.balance !== undefined) html += '<div style="margin-bottom:6px;">💰 الرصيد: <b>' + Number(rec.balance).toLocaleString() + sym + '</b></div>';
      if (rec.units && rec.units[0]) html += '<div style="margin-bottom:6px;">🏷️ السعر: <b>' + Number(rec.currency === 'USD' ? rec.units[0].priceUsd : rec.units[0].priceSyp).toLocaleString() + sym + '</b></div>';
    }
    html += '<button type="button" id="ds-back-to-new" class="btn btn-primary" style="width:100%;margin-top:10px;">➕ العودة للإدخال الجديد</button></div>';
    v.innerHTML = html;
    document.getElementById('ds-back-to-new').onclick = () => bInfo.click();
  };

  setInterval(() => {
    const tb = document.getElementById('topBackBtn');
    const isHome = !tb || tb.style.display === 'none';
    const vTxt = (document.getElementById('app-view') && document.getElementById('app-view').innerText) || '';
    const db = VanDB.load();
    if (isHome) { bar.style.display = 'none'; idx = -1; return; }
    if (vTxt.includes('فاتورة بيع') || vTxt.includes('مرتجع من زبون')) { mode = 'sale'; list = db.invoices || []; }
    else if (vTxt.includes('سند قبض من زبون')) { mode = 'rec'; list = (db.receipts || []).filter(r => !r.invoiceId && Number(r.customerId) !== 0); }
    else if (vTxt.includes('سند دفع لمورد')) { mode = 'pay'; list = db.payments || []; }
    else if (vTxt.includes('إضافة مادة')) { mode = 'card'; list = db.items || []; }
    else if (vTxt.includes('إضافة زبون')) { mode = 'card'; list = db.customers || []; }
    else if (vTxt.includes('إضافة مورد')) { mode = 'card'; list = db.suppliers || []; }
    else if (idx === -1) { bar.style.display = 'none'; return; }
    bar.style.display = 'flex';
    if (idx === -1) { if (bPrev) bPrev.disabled = (list.length === 0); if (bNext) bNext.disabled = true; if (bInfo) bInfo.textContent = 'السجلات (' + list.length + ')'; }
  }, 400);

  if (bPrev) bPrev.onclick = () => { if (idx === -1 && list.length > 0) idx = list.length - 1; else if (idx > 0) idx--; showPreview(); };
  if (bNext) bNext.onclick = () => { if (idx >= 0 && idx < list.length - 1) { idx++; showPreview(); } };
  if (bInfo) bInfo.onclick = () => { idx = -1; const tb = document.getElementById('topBackBtn'); if (tb) tb.click(); };
})();
