// disclaimer.js - MedSearch Yemen
// وحدة إخلاء المسؤولية الطبي (v2: تحمّل تعطّل التخزين، إتاحة الوصول، وإعادة العرض عند تغيير النسخة)
(function () {
  // ارفع هذا الرقم عند تغيير نص الإخلاء جوهرياً ليُعرض لكل المستخدمين من جديد
  var DISCLAIMER_VERSION = '2';
  var KEY = 'disclaimerAccepted';
  var VKEY = 'disclaimerVersion';

  function store(op, k, v) {
    try { return op === 'get' ? localStorage.getItem(k) : localStorage.setItem(k, v); }
    catch (e) { return null; }   // تخزين معطّل (وضع خاص/حظر): لا نكسر الصفحة
  }

  // المستخدمون القدامى لديهم 'true' بلا نسخة، وتُعدّ النسخة 1
  if (store('get', KEY) === 'true' && (store('get', VKEY) || '1') === DISCLAIMER_VERSION) return;

  function showDisclaimer() {
    if (document.getElementById('medical-disclaimer')) return;
    var html =
      '<div id="medical-disclaimer" role="dialog" aria-modal="true" aria-labelledby="disclaimer-title" style="' +
        'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.85);z-index:99999;' +
        'display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl;' +
        'font-family:\'Tajawal\',sans-serif;overflow-y:auto;">' +
        '<div style="background:#1a1a2e;color:#fff;max-width:500px;max-height:100%;overflow-y:auto;padding:25px;' +
          'border-radius:16px;border:2px solid #0d7377;text-align:right;box-shadow:0 10px 40px rgba(0,0,0,0.5);">' +
          '<h2 id="disclaimer-title" style="color:#ffcc00;margin-top:0;text-align:center;">⚠️ إخلاء المسؤولية الطبي</h2>' +
          '<p style="line-height:1.8;font-size:15px;">هذا التطبيق <strong>محرك بحث طبي</strong> يهدف إلى توفير المعلومات الطبية للأغراض <strong>التعليمية والمعلوماتية فقط</strong>.</p>' +
          '<p style="line-height:1.8;font-size:15px;">المعلومات الموجودة فيه <strong>لا تُغني بأي حال من الأحوال عن استشارة الطبيب المختص أو الصيدلي</strong>، ولا يجب استخدامها لتشخيص أو علاج أي حالة طبية.</p>' +
          '<p style="line-height:1.8;font-size:15px;">الحاسبات والجرعات المعروضة أدوات مساعدة تقريبية، وتتطلب التحقق من النشرة الدوائية أو المرجع المعتمد قبل أي استخدام سريري.</p>' +
          '<p style="line-height:1.8;font-size:15px;">في حالة الطوارئ الطبية، يرجى الاتصال بالجهات المختصة أو التوجه فوراً إلى أقرب منشأة صحية.</p>' +
          '<p style="font-size:13px;opacity:.85;text-align:center;margin:10px 0 0;">' +
            '<a href="terms.html" target="_blank" rel="noopener" style="color:#7dd3d8;">الشروط والأحكام</a> · ' +
            '<a href="privacy.html" target="_blank" rel="noopener" style="color:#7dd3d8;">سياسة الخصوصية</a></p>' +
          '<button id="disclaimer-accept-btn" style="background:#0d7377;color:#fff;border:none;padding:12px 30px;' +
            'border-radius:8px;font-size:16px;cursor:pointer;width:100%;margin-top:15px;font-weight:bold;' +
            'transition:background 0.3s;">أوافق وأفهم</button>' +
        '</div></div>';

    document.body.insertAdjacentHTML('beforeend', html);
    var prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    var btn = document.getElementById('disclaimer-accept-btn');
    btn.addEventListener('click', function () {
      store('set', KEY, 'true');
      store('set', VKEY, DISCLAIMER_VERSION);
      var el = document.getElementById('medical-disclaimer');
      if (el) el.remove();                       // يُغلق دائماً حتى لو فشل التخزين
      document.body.style.overflow = prevOverflow;
    });
    btn.addEventListener('mouseenter', function () { btn.style.background = '#0a5c5f'; });
    btn.addEventListener('mouseleave', function () { btn.style.background = '#0d7377'; });
    try { btn.focus(); } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showDisclaimer);
  } else {
    showDisclaimer();
  }
})();
