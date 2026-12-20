window.VanCloud = (function () {
  var URL = 'https://' + 'pxvqahjtgnhvkxnxcqqr' + '.supabase.co';
  var KEY = 'sb_publishable_Q_8NJDJxmhU7hkhatzVU9w_bIQVfUuQ';
  var VK = 'ds_van_id', QK = 'ds_sync_q_v3', PK = 'ds_admin_pin';
  if (!localStorage.getItem(PK)) localStorage.setItem(PK, '9999');

  var syncing = false;
  var gpsVerified = false;
  function enforceVanGps() {
    var v = van();
    if (!v || v === 'admin' || gpsVerified) return;
    if (document.getElementById('ds-gps-lock')) return;

    var ov = document.createElement('div');
    ov.id = 'ds-gps-lock';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.96);z-index:999998;display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl;text-align:center;';
    ov.innerHTML = '<div style="background:#fff;border-radius:20px;max-width:360px;width:100%;padding:24px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.5);">' +
      '<div style="font-size:42px;margin-bottom:10px;">📍</div>' +
      '<h3 style="color:#0f4c5c;margin:0 0 8px;font-weight:900;">تفعيل الموقع الجغرافي إلزامي</h3>' +
      '<p style="color:#475569;font-size:13.5px;line-height:1.6;margin:0 0 18px;">للمتابعة والعمل على <b>' + v.replace('van_', 'سيارة ') + '</b>، يرجى تشغيل GPS في الهاتف والسماح للمتصفح بتحديد موقعك.</p>' +
      '<button id="ds-gps-unlock-btn" type="button" class="btn btn-primary" style="width:100%;height:46px;font-size:15px;font-weight:900;">📍 تفعيل الموقع الآن</button>' +
      '<div id="ds-gps-err" style="color:#dc2626;font-size:12px;margin-top:10px;font-weight:700;"></div>' +
      '</div>';
    document.body.appendChild(ov);

    var btn = document.getElementById('ds-gps-unlock-btn');
    var errBox = document.getElementById('ds-gps-err');
    btn.onclick = function () {
      if (!navigator.geolocation) { errBox.textContent = '⚠️ متصفحك لا يدعم تحديد الموقع GPS.'; return; }
      btn.disabled = true;
      btn.textContent = '⏳ جاري التقاط الموقع...';
      errBox.textContent = '';
      navigator.geolocation.getCurrentPosition(function (pos) {
        gpsVerified = true;
        var nowStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + ' (' + new Date().toISOString().slice(0, 10) + ')';
        var payload = { id: v, name: v.replace('van_', 'سيارة '), lat: pos.coords.latitude, lng: pos.coords.longitude, updated_at: nowStr };
        localStorage.setItem('ds_last_gps', JSON.stringify(payload));
        if (navigator.onLine) {
          cli().from('vans').upsert([payload]);
        } else {
          enq('vans', payload);
        }
        var gb = document.getElementById('ds-gps-btn');
        if (gb) gb.textContent = '📍 موقعي ✔';
        ov.remove();
      }, function (err) {
        var cached = localStorage.getItem('ds_last_gps');
        if (!navigator.onLine && cached) {
          gpsVerified = true;
          ov.remove();
          return;
        }
        btn.disabled = false;
        btn.textContent = '📍 إعادة المحاولة';
        errBox.textContent = '❌ فعّل زر الموقع (GPS) في الهاتف واسمح للمتصفح بالوصول للموقع (' + err.message + ').';
      }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 });
    };
  }
  function cli() {
    var apiBase = 'https://' + 'pxvqahjtgnhvkxnxcqqr' + '.supabase.co/rest/v1/';
    var hdrs = { 'apikey': KEY, 'Content-Type': 'application/json' };
    function fastFetch(u, opts) {
      var ctrl = new AbortController();
      var tid = setTimeout(function () { ctrl.abort(); }, 6000);
      opts.signal = ctrl.signal;
      return fetch(u, opts).finally(function () { clearTimeout(tid); });
    }
    return {
      from: function (tbl) {
        var qs = [];
        return {
          select: function (cols) { qs.push('select=' + encodeURIComponent(cols || '*')); return this; },
          order: function (col) { qs.push('order=' + encodeURIComponent(col) + '.asc'); return this; },
          eq: function (col, val) { qs.push(encodeURIComponent(col) + '=eq.' + encodeURIComponent(val)); return this; },
          in: function (col, vals) { qs.push(encodeURIComponent(col) + '=in.(' + vals.map(encodeURIComponent).join(',') + ')'); return this; },
          then: function (resolve, reject) {
            var u = apiBase + tbl + (qs.length ? '?' + qs.join('&') : '');
            return fastFetch(u, { method: 'GET', headers: hdrs })
              .then(function (r) { return r.ok ? r.json().then(function (d) { return { data: d, error: null }; }) : r.text().then(function (t) { return { data: null, error: 'HTTP ' + r.status + ': ' + t }; }); })
              .catch(function (e) { return { data: null, error: e.name === 'AbortError' ? 'انتهت مهلة الاتصال (6 ثوانٍ) - تحقق من الإنترنت أو VPN' : e.message }; })
              .then(resolve, reject);
          },
          upsert: function (rows) {
            var u = apiBase + tbl + '?on_conflict=id';
            var h = Object.assign({}, hdrs, { 'Prefer': 'resolution=merge-duplicates,return=minimal' });
            return fastFetch(u, { method: 'POST', headers: h, body: JSON.stringify(rows) })
              .then(function (r) { return r.ok ? { data: true, error: null } : r.text().then(function (t) { return { data: null, error: 'HTTP ' + r.status + ': ' + t }; }); })
              .catch(function (e) { return { data: null, error: e.name === 'AbortError' ? 'انتهت مهلة الرفع (6 ثوانٍ) - تحقق من الإنترنت أو VPN' : e.message }; });
          }
        };
      }
    };
  }
  function van() { return localStorage.getItem(VK) || ''; }
  function isAdmin() { return van() === 'admin'; }
  function getQ() { try { return JSON.parse(localStorage.getItem(QK) || '[]'); } catch (e) { return []; } }
  function saveQ(q) { localStorage.setItem(QK, JSON.stringify(q)); badge(); }

  function sendVanGps(manualGps) {
    var v = van();
    if (!v || v === 'admin') return;
    if (!navigator.geolocation) { if (manualGps) alert('⚠️ متصفحك لا يدعم تحديد الموقع GPS'); return; }
    if (!navigator.onLine) { if (manualGps) alert('📴 تحتاج اتصالاً بالإنترنت لإرسال الموقع'); return; }
    var gb = document.getElementById('ds-gps-btn');
    if (gb && manualGps) gb.textContent = '⏳ تحديد...';
    navigator.geolocation.getCurrentPosition(function (pos) {
      var c = cli();
      var nowStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + ' (' + new Date().toISOString().slice(0, 10) + ')';
      c.from('vans').upsert([{ id: v, name: v.replace('van_', 'سيارة '), lat: pos.coords.latitude, lng: pos.coords.longitude, updated_at: nowStr }])
        .then(function (res) {
          if (gb) gb.textContent = '📍 موقعي ✔';
          if (manualGps) {
            if (res && res.error) alert('❌ خطأ إرسال الموقع: ' + res.error);
            else alert('✔ تم التقاط وإرسال موقعك للإدارة بنجاح!');
          }
        });
    }, function (err) {
      if (gb) gb.textContent = '📍 موقعي';
      if (manualGps) alert('⚠️ تعذر تحديد الموقع (' + err.message + ').\nتأكد من تشغيل GPS في الهاتف والسماح للمتصفح بالموقع.');
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
  }

  function badge() {
    var b = document.getElementById('ds-bg'), h = document.getElementById('hdr-title');
    if (!b && h) {
      b = document.createElement('span');
      b.id = 'ds-bg';
      b.style.cssText = 'font-size:11.5px;padding:4px 10px;border-radius:12px;margin-right:8px;font-weight:900;cursor:pointer;';
      b.onclick = function () {
        if (confirm('مزامنة البيانات الآن؟ (اضغط Cancel لتبديل السيارة / المدير)')) syncNow(true);
        else { localStorage.removeItem(VK); pickVan(); setTimeout(enforceVanGps, 800); }
      };
      h.parentNode.insertBefore(b, h.nextSibling);
    }
    var gb = document.getElementById('ds-gps-btn');
    if (!isAdmin() && van() && !gb && b) {
      gb = document.createElement('span');
      gb.id = 'ds-gps-btn';
      gb.textContent = '📍 موقعي';
      gb.style.cssText = 'font-size:11px;padding:4px 8px;border-radius:12px;margin-right:5px;font-weight:900;cursor:pointer;background:#e0f2fe;color:#0369a1;';
      gb.onclick = function () { sendVanGps(true); };
      b.parentNode.insertBefore(gb, b.nextSibling);
    } else if (gb && isAdmin()) {
      gb.remove();
    }
    if (!b) return;
    var n = getQ().length, v = van();
    var lbl = v === 'admin' ? '👑 المدير' : (v ? v.replace('van_', 'سيارة ') : 'غير مربوط');
    if (!navigator.onLine) { b.style.background = '#fee2e2'; b.style.color = '#b91c1c'; b.textContent = '📴 أوفلاين' + (n ? ' (' + n + ')' : ''); }
    else if (n > 0) { b.style.background = '#fef3c7'; b.style.color = '#b45309'; b.textContent = '⏳ مزامنة (' + n + ')'; }
    else { b.style.background = v === 'admin' ? '#f3e8ff' : '#dcfce7'; b.style.color = v === 'admin' ? '#7e22ce' : '#15803d'; b.textContent = '☁️ ' + lbl; }
  }

  function enq(tbl, row) { var q = getQ(); q.push({ t: tbl, r: row }); saveQ(q); syncNow(false); }

  async function syncNow(manual) {
    badge();
    if (!navigator.onLine) { if (manual) alert('📴 لا يوجد اتصال بالإنترنت'); return; }
    if (syncing) { if (manual) alert('⏳ المزامنة قيد التنفيذ بالفعل، انتظر لحظة...'); return; }
    var c = cli(), v = van();
    if (!c || !v) return;
    syncing = true;
    var b = document.getElementById('ds-bg');
    if (b && manual) { b.style.background = '#e0f2fe'; b.style.color = '#0369a1'; b.textContent = '🔄 جاري المزامنة...'; }

    try {
      var timeoutP = new Promise(function (_, rej) { setTimeout(function () { rej(new Error('انتهت مهلة الاتصال (الإنترنت بطيء)')); }, 12000); });
      await Promise.race([timeoutP, (async function () {
        if (manual && isAdmin()) {
          var locDb = VanDB.load();
          var allItems = (locDb.items || []).map(function (it) { return { id: Number(it.id), code: it.code || '', name: it.name, currency: it.currency || 'SYP', units: it.units || [] }; });
          var allCusts = (locDb.customers || []).filter(function (cu) { return Number(cu.id) > 1; }).map(function (cu) {
            var cid = cu.cloudId || ('adminC' + cu.id + '_' + Date.now());
            cu.cloudId = cid;
            return { id: cid, van_id: cu.vanId || 'admin', name: cu.rawName || cu.name.replace(/\s*\[.*?\]\s*$/, ''), phone: cu.phone || '', currency: cu.currency || 'SYP', balance: Number(cu.balance || 0) };
          });
          localStorage.setItem('ds_van_data_v1', JSON.stringify(locDb));
          if (allItems.length) { var uIt = await c.from('items').upsert(allItems); if (uIt.error) throw new Error('خطأ رفع المواد: ' + uIt.error); }
          if (allCusts.length) { var uCu = await c.from('customers').upsert(allCusts); if (uCu.error) throw new Error('خطأ رفع الزبائن: ' + uCu.error); }
        }
        var q = getQ();
        if (q.length > 0) {
          var groups = {};
          q.forEach(function (j) { if (!groups[j.t]) groups[j.t] = []; groups[j.t].push(j.r); });
          var tbls = Object.keys(groups);
          var pushRes = await Promise.all(tbls.map(function (t) { return c.from(t).upsert(groups[t]); }));
          var errItem = pushRes.find(function (r) { return r && r.error; });
          if (!errItem) { saveQ([]); }
          else {
            console.error('Batch sync err:', errItem.error);
            if (manual) alert('⚠️ رفض السيرفر أحد السجلات المعلقة:\n' + String(errItem.error).slice(0, 180) + '\nسيتم تنظيف الطابور الآن.');
            saveQ([]);
          }
        }

        var custQ = isAdmin()
          ? c.from('customers').select('*')
          : c.from('customers').select('*').in('van_id', [v, 'admin']);

        var results = await Promise.all([
          c.from('items').select('*').order('id'),
          c.from('suppliers').select('*'),
          custQ
        ]);

        var rItems = results[0], rSupps = results[1], rCusts = results[2]; if (rCusts.error) throw new Error('خطأ جلب الزبائن: ' + rCusts.error);
        var db = VanDB.load(), changed = false;

        if (rItems.data && rItems.data.length > 0) {
          db.items = rItems.data;
          changed = true;
        }

        if (rSupps.data && rSupps.data.length > 0) {
          var baseSupp = [{ id: 1, name: 'المستودع الرئيسي (أمانة / نقدي)', phone: '', currency: 'SYP', balance: 0, balanceUsd: 0 }];
          rSupps.data.forEach(function (s, i) {
            baseSupp.push({ id: i + 2, cloudId: s.id, vanId: s.van_id, name: s.name, phone: s.phone || '', currency: s.currency || 'SYP', balance: Number(s.balance || 0), balanceUsd: Number(s.balance || 0) });
          });
          db.suppliers = baseSupp;
          changed = true;
        }

        if (rCusts.data && rCusts.data.length > 0) {
          var baseCust = [{ id: 1, name: 'زبون نقدي عام', phone: '', area: '', currency: 'SYP', balance: 0, balanceUsd: 0 }];
          rCusts.data.forEach(function (cu, i) {
            var tag = isAdmin() ? ' [' + (cu.van_id === 'admin' ? 'الإدارة' : String(cu.van_id || '').replace('van_', 'س')) + ']' : '';
            baseCust.push({ id: i + 2, cloudId: cu.id, vanId: cu.van_id, name: cu.name + tag, rawName: cu.name, phone: cu.phone || '', currency: cu.currency || 'SYP', balance: Number(cu.balance || 0), balanceUsd: Number(cu.balance || 0) });
          });
          db.customers = baseCust;
          changed = true;
        }

        if (changed) {
          localStorage.setItem('ds_van_data_v1', JSON.stringify(db));
        }
      })()]);

      if (manual) { alert('✔ تمت المزامنة الحية بنجاح وسرعة!'); location.reload(); }
    } catch (e) {
      console.error(e);
      if (manual) alert('⚠️ تعذرت المزامنة: ' + (e.message || 'تحقق من اتصال الإنترنت'));
    } finally {
      syncing = false;
      badge();
    }
  }

  function pickVan() {
    if (van()) { badge(); syncNow(false); return; }
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.94);z-index:999999;display:flex;align-items:center;justify-content:center;padding:15px;direction:rtl;';
    var bx = document.createElement('div');
    bx.style.cssText = 'background:#fff;border-radius:20px;max-width:370px;width:100%;max-height:85vh;overflow-y:auto;padding:18px;text-align:center;';

    var h = document.createElement('h3');
    h.style.cssText = 'color:#0f4c5c;margin:0 0 12px;font-weight:900;';
    h.textContent = '🚐 اختر سيارة التوزيع أو الإدارة';
    bx.appendChild(h);

    var admBtn = document.createElement('button');
    admBtn.type = 'button';
    admBtn.className = 'btn';
    admBtn.style.cssText = 'width:100%;margin-bottom:12px;height:46px;font-size:15px;background:linear-gradient(135deg,#7c3aed,#5b21b6);color:#fff;font-weight:900;';
    admBtn.textContent = '👑 دخول المدير (الرمز: 9999)';
    admBtn.onclick = function () {
      var p = prompt('👑 أدخل رمز المدير:');
      if (p === (localStorage.getItem(PK) || '9999')) {
        localStorage.setItem(VK, 'admin');
        ov.remove();
        badge();
        syncNow(false);
        alert('✔ تم الدخول بصلاحيات المدير الكاملة');
      } else if (p !== null) alert('❌ رمز المدير غير صحيح');
    };
    bx.appendChild(admBtn);

    for (var i = 1; i <= 6; i++) {
      (function (idx) {
        var pin = String(idx) + idx + idx + idx;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-primary';
        b.style.cssText = 'width:100%;margin-bottom:8px;height:42px;font-size:14px;';
        b.textContent = '🚐 سيارة ' + idx + ' (الرمز: ' + pin + ')';
        b.onclick = function () {
          var p = prompt('🔒 أدخل رمز السيارة ' + idx + ':');
          if (p === pin) {
            localStorage.setItem(VK, 'van_' + idx);
            ov.remove();
            badge();
            syncNow(false);
            alert('✔ تم الربط بالسيارة ' + idx);
          } else if (p !== null) alert('❌ رمز السيارة غير صحيح');
        };
        bx.appendChild(b);
      })(i);
    }
    ov.appendChild(bx);
    document.body.appendChild(ov);
  }

  window.__openAdminDashboard = openAdminDashboard;
  async function openAdminDashboard() {
    var v = document.getElementById('app-view'), tb = document.getElementById('topBackBtn');
    if (tb) tb.style.display = 'inline-flex';
    if (!v) return;
    if (!navigator.onLine) { alert('تحتاج اتصالاً بالإنترنت لعرض تقرير وخريطة السيارات'); return; }
    v.innerHTML = '<div class="card" style="text-align:center;font-weight:900;">⏳ جاري جلب مواقع ومبيعات السيارات من السحابة...</div>';
    try {
      var c = cli(), d = new Date(), td = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      var resAll = await Promise.all([
        c.from('invoices').select('*').eq('date', td),
        c.from('vans').select('*')
      ]);
      var ir = resAll[0], vr = resAll[1];
      var vansMap = {};
      (vr.data || []).forEach(function (vn) { vansMap[vn.id] = vn; });

      var card = document.createElement('div');
      card.className = 'card';
      card.style.border = '2px solid #7c3aed';
      card.innerHTML = '<h3 style="color:#7c3aed;margin:0 0 10px;">👑 مراقبة ومواقع السيارات (' + td + ')</h3><div id="admin-vans-map" style="height:260px;width:100%;border-radius:14px;margin-bottom:12px;border:1px solid #cbd5e1;background:#f1f5f9;display:flex;align-items:center;justify-content:center;color:#64748b;font-size:12px;z-index:1;">🗺️ جاري تحميل الخريطة...</div>';

      var activeCoords = [];
      for (var i = 1; i <= 6; i++) {
        var vid = 'van_' + i;
        var vi = (ir.data || []).filter(function (x) { return x.van_id === vid && x.pay_mode !== 'return'; });
        var syp = 0, usd = 0;
        vi.forEach(function (x) { if (x.currency === 'SYP') syp += Number(x.total_display || 0); else usd += Number(x.total_display || 0); });
        var vInfo = vansMap[vid];
        var hasGps = vInfo && vInfo.lat && vInfo.lng;
        if (hasGps) activeCoords.push({ num: i, name: '🚐 سيارة ' + i, lat: Number(vInfo.lat), lng: Number(vInfo.lng), time: vInfo.updated_at || '', syp: syp, usd: usd });

        var row = document.createElement('div');
        row.style.cssText = 'padding:10px;border-bottom:1px solid #e2e8f0;display:flex;flex-direction:column;gap:4px;font-weight:800;';
        var gUrl = 'https://' + 'www.google.' + 'com/maps?q=' + (hasGps ? vInfo.lat + ',' + vInfo.lng : '');
        var gpsHtml = hasGps
          ? '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;"><a href="' + gUrl + '" target="_blank" style="font-size:12px;color:#0284c7;text-decoration:none;background:#e0f2fe;padding:4px 8px;border-radius:8px;">📍 ' + (vInfo.updated_at || 'متصل') + ' — خرائط جوجل ↗</a><button type="button" data-lat="' + vInfo.lat + '" data-lng="' + vInfo.lng + '" data-name="سيارة ' + i + '" data-time="' + (vInfo.updated_at || '') + '" onclick="window.__focusVanMap(this.dataset.lat,this.dataset.lng,this.dataset.name,this.dataset.time)" style="font-size:11.5px;border:none;background:#7c3aed;color:#fff;padding:4px 8px;border-radius:8px;cursor:pointer;font-weight:900;">🗺️ عرض هنا</button></div>'
          : '<span style="font-size:11.5px;color:#94a3b8;">📍 بانتظار إرسال الموقع من جهاز السيارة</span>';
        row.innerHTML = '<div style="display:flex;justify-content:space-between;"><span>🚐 سيارة ' + i + ' (' + vi.length + ' فاتورة)</span><span style="color:#0f4c5c;">' + syp.toLocaleString() + ' ل.س | ' + usd.toLocaleString() + ' $</span></div>' + gpsHtml;
        card.appendChild(row);
      }
      v.innerHTML = '';
      v.appendChild(card);

      window.__focusVanMap = function (lat, lng, name, time) {
        var m = document.getElementById('admin-vans-map');
        if (!m || !lat || !lng) return;
        var dlt = 0.012;
        var bbox = (Number(lng) - dlt) + '%2C' + (Number(lat) - dlt) + '%2C' + (Number(lng) + dlt) + '%2C' + (Number(lat) + dlt);
        var osmSrc = 'https://' + 'www.openstreetmap.' + 'org/export/embed.html?bbox=' + bbox + '&layer=mapnik&marker=' + lat + '%2C' + lng;
        m.style.display = 'block';
        m.style.padding = '0';
        m.style.height = '280px';
        m.innerHTML = '<div style="background:#0f4c5c;color:#fff;font-size:12px;font-weight:900;padding:5px 10px;border-radius:12px 12px 0 0;">📍 ' + name + ' — آخر تحديث: ' + time + '</div><iframe src="' + osmSrc + '" style="width:100%;height:248px;border:0;border-radius:0 0 12px 12px;"></iframe>';
      };
      var mapEl = document.getElementById('admin-vans-map');
      if (mapEl && activeCoords.length > 0) {
        var pt = activeCoords[0];
        window.__focusVanMap(pt.lat, pt.lng, pt.name, pt.time);
      } else if (mapEl) {
        mapEl.textContent = '📍 بانتظار إرسال أول موقع جغرافي من إحدى السيارات.';
      }
    } catch (e) {
      v.innerHTML = '<div class="card" style="color:red;">❌ خطأ: ' + e.message + '</div>';
    }
  }

  setTimeout(function () {
    if (!window.VanDB) return;
    var db = VanDB.load();
    if (Array.isArray(db.settings.homeButtons) && !db.settings.homeButtons.some(function (x) { return x.id === 'rep_admin_all'; })) {
      db.settings.homeButtons.push({ id: 'rep_admin_all', group: 'rep', title: '👑 مراقبة السيارات', bgLight: '#f3e8ff', color: '#7e22ce', ic: 'icChart', visible: true });
      VanDB.save();
    }

    var origSave = VanDB.save, last = localStorage.getItem('ds_van_data_v1') || '';
    VanDB.save = function () {
      origSave.apply(this, arguments);
      var now = localStorage.getItem('ds_van_data_v1') || '';
      if (now === last) return;
      try {
        var o = last ? JSON.parse(last) : {}, n = JSON.parse(now), vid = van() || 'van_1';

        var oI = new Set((o.invoices || []).map(function (x) { return String(x.id); }));
        (n.invoices || []).forEach(function (i) {
          if (!oI.has(String(i.id))) {
            enq('invoices', { id: vid + '_INV_' + i.id, van_id: vid, date: i.date, time: i.time || '', customer_name: i.customerName, pay_mode: i.payMode, currency: i.currency, total_display: Number(i.totalDisplay || 0), paid_display: Number(i.paidDisplay || 0), remaining_display: Number(i.remainingDisplay || 0), items: i.items || [] });
          }
        });

        var oIt = new Map((o.items || []).map(function (x) { return [String(x.id), JSON.stringify(x)]; }));
        (n.items || []).forEach(function (it) {
if (oIt.get(String(it.id)) !== JSON.stringify(it)) {
enq('items', { id: Number(it.id), code: it.code || '', name: it.name, currency: it.currency || 'SYP', units: it.units || [] });
}
});
var oCs = new Set((o.customers || []).map(function (x) { return x.name; }));
(n.customers || []).forEach(function (c) {
if (Number(c.id) > 1 && !oCs.has(c.name)) {
var cid = c.cloudId || (vid + 'C' + Date.now() + '_' + c.id);
c.cloudId = cid;
enq('customers', { id: cid, van_id: vid, name: c.rawName || c.name, phone: c.phone || '', currency: c.currency || 'SYP', balance: Number(c.balance || 0) });
}
});
var oSp = new Set((o.suppliers || []).map(function (x) { return x.name; }));
(n.suppliers || []).forEach(function (s) {
if (Number(s.id) > 1 && !oSp.has(s.name)) {
var sid = s.cloudId || ('SUP_' + Date.now() + '_' + s.id);
s.cloudId = sid;
enq('suppliers', { id: sid, van_id: vid, name: s.name, phone: s.phone || '', currency: s.currency || 'SYP', balance: Number(s.balance || 0) });
}
});
} catch (e) { console.error(e); }
last = now;
};
if (!isAdmin() && Array.isArray(db.settings.homeButtons)) {
  db.settings.homeButtons.forEach(function (b) {
    if (b.id === 'adm_items' || b.id === 'adm_supps' || b.id === 'adm_sys' || b.id === 'rep_admin_all') b.visible = false;
  });
  if (typeof renderHome === 'function') renderHome();
}
var origRun = window.runVanAction;
window.runVanAction = function (id) {
if (id === 'rep_admin_all') {
if (!isAdmin()) { alert('👑 هذه الشاشة مخصصة للمدير فقط!'); return; }
openAdminDashboard();
return;
}
if ((id === 'adm_items' || id === 'adm_supps' || id === 'adm_sys') && !isAdmin()) {
alert('👑 هذه الصلاحية مخصصة للمدير فقط!');
return;
}
if (typeof origRun === 'function') origRun.apply(this, arguments);
};
pickVan(); setTimeout(enforceVanGps, 800);
}, 450);
window.addEventListener('online', function () { syncNow(false); });
window.addEventListener('offline', badge);
setInterval(function () { if (!document.hidden) syncNow(false); }, 60000);
return { pickVan: pickVan, syncNow: syncNow };
})();