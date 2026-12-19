(function() {
  const SECRET_SALT = "DAMEN_VAN_2026_SY_#9981";
  const MAX_DEMO_INVOICES = 10;

  // حفظ مزدوج للتفعيل في localStorage + ملف داخلي في الأندرويد لعدم ضياع التفعيل عند التحديث
  async function persistLicenseBackup(devId, key) { try { if (window.DamensoftNative && window.DamensoftNative.saveBackup) { window.DamensoftNative.saveBackup("damensoft_van_lic.txt", JSON.stringify({ devId, key })); } } catch (e) {}
    try {
      const payload = JSON.stringify({ devId, key });
      const plugins = window.Capacitor && window.Capacitor.Plugins;
      if (plugins && plugins.Filesystem) {
        await plugins.Filesystem.writeFile({
          path: 'Download/dv_lic_secure.json',
          data: payload,
          directory: 'EXTERNAL_STORAGE',
          encoding: 'utf8'
        });
      }
    } catch (e) {}
  }

  async function restoreLicenseBackupIfNeeded() { try { if (!localStorage.getItem("dv_license_key") && window.DamensoftNative && window.DamensoftNative.readBackup) { const rawL = window.DamensoftNative.readBackup("damensoft_van_lic.txt"); if (rawL && rawL.length > 10) { const p = JSON.parse(rawL); if (p && p.devId && p.key) { localStorage.setItem("dv_device_id", p.devId); localStorage.setItem("dv_license_key", p.key); updateBannerAndCheck(); return; } } } } catch (e) {}
    try {
      if (localStorage.getItem("dv_license_key")) return;
      const plugins = window.Capacitor && window.Capacitor.Plugins;
      if (plugins && plugins.Filesystem) {
        const res = await plugins.Filesystem.readFile({
          path: 'Download/dv_lic_secure.json',
          directory: 'EXTERNAL_STORAGE',
          encoding: 'utf8'
        });
        if (res && res.data) {
          const parsed = JSON.parse(res.data);
          if (parsed && parsed.devId && parsed.key) {
            localStorage.setItem("dv_device_id", parsed.devId);
            localStorage.setItem("dv_license_key", parsed.key);
            updateBannerAndCheck();
          }
        }
      }
    } catch (e) {}
  }

  function getDeviceId() {
    let devId = localStorage.getItem("dv_device_id");
    if (!devId && window.DamensoftNative && window.DamensoftNative.getHardwareDeviceId) {
      const hwId = window.DamensoftNative.getHardwareDeviceId();
      if (hwId) {
        devId = hwId;
        localStorage.setItem("dv_device_id", devId);
      }
    }
    if (!devId) {
      const rand = () => Math.random().toString(36).substring(2, 6).toUpperCase();
      devId = "DV-" + rand() + "-" + rand();
      localStorage.setItem("dv_device_id", devId);
    }
    return devId;
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  function computeExpectedKey(devId) {
    const raw = devId.trim().toUpperCase() + "|" + SECRET_SALT;
    let h1 = 0x811c9dc5, h2 = 0x1b873593;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (ch + i);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    const p1 = (h1 >>> 0).toString(16).toUpperCase().padStart(8, "0");
    const p2 = (h2 >>> 0).toString(16).toUpperCase().padStart(8, "0");
    return p1.slice(0, 4) + "-" + p2.slice(0, 4) + "-" + p1.slice(4, 8);
  }

  function isActivated() {
    const savedKey = localStorage.getItem("dv_license_key");
    if (!savedKey) return false;
    return savedKey.trim().toUpperCase() === computeExpectedKey(getDeviceId());
  }

  function getInvoiceCount() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const val = localStorage.getItem(k);
        if (val && val.indexOf('"invoices"') !== -1) {
          const p = JSON.parse(val);
          if (p && Array.isArray(p.invoices)) return p.invoices.length;
        }
      }
    } catch (e) {}
    return Number(localStorage.getItem("dv_demo_used") || 0);
  }

  function showActivationModal(forced) {
    let overlay = document.getElementById("dv-license-modal");
    if (overlay) overlay.remove();

    const devId = getDeviceId();
    overlay = document.createElement("div");
    overlay.id = "dv-license-modal";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.88);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit;direction:rtl;";

    overlay.innerHTML = `
      <div style="background:#fff;border-radius:16px;max-width:400px;width:100%;padding:20px;box-shadow:0 20px 40px rgba(0,0,0,0.4);text-align:center;">
        <div style="font-size:38px;margin-bottom:6px;">🔐</div>
        <h2 style="margin:0 0 8px;color:#0f4c5c;font-size:18px;">تفعيل النسخة الكاملة - الضامن للموزعين</h2>
        <p style="margin:0 0 14px;color:#475569;font-size:13px;line-height:1.6;">
          ${forced ? "لقد استنفدت الحد المجاني للنسخة التجريبية (" + MAX_DEMO_INVOICES + " فواتير). يرجى تفعيل التطبيق للمتابعة." : "اضغط على نسخ الـ ID وأرسله إلى الدعم الفني للحصول على كود التفعيل الدائم."}
        </p>
        <div style="background:#f1f5f9;border:1px dashed #0284c7;border-radius:10px;padding:10px;margin-bottom:12px;">
          <div style="font-size:11px;color:#64748b;font-weight:bold;">رقم الجهاز الخاص بك (ID):</div>
          <div style="font-size:18px;font-weight:900;color:#0f172a;letter-spacing:1px;margin:4px 0;direction:ltr;">${devId}</div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:6px;">
            <button id="dv-copy-btn" type="button" style="background:#0284c7;color:#fff;border:none;border-radius:8px;padding:7px 14px;font-size:13px;font-weight:bold;cursor:pointer;">📋 نسخ الـ ID</button>
            <button id="dv-wa-support-btn" type="button" style="background:#16a34a;color:#fff;border:none;border-radius:8px;padding:7px 14px;font-size:13px;font-weight:bold;cursor:pointer;">💬 إرسال واتساب للدعم</button>
          </div>
        </div>
        <input id="dv-key-input" type="text" placeholder="أدخل كود التفعيل هنا (XXXX-XXXX-XXXX)" style="width:100%;height:44px;border:2px solid #cbd5e1;border-radius:10px;text-align:center;font-size:16px;font-weight:bold;letter-spacing:1px;margin-bottom:12px;direction:ltr;text-transform:uppercase;" />
        <button id="dv-activate-btn" type="button" style="width:100%;height:44px;background:#16a34a;color:#fff;border:none;border-radius:10px;font-size:15px;font-weight:bold;cursor:pointer;margin-bottom:8px;">✅ تفعيل التطبيق الآن</button>
        ${forced ? "" : '<button id="dv-close-btn" type="button" style="width:100%;height:38px;background:#e2e8f0;color:#334155;border:none;border-radius:10px;font-size:13px;font-weight:bold;cursor:pointer;">متابعة النسخة التجريبية</button>'}
      </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById("dv-copy-btn").onclick = function() {
      copyTextSafe(devId);
      this.textContent = "✔ تم نسخ الـ ID!";
      this.style.background = "#16a34a";
    };

    document.getElementById("dv-wa-support-btn").onclick = function() {
      copyTextSafe(devId);
      const msg = encodeURIComponent("مرحباً الدعم الفني لنظام الضامن للموزعين، يرجى تفعيل نسختي.\nرقم الجهاز (ID): " + devId);
      const isAndroid = /Android/i.test(navigator.userAgent);
      if (isAndroid) {
        window.location.href = "whatsapp://send?phone=963955500911&text=" + msg;
      } else {
        window.open("https://wa.me" + msg, "_blank");
      }
    };

    document.getElementById("dv-activate-btn").onclick = async function() {
      const rawInp = document.getElementById("dv-key-input").value.trim().toUpperCase();
      const mKey = rawInp.match(/[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}/);
      const inp = mKey ? mKey[0] : rawInp;
      if (inp === computeExpectedKey(devId)) {
        localStorage.setItem("dv_license_key", inp);
        await persistLicenseBackup(devId, inp);
        alert("🎉 تم تفعيل النسخة الكاملة بنجاح! شكراً لثقتكم بالضامن سوفت.");
        location.reload();
      } else {
        alert("❌ كود التفعيل غير صحيح لهذا الجهاز! تأكد من إرسال رقم الـ ID الصحيح.");
      }
    };

    const closeBtn = document.getElementById("dv-close-btn");
    if (closeBtn) closeBtn.onclick = () => overlay.remove();
  }

  function updateBannerAndCheck() {
    const bar = document.getElementById("dv-demo-banner");
    if (isActivated()) {
      if (bar) bar.remove();
      persistLicenseBackup(getDeviceId(), localStorage.getItem("dv_license_key"));
      return;
    }
    const used = getInvoiceCount();
    const rem = Math.max(0, MAX_DEMO_INVOICES - used);
    const devId = getDeviceId();

    if (!bar) {
      const newBar = document.createElement("div");
      newBar.id = "dv-demo-banner";
      newBar.style.cssText = "background:#fef3c7;color:#92400e;border-bottom:1px solid #f59e0b;padding:6px 10px;font-size:12px;font-weight:bold;display:flex;justify-content:space-between;align-items:center;gap:6px;z-index:49;";
      newBar.innerHTML = `
        <span id="dv-rem-text">⚠️ تجريبي (متبقي ${rem}/${MAX_DEMO_INVOICES})</span>
        <div style="display:flex;gap:6px;align-items:center;">
          <button id="dv-top-copy-id" type="button" style="background:#0284c7;color:#fff;border:none;border-radius:6px;padding:4px 9px;font-size:11.5px;font-weight:bold;cursor:pointer;">📋 نسخ الـ ID</button>
          <button id="dv-top-act-btn" type="button" style="background:#d97706;color:#fff;border:none;border-radius:6px;padding:4px 9px;font-size:11.5px;font-weight:bold;cursor:pointer;">تفعيل</button>
        </div>
      `;
      document.body.insertBefore(newBar, document.body.firstChild);

      document.getElementById("dv-top-copy-id").onclick = function(e) {
        e.stopPropagation();
        copyTextSafe(devId);
        this.textContent = "✔ تم النسخ";
        this.style.background = "#16a34a";
        setTimeout(() => {
          this.textContent = "📋 نسخ الـ ID";
          this.style.background = "#0284c7";
        }, 2500);
      };

      document.getElementById("dv-top-act-btn").onclick = function(e) {
        e.stopPropagation();
        showActivationModal(rem === 0);
      };
    } else {
      const remEl = document.getElementById("dv-rem-text");
      if (remEl) remEl.textContent = `⚠️ تجريبي (متبقي ${rem}/${MAX_DEMO_INVOICES})`;
    }

    if (used >= MAX_DEMO_INVOICES && !document.getElementById("dv-license-modal")) {
      showActivationModal(true);
    }
  }

  window.addEventListener("DOMContentLoaded", async () => {
    await restoreLicenseBackupIfNeeded();
    updateBannerAndCheck();
    setInterval(updateBannerAndCheck, 2500);
  });
})();