/*
 * Your LLC Partner chat. Scripted answers, no AI, no server, no network calls.
 * Ported from the Left Foot Software chat engine.
 * Answers come from the JSON block #ylp-chat-data (built in src/data/chat.ts).
 * Typed text is matched in the browser and never sent or stored anywhere.
 * Analytics: events go to gtag only if it exists, which is only after the visitor
 * accepts cookies. Events carry answer ids, never typed text.
 * The only thing kept in the browser is a session flag so the nudge shows once.
 */
(function () {
  "use strict";
  if (window.__ylpChatLoaded) return;
  var dataNode = document.getElementById("ylp-chat-data");
  if (!dataNode) return;
  var D;
  try { D = JSON.parse(dataNode.textContent); } catch (err) { return; }
  window.__ylpChatLoaded = true;

  var NUDGE_PATHS = D.nudgePaths || [];
  var NUDGE_DELAY = typeof D.nudgeDelayMs === "number" ? D.nudgeDelayMs : 20000;
  var DEBUG = /[?&]chatdebug=1/.test(location.search);
  /* keep in step with the full-screen media query in Chat.astro */
  var MODAL_QUERY = "(max-width: 30rem), (max-height: 34rem)";

  /* ---------- helpers ---------- */
  function track(name, params) {
    if (DEBUG && window.console) console.log("[ylp-chat]", name, params);
    if (typeof window.gtag === "function") window.gtag("event", name, params || {});
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* Common misspellings, mapped before matching. Keys and values are single words. */
  var TYPOS = D.typos || {};
  /* lowercase, split "form5472" into "form 5472", strip punctuation, fix typos,
     drop a plural "s" so "LLCs" = "llc" */
  function normalize(s) {
    var words = String(s).toLowerCase()
      .replace(/([a-z])(\d)/g, "$1 $2")
      .replace(/(\d)([a-z])/g, "$1 $2")
      .replace(/[^a-z0-9\s$]/g, " ")
      .split(/\s+/);
    var out = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!w || w === "s") continue; /* "LLC's" leaves a lone "s" */
      if (Object.prototype.hasOwnProperty.call(TYPOS, w)) w = TYPOS[w];
      if (w.length > 3 && /[^s]s$/.test(w)) w = w.slice(0, -1);
      out.push(w);
    }
    return " " + out.join(" ") + " ";
  }
  function svgIcon(path, size) {
    var NS = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("width", size || 24);
    s.setAttribute("height", size || 24);
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", path);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "2");
    p.setAttribute("stroke-linecap", "round");
    p.setAttribute("stroke-linejoin", "round");
    s.appendChild(p);
    return s;
  }
  var ICON_CHAT = "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z";
  var ICON_CLOSE = "M18 6 6 18M6 6l12 12";
  var ICON_SEND = "M22 2 11 13M22 2l-7 20-4-9-9-4z";

  /* ---------- matching ---------- */
  var INDEX = [];
  Object.keys(D.answers).forEach(function (id) {
    var a = D.answers[id];
    if (!a.keywords) return;
    INDEX.push({
      id: id,
      generic: !!a.generic,
      service: !!a.service,
      smalltalk: !!a.smalltalk,
      /* "~" marks a weak keyword: it answers on its own but loses any tie.
         "!" marks a strong one (a form number, "penalty"): it outweighs
         context words such as a state name or "tax filing". */
      kws: a.keywords.map(function (k) {
        var mark = k.charAt(0);
        var raw = mark === "~" || mark === "!" ? k.slice(1) : k;
        var p = normalize(raw);
        var n = p.trim().split(" ").length;
        return { raw: k, phrase: p, words: mark === "~" ? 0.5 : mark === "!" ? n + 2 : n };
      })
    });
  });
  var PRICE_RE = new RegExp(D.priceWords || "\\b(price|cost|fee)\\b");

  var lastMatch = { kw: "", score: 0, tie: [] };

  function match(text) {
    var msg = normalize(text);
    lastMatch = { kw: "", score: 0, tie: [] };
    var wordCount = msg.trim() ? msg.trim().split(" ").length : 0;
    if (msg.trim().length < 2) return "F1";

    /* score every answer; greetings only count in short messages, so
       "hi how much is form 5472" answers the question */
    var scored = [];
    INDEX.forEach(function (entry) {
      if (entry.smalltalk && wordCount > 8) return;
      var score = 0, top = "", topW = 0;
      entry.kws.forEach(function (k) {
        if (msg.indexOf(k.phrase) !== -1) {
          score += k.words * k.words;
          if (k.words > topW) { topW = k.words; top = k.raw; }
        }
      });
      if (score > 0) scored.push({ e: entry, s: score, kw: top });
    });
    function bestOf(list) {
      var best = [], hi = 0;
      list.forEach(function (x) {
        if (x.s > hi) { hi = x.s; best = [x]; } else if (x.s === hi) best.push(x);
      });
      return best;
    }
    function done(x) {
      lastMatch.kw = x.kw; lastMatch.score = x.s;
      return x.e.id;
    }

    var isPrice = PRICE_RE.test(msg);
    /* "hi pricing": a greeting must not outrank a price question */
    if (isPrice) scored = scored.filter(function (x) { return !x.e.smalltalk; });
    if (!scored.length) return isPrice ? D.priceAnswer : "F1";

    /* topic answers beat generic ones (pricing list, contact, help), which beat greetings */
    var topics = scored.filter(function (x) { return !x.e.generic && !x.e.smalltalk; });
    var generic = scored.filter(function (x) { return x.e.generic; });
    var pool = bestOf(topics.length ? topics : generic.length ? generic : scored);
    /* a price question that only brushed a weak keyword ("in dollars") gets the price list */
    if (isPrice && pool[0].s < 1) return D.priceAnswer;
    if (pool.length === 1) return done(pool[0]);
    /* "do I need to file 5472": a question answer (need, penalty, process) beats a service
       answer on a tie, because the service answer only describes the form */
    var questions = pool.filter(function (x) { return !x.e.service; });
    if (questions.length === 1) return done(questions[0]);
    if (isPrice) return D.priceAnswer;

    lastMatch.tie = pool.map(function (x) { return x.e.id; });
    lastMatch.kw = pool[0].kw;
    lastMatch.score = pool[0].s;
    return "CLARIFY";
  }

  /* chips for CLARIFY, built from the answers that tied */
  function clarifyChips(ids) {
    var chips = [];
    ids.forEach(function (id) {
      var a = D.answers[id];
      if (a && a.title) chips.push({ label: a.title, go: id });
    });
    return chips.length >= 2 ? chips.slice(0, 4) : null;
  }

  /* ---------- UI ---------- */
  var root = el("div", "ylp-chat");
  root.setAttribute("data-open", "false");

  var launcher = el("button", "ylp-chat__launcher");
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Open chat. " + D.disclosure);
  launcher.setAttribute("aria-expanded", "false");
  launcher.setAttribute("aria-controls", "ylp-chat-panel");
  var avatarSrc = D.avatarSrc;
  if (avatarSrc) {
    /* photo button with a chat badge; falls back to the plain icon if the photo fails */
    launcher.classList.add("ylp-chat__launcher--photo");
    var launcherPhoto = el("img", "ylp-chat__launcher-photo");
    launcherPhoto.src = avatarSrc;
    launcherPhoto.alt = "";
    launcherPhoto.width = 56;
    launcherPhoto.height = 56;
    var launcherBadge = el("span", "ylp-chat__launcher-badge");
    launcherBadge.appendChild(svgIcon(ICON_CHAT, 12));
    launcherPhoto.addEventListener("error", function () {
      launcher.classList.remove("ylp-chat__launcher--photo");
      launcherPhoto.remove();
      launcherBadge.remove();
      launcher.appendChild(svgIcon(ICON_CHAT, 26));
    });
    launcher.appendChild(launcherPhoto);
    launcher.appendChild(launcherBadge);
  } else {
    launcher.appendChild(svgIcon(ICON_CHAT, 26));
  }

  var nudge = el("div", "ylp-chat__nudge");
  nudge.hidden = true;
  var nudgeBtn = el("button", "ylp-chat__nudge-text", D.nudge);
  nudgeBtn.type = "button";
  var nudgeX = el("button", "ylp-chat__nudge-x");
  nudgeX.type = "button";
  nudgeX.setAttribute("aria-label", "Dismiss");
  nudgeX.appendChild(svgIcon(ICON_CLOSE, 14));
  nudge.appendChild(nudgeBtn);
  nudge.appendChild(nudgeX);

  var panel = el("section", "ylp-chat__panel");
  panel.id = "ylp-chat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", D.title + " chat");
  panel.hidden = true;

  var head = el("header", "ylp-chat__head");
  if (avatarSrc) {
    /* same file as the launcher photo, so no second download */
    var avatar = el("img", "ylp-chat__avatar");
    avatar.src = avatarSrc;
    avatar.alt = "";
    avatar.width = 40;
    avatar.height = 40;
    avatar.addEventListener("error", function () { avatar.remove(); });
    head.appendChild(avatar);
  }
  var headTitle = el("div", "ylp-chat__title");
  headTitle.appendChild(el("strong", null, D.title));
  headTitle.appendChild(el("span", null, D.disclosure));
  var closeBtn = el("button", "ylp-chat__close");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close chat");
  closeBtn.appendChild(svgIcon(ICON_CLOSE, 20));
  head.appendChild(headTitle);
  head.appendChild(closeBtn);

  var log = el("div", "ylp-chat__log");
  log.setAttribute("role", "log");
  log.setAttribute("aria-live", "polite");
  log.setAttribute("aria-label", "Conversation");
  log.setAttribute("tabindex", "0");

  var chipsBox = el("div", "ylp-chat__chips");
  chipsBox.setAttribute("role", "group");
  chipsBox.setAttribute("aria-label", "Suggested questions");

  var form = el("form", "ylp-chat__form");
  form.setAttribute("autocomplete", "off");
  var input = el("input", "ylp-chat__input");
  input.type = "text";
  input.maxLength = 200;
  input.placeholder = D.inputPlaceholder;
  input.setAttribute("aria-label", "Type your question");
  var send = el("button", "ylp-chat__send");
  send.type = "submit";
  send.setAttribute("aria-label", "Send");
  send.appendChild(svgIcon(ICON_SEND, 18));
  form.appendChild(input);
  form.appendChild(send);

  var foot = el("footer", "ylp-chat__foot");
  foot.appendChild(document.createTextNode("Need a person? "));
  var wa = el("a", null, "WhatsApp");
  wa.href = D.waLink;
  wa.target = "_blank";
  wa.rel = "noopener";
  foot.appendChild(wa);
  foot.appendChild(document.createTextNode(" | "));
  var mail = el("a", null, "Email");
  mail.href = "mailto:" + D.email;
  foot.appendChild(mail);
  foot.appendChild(document.createTextNode(" | "));
  var priv = el("a", null, "Privacy");
  priv.href = "/privacy/";
  foot.appendChild(priv);

  panel.appendChild(head);
  panel.appendChild(log);
  panel.appendChild(chipsBox);
  panel.appendChild(form);
  panel.appendChild(foot);
  root.appendChild(nudge);
  root.appendChild(panel);
  root.appendChild(launcher);

  /* phones: hide the launcher while the closing band or footer is on screen (both carry WhatsApp) */
  if ("IntersectionObserver" in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); });
      root.setAttribute("data-away", seen.size ? "true" : "false");
    });
    document.querySelectorAll(".cta, .site-foot").forEach(function (n) { io.observe(n); });
  }

  /* ---------- behaviour ---------- */
  var started = false;
  var opened = false;
  var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  function scrollDown() { log.scrollTop = log.scrollHeight; }

  /* Bot answers use a tiny format, built as DOM text (never innerHTML):
     a line break (\n) starts a new line, a line starting "- " is a bullet, **text** is bold. */
  function inline(parent, line) {
    line.split(/\*\*(.+?)\*\*/).forEach(function (part, i) {
      if (!part) return;
      parent.appendChild(i % 2 ? el("strong", null, part) : document.createTextNode(part));
    });
  }
  function formatInto(box, text) {
    var list = null;
    String(text).split("\n").forEach(function (line) {
      if (/^- /.test(line)) {
        if (!list) list = box.appendChild(el("ul"));
        inline(list.appendChild(el("li")), line.slice(2));
      } else if (line) {
        list = null;
        inline(box.appendChild(el("p")), line);
      }
    });
  }
  function addMsg(who, text, extra) {
    var m = el("div", "ylp-chat__msg ylp-chat__msg--" + who);
    var bubble = el("div", "ylp-chat__bubble");
    /* screen readers hear who is speaking; sighted users see it from the bubble side */
    bubble.appendChild(el("span", "ylp-chat__sr", who === "user" ? "You: " : D.title + ": "));
    if (who === "user") bubble.appendChild(el("p", null, text));
    else formatInto(bubble, text);
    m.appendChild(bubble);
    if (extra) extra(m); /* link buttons go in before the message is inserted, so a screen reader announces it once */
    log.appendChild(m);
    scrollDown();
    return m;
  }

  function linkTarget(href) {
    if (href.indexOf("https://wa.me/") === 0) return "whatsapp";
    if (href.indexOf("mailto:") === 0) return "email";
    if (href.charAt(0) === "/") return "page";
    return "source";
  }
  function addCtas(msgNode, answerId, ctas) {
    var wrap = el("div", "ylp-chat__ctas");
    ctas.forEach(function (c, i) {
      var a = el("a", "ylp-chat__cta" + (i > 0 ? " ylp-chat__cta--alt" : ""), c.label);
      a.href = c.href;
      var target = linkTarget(c.href);
      if (target === "whatsapp" || target === "source") {
        a.target = "_blank";
        a.rel = "noopener";
        a.appendChild(el("span", "ylp-chat__sr", " (opens in new tab)"));
      }
      /* the site already counts WhatsApp and email clicks; this adds which answer led there */
      a.addEventListener("click", function () { track("chat_link_click", { chat_answer: answerId, chat_target: target }); });
      wrap.appendChild(a);
    });
    if (wrap.childNodes.length) msgNode.appendChild(wrap);
  }

  function setChips(list) {
    chipsBox.textContent = "";
    (list || []).forEach(function (c) {
      var b = el("button", "ylp-chat__chip", c.label);
      b.type = "button";
      b.addEventListener("click", function () {
        addMsg("user", c.label);
        reply(c.go, "chip");
        /* the clicked chip is gone: keep keyboard focus inside the chat */
        var first = chipsBox.querySelector("button");
        (first || input).focus();
      });
      chipsBox.appendChild(b);
    });
  }

  function reply(id, source) {
    if (!D.answers[id]) id = "F1";
    var a = D.answers[id];
    var node = addMsg("bot", a.text, a.cta ? function (m) { addCtas(m, id, a.cta); } : null);
    var chips = (id === "CLARIFY" && lastMatch.tie.length && clarifyChips(lastMatch.tie)) || a.chips || D.defaultChips;
    setChips(chips);
    if (a.focusInput) setTimeout(function () { input.focus(); }, 50);
    /* scroll after the link buttons and chips are in; keep the start of a long answer in view */
    requestAnimationFrame(function () {
      if (log.scrollHeight > log.clientHeight + 1) {
        var top = node.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 8;
        log.scrollTop = Math.max(0, top);
      } else if (node.scrollIntoView) {
        node.scrollIntoView({ block: "start" }); /* short viewports: the panel scrolls, not the log */
      }
    });
    var params = { chat_answer: id, chat_source: source || "typed" };
    if (source === "typed") { params.chat_match_kw = lastMatch.kw; params.chat_score = lastMatch.score; }
    track(id === "F1" ? "chat_fallback" : "chat_answer", params);
  }

  function start() {
    if (started) return;
    started = true;
    addMsg("bot", D.welcome);
    setChips(D.welcomeChips);
  }

  /* phones and short viewports: the panel covers the page, so make it modal */
  var inerted = [];
  function setModal(on) {
    var isModal = on && window.matchMedia && window.matchMedia(MODAL_QUERY).matches;
    if (isModal) {
      panel.setAttribute("aria-modal", "true");
      document.documentElement.classList.add("ylp-chat-lock");
      Array.prototype.forEach.call(document.body.children, function (n) {
        if (n !== root && !n.inert) { n.inert = true; inerted.push(n); }
      });
      if (window.visualViewport) { fitViewport(); window.visualViewport.addEventListener("resize", fitViewport); }
    } else {
      panel.removeAttribute("aria-modal");
      document.documentElement.classList.remove("ylp-chat-lock");
      inerted.forEach(function (n) { n.inert = false; });
      inerted = [];
      if (window.visualViewport) window.visualViewport.removeEventListener("resize", fitViewport);
      panel.classList.remove("has-vv");
    }
  }
  /* iOS: the keyboard shrinks the visual viewport but not 100dvh; follow the visible height */
  function fitViewport() {
    panel.style.setProperty("--ylp-chat-vh", window.visualViewport.height + "px");
    panel.classList.add("has-vv");
  }

  /* rotating a phone or resizing a window changes whether the panel covers the page */
  var modalMq = window.matchMedia ? window.matchMedia(MODAL_QUERY) : null;
  function onModalChange() { if (opened) { setModal(false); setModal(true); } }
  if (modalMq) {
    if (modalMq.addEventListener) modalMq.addEventListener("change", onModalChange);
    else if (modalMq.addListener) modalMq.addListener(onModalChange);
  }

  function open(source) {
    if (opened) return;
    opened = true;
    clearTimeout(nudgeTimer);
    try { sessionStorage.setItem("ylpChatNudged", "1"); } catch (err) {}
    root.setAttribute("data-open", "true");
    panel.hidden = false;
    nudge.hidden = true;
    launcher.setAttribute("aria-expanded", "true");
    start();
    setModal(true);
    track("chat_open", { chat_source: source || "launcher" });
    /* on touch screens, do not raise the keyboard over the chips */
    setTimeout(function () { (coarse ? closeBtn : input).focus(); }, 50);
  }
  function close() {
    if (!opened) return;
    opened = false;
    setModal(false);
    root.setAttribute("data-open", "false");
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }

  launcher.addEventListener("click", function () { opened ? close() : open("launcher"); });
  closeBtn.addEventListener("click", close);
  nudgeBtn.addEventListener("click", function () { open("nudge"); reply(D.nudgeAnswer, "nudge"); });
  nudgeX.addEventListener("click", function () { nudge.hidden = true; launcher.focus(); });
  /* Esc acts only when focus is inside the chat, so it never closes the site's own dialogs */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var ae = document.activeElement;
    /* focus can sit on <body> after a click on plain text inside the panel */
    if (!root.contains(ae) && !(opened && (!ae || ae === document.body))) return;
    if (opened) close();
    else if (!nudge.hidden) { nudge.hidden = true; launcher.focus(); }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = "";
    addMsg("user", text);
    var id = match(text); /* typed text is matched locally and never logged */
    reply(id, "typed");
  });

  /* ---------- nudge: pricing and service pages only, once per session ---------- */
  var nudgeTimer = 0;
  /* the cookie banner sits at the bottom too: wait until the visitor has answered it */
  function consentOpen() {
    var c = document.getElementById("consent");
    return !!(c && !c.hidden);
  }
  function showNudge() {
    if (opened) return;
    if (consentOpen()) { nudgeTimer = setTimeout(showNudge, 5000); return; }
    nudge.hidden = false;
    try { sessionStorage.setItem("ylpChatNudged", "1"); } catch (err) {}
    track("chat_nudge_shown", {});
  }
  function maybeNudge() {
    var path = location.pathname.toLowerCase();
    var ok = NUDGE_PATHS.some(function (p) { return path.indexOf(p) === 0; });
    if (!ok) return;
    try { if (sessionStorage.getItem("ylpChatNudged")) return; } catch (err) {}
    nudgeTimer = setTimeout(showNudge, NUDGE_DELAY);
  }

  function mount() {
    document.body.appendChild(root);
    maybeNudge();
    if (/[?&]chattest=1/.test(location.search)) window.__ylpChat = { match: match, reply: reply, open: open, normalize: normalize, lastMatch: function () { return lastMatch; } };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
