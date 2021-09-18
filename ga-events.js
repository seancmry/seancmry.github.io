/**
 * CTA → GA4 events for seanmurray.de (gtag id G-S0CFKPL3GQ).
 * Mark as key events in GA4 Admin: generate_lead, click_malt, click_contact,
 * view_f_the_ats (page fire), click_clinic.
 */
(function () {
  function send(name, params) {
    if (typeof gtag !== "function") return;
    var payload = params || {};
    payload.transport_type = "beacon";
    gtag("event", name, payload);
  }

  function classify(anchor) {
    var href = (anchor.getAttribute("href") || "").trim();
    if (!href || href.charAt(0) === "#") return null;

    var abs;
    try {
      abs = new URL(href, window.location.href).href;
    } catch (e) {
      return null;
    }
    var low = abs.toLowerCase();
    var text = (anchor.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
    var ftaCta = (anchor.getAttribute("data-fta-cta") || "").trim();
    var onFta = /\/f-the-ats\/?$/i.test(location.pathname) || /\/f-the-ats\//i.test(location.pathname);

    if (ftaCta === "clinic" || (onFta && low.indexOf("calendly.com") !== -1)) {
      send("click_clinic", { link_url: abs, link_text: text || "clinic" });
    }

    if (low.indexOf("mailto:") === 0) {
      return { name: "generate_lead", params: { method: "email", link_text: text } };
    }
    if (low.indexOf("calendly.com") !== -1) {
      return { name: "generate_lead", params: { method: "calendly", link_text: text } };
    }
    if (low.indexOf("malt.com") !== -1) {
      return { name: "click_malt", params: { link_url: abs, link_text: text } };
    }
    if (low.indexOf("upwork.com") !== -1) {
      return { name: "click_upwork", params: { link_url: abs, link_text: text } };
    }
    if (low.indexOf("fiverr.com") !== -1) {
      return { name: "click_fiverr", params: { link_url: abs, link_text: text } };
    }

    var path;
    try {
      path = new URL(abs).pathname.replace(/\/+$/, "") || "/";
    } catch (e2) {
      return null;
    }

    if (path === "/contact" || path.indexOf("/contact/") === 0) {
      return { name: "click_contact", params: { link_text: text || "contact" } };
    }
    if (path === "/work" || path.indexOf("/work/") === 0) {
      return { name: "view_work", params: { link_text: text || "work" } };
    }
    return null;
  }

  document.addEventListener(
    "click",
    function (ev) {
      var node = ev.target;
      if (!node || !node.closest) return;
      var a = node.closest("a");
      if (!a) return;
      var hit = classify(a);
      if (!hit) return;
      send(hit.name, hit.params);
    },
    true
  );
})();
