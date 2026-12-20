import { NextResponse } from "next/server";
import { readDbAsync } from "@/lib/db";

/**
 * Lightweight, asynchronous embeddable JavaScript snippet for any storefront.
 * Includes specialized interactive renderers for:
 * - spin-to-win (animated wheel with probability-weighted prizes & lead capture)
 * - lead-capture-popups (email + WhatsApp opt-in form & instant coupon)
 * - cookie-consent (GDPR/KVKK banner + granular preference toggles)
 * - exit-intent-survey (multiple-choice micro-survey + optional comment)
 * - discount-ticker (collapsed side tab + copyable coupon drawer)
 * - campaign-alerts (floating announcement bell + expandable promo list)
 * - default promo card for remaining widgets
 *
 * Usage: <script async src="https://your-host/api/widget.js?storeId=str_xxx"></script>
 */
export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const storeId = searchParams.get("storeId") || "";

  const db = await readDbAsync();
  const store = db.stores.find((s) => s.id === storeId);
  const activeWidgets = store
    ? db.widgets.filter((w) => w.tenantId === store.tenantId && w.enabled)
    : [];

  const payload = JSON.stringify({
    storeId,
    endpoint: `${origin}/api/events`,
    widgets: activeWidgets.map((w) => ({
      id: w.id,
      slug: w.widgetSlug,
      theme: w.theme,
      targeting: w.targeting,
      trigger: w.trigger,
      abTestEnabled: w.abTestEnabled,
      variantBHeadline: w.variantBHeadline,
      content: w.content,
    })),
  });

  const script = `(function(){
  if(window.__bikrichatLoaded) return;
  window.__bikrichatLoaded = true;
  var cfg = ${payload};
  if(!cfg.widgets || !cfg.widgets.length) return;

  var isReturning = false;
  try {
    isReturning = !!localStorage.getItem("bc_visited");
    localStorage.setItem("bc_visited", "1");
  } catch(e){}

  function esc(str){
    return String(str || "").replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }

  function track(widgetId, eventType, extra){
    try {
      fetch(cfg.endpoint, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(Object.assign({ storeId: cfg.storeId, widgetId: widgetId, eventType: eventType }, extra || {}))
      });
    } catch(e){}
  }

  function matchesTarget(w){
    var isMobile = window.innerWidth < 768;
    if(w.targeting.device === "desktop" && isMobile) return false;
    if(w.targeting.device === "mobile" && !isMobile) return false;
    if(w.targeting.visitorType === "new" && isReturning) return false;
    if(w.targeting.visitorType === "returning" && !isReturning) return false;
    var pat = (w.targeting.pagePattern || "*").trim();
    if(pat && pat !== "*"){
      var regex = new RegExp("^" + pat.replace(/[.+?^\${}()|[\\]\\\\]/g, "\\\\$&").replace(/\\*/g, ".*") + "$");
      if(!regex.test(window.location.pathname)) return false;
    }
    return true;
  }

  function getHeadline(w){
    var useB = w.abTestEnabled && w.variantBHeadline && Math.random() > 0.5;
    return useB ? w.variantBHeadline : w.content.headline;
  }

  function applyPos(el, pos){
    if(pos === "bottom-left"){ el.style.left="20px"; el.style.bottom="20px"; }
    else if(pos === "top-bar"){ el.style.top="16px"; el.style.left="50%"; el.style.transform="translateX(-50%)"; }
    else if(pos === "center-modal"){ el.style.top="50%"; el.style.left="50%"; el.style.transform="translate(-50%,-50%)"; }
    else if(pos === "side-tab"){ el.style.right="0"; el.style.top="50%"; el.style.transform="translateY(-50%)"; }
    else { el.style.right="20px"; el.style.bottom="20px"; }
  }

  function baseBox(w, maxW){
    var el = document.createElement("div");
    el.setAttribute("data-bikrichat-widget", w.slug);
    el.style.cssText = "position:fixed;z-index:999999;font-family:system-ui,-apple-system,sans-serif;width:calc(100% - 32px);max-width:" + (maxW || 360) + "px;padding:18px;border-radius:16px;box-shadow:0 16px 40px rgba(15,23,42,0.22);border:1px solid rgba(15,23,42,0.1);box-sizing:border-box;background:" + w.theme.backgroundColor + ";color:" + w.theme.textColor + ";";
    applyPos(el, w.theme.position);
    return el;
  }

  /* 1. SPIN TO WIN */
  function renderSpinToWin(w){
    var prizes = (w.content.prizes && w.content.prizes.length >= 2) ? w.content.prizes : [
      { label: "10% OFF", probability: 40, code: "SPIN10" },
      { label: "Free Ship", probability: 30, code: "FREESHIP" },
      { label: "15% OFF", probability: 20, code: "SPIN15" },
      { label: "5% OFF", probability: 10, code: "SPIN5" }
    ];
    var colors = [w.theme.primaryColor, "#0f172a", "#10b981", "#334155", "#059669", "#475569"];
    var segDeg = 360 / prizes.length;
    var stops = prizes.map(function(_, i){
      return colors[i % colors.length] + " " + (i * segDeg) + "deg " + ((i + 1) * segDeg) + "deg";
    }).join(", ");

    var el = baseBox(w, 380);
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:start;gap:10px;">' +
        '<strong style="font-size:16px;">' + esc(getHeadline(w)) + '</strong>' +
        '<button data-bc-close="1" aria-label="Close" style="background:none;border:none;cursor:pointer;font-size:20px;line-height:1;color:inherit;">&times;</button>' +
      '</div>' +
      '<p style="margin:6px 0 12px;font-size:12px;opacity:0.8;">' + esc(w.content.subtext) + '</p>' +
      '<div style="position:relative;width:180px;height:180px;margin:0 auto 14px;">' +
        '<div style="position:absolute;top:-8px;left:50%;transform:translateX(-50%);z-index:2;width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-top:14px solid #ef4444;"></div>' +
        '<div data-bc-wheel="1" style="width:100%;height:100%;border-radius:50%;border:4px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,0.18);transition:transform 3.2s cubic-bezier(0.17,0.67,0.12,0.99);background:conic-gradient(' + stops + ');position:relative;"></div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-bottom:10px;font-size:10px;">' +
        prizes.map(function(p, i){
          return '<span style="display:inline-flex;align-items:center;gap:4px;"><i style="width:8px;height:8px;border-radius:50%;display:inline-block;background:' + colors[i % colors.length] + ';"></i>' + esc(p.label) + '</span>';
        }).join("") +
      '</div>' +
      '<form data-bc-spin-form="1" style="display:flex;flex-direction:column;gap:8px;">' +
        '<input data-bc-email="1" type="email" required placeholder="Enter your email to spin..." style="padding:9px 11px;border-radius:9px;border:1px solid rgba(15,23,42,0.2);font-size:12px;outline:none;color:#0f172a;background:#fff;" />' +
        '<button type="submit" style="padding:10px;border:none;border-radius:10px;cursor:pointer;font-weight:700;font-size:13px;color:#fff;background:' + w.theme.primaryColor + ';">' + esc(w.content.ctaText || "Spin the Wheel") + '</button>' +
      '</form>' +
      '<div data-bc-result="1" style="display:none;text-align:center;margin-top:8px;"></div>';

    el.querySelector("[data-bc-close='1']").onclick = function(){ el.remove(); };
    el.querySelector("[data-bc-spin-form='1']").onsubmit = function(e){
      e.preventDefault();
      var email = el.querySelector("[data-bc-email='1']").value.trim();
      var total = prizes.reduce(function(s, p){ return s + (Number(p.probability) || 1); }, 0);
      var r = Math.random() * total;
      var winnerIdx = 0;
      for(var i=0;i<prizes.length;i++){
        r -= (Number(prizes[i].probability) || 1);
        if(r <= 0){ winnerIdx = i; break; }
      }
      var winner = prizes[winnerIdx];
      var targetAngle = 360 * 5 + (360 - (winnerIdx * segDeg + segDeg / 2));
      var wheel = el.querySelector("[data-bc-wheel='1']");
      wheel.style.transform = "rotate(" + targetAngle + "deg)";
      e.target.style.display = "none";
      track(w.id, "lead_capture", { email: email });
      setTimeout(function(){
        var res = el.querySelector("[data-bc-result='1']");
        res.style.display = "block";
        res.innerHTML = '<div style="font-size:13px;font-weight:700;margin-bottom:6px;">You won: ' + esc(winner.label) + '!</div>' +
          '<button type="button" data-bc-copy="1" style="padding:8px 14px;border-radius:8px;border:1px dashed ' + w.theme.primaryColor + ';background:rgba(22,163,74,0.1);color:#15803d;font-family:monospace;font-weight:700;cursor:pointer;">' + esc(winner.code) + ' (Copy)</button>';
        res.querySelector("[data-bc-copy='1']").onclick = function(){
          if(navigator.clipboard) navigator.clipboard.writeText(winner.code);
          this.textContent = winner.code + " — Copied!";
        };
      }, 3250);
    };
    document.body.appendChild(el);
    track(w.id, "impression");
  }

  /* 2. LEAD CAPTURE POP-UP */
  function renderLeadCapture(w){
    var el = baseBox(w, 360);
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:start;gap:10px;">' +
        '<strong style="font-size:16px;">' + esc(getHeadline(w)) + '</strong>' +
        '<button data-bc-close="1" aria-label="Close" style="background:none;border:none;cursor:pointer;font-size:20px;line-height:1;color:inherit;">&times;</button>' +
      '</div>' +
      '<p style="margin:6px 0 12px;font-size:12px;opacity:0.85;">' + esc(w.content.subtext) + '</p>' +
      '<form data-bc-lead-form="1" style="display:flex;flex-direction:column;gap:8px;">' +
        '<input data-bc-email="1" type="email" required placeholder="Email address" style="padding:9px 11px;border-radius:9px;border:1px solid rgba(15,23,42,0.2);font-size:12px;color:#0f172a;background:#fff;" />' +
        '<input data-bc-phone="1" type="tel" placeholder="WhatsApp phone (optional)" style="padding:9px 11px;border-radius:9px;border:1px solid rgba(15,23,42,0.2);font-size:12px;color:#0f172a;background:#fff;" />' +
        '<label style="display:flex;align-items:start;gap:6px;font-size:11px;opacity:0.85;"><input type="checkbox" required style="margin-top:2px;" /> I agree to receive offers and can opt out anytime.</label>' +
        '<button type="submit" style="padding:10px;border:none;border-radius:10px;cursor:pointer;font-weight:700;font-size:13px;color:#fff;background:' + w.theme.primaryColor + ';">' + esc(w.content.ctaText || "Unlock Offer") + '</button>' +
      '</form>' +
      '<div data-bc-done="1" style="display:none;margin-top:8px;font-size:12px;font-weight:600;"></div>';

    el.querySelector("[data-bc-close='1']").onclick = function(){ el.remove(); };
    el.querySelector("[data-bc-lead-form='1']").onsubmit = function(e){
      e.preventDefault();
      var email = el.querySelector("[data-bc-email='1']").value.trim();
      var phone = el.querySelector("[data-bc-phone='1']").value.trim();
      track(w.id, "lead_capture", { email: email, phone: phone });
      e.target.style.display = "none";
      var done = el.querySelector("[data-bc-done='1']");
      done.style.display = "block";
      done.innerHTML = w.content.couponCode
        ? 'Thanks! Use code <span style="font-family:monospace;padding:3px 7px;border-radius:6px;background:rgba(22,163,74,0.12);color:#15803d;">' + esc(w.content.couponCode) + '</span> at checkout.'
        : 'Thank you for subscribing!';
    };
    document.body.appendChild(el);
    track(w.id, "impression");
  }

  /* 3. COOKIE CONSENT */
  function renderCookieConsent(w){
    try { if(localStorage.getItem("bikrichat_cookie_consent")) return; } catch(e){}
    var el = document.createElement("div");
    el.setAttribute("data-bikrichat-widget", w.slug);
    el.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;z-index:999999;max-width:760px;margin:0 auto;padding:18px 20px;border-radius:16px;box-shadow:0 16px 40px rgba(15,23,42,0.22);border:1px solid rgba(15,23,42,0.12);font-family:system-ui,-apple-system,sans-serif;background:" + w.theme.backgroundColor + ";color:" + w.theme.textColor + ";";
    el.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">' +
        '<div style="flex:1;min-width:220px;">' +
          '<strong style="font-size:14px;">' + esc(getHeadline(w)) + '</strong>' +
          '<p style="margin:4px 0 0;font-size:12px;opacity:0.8;">' + esc(w.content.subtext) + '</p>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<button data-bc-prefs="1" style="padding:8px 12px;border-radius:9px;border:1px solid rgba(15,23,42,0.2);background:transparent;color:inherit;font-size:12px;font-weight:600;cursor:pointer;">Preferences</button>' +
          '<button data-bc-essential="1" style="padding:8px 12px;border-radius:9px;border:1px solid rgba(15,23,42,0.2);background:transparent;color:inherit;font-size:12px;font-weight:600;cursor:pointer;">Essential Only</button>' +
          '<button data-bc-accept="1" style="padding:8px 14px;border-radius:9px;border:none;background:' + w.theme.primaryColor + ';color:#fff;font-size:12px;font-weight:700;cursor:pointer;">' + esc(w.content.ctaText || "Accept All") + '</button>' +
        '</div>' +
      '</div>' +
      '<div data-bc-pref-box="1" style="display:none;margin-top:12px;padding-top:12px;border-top:1px solid rgba(15,23,42,0.1);font-size:12px;">' +
        '<div style="display:flex;flex-wrap:wrap;gap:14px;margin-bottom:10px;">' +
          '<label><input type="checkbox" checked disabled /> Essential (Required)</label>' +
          '<label><input data-bc-ana="1" type="checkbox" checked /> Analytics</label>' +
          '<label><input data-bc-mkt="1" type="checkbox" checked /> Marketing</label>' +
        '</div>' +
        '<button data-bc-save-prefs="1" style="padding:7px 14px;border-radius:8px;border:none;background:' + w.theme.primaryColor + ';color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Save Preferences</button>' +
      '</div>';

    function saveChoice(choice){
      try { localStorage.setItem("bikrichat_cookie_consent", JSON.stringify(choice)); } catch(e){}
      track(w.id, "conversion");
      el.remove();
    }
    el.querySelector("[data-bc-prefs='1']").onclick = function(){
      var b = el.querySelector("[data-bc-pref-box='1']");
      b.style.display = b.style.display === "none" ? "block" : "none";
    };
    el.querySelector("[data-bc-essential='1']").onclick = function(){ saveChoice({ essential: true, analytics: false, marketing: false }); };
    el.querySelector("[data-bc-accept='1']").onclick = function(){ saveChoice({ essential: true, analytics: true, marketing: true }); };
    el.querySelector("[data-bc-save-prefs='1']").onclick = function(){
      saveChoice({
        essential: true,
        analytics: el.querySelector("[data-bc-ana='1']").checked,
        marketing: el.querySelector("[data-bc-mkt='1']").checked
      });
    };
    document.body.appendChild(el);
    track(w.id, "impression");
  }

  /* 4. EXIT INTENT SURVEY */
  function renderExitSurvey(w){
    var options = (w.content.surveyOptions && w.content.surveyOptions.length) ? w.content.surveyOptions : [
      "Shipping cost is too high",
      "Just browsing today",
      "Comparing prices",
      "Couldn't find my size or item"
    ];
    var el = baseBox(w, 360);
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:start;gap:10px;">' +
        '<strong style="font-size:15px;">' + esc(getHeadline(w)) + '</strong>' +
        '<button data-bc-close="1" aria-label="Close" style="background:none;border:none;cursor:pointer;font-size:20px;line-height:1;color:inherit;">&times;</button>' +
      '</div>' +
      '<p style="margin:6px 0 10px;font-size:12px;opacity:0.8;">' + esc(w.content.subtext) + '</p>' +
      '<form data-bc-srv-form="1" style="display:flex;flex-direction:column;gap:7px;">' +
        options.map(function(opt, idx){
          return '<label style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:9px;border:1px solid rgba(15,23,42,0.14);font-size:12px;cursor:pointer;"><input type="radio" name="bc_srv" value="' + esc(opt) + '"' + (idx === 0 ? " checked" : "") + ' /> ' + esc(opt) + '</label>';
        }).join("") +
        '<input data-bc-comment="1" placeholder="Optional note..." style="padding:8px 10px;border-radius:9px;border:1px solid rgba(15,23,42,0.18);font-size:12px;color:#0f172a;background:#fff;" />' +
        '<button type="submit" style="margin-top:4px;padding:9px;border:none;border-radius:9px;cursor:pointer;font-weight:700;font-size:12px;color:#fff;background:' + w.theme.primaryColor + ';">' + esc(w.content.ctaText || "Submit Feedback") + '</button>' +
      '</form>';

    el.querySelector("[data-bc-close='1']").onclick = function(){ el.remove(); };
    el.querySelector("[data-bc-srv-form='1']").onsubmit = function(e){
      e.preventDefault();
      var chosen = el.querySelector("input[name='bc_srv']:checked");
      var comment = el.querySelector("[data-bc-comment='1']").value.trim();
      track(w.id, "survey_response", { choice: chosen ? chosen.value : "Other", comment: comment });
      el.innerHTML = '<div style="text-align:center;padding:12px 0;font-size:13px;font-weight:700;">Thank you for your feedback!</div>';
      setTimeout(function(){ el.remove(); }, 1800);
    };
    document.body.appendChild(el);
    track(w.id, "impression");
  }

  /* 5. DISCOUNT TICKER (SIDE TAB) */
  function renderDiscountTicker(w){
    var wrap = document.createElement("div");
    wrap.setAttribute("data-bikrichat-widget", w.slug);
    wrap.style.cssText = "position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:999999;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;";
    var code = w.content.couponCode || "SAVE10";
    wrap.innerHTML =
      '<button data-bc-tab="1" style="writing-mode:vertical-rl;text-orientation:mixed;padding:14px 10px;border:none;border-radius:12px 0 0 12px;cursor:pointer;font-weight:700;font-size:12px;color:#fff;background:' + w.theme.primaryColor + ';box-shadow:-4px 4px 16px rgba(0,0,0,0.16);">' + esc(getHeadline(w)) + '</button>' +
      '<div data-bc-drawer="1" style="display:none;width:240px;padding:16px;background:' + w.theme.backgroundColor + ';color:' + w.theme.textColor + ';box-shadow:-8px 8px 28px rgba(0,0,0,0.18);border-radius:12px 0 0 12px;border:1px solid rgba(15,23,42,0.1);">' +
        '<div style="font-size:13px;font-weight:700;">' + esc(getHeadline(w)) + '</div>' +
        '<p style="margin:4px 0 10px;font-size:11px;opacity:0.8;">' + esc(w.content.subtext) + '</p>' +
        '<button data-bc-copy="1" style="width:100%;padding:8px;border-radius:8px;border:1px dashed ' + w.theme.primaryColor + ';background:rgba(22,163,74,0.1);color:#15803d;font-family:monospace;font-weight:700;font-size:13px;cursor:pointer;">' + esc(code) + '</button>' +
      '</div>';

    var open = false;
    var tab = wrap.querySelector("[data-bc-tab='1']");
    var drawer = wrap.querySelector("[data-bc-drawer='1']");
    tab.onclick = function(){
      open = !open;
      drawer.style.display = open ? "block" : "none";
      if(open) track(w.id, "click");
    };
    wrap.querySelector("[data-bc-copy='1']").onclick = function(){
      if(navigator.clipboard) navigator.clipboard.writeText(code);
      this.textContent = code + " — Copied!";
      track(w.id, "conversion");
    };
    document.body.appendChild(wrap);
    track(w.id, "impression");
  }

  /* 6. CAMPAIGN ALERTS (ANNOUNCEMENT BELL) */
  function renderCampaignAlerts(w){
    var items = (w.content.announcements && w.content.announcements.length) ? w.content.announcements : [
      { title: getHeadline(w), detail: w.content.subtext }
    ];
    var wrap = document.createElement("div");
    wrap.setAttribute("data-bikrichat-widget", w.slug);
    wrap.style.cssText = "position:fixed;z-index:999999;font-family:system-ui,-apple-system,sans-serif;";
    applyPos(wrap, w.theme.position === "bottom-left" ? "bottom-left" : "bottom-right");
    wrap.innerHTML =
      '<div data-bc-panel="1" style="display:none;width:300px;margin-bottom:10px;padding:14px;border-radius:14px;background:' + w.theme.backgroundColor + ';color:' + w.theme.textColor + ';box-shadow:0 12px 32px rgba(0,0,0,0.18);border:1px solid rgba(15,23,42,0.1);">' +
        '<div style="font-size:13px;font-weight:700;margin-bottom:8px;">Store Announcements</div>' +
        items.map(function(a){
          return '<div style="padding:8px;border-radius:8px;background:rgba(15,23,42,0.04);margin-bottom:6px;"><div style="font-size:12px;font-weight:700;">' + esc(a.title) + '</div><div style="font-size:11px;opacity:0.8;margin-top:2px;">' + esc(a.detail) + '</div></div>';
        }).join("") +
      '</div>' +
      '<button data-bc-bell="1" aria-label="Campaign Alerts" style="position:relative;width:52px;height:52px;border-radius:50%;border:none;cursor:pointer;background:' + w.theme.primaryColor + ';color:#fff;font-size:20px;box-shadow:0 8px 24px rgba(0,0,0,0.22);display:flex;align-items:center;justify-content:center;margin-left:auto;">&#128276;<span style="position:absolute;top:-2px;right:-2px;min-width:18px;height:18px;border-radius:999px;background:#ef4444;color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;">' + items.length + '</span></button>';

    var panel = wrap.querySelector("[data-bc-panel='1']");
    wrap.querySelector("[data-bc-bell='1']").onclick = function(){
      var show = panel.style.display === "none";
      panel.style.display = show ? "block" : "none";
      if(show) track(w.id, "click");
    };
    document.body.appendChild(wrap);
    track(w.id, "impression");
  }

  /* DEFAULT WIDGET CARD */
  function renderDefault(w){
    var el = baseBox(w, 340);
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:start;gap:12px;"><strong style="font-size:15px;">' + esc(getHeadline(w)) + '</strong><button data-bc-close="1" aria-label="Close" style="background:none;border:none;cursor:pointer;font-size:18px;line-height:1;color:inherit;">&times;</button></div>' +
      '<p style="margin:6px 0 12px;font-size:13px;opacity:0.85;">' + esc(w.content.subtext) + '</p>' +
      (w.content.couponCode ? '<div style="font-family:monospace;font-weight:700;padding:6px 10px;border-radius:8px;background:rgba(22,163,74,0.12);color:#15803d;margin-bottom:10px;display:inline-block;">' + esc(w.content.couponCode) + '</div>' : '') +
      '<div><button data-bc-cta="1" style="width:100%;padding:9px 14px;border:none;border-radius:9px;cursor:pointer;font-weight:600;color:#fff;background:' + w.theme.primaryColor + ';">' + esc(w.content.ctaText) + '</button></div>';
    el.querySelector("[data-bc-close='1']").onclick = function(){ el.remove(); };
    el.querySelector("[data-bc-cta='1']").onclick = function(){
      track(w.id, "conversion");
      if(w.content.couponCode && navigator.clipboard){ navigator.clipboard.writeText(w.content.couponCode); }
      el.remove();
    };
    document.body.appendChild(el);
    track(w.id, "impression");
  }

  function renderWidget(w){
    if(!matchesTarget(w)) return;
    if(w.slug === "spin-to-win") return renderSpinToWin(w);
    if(w.slug === "lead-capture-popups") return renderLeadCapture(w);
    if(w.slug === "cookie-consent") return renderCookieConsent(w);
    if(w.slug === "exit-intent-survey") return renderExitSurvey(w);
    if(w.slug === "discount-ticker") return renderDiscountTicker(w);
    if(w.slug === "campaign-alerts") return renderCampaignAlerts(w);
    return renderDefault(w);
  }

  cfg.widgets.forEach(function(w){
    if(w.trigger.type === "delay"){
      setTimeout(function(){ renderWidget(w); }, (w.trigger.value || 2) * 1000);
    } else if(w.trigger.type === "exit_intent"){
      var fired = false;
      document.addEventListener("mouseleave", function(e){
        if(!fired && e.clientY <= 0){ fired = true; renderWidget(w); }
      });
    } else if(w.trigger.type === "scroll"){
      var firedScroll = false;
      var pct = Math.max(5, Math.min(95, Number(w.trigger.value) || 35));
      window.addEventListener("scroll", function(){
        if(firedScroll) return;
        var scrolled = (window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)) * 100;
        if(scrolled >= pct){ firedScroll = true; renderWidget(w); }
      }, { passive: true });
    } else {
      renderWidget(w);
    }
  });
})();`;

  return new NextResponse(script, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=60",
    },
  });
}
