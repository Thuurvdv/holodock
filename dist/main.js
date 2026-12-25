function je(e) {
  const t = e.trim().toLowerCase();
  return /^weapons?$/.test(t) ? { key: "weapons", icon: "fa-crosshairs" } : /^defen[cs]e$/.test(t) ? { key: "defense", icon: "fa-shield-halved" } : t === "utility" ? { key: "utility", icon: "fa-screwdriver-wrench" } : /^engines?$/.test(t) ? { key: "engines", icon: "fa-rocket" } : { key: "neutral", icon: "fa-cubes" };
}
function Jt(e, t, i, n) {
  if (!e.length) return [];
  const a = Math.min(n, Math.max(0, i - t) / Math.max(1, e.length - 1)), s = [];
  for (const [o, r] of e.entries()) {
    const h = o === 0 ? t : s[o - 1] + a, c = i - (e.length - 1 - o) * a;
    s.push(Math.max(h, Math.min(c, r)));
  }
  return s;
}
const at = (e, t) => {
  const i = Number(e ?? t);
  return Number.isFinite(i) && i >= 0 ? i : t;
};
function mt(e = {}) {
  const t = at(e == null ? void 0 : e.max, 100), i = Math.round(Math.min(t, at(e == null ? void 0 : e.value, t)) * 1e4) / 1e4;
  return { enabled: (e == null ? void 0 : e.enabled) === !0, value: i, max: t };
}
function Qt(e) {
  const t = Math.round(Number(e) || 0) % 360;
  return t < 0 ? t + 360 : t;
}
function Zt(e) {
  const t = e.max > 0 ? 100 * e.value / e.max : 0;
  return {
    ...e,
    // Round down so a nearly empty tank never reads as more than it holds.
    display: Math.floor(e.value * 100) / 100,
    percent: Math.round(t),
    isFull: e.value >= e.max,
    statusClass: e.value <= 0 ? "critical" : t <= 25 ? "hd-warning-telemetry" : ""
  };
}
function ei() {
  var e, t, i;
  return ((t = (e = globalThis.foundry) == null ? void 0 : e.applications) == null ? void 0 : t.api) ?? ((i = foundry == null ? void 0 : foundry.applications) == null ? void 0 : i.api) ?? null;
}
function ti() {
  var e, t, i;
  return ((t = (e = globalThis.foundry) == null ? void 0 : e.appv1) == null ? void 0 : t.api) ?? ((i = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : i.api) ?? null;
}
function ii(e = {}, t = {}) {
  var n, a, s;
  const i = ((a = (n = globalThis.foundry) == null ? void 0 : n.utils) == null ? void 0 : a.mergeObject) ?? ((s = foundry == null ? void 0 : foundry.utils) == null ? void 0 : s.mergeObject);
  return typeof i == "function" ? i(e, t, { inplace: !1 }) : { ...e, ...t };
}
function ni() {
  var e, t, i, n, a;
  return ((i = (t = (e = globalThis.foundry) == null ? void 0 : e.utils) == null ? void 0 : t.randomID) == null ? void 0 : i.call(t, 8)) ?? ((a = (n = foundry == null ? void 0 : foundry.utils) == null ? void 0 : n.randomID) == null ? void 0 : a.call(n, 8)) ?? Math.random().toString(36).slice(2, 10);
}
function st(e = {}) {
  return {
    id: String(e.id ?? `legacy-application-${ni()}`),
    tag: e.tag ?? "section",
    classes: Array.isArray(e.classes) ? e.classes : [],
    window: {
      title: e.title ?? "",
      icon: e.icon,
      resizable: e.resizable === !0
    },
    position: {
      width: Number(e.width ?? 600),
      height: e.height === "auto" ? "auto" : Number(e.height ?? 600)
    }
  };
}
function ai(e) {
  return class extends e {
    static get defaultOptions() {
      return {};
    }
    static get DEFAULT_OPTIONS() {
      return st(this.defaultOptions ?? {});
    }
    constructor(i = {}) {
      const n = ii(new.target.defaultOptions ?? {}, i);
      super(st(n)), this._v1Options = n;
    }
    activateListeners(i) {
    }
    async _renderHTML(i, n) {
      var h, c, y;
      const a = typeof this.getData == "function" ? await this.getData() : {}, s = ((h = this._v1Options) == null ? void 0 : h.template) ?? ((c = this.options) == null ? void 0 : c.template) ?? ((y = this.constructor.defaultOptions) == null ? void 0 : y.template);
      if (!s) return document.createDocumentFragment();
      const o = await globalThis.renderTemplate(s, a), r = document.createElement("template");
      return r.innerHTML = o.trim(), r.content;
    }
    _activateV1Form(i) {
      var a, s;
      if (typeof this._updateObject != "function") return;
      const n = (a = i.matches) != null && a.call(i, "form") ? i : (s = i.querySelector) == null ? void 0 : s.call(i, "form");
      n instanceof HTMLFormElement && n.addEventListener("submit", async (o) => {
        var r;
        o.preventDefault(), o.stopPropagation(), await this._updateObject(o, new FormData(n)), ((r = this._v1Options) == null ? void 0 : r.closeOnSubmit) === !0 && await this.close();
      });
    }
    _replaceHTML(i, n, a) {
      var c, y, p, f;
      n.replaceChildren(i);
      const s = globalThis.jQuery ?? globalThis.$, o = ((c = n.closest) == null ? void 0 : c.call(n, ".window-app, .app, .application")) ?? n, r = s ? s(o) : o;
      try {
        Object.defineProperty(this, "element", {
          value: r,
          configurable: !0,
          writable: !0
        });
      } catch {
        try {
          this.element = r;
        } catch {
        }
      }
      const h = (y = this._v1Options) == null ? void 0 : y.classes;
      Array.isArray(h) && h.length && (n.classList.add(...h), (f = (p = n.closest) == null ? void 0 : p.call(n, ".window-app, .app, .application")) == null || f.classList.add(...h)), this._activateV1Form(n), typeof this.activateListeners == "function" && this.activateListeners(s ? s(n) : n);
    }
  };
}
function si() {
  const e = ei(), t = ti(), i = globalThis.Application ?? (t == null ? void 0 : t.Application) ?? (e == null ? void 0 : e.ApplicationV1);
  if (i) return i;
  const n = e == null ? void 0 : e.ApplicationV2;
  return n ? ai(n) : null;
}
const A = "holodock", he = "HoloDock", Ue = "profiles", Ge = "slotCategories", Ve = "defaultProfile", _e = "activeShip", gt = "chatCardsEnabled", ke = "shipEquipment", yt = `modules/${A}/templates/holodock.hbs`, K = "modules/holodock/assets/ship-projection.svg", oi = ["icons/svg/space-station.svg", "modules/holodock/assets/SpaceshipDefault.webp"], ne = ["Weapons", "Defense", "Utility", "Engines", "Cargo", "Special"];
function X(e) {
  var t, i;
  return (t = foundry == null ? void 0 : foundry.utils) != null && t.deepClone ? foundry.utils.deepClone(e) : (i = foundry == null ? void 0 : foundry.utils) != null && i.duplicate ? foundry.utils.duplicate(e) : JSON.parse(JSON.stringify(e ?? {}));
}
function G(e = "hd") {
  var i, n, a;
  const t = ((n = (i = foundry == null ? void 0 : foundry.utils) == null ? void 0 : i.randomID) == null ? void 0 : n.call(i)) ?? ((a = crypto == null ? void 0 : crypto.randomUUID) == null ? void 0 : a.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${e}-${t}`;
}
function q(e) {
  var i;
  if ((i = foundry == null ? void 0 : foundry.utils) != null && i.escapeHTML) return foundry.utils.escapeHTML(String(e ?? ""));
  const t = document.createElement("div");
  return t.textContent = String(e ?? ""), t.innerHTML;
}
function D(e = "edit HoloDock") {
  var t, i, n;
  return (t = game.user) != null && t.isGM ? !0 : ((n = (i = ui.notifications) == null ? void 0 : i.warn) == null || n.call(i, `Only a GM can ${e}.`), !1);
}
const ri = si();
let ie = null, fe = null, j = "", z = "overview", _ = "", me = "power";
const li = [
  { id: "power", label: "Power" },
  { id: "integrity", label: "Integrity" },
  { id: "diagnostics", label: "Diagnostics" }
];
let ot = "", rt = 0;
const Se = /* @__PURE__ */ new Map(), qe = /* @__PURE__ */ new Map(), bt = `module.${A}`, wt = [
  { id: "overview", label: "Overview", icon: "fa-solid fa-display" },
  { id: "engineering", label: "Engineering", icon: "fa-solid fa-bolt" },
  { id: "loadout", label: "Loadout", icon: "fa-solid fa-layer-group" }
];
function Q(e = {}) {
  var a, s;
  const t = Number(e.anchorX), i = Number(e.anchorY), n = String(e.category || e.label || ne[0]).trim() || ne[0];
  return {
    id: String(e.id || G("slot")),
    label: String(e.label || n).trim() || n,
    category: n,
    description: String(e.description || "").trim(),
    requiredCategory: String(e.requiredCategory || "").trim(),
    requiredTags: Array.isArray(e.requiredTags) ? e.requiredTags.map((o) => String(o).trim()).filter(Boolean) : [],
    anchorX: Number.isFinite(t) ? Math.min(100, Math.max(0, t)) : void 0,
    anchorY: Number.isFinite(i) ? Math.min(100, Math.max(0, i)) : void 0,
    labelPosition: Number.isFinite((a = e.labelPosition) == null ? void 0 : a.x) && Number.isFinite((s = e.labelPosition) == null ? void 0 : s.y) ? {
      x: Math.min(100, Math.max(0, e.labelPosition.x)),
      y: Math.min(100, Math.max(0, e.labelPosition.y))
    } : void 0,
    itemUuid: String(e.itemUuid || "").trim() || void 0
  };
}
function ee(e = {}) {
  return {
    id: String(e.id || G("stat")),
    label: String(e.label || "Statistic").trim() || "Statistic",
    value: String(e.value ?? "").trim(),
    note: String(e.note || "").trim()
  };
}
function vt(e = {}) {
  return {
    hiddenFromPlayers: e.hiddenFromPlayers === !0,
    allowPlayerEquip: e.allowPlayerEquip === !0,
    allowPlayerActivate: e.allowPlayerActivate !== !1
  };
}
function le(e = {}) {
  const t = String(e.image || K).trim() || K;
  return {
    id: String(e.id || G("ship")),
    name: String(e.name || "Party Ship").trim() || "Party Ship",
    shipClass: String(e.shipClass || "").trim(),
    image: oi.includes(t) ? K : t,
    miniature: String(e.miniature || "").trim(),
    miniatureRotation: Qt(e.miniatureRotation),
    fuel: mt(e.fuel),
    powerCapacity: Z(e.powerCapacity),
    permissions: vt(e.permissions),
    stats: Array.isArray(e.stats) ? e.stats.map(ee) : [],
    slots: Array.isArray(e.slots) ? e.slots.map(Q) : []
  };
}
function x(e, t = 0) {
  const i = Number(e);
  return Number.isFinite(i) ? i : t;
}
function Z(e, t = 0) {
  return Math.max(0, Math.round(x(e, t)));
}
function St(e) {
  return Array.isArray(e) ? e.map((t) => String(t).trim()).filter(Boolean) : String(e || "").split(",").map((t) => t.trim()).filter(Boolean);
}
function xe(e = {}) {
  var s, o, r, h, c, y, p, f, g, b, v, u, m, d, l, w, k, S, E, C;
  const t = Math.max(0, x((s = e.durability) == null ? void 0 : s.max, 0)), i = Math.min(t, Math.max(0, x((o = e.durability) == null ? void 0 : o.value, t))), n = String(e.category || ne[0]).trim() || ne[0], a = {
    enabled: e.enabled === !0,
    category: n,
    tags: St(e.tags),
    activation: {
      enabled: ((r = e.activation) == null ? void 0 : r.enabled) === !0,
      label: String(((h = e.activation) == null ? void 0 : h.label) || "Activate").trim() || "Activate",
      actionType: String(((c = e.activation) == null ? void 0 : c.actionType) || "").trim(),
      cooldown: Math.max(0, x((y = e.activation) == null ? void 0 : y.cooldown, 0)),
      resourceCost: String(((p = e.activation) == null ? void 0 : p.resourceCost) || "").trim(),
      durabilityCost: Math.max(0, x((f = e.activation) == null ? void 0 : f.durabilityCost, 0)),
      blockWhenBroken: ((g = e.activation) == null ? void 0 : g.blockWhenBroken) !== !1,
      lastActivatedAt: Math.max(0, x((b = e.activation) == null ? void 0 : b.lastActivatedAt, 0)),
      combatId: String(((v = e.activation) == null ? void 0 : v.combatId) || ""),
      combatRound: Math.max(0, x((u = e.activation) == null ? void 0 : u.combatRound, 0))
    },
    durability: {
      enabled: ((m = e.durability) == null ? void 0 : m.enabled) === !0,
      value: i,
      max: t,
      brokenAt: Math.max(0, x((d = e.durability) == null ? void 0 : d.brokenAt, 0)),
      ...Et(e.durability)
    },
    power: {
      enabled: ((l = e.power) == null ? void 0 : l.enabled) === !0,
      draw: Z((w = e.power) == null ? void 0 : w.draw),
      allocated: Z((k = e.power) == null ? void 0 : k.allocated, Z((S = e.power) == null ? void 0 : S.draw)),
      online: ((E = e.power) == null ? void 0 : E.online) !== !1,
      autoOffline: ((C = e.power) == null ? void 0 : C.autoOffline) === !0
    }
  };
  return ci(a);
}
const kt = 75, qt = 25;
function Et(e = {}) {
  const t = (n, a) => Math.min(100, Math.max(0, x(n, a))), i = t(e == null ? void 0 : e.damagedBelow, kt);
  return { damagedBelow: i, criticalBelow: Math.min(i, t(e == null ? void 0 : e.criticalBelow, qt)) };
}
function ci(e) {
  const t = X(e), i = t.enabled && t.durability.enabled && t.durability.value <= t.durability.brokenAt, n = t.enabled && t.power.enabled && t.power.draw > 0 && t.power.allocated <= 0;
  return t.enabled && (t.power.enabled && (n || i) ? (t.power.online && (t.power.autoOffline = !0), t.power.online = !1) : t.power.enabled && t.power.autoOffline && (t.power.online = !0, t.power.autoOffline = !1)), t;
}
function T(e) {
  var t;
  return xe(((t = e == null ? void 0 : e.getFlag) == null ? void 0 : t.call(e, A, ke)) ?? {});
}
function di(e) {
  return T(e).enabled;
}
async function ce(e, t, i = {}) {
  var s, o;
  if (i.requireGm !== !1 && !D("tag ship equipment") || !(e != null && e.setFlag)) return null;
  const n = T(e), a = xe({
    ...n,
    ...t,
    tags: t.tags ?? n.tags,
    activation: {
      ...n.activation,
      ...t.activation
    },
    durability: {
      ...n.durability,
      ...t.durability
    },
    power: {
      ...n.power,
      // An explicit on/off choice replaces an automatic shutdown.
      ...((s = t.power) == null ? void 0 : s.online) === void 0 ? {} : { autoOffline: !1 },
      ...t.power
    }
  });
  return a.enabled ? (await e.setFlag(A, ke, a), await Ce(a.category), Y(), a) : (await ((o = e.unsetFlag) == null ? void 0 : o.call(e, A, ke)), Y(), a);
}
async function ge(e, t, i = {}) {
  const n = T(e), a = Math.max(0, n.durability.max), s = Math.min(a, Math.max(0, x(t, n.durability.value)));
  return ce(e, {
    enabled: n.enabled,
    durability: {
      ...n.durability,
      value: s
    }
  }, i);
}
async function $t(e, t) {
  const i = T(e);
  return !i.enabled || !i.power.enabled ? null : ce(e, {
    enabled: i.enabled,
    power: {
      ...i.power,
      online: t === !0,
      autoOffline: !1
    }
  });
}
async function Ct(e, t) {
  const i = T(e);
  return !i.enabled || !i.power.enabled ? null : ce(e, {
    enabled: i.enabled,
    power: {
      ...i.power,
      allocated: Z(t, i.power.allocated)
    }
  });
}
function Le(e) {
  const t = e.durability, i = e.enabled && t.enabled, n = Math.max(0, t.max), a = Math.min(n, Math.max(0, t.value)), s = n > 0 ? 100 * a / n : 100, { damagedBelow: o, criticalBelow: r } = Et(t), h = i && a <= t.brokenAt, c = i && !h && n > 0 && s < o, y = c && s < r, p = i && !h && !c && n > 0 && a < n;
  return { isBroken: h, isCritical: y, isDamaged: c, isWorn: p, value: a, max: n, percent: s };
}
function hi() {
  var i;
  const e = game.combats, t = (n) => (n == null ? void 0 : n.round) > 0;
  return t(e == null ? void 0 : e.active) ? e.active : ((i = e == null ? void 0 : e.find) == null ? void 0 : i.call(e, (n) => n.active && t(n))) ?? null;
}
function We(e) {
  var a, s;
  const t = { remaining: 0, readyAt: 0 };
  if (e.cooldown <= 0 || e.lastActivatedAt <= 0) return t;
  if (e.combatId) {
    const o = (s = (a = game.combats) == null ? void 0 : a.get) == null ? void 0 : s.call(a, e.combatId);
    if (!(o != null && o.round)) return t;
    const r = Math.ceil(e.combatRound + e.cooldown - o.round);
    return { remaining: Math.max(0, Math.min(Math.ceil(e.cooldown), r)), readyAt: 0 };
  }
  const i = e.lastActivatedAt + e.cooldown * 6e3, n = Math.ceil((i - Date.now()) / 6e3);
  return n > 0 ? { remaining: n, readyAt: i } : t;
}
async function At(e, t = {}) {
  var a, s, o, r, h, c, y, p, f;
  if (!It()) return null;
  const i = fi();
  if (!(i != null && i.create))
    return (s = (a = ui.notifications) == null ? void 0 : a.warn) == null || s.call(a, "Foundry chat is not available."), null;
  let n = { alias: ((o = game.user) == null ? void 0 : o.name) ?? he };
  try {
    n = ((c = i.getSpeaker) == null ? void 0 : c.call(i, { actor: ((r = game.user) == null ? void 0 : r.character) ?? void 0, alias: (h = game.user) == null ? void 0 : h.name })) ?? n;
  } catch (g) {
    console.debug(`${A} | Could not resolve chat speaker, using fallback.`, g);
  }
  try {
    return await i.create({
      user: (y = game.user) == null ? void 0 : y.id,
      speaker: n,
      content: e,
      flags: t
    });
  } catch (g) {
    return console.warn(`${A} | Failed to create HoloDock chat card.`, g), (f = (p = ui.notifications) == null ? void 0 : p.warn) == null || f.call(p, "HoloDock could not create a chat card. Check the console for details."), null;
  }
}
function fi() {
  var t, i, n, a, s, o;
  const e = globalThis;
  return e.ChatMessage ?? ((i = (t = e.CONFIG) == null ? void 0 : t.ChatMessage) == null ? void 0 : i.documentClass) ?? ((a = (n = e.foundry) == null ? void 0 : n.documents) == null ? void 0 : a.ChatMessage) ?? ((o = (s = e.foundry) == null ? void 0 : s.data) == null ? void 0 : o.ChatMessage);
}
function It() {
  return game.settings.get(A, gt) !== !1;
}
async function se(e, t, i = {}) {
  var c;
  const n = T(e), a = Le(n), s = i.slot, o = i.profile, r = t.blocked || !t.ok ? "Blocked" : "Activated", h = `
    <article class="hd-chat-card ${t.blocked || !t.ok ? "is-blocked" : "is-activated"}">
      <header>
        <img src="${q((e == null ? void 0 : e.img) || "icons/svg/item-bag.svg")}" alt="">
        <div>
          <p class="hd-kicker">HoloDock Activation</p>
          <h3>${q((e == null ? void 0 : e.name) ?? "Ship Equipment")}</h3>
        </div>
      </header>
      <dl>
        <div><dt>Outcome</dt><dd>${q(r)}</dd></div>
        ${o ? `<div><dt>Ship</dt><dd>${q(o.name)}</dd></div>` : ""}
        ${s ? `<div><dt>Slot</dt><dd>${q(s.label)}</dd></div>` : ""}
        ${n.activation.resourceCost ? `<div><dt>Resource</dt><dd>${q(n.activation.resourceCost)}</dd></div>` : ""}
        ${n.activation.cooldown ? `<div><dt>Cooldown</dt><dd>${n.activation.cooldown} rounds</dd></div>` : ""}
        ${n.durability.enabled ? `<div><dt>Durability</dt><dd>${a.value} / ${a.max}</dd></div>` : ""}
      </dl>
      ${(c = t.consequences) != null && c.length ? `<ul>${t.consequences.map((y) => `<li>${q(y)}</li>`).join("")}</ul>` : ""}
      ${t.message ? `<p>${q(t.message)}</p>` : ""}
    </article>
  `;
  await At(h);
}
async function Pt(e, t = {}) {
  var y;
  if (!((y = game.user) != null && y.isGM)) {
    const p = t.profile, f = t.slot, g = p ? L(p.id) : Ee().find((v) => Pe(v) && v.slots.some((u) => u.itemUuid === (e == null ? void 0 : e.uuid))), b = g == null ? void 0 : g.slots.find((v) => v.itemUuid && v.itemUuid === (e == null ? void 0 : e.uuid) && (!f || v.id === f.id));
    if (!g || !Pe(g) || !b)
      return { ok: !1, handled: !1, blocked: !0, message: "Players are not allowed to activate systems on this ship." };
    t = { ...t, profile: g, slot: b };
  }
  const i = T(e);
  if (!i.enabled || !i.activation.enabled)
    return { ok: !1, handled: !1, blocked: !0, message: "That item is not configured as activatable ship equipment." };
  if (i.power.enabled && !i.power.online) {
    const p = { ok: !1, handled: !1, blocked: !0, message: "That ship equipment is offline." };
    return await se(e, p, t), p;
  }
  if (i.power.enabled && i.power.allocated < i.power.draw) {
    const p = { ok: !1, handled: !1, blocked: !0, message: "That ship equipment does not have enough allocated power." };
    return await se(e, p, t), p;
  }
  const n = Le(i);
  if (i.activation.blockWhenBroken && n.isBroken) {
    const p = { ok: !1, handled: !1, blocked: !0, message: "That ship equipment is broken." };
    return await se(e, p, t), p;
  }
  if (i.activation.durabilityCost > 0 && i.durability.enabled && n.value <= 0) {
    const p = {
      ok: !1,
      handled: !1,
      blocked: !0,
      message: "That ship equipment has no durability left to spend.",
      consequences: [`Required durability: ${i.activation.durabilityCost}`]
    };
    return await se(e, p, t), p;
  }
  const a = We(i.activation).remaining;
  if (a > 0) {
    const p = {
      ok: !1,
      handled: !1,
      blocked: !0,
      message: `That ship equipment is cooling down: ${a} round${a === 1 ? "" : "s"} remaining.`
    };
    return await se(e, p, t), p;
  }
  const s = {
    item: e,
    equipment: i,
    durabilityState: n,
    handled: !1,
    blocked: !1,
    message: "",
    consequences: [],
    ...t
  };
  if (Hooks.callAll(`${A}.activateEquipment`, s), s.blocked) {
    const p = {
      ok: !1,
      handled: s.handled === !0,
      blocked: !0,
      message: String(s.message || "Ship equipment activation was blocked."),
      consequences: s.consequences
    };
    return await se(e, p, t), p;
  }
  const o = [...s.consequences];
  if (i.activation.durabilityCost > 0 && i.durability.enabled) {
    const p = Math.max(0, n.value - i.activation.durabilityCost);
    o.push(`Durability spent: ${i.activation.durabilityCost} (${p}/${n.max} remaining)`);
  }
  i.activation.resourceCost && o.push(`Resource cost: ${i.activation.resourceCost}`), i.activation.cooldown > 0 && o.push(`Cooldown started: ${i.activation.cooldown} round${i.activation.cooldown === 1 ? "" : "s"}`);
  let r = !1;
  try {
    r = await pi(e, t);
  } catch (p) {
    console.warn(`${he} | Failed to save activation consequences`, p);
  }
  !r && o.length && o.push("Consequence state could not be saved; check item permissions.");
  const c = {
    ok: !0,
    handled: s.handled === !0 || o.length > 0,
    blocked: !1,
    message: String(s.message || "Ship equipment activated."),
    stateSaved: r,
    consequences: o
  };
  return Hooks.callAll(`${A}.equipmentActivated`, { item: e, equipment: T(e), result: c, ...t }), await se(e, c, t), c;
}
const be = /* @__PURE__ */ new Map();
function Mt(e, t) {
  const i = String(e.uuid), a = (be.get(i) ?? Promise.resolve(!1)).catch(() => !1).then(async () => {
    if (!t()) return !1;
    const s = T(e), { power: o, durability: r, activation: h } = s, c = Le(s);
    if (!s.enabled || !h.enabled || We(h).remaining > 0 || o.enabled && (!o.online || o.allocated < o.draw) || h.blockWhenBroken && c.isBroken || r.enabled && h.durabilityCost > 0 && c.value <= 0) return !1;
    const y = hi(), p = {
      activation: {
        ...h,
        lastActivatedAt: Date.now(),
        combatId: String((y == null ? void 0 : y.id) ?? ""),
        combatRound: (y == null ? void 0 : y.round) ?? 0
      }
    };
    return r.enabled && h.durabilityCost > 0 && (p.durability = { ...r, value: Math.max(0, c.value - h.durabilityCost) }), !!await ce(e, p);
  }).finally(() => {
    be.get(i) === a && be.delete(i);
  });
  return be.set(i, a), a;
}
async function pi(e, t) {
  var s;
  if ((s = game.user) != null && s.isGM)
    return Mt(e, () => {
      var o;
      return ((o = game.user) == null ? void 0 : o.isGM) === !0;
    });
  const i = t.profile, n = t.slot;
  if (!(i != null && i.id) || !(n != null && n.id) || !(e != null && e.uuid)) return !1;
  const a = G("activate");
  return new Promise((o) => {
    var h;
    const r = window.setTimeout(() => {
      qe.delete(a), o(!1);
    }, 5e3);
    qe.set(a, (c) => {
      window.clearTimeout(r), o(c);
    }), oe({
      action: "saveActivationConsequences",
      requestId: a,
      userId: (h = game.user) == null ? void 0 : h.id,
      profileId: i.id,
      slotId: n.id,
      itemUuid: e.uuid
    });
  });
}
function H() {
  const e = game.settings.get(A, Ue);
  if (!e || typeof e != "object" || Array.isArray(e)) return {};
  const t = {};
  for (const i of Object.values(e)) {
    const n = le(i);
    t[n.id] = n;
  }
  return t;
}
function ze() {
  return Object.values(H()).sort((e, t) => e.name.localeCompare(t.name));
}
function Ee() {
  var t;
  const e = ze();
  return (t = game.user) != null && t.isGM ? e : e.filter((i) => !i.permissions.hiddenFromPlayers);
}
function xt() {
  return String(game.settings.get(A, Ve) || "");
}
async function Ye(e) {
  await game.settings.set(A, Ve, e);
}
function de() {
  const e = String(game.settings.get(A, _e) || "");
  return e ? L(e) : null;
}
function mi() {
  var t, i;
  const e = game.modules.get("galaxy-map");
  return e != null && e.active ? ((i = (t = e.api) == null ? void 0 : t.getTripInProgress) == null ? void 0 : i.call(t)) ?? null : null;
}
async function Xe(e) {
  var a, s;
  if (!D("choose the active ship")) return !1;
  const t = L(e);
  if (!t) return !1;
  const i = de();
  if ((i == null ? void 0 : i.id) === t.id) return !0;
  const n = i && mi();
  return n ? ((s = (a = ui.notifications) == null ? void 0 : a.warn) == null || s.call(a, `${$("Finish the current trip before changing the active ship")}: ${n.title}`), !1) : t.permissions.hiddenFromPlayers && (!await ue({
    title: $("Reveal ship"),
    content: `<p><strong>${q(t.name)}</strong> ${q($("is hidden from players. Reveal it and make it the active ship?"))}</p>`,
    defaultYes: !0
  }) || !await Je(t.id, { hiddenFromPlayers: !1 })) ? !1 : (await game.settings.set(A, _e, t.id), !0);
}
async function $e(e, t) {
  if (!D("change ship fuel")) return null;
  const i = X(H()), n = i[e];
  return n ? (n.fuel = mt({ ...n.fuel, value: Math.max(0, x(t, n.fuel.value)) }), await W(i), n) : null;
}
function Lt() {
  var t;
  const e = de();
  return !e || !((t = game.user) != null && t.isGM) && e.permissions.hiddenFromPlayers ? null : {
    id: e.id,
    name: e.name,
    miniature: e.miniature,
    miniatureRotation: e.miniatureRotation,
    fuel: e.fuel.enabled ? { value: e.fuel.value, max: e.fuel.max } : null
  };
}
async function gi(e) {
  const t = de();
  return !(t != null && t.fuel.enabled) || !(e > 0) ? !1 : !!await $e(t.id, t.fuel.value - e);
}
let lt = "";
function Oe() {
  const e = Lt(), t = JSON.stringify(e);
  t !== lt && (lt = t, Hooks.callAll(`${A}.travelShipChanged`, e));
}
async function W(e, t = {}) {
  t.requireGm !== !1 && !D("save ship loadouts") || (await game.settings.set(A, Ue, e), Y());
}
function De() {
  const e = game.settings.get(A, Ge), t = Array.isArray(e) ? e.map((i) => String(i).trim()).filter(Boolean) : [];
  return t.length ? [...new Set(t)] : ne;
}
async function Ce(e) {
  var n;
  const t = String(e || "").trim();
  if (!t || !((n = game.user) != null && n.isGM)) return;
  const i = De();
  i.some((a) => a.toLowerCase() === t.toLowerCase()) || await game.settings.set(A, Ge, [...i, t]);
}
function B() {
  var t;
  const e = Ee();
  return e.length ? ((!j || !e.some((i) => i.id === j)) && (j = [(t = de()) == null ? void 0 : t.id, xt()].find((n) => e.some((a) => a.id === n)) ?? e[0].id, _ = ""), e.find((i) => i.id === j) ?? null) : null;
}
function L(e = j) {
  const t = H()[e];
  return t ? le(t) : null;
}
async function Ke() {
  if (!D("create ship profiles")) return null;
  const e = le({
    id: G("ship"),
    name: "New Ship",
    shipClass: "",
    image: K,
    powerCapacity: 0,
    stats: [
      ee({ id: G("stat"), label: "Speed", value: "6", note: "" }),
      ee({ id: G("stat"), label: "Cruise Speed", value: "4", note: "Efficient travel" }),
      ee({ id: G("stat"), label: "Fuel", value: "100%", note: "" }),
      ee({ id: G("stat"), label: "Defense", value: "10", note: "" }),
      ee({ id: G("stat"), label: "Capacity", value: "6", note: "Crew and passengers" }),
      ee({ id: G("stat"), label: "Cargo", value: "2 tons", note: "Available hold" })
    ],
    slots: ne.slice(0, 4).map((i) => Q({
      id: G("slot"),
      label: i,
      category: i
    }))
  }), t = H();
  return t[e.id] = e, await W(t), j = e.id, _ = "", await Ye(e.id), Object.keys(t).length === 1 && await Xe(e.id), e;
}
async function Dt(e, t) {
  if (!D("update ship profiles")) return null;
  const i = X(H()), n = i[e];
  if (!n) return null;
  const a = le({
    ...n,
    name: t.name ?? n.name,
    shipClass: t.shipClass ?? n.shipClass,
    image: t.image ?? n.image,
    miniature: t.miniature ?? n.miniature,
    miniatureRotation: t.miniatureRotation ?? n.miniatureRotation,
    fuel: { ...n.fuel, ...t.fuel },
    powerCapacity: t.powerCapacity ?? n.powerCapacity,
    permissions: n.permissions,
    stats: n.stats,
    slots: n.slots
  });
  return i[e] = a, await W(i), a;
}
async function Je(e, t) {
  if (!D("update HoloDock player rights")) return null;
  const i = X(H()), n = i[e];
  if (!n) return null;
  const a = le({
    ...n,
    permissions: {
      ...n.permissions,
      ...t
    }
  });
  return i[e] = a, await W(i), a;
}
async function Tt(e = j) {
  if (!D("delete ship profiles")) return !1;
  const t = L(e);
  if (!t || !await ue({
    title: "Delete Ship Profile",
    content: `<p>Delete <strong>${q(t.name)}</strong>?</p>`,
    defaultYes: !1
  })) return !1;
  const n = X(H());
  return delete n[e], j === e && (j = Object.keys(n)[0] ?? "", _ = ""), await W(n), xt() === e && await Ye(j), !0;
}
async function Ae(e, t) {
  if (!D("edit ship statistics")) return null;
  const i = X(H()), n = i[e];
  if (!n) return null;
  const a = ee(t), s = n.stats.findIndex((o) => o.id === a.id);
  return s >= 0 ? n.stats[s] = { ...n.stats[s], ...a } : n.stats.push(a), i[e] = le(n), await W(i), a;
}
async function Qe(e, t) {
  if (!D("delete ship statistics")) return !1;
  const i = L(e);
  if (!i) return !1;
  const n = i.stats.find((r) => r.id === t);
  if (!n || !await ue({
    title: "Delete Ship Statistic",
    content: `<p>Delete <strong>${q(n.label)}</strong>?</p>`,
    defaultYes: !1
  })) return !1;
  const s = H(), o = s[e];
  return o ? (o.stats = o.stats.filter((r) => r.id !== t), await W(s), !0) : !1;
}
async function Rt(e, t) {
  if (!D("edit equipment slots")) return null;
  const i = X(H()), n = i[e];
  if (!n) return null;
  const a = n.slots.findIndex((o) => o.id === t.id), s = Q(a >= 0 ? { ...n.slots[a], ...t } : t);
  return a >= 0 ? n.slots[a] = s : n.slots.push(s), i[e] = le(n), await W(i), await Ce(s.category), s.requiredCategory && await Ce(s.requiredCategory), s;
}
async function Bt(e, t) {
  if (!D("delete equipment slots")) return !1;
  const i = L(e);
  if (!i) return !1;
  const n = i.slots.find((r) => r.id === t);
  if (!n || !await ue({
    title: "Delete Equipment Slot",
    content: `<p>Delete <strong>${q(n.label)}</strong>?</p>`,
    defaultYes: !1
  })) return !1;
  const s = H(), o = s[e];
  return o ? (o.slots = o.slots.filter((r) => r.id !== t), await W(s), !0) : !1;
}
async function Ze(e, t, i, n) {
  return Ft(e, t, { anchorX: i, anchorY: n });
}
async function Ft(e, t, i) {
  var o;
  if (!D("move equipment links")) return !1;
  const n = X(H()), a = (o = n[e]) == null ? void 0 : o.slots, s = (a == null ? void 0 : a.findIndex((r) => r.id === t)) ?? -1;
  return s < 0 ? !1 : (a[s] = Q({ ...a[s], ...i }), await W(n), !0);
}
async function Ot(e, t) {
  var a;
  if (!D("clear equipment links")) return !1;
  const i = X(H()), n = (a = i[e]) == null ? void 0 : a.slots.find((s) => s.id === t);
  return n ? (delete n.anchorX, delete n.anchorY, delete n.labelPosition, await W(i), !0) : !1;
}
function Ht(e) {
  const t = [];
  return e.requiredCategory && t.push(`Category: ${e.requiredCategory}`), e.requiredTags.length && t.push(`Tags: ${e.requiredTags.join(", ")}`), t.join(" | ");
}
function et(e, t) {
  const i = T(t);
  return i.enabled ? i : xe({
    ...i,
    enabled: !0,
    category: e.requiredCategory || e.category
  });
}
function ye(e, t, i = et(e, t)) {
  if (e.requiredCategory && i.category.toLowerCase() !== e.requiredCategory.toLowerCase())
    return { ok: !1, reason: `That slot requires ${e.requiredCategory} ship equipment.` };
  const n = new Set(i.tags.map((s) => s.toLowerCase())), a = e.requiredTags.filter((s) => !n.has(s.toLowerCase()));
  return a.length ? { ok: !1, reason: `That slot requires tag${a.length === 1 ? "" : "s"}: ${a.join(", ")}.` } : { ok: !0 };
}
function Nt(e, t, i) {
  return ze().some((n) => n.slots.some((a) => a.itemUuid === e && (n.id !== t || a.id !== i)));
}
function jt(e) {
  return !!(e != null && e.pack) || String((e == null ? void 0 : e.uuid) ?? "").startsWith("Compendium.");
}
async function yi(e, t, i) {
  var o, r;
  const n = e.toObject();
  delete n._id, delete n.folder, (o = n.system) != null && o.container && (n.system.container = null);
  const a = X(t);
  i && (a.durability.value = a.durability.max, Object.assign(a.activation, { lastActivatedAt: 0, combatId: "", combatRound: 0 })), n.flags = {
    ...n.flags,
    [A]: { ...(r = n.flags) == null ? void 0 : r[A], [ke]: xe(a) }
  };
  const s = await e.constructor.create(n);
  if (!s) throw new Error("Foundry did not create the Item copy.");
  return await Ce(a.category), s;
}
async function bi(e, t, i, n = !1, a = "") {
  return ue({
    title: n ? "Replace Ship Equipment" : "Install Ship Equipment",
    content: `
      <section class="hd-install-confirm">
        <i class="fas fa-rocket"></i>
        <div>
          <p>${n ? `Replace the current equipment in <strong>${q(e.label)}</strong> with <strong>${q((t == null ? void 0 : t.name) ?? "this item")}</strong>?` : `Install <strong>${q((t == null ? void 0 : t.name) ?? "this item")}</strong> into <strong>${q(e.label)}</strong>?`}</p>
          ${i ? '<p class="hd-muted">This item will be converted into HoloDock ship equipment so it can be tracked by the ship.</p>' : '<p class="hd-muted">This item is already HoloDock ship equipment and will be assigned to this slot.</p>'}
          ${a ? `<p class="hd-muted">${q(a)}</p>` : ""}
        </div>
      </section>
    `,
    defaultYes: !0
  }, {
    classes: ["holodock-window", "hd-dialog", "hd-install-dialog"],
    width: 440
  });
}
function Ie(e) {
  var t;
  return ((t = game.user) == null ? void 0 : t.isGM) === !0 || (e == null ? void 0 : e.permissions.allowPlayerEquip) === !0 && e.permissions.hiddenFromPlayers !== !0;
}
function Pe(e) {
  var t;
  return ((t = game.user) == null ? void 0 : t.isGM) === !0 || (e == null ? void 0 : e.permissions.allowPlayerActivate) === !0 && e.permissions.hiddenFromPlayers !== !0;
}
async function Ut(e, t, i, n = {}) {
  var v, u;
  const a = await N(i);
  if (!a)
    return { ok: !1, message: "Drop a Foundry Item onto the equipment slot." };
  const o = X(H())[e], r = o == null ? void 0 : o.slots.find((m) => m.id === t);
  if (!o || !r) return { ok: !1, message: "That ship slot could not be found." };
  if (!((v = game.user) != null && v.isGM))
    return { ok: !1, message: "Players are not allowed to install equipment on this ship." };
  const h = Q(r), c = T(a), y = et(h, a), p = ye(h, a, y);
  if (!p.ok)
    return { ok: !1, message: p.reason ?? "That item is not compatible with this ship slot." };
  const f = Nt(a.uuid, e, t);
  let g = null;
  const b = async (m) => {
    var d;
    try {
      await ((d = g == null ? void 0 : g.delete) == null ? void 0 : d.call(g));
    } catch (l) {
      console.warn(`${he} | Failed to remove an unused Item copy`, l);
    }
    return { ok: !1, message: m };
  };
  try {
    if (f || jt(a))
      g = await yi(a, y, f);
    else if (!c.enabled) {
      const k = await ce(a, y);
      if (!(k != null && k.enabled)) return { ok: !1, message: "That item could not be converted into ship equipment." };
    }
    const m = g ?? a, d = H(), l = (u = d[e]) == null ? void 0 : u.slots.find((k) => k.id === t);
    if (!l || l.itemUuid !== r.itemUuid) return b("The slot changed while installing equipment.");
    const w = ye(l, m);
    return w.ok ? (l.itemUuid = m.uuid, await W(d), n.openEditor && !c.enabled && window.setTimeout(() => ae(m), 50), { ok: !0, message: `${g ? "A copy of " : ""}${a.name ?? "Item"} ${g ? "was " : ""}installed in ${h.label}.` }) : b(w.reason ?? "The slot restrictions changed.");
  } catch (m) {
    return console.warn(`${he} | Failed to install ship equipment`, m), b("That item could not be installed. Check the console for details.");
  }
}
function ct() {
  var n;
  const e = game.users, i = (Array.isArray(e) ? e : Array.isArray(e == null ? void 0 : e.contents) ? e.contents : Array.from(e ?? [])).filter((a) => (a == null ? void 0 : a.active) && (a == null ? void 0 : a.isGM)).sort((a, s) => String(a.id ?? "").localeCompare(String(s.id ?? "")));
  return String(((n = i[0]) == null ? void 0 : n.id) ?? "");
}
function oe(e) {
  var t, i;
  (i = (t = game.socket) == null ? void 0 : t.emit) == null || i.call(t, bt, e);
}
function wi(e) {
  var n, a;
  const t = game.users, i = ((n = t == null ? void 0 : t.get) == null ? void 0 : n.call(t, e)) ?? ((a = t == null ? void 0 : t.find) == null ? void 0 : a.call(t, (s) => (s == null ? void 0 : s.id) === e));
  return String((i == null ? void 0 : i.name) || "A player");
}
async function vi(e) {
  const t = L(String(e.profileId || "")), i = t == null ? void 0 : t.slots.find((a) => a.id === e.slotId), n = await N(String(e.itemUuid || ""));
  return !t || !i || !n ? !1 : ue({
    title: "Player Ship Equipment Install",
    content: `
      <section class="hd-install-confirm">
        <i class="fa-solid fa-user-shield"></i>
        <div>
          <p><strong>${q(wi(e.userId))}</strong> wants to install <strong>${q(n.name ?? "this item")}</strong>.</p>
          <p class="hd-muted">Ship: ${q(t.name)} | Slot: ${q(i.label)}</p>
          <p class="hd-muted">Approving will convert the item to HoloDock ship equipment if needed and place it in the empty slot.</p>
        </div>
      </section>
    `,
    defaultYes: !0
  }, {
    classes: ["holodock-window", "hd-dialog", "hd-install-dialog"],
    width: 480
  });
}
async function Si(e, t, i) {
  var h, c, y, p, f, g, b, v, u, m;
  const n = G("equip"), a = L(e), s = a == null ? void 0 : a.slots.find((d) => d.id === t), o = await N(i);
  return !a || !s || !o ? ((c = (h = ui.notifications) == null ? void 0 : h.warn) == null || c.call(h, "That ship equipment request could not be prepared."), !1) : It() ? await At(
    `
      <article class="hd-chat-card hd-install-request-card" data-hd-install-request="${q(n)}" data-hd-profile-id="${q(e)}" data-hd-slot-id="${q(t)}" data-hd-item-uuid="${q(i)}" data-hd-user-id="${q(((g = game.user) == null ? void 0 : g.id) ?? "")}">
        <header>
          <img src="${q(o.img || "icons/svg/item-bag.svg")}" alt="">
          <div>
            <p class="hd-kicker">HoloDock Install Request</p>
            <h3>${q(o.name ?? "Ship Equipment")}</h3>
          </div>
        </header>
        <dl>
          <div><dt>Player</dt><dd>${q(((b = game.user) == null ? void 0 : b.name) ?? "Player")}</dd></div>
          <div><dt>Ship</dt><dd>${q(a.name)}</dd></div>
          <div><dt>Slot</dt><dd>${q(s.label)}</dd></div>
        </dl>
        <p>A player wants to install this item as HoloDock ship equipment.</p>
        <footer class="hd-chat-actions">
          <button type="button" data-hd-install-approve="${q(n)}"><i class="fa-solid fa-check"></i> Approve</button>
          <button type="button" data-hd-install-reject="${q(n)}"><i class="fa-solid fa-xmark"></i> Reject</button>
        </footer>
      </article>
    `,
    {
      [A]: {
        installRequest: {
          requestId: n,
          userId: (v = game.user) == null ? void 0 : v.id,
          profileId: e,
          slotId: t,
          itemUuid: i,
          status: "pending"
        }
      }
    }
  ) ? ((m = (u = ui.notifications) == null ? void 0 : u.info) == null || m.call(u, "HoloDock posted the install request to chat."), !0) : !1 : (oe({
    action: "equipItem",
    requestId: n,
    userId: (y = game.user) == null ? void 0 : y.id,
    profileId: e,
    slotId: t,
    itemUuid: i
  }), (f = (p = ui.notifications) == null ? void 0 : p.info) == null || f.call(p, "HoloDock sent the install request to the GM."), !0);
}
function Gt(e) {
  var n, a;
  const t = L(String(e.profileId || "")), i = t == null ? void 0 : t.slots.find((s) => s.id === e.slotId);
  return !!((a = (n = game.users) == null ? void 0 : n.get) != null && a.call(n, e.userId) && (t != null && t.permissions.allowPlayerEquip) && !t.permissions.hiddenFromPlayers && i && !i.itemUuid);
}
async function Vt(e) {
  return Gt(e) ? Ut(String(e.profileId), String(e.slotId), String(e.itemUuid), {
    openEditor: !1
  }) : { ok: !1, message: "This ship or equipment slot no longer accepts player installations." };
}
function ki() {
  var t, i;
  const e = /* @__PURE__ */ new Set();
  (i = (t = game.socket) == null ? void 0 : t.on) == null || i.call(t, bt, async (n) => {
    var o, r, h, c, y, p, f, g;
    if (!n || typeof n != "object") return;
    if (n.action === "activationConsequencesResult") {
      if (n.userId && n.userId !== ((o = game.user) == null ? void 0 : o.id)) return;
      const b = qe.get(String(n.requestId || ""));
      if (!b) return;
      qe.delete(String(n.requestId || "")), b(n.ok === !0), Y();
      return;
    }
    if (n.action === "saveActivationConsequences") {
      if (!((r = game.user) != null && r.isGM) || game.user.id !== ct()) return;
      const b = () => {
        var w, k, S;
        const d = L(String(n.profileId || "")), l = d == null ? void 0 : d.slots.find((E) => E.id === n.slotId);
        return !!n.requestId && !!((S = (k = (w = game.users) == null ? void 0 : w.get) == null ? void 0 : k.call(w, n.userId)) != null && S.active) && !!n.itemUuid && (d == null ? void 0 : d.permissions.allowPlayerActivate) === !0 && !d.permissions.hiddenFromPlayers && (l == null ? void 0 : l.itemUuid) === n.itemUuid;
      };
      if (!b()) {
        oe({
          action: "activationConsequencesResult",
          requestId: n.requestId,
          userId: n.userId,
          ok: !1,
          message: "Players are not allowed to activate systems on this ship."
        });
        return;
      }
      const v = `${n.userId}/${n.requestId}`;
      if (e.has(v)) return;
      e.add(v), window.setTimeout(() => e.delete(v), 3e4);
      const u = await N(String(n.itemUuid || ""));
      let m = !1;
      if (u)
        try {
          m = await Mt(u, b);
        } catch (d) {
          console.warn(`${he} | Failed to save activation consequences`, d);
        }
      oe({
        action: "activationConsequencesResult",
        requestId: n.requestId,
        userId: n.userId,
        ok: m,
        message: m ? "Ship equipment activation saved." : "Ship equipment activation could not be saved."
      });
      return;
    }
    if (n.action === "equipItemResult") {
      if (n.userId && n.userId !== ((h = game.user) == null ? void 0 : h.id)) return;
      n.ok ? (y = (c = ui.notifications) == null ? void 0 : c.info) == null || y.call(c, n.message ?? "Ship equipment installed.") : (f = (p = ui.notifications) == null ? void 0 : p.warn) == null || f.call(p, n.message ?? "Ship equipment could not be installed."), Y();
      return;
    }
    if (n.action !== "equipItem" || !((g = game.user) != null && g.isGM) || game.user.id !== ct()) return;
    if (!Gt(n)) {
      oe({
        action: "equipItemResult",
        requestId: n.requestId,
        userId: n.userId,
        ok: !1,
        message: "Players are not allowed to install equipment on this ship."
      });
      return;
    }
    if (!await vi(n)) {
      oe({
        action: "equipItemResult",
        requestId: n.requestId,
        userId: n.userId,
        ok: !1,
        message: "The GM rejected the ship equipment install request."
      });
      return;
    }
    const s = await Vt(n);
    oe({
      action: "equipItemResult",
      requestId: n.requestId,
      userId: n.userId,
      ok: s.ok,
      message: s.message
    });
  });
}
function qi(e, t = null) {
  const i = [e == null ? void 0 : e.document, e == null ? void 0 : e.message, e == null ? void 0 : e.object, e];
  for (const n of i)
    if (n != null && n.getFlag && (n != null && n.setFlag)) return n;
  return null;
}
async function Ei(e, t) {
  var a;
  const i = ((a = e == null ? void 0 : e.getFlag) == null ? void 0 : a.call(e, A, "installRequest")) ?? {}, n = {
    requestId: String(i.requestId || t.dataset.hdInstallRequest || ""),
    userId: String(i.userId || t.dataset.hdUserId || ""),
    profileId: String(i.profileId || t.dataset.hdProfileId || ""),
    slotId: String(i.slotId || t.dataset.hdSlotId || ""),
    itemUuid: String(i.itemUuid || t.dataset.hdItemUuid || ""),
    status: String(i.status || "pending")
  };
  return n.requestId && n.profileId && n.slotId && n.itemUuid ? n : null;
}
async function dt(e, t, i) {
  var r, h, c;
  const n = ((r = e == null ? void 0 : e.getFlag) == null ? void 0 : r.call(e, A, "installRequest")) ?? {};
  await ((h = e == null ? void 0 : e.setFlag) == null ? void 0 : h.call(e, A, "installRequest", { ...n, status: t, resultMessage: i }));
  const a = String((e == null ? void 0 : e.content) || ""), s = `<p class="hd-install-request-status ${t === "approved" ? "is-approved" : "is-rejected"}">${q(i)}</p>`, o = a.replace(/<footer class="hd-chat-actions">[\s\S]*?<\/footer>/, s);
  o !== a && await ((c = e == null ? void 0 : e.update) == null ? void 0 : c.call(e, { content: o }));
}
function ut(e, t = null) {
  const i = V(null, t), n = qi(e, t);
  !i || !n || i.querySelectorAll("[data-hd-install-request]").forEach((a) => {
    const s = (o, r) => {
      var h;
      (h = a.querySelector(o)) == null || h.addEventListener("click", async (c) => {
        var p, f, g;
        if (c.preventDefault(), c.stopPropagation(), !((p = game.user) != null && p.isGM)) {
          (g = (f = ui.notifications) == null ? void 0 : f.warn) == null || g.call(f, "Only the GM can answer ship equipment install requests.");
          return;
        }
        const y = await Ei(n, a);
        !y || y.status !== "pending" || await r(y);
      });
    };
    s("[data-hd-install-approve]", async (o) => {
      var h, c, y, p;
      const r = await Vt(o);
      await dt(n, r.ok ? "approved" : "rejected", r.message), r.ok ? (c = (h = ui.notifications) == null ? void 0 : h.info) == null || c.call(h, r.message) : (p = (y = ui.notifications) == null ? void 0 : y.warn) == null || p.call(y, r.message);
    }), s("[data-hd-install-reject]", async () => {
      var o, r;
      await dt(n, "rejected", "The GM rejected the ship equipment install request."), (r = (o = ui.notifications) == null ? void 0 : o.info) == null || r.call(o, "Ship equipment install request rejected.");
    });
  });
}
async function tt(e, t, i) {
  var g, b, v, u, m, d, l, w, k, S, E, C, I, R;
  const n = L(e);
  if (!Ie(n))
    return (b = (g = ui.notifications) == null ? void 0 : g.warn) == null || b.call(g, "Players are not allowed to install equipment on this ship."), !1;
  const a = await N(i);
  if (!a)
    return (u = (v = ui.notifications) == null ? void 0 : v.warn) == null || u.call(v, "Drop a Foundry Item onto the equipment slot."), !1;
  const s = n == null ? void 0 : n.slots.find((P) => P.id === t);
  if (!s) return !1;
  if (!((m = game.user) != null && m.isGM) && s.itemUuid)
    return (l = (d = ui.notifications) == null ? void 0 : d.warn) == null || l.call(d, $("Players can install equipment into empty slots")), !1;
  const o = !!s.itemUuid, r = T(a), h = et(Q(s), a), c = ye(Q(s), a, h);
  if (!c.ok)
    return (k = (w = ui.notifications) == null ? void 0 : w.warn) == null || k.call(w, c.reason ?? "That item is not compatible with this ship slot."), !1;
  const y = Nt(a.uuid, e, t) ? "This item is already installed in another slot, so HoloDock will create a separate copy with its own power and damage." : jt(a) ? "HoloDock will create a world copy of this compendium item." : "";
  if (!await bi(Q(s), a, !r.enabled, o, y)) return !1;
  if (!((S = game.user) != null && S.isGM)) return Si(e, t, i);
  const f = await Ut(e, t, i, { openEditor: !0 });
  return f.ok ? (C = (E = ui.notifications) == null ? void 0 : E.info) == null || C.call(E, f.message) : (R = (I = ui.notifications) == null ? void 0 : I.warn) == null || R.call(I, f.message), f.ok;
}
async function _t(e, t) {
  var a;
  if (!D("remove equipped items")) return !1;
  const i = X(H()), n = (a = i[e]) == null ? void 0 : a.slots.find((s) => s.id === t);
  return n ? (delete n.itemUuid, await W(i), !0) : !1;
}
async function N(e) {
  const t = String(e || "").trim(), i = globalThis.fromUuid;
  if (!t || typeof i != "function") return null;
  const n = Se.get(t);
  if (n) return n;
  const a = (async () => {
    var o;
    try {
      const r = await i(t);
      return (r == null ? void 0 : r.documentName) === "Item" || ((o = r == null ? void 0 : r.constructor) == null ? void 0 : o.name) === "Item" ? r : null;
    } catch (r) {
      return console.warn(`${A} | Failed to resolve item UUID "${t}".`, r), null;
    }
  })();
  Se.set(t, a);
  const s = await a;
  return s || Se.delete(t), s;
}
function $i(e) {
  var t, i, n;
  try {
    const a = globalThis.TextEditor ?? ((i = (t = foundry == null ? void 0 : foundry.applications) == null ? void 0 : t.ux) == null ? void 0 : i.TextEditor);
    if (a != null && a.getDragEventData) return a.getDragEventData(e);
  } catch {
  }
  try {
    return JSON.parse(((n = e.dataTransfer) == null ? void 0 : n.getData("text/plain")) || "{}");
  } catch {
    return {};
  }
}
function Ci(e) {
  var i, n, a;
  const t = ((n = (i = e == null ? void 0 : e.system) == null ? void 0 : i.description) == null ? void 0 : n.value) ?? ((a = e == null ? void 0 : e.system) == null ? void 0 : a.description) ?? (e == null ? void 0 : e.description) ?? "";
  return typeof t == "string" ? t.trim() : t != null && t.value ? String(t.value).trim() : "";
}
function Ai(e) {
  if (!e.enabled) return "";
  const t = [`Ship Equipment: ${e.category}`];
  return e.durability.enabled && e.durability.max > 0 && t.push(`Durability ${e.durability.value}/${e.durability.max}`), e.power.enabled && e.power.draw > 0 && t.push(`Power ${e.power.allocated}/${e.power.draw} ${e.power.online ? "online" : "offline"}`), t.join(" | ");
}
function Ii(e) {
  const t = e.durability, { isBroken: i, isCritical: n, isDamaged: a, isWorn: s, value: o, max: r, percent: h } = Le(e), c = e.power.enabled && !e.power.online, y = e.power.enabled && e.power.online && e.power.draw > 0 && e.power.allocated <= 0, p = e.power.enabled && e.power.online && !y && e.power.allocated < e.power.draw, { remaining: f, readyAt: g } = We(e.activation), b = e.activation.enabled && f > 0, v = e.activation.durabilityCost > 0 && t.enabled && o <= 0, u = c || y || p || e.activation.blockWhenBroken && i || v || b;
  return {
    ...e,
    tagsText: e.tags.join(", "),
    hasTags: e.tags.length > 0,
    durability: {
      ...t,
      value: o,
      max: r,
      state: i ? "Broken" : n ? "Critical" : a ? "Damaged" : "Operational",
      isBroken: i,
      isCritical: n,
      isDamaged: a,
      isWorn: s,
      percent: Math.round(h),
      canRepair: r > 0 && o < r,
      statusClass: i || n ? "hd-metric-danger" : a ? "hd-metric-warning" : "hd-metric-ready"
    },
    power: {
      ...e.power,
      state: e.power.online ? y ? "No Power" : p ? "Low Power" : "Online" : "Offline",
      allocationText: `${e.power.allocated} / ${e.power.draw}`,
      sliderMax: Math.max(1, e.power.draw, e.power.allocated),
      hasExcess: e.power.allocated > e.power.draw,
      excess: Math.max(0, e.power.allocated - e.power.draw),
      statusClass: c ? "hd-metric-offline" : p || y ? "hd-metric-warning" : "hd-metric-ready",
      cannotGoOnline: i || e.power.draw > 0 && e.power.allocated <= 0,
      isOffline: c,
      isNoPower: y,
      isUnderpowered: p
    },
    activation: {
      ...e.activation,
      isBlocked: u,
      isCoolingDown: b,
      cooldownRemaining: f,
      cooldownReadyAt: g,
      blockedReason: c ? "Equipment offline" : y ? "No power allocated" : p ? "Low allocated power" : e.activation.blockWhenBroken && i ? "Equipment broken" : v ? "No durability left to spend" : ""
    }
  };
}
function it(e) {
  const t = Z(e.powerCapacity), i = e.slots.reduce((r, h) => {
    var y, p;
    const c = (p = (y = h == null ? void 0 : h.item) == null ? void 0 : y.equipment) == null ? void 0 : p.power;
    return !(c != null && c.enabled) || c.online === !1 ? r : r + Z(c.allocated, Z(c.draw));
  }, 0), n = t > 0 ? t - i : 0, a = t > 0 ? Math.max(0, i - t) : 0, s = t > 0, o = s && i > t;
  return {
    capacity: t,
    used: i,
    remaining: n,
    overage: a,
    hasCapacity: s,
    isOverBudget: o,
    summary: s ? `${i} / ${t}` : `${i} draw`
  };
}
function Pi(e, t) {
  const i = t.map((n) => n.toLowerCase());
  return e.filter((n) => i.some((a) => n.label.toLowerCase().includes(a)));
}
function Wt(e, t) {
  return Pi(e, t)[0] ?? null;
}
function re(e, t, i, n = "Unset", a = t) {
  var h;
  const s = Wt(e, i), o = !!((h = s == null ? void 0 : s.value) != null && h.trim());
  return {
    key: a.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    label: t,
    value: (s == null ? void 0 : s.value) || $(n),
    inputValue: (s == null ? void 0 : s.value) || "",
    note: (s == null ? void 0 : s.note) || "",
    stat: s,
    statId: (s == null ? void 0 : s.id) || "",
    editLabel: (s == null ? void 0 : s.label) || a,
    hasValue: o
  };
}
function zt(e, t, i, n) {
  var o;
  const a = e[0] ?? null, s = !!((o = a == null ? void 0 : a.value) != null && o.trim());
  return {
    key: i,
    label: t,
    value: (a == null ? void 0 : a.value) || $("Unset"),
    inputValue: (a == null ? void 0 : a.value) || "",
    note: (a == null ? void 0 : a.note) || (a ? a.label : "Add ship statistic"),
    icon: n,
    page: i,
    stat: a,
    statId: (a == null ? void 0 : a.id) || "",
    editLabel: (a == null ? void 0 : a.label) || t,
    hasValue: s
  };
}
function Mi(e) {
  const t = e.find((i) => /^(current )?speed$/i.test(i.label)) ?? e.find((i) => /speed/i.test(i.label) && !/cruise|max|top/i.test(i.label)) ?? null;
  return {
    ...zt(t ? [t] : [], "Speed", "speed", "fa-gauge-high"),
    metrics: [
      re(e, "Cruise", ["cruise"], "Unset", "Cruise Speed"),
      re(e, "Maximum", ["max speed", "maximum speed", "top speed", "maximum"], "Unset", "Maximum Speed"),
      re(e, "Thrust", ["thrust", "acceleration"])
    ]
  };
}
function xi(e) {
  const t = e.find((i) => /^(capacity|occupancy)$/i.test(i.label)) ?? Wt(e, ["capacity", "occupancy"]);
  return {
    ...zt(t ? [t] : [], "Capacity", "capacity", "fa-users"),
    metrics: [
      re(e, "Crew", ["crew"]),
      re(e, "Berths", ["berth"]),
      re(e, "Cargo", ["cargo", "hold"]),
      re(e, "Life Support", ["life support", "life-support"])
    ]
  };
}
function Li(e) {
  if (e.brokenSystems > 0 || e.power.isOverBudget && e.underpoweredSystems > 0)
    return {
      level: "critical",
      label: "Critical",
      note: e.brokenSystems > 0 ? `${e.brokenSystems} broken system${e.brokenSystems === 1 ? "" : "s"}` : "Power grid failing",
      icon: "fa-triangle-exclamation"
    };
  if (e.damagedSystems > 0 || e.underpoweredSystems > 0 || e.power.isOverBudget) {
    const t = e.damagedSystems + e.underpoweredSystems + (e.power.isOverBudget ? 1 : 0);
    return {
      level: "compromised",
      label: "Compromised",
      note: `${t} active issue${t === 1 ? "" : "s"}`,
      icon: "fa-shield-halved"
    };
  }
  return !e.systems.length || !e.power.hasCapacity || e.offlineSystems > 0 ? {
    level: "strained",
    label: e.offlineSystems ? "Standby" : "Untracked",
    note: e.offlineSystems ? `${e.offlineSystems} offline` : e.systems.length ? "Reactor capacity untracked" : "No tracked equipment",
    icon: "fa-gauge-simple-low"
  } : {
    level: "nominal",
    label: "Nominal",
    note: "All tracked systems ready",
    icon: "fa-circle-check"
  };
}
function Di(e) {
  const t = e.slots.filter((f) => {
    var g, b;
    return (b = (g = f.item) == null ? void 0 : g.equipment) == null ? void 0 : b.enabled;
  }), i = t.filter((f) => f.item.equipment.durability.isBroken).length, n = t.filter((f) => f.item.equipment.durability.isDamaged).length, a = t.filter((f) => f.item.equipment.durability.isCritical).length, s = t.filter((f) => f.item.equipment.durability.enabled && f.item.equipment.durability.max > 0), o = s.length ? Math.round(s.reduce((f, g) => f + g.item.equipment.durability.percent, 0) / s.length) : null, r = t.filter((f) => f.item.equipment.power.enabled), h = r.filter((f) => f.item.equipment.power.isOffline).length, c = r.filter((f) => {
    const { draw: g, allocated: b, isOffline: v } = f.item.equipment.power;
    return b < g && (!v || b === 0);
  }).length, y = Li({ power: e.power, systems: t, brokenSystems: i, damagedSystems: n, offlineSystems: h, underpoweredSystems: c }), p = e.slots.filter((f) => {
    var g;
    return (g = f.issues) == null ? void 0 : g.length;
  }).sort((f, g) => g.issuePriority - f.issuePriority);
  return {
    condition: y,
    alerts: p,
    onlineSystems: r.length - h,
    hasOfflineSystems: h > 0 || c > 0,
    poweredSystems: r.length,
    brokenSystems: i,
    damagedSystems: n,
    criticalSystems: a,
    integrityPercent: o,
    hasIntegrity: o !== null,
    speed: Mi(e.stats),
    capacity: xi(e.stats)
  };
}
function Yt(e) {
  var i;
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const a = String(n.category || "Unassigned");
    t.has(a) || t.set(a, []), (i = t.get(a)) == null || i.push(n);
  }
  return Array.from(t.entries()).map(([n, a]) => ({
    category: n,
    categoryStyle: je(n),
    multiple: a.length > 1,
    count: a.length,
    equippedCount: a.filter((s) => s.itemUuid).length,
    slots: a
  }));
}
function Ti(e) {
  return e.find((t) => t.id === _ && t.item) ?? null;
}
function Ri(e) {
  const t = e.hasCapacity ? Math.min(1, e.used / e.capacity) : 0, i = 14 + 92 * (1 - t), n = Array.from({ length: 20 }, () => "t 10 0").join(" "), a = `M -40 ${i.toFixed(2)} q 5 -2.6 10 0 ${n}`;
  return {
    hasDraw: e.hasCapacity && e.used > 0,
    drawPercent: Math.round(t * 100),
    loadPercent: e.hasCapacity ? Math.round(100 * e.used / e.capacity) : 0,
    waveLine: a,
    waveFill: `${a} V 120 H -40 Z`
  };
}
function Bi(e, t) {
  const i = e.filter((o) => {
    var r, h;
    return ((h = (r = o.item) == null ? void 0 : r.equipment) == null ? void 0 : h.enabled) && o.item.equipment.power.enabled;
  }), n = Math.min(12, i.length), a = i.filter((o) => o.item.equipment.power.online).length, s = i.reduce((o, r) => o + r.item.equipment.power.allocated, 0);
  return {
    allocated: s,
    orb: Ri(t),
    // Power reserved by systems that are switched off: it only counts once they come back online.
    reserved: Math.max(0, s - t.used),
    free: t.hasCapacity ? Math.max(0, t.capacity - t.used) : 0,
    bus: i.filter((o) => o.item.equipment.power.online && o.item.equipment.power.allocated > 0).map((o) => {
      var r;
      return {
        id: o.id,
        name: o.item.name,
        allocated: o.item.equipment.power.allocated,
        categoryKey: ((r = o.categoryStyle) == null ? void 0 : r.key) ?? je(o.category).key,
        pinStateClass: o.pinStateClass
      };
    }),
    percent: t.hasCapacity ? Math.min(100, 100 * t.used / t.capacity) : 0,
    segments: Array.from({ length: n }, (o, r) => ({ fill: Math.round(Math.max(0, Math.min(1, a * n / i.length - r)) * 100) })),
    groups: Yt(i).map((o) => ({
      ...o,
      draw: it({ powerCapacity: 0, slots: o.slots }).used
    }))
  };
}
async function Fi(e) {
  const t = Number.isFinite(e.anchorX) && Number.isFinite(e.anchorY), i = Ht(e), n = {
    ...e,
    hasAnchor: t,
    locationLabel: e.label === e.category ? e.category : [e.category, e.label].join(" · "),
    compatibilitySummary: i,
    hasCompatibilityRules: !!i
  };
  if (!e.itemUuid) return { ...n, item: null };
  const a = await N(e.itemUuid);
  if (!a)
    return {
      ...n,
      issues: [{ label: "Item unavailable", tone: "warning" }],
      issuePriority: 2,
      pinStateClass: "is-unavailable",
      stateSummary: $("Item unavailable"),
      item: {
        name: "Missing Item",
        img: "icons/svg/hazard.svg",
        status: "Stored UUID no longer resolves",
        missing: !0
      }
    };
  const s = T(a), o = Ii(s), { activation: r, durability: h, power: c } = o, y = [];
  o.enabled && (h.isBroken && y.push({ label: "Broken", tone: "critical" }), c.enabled && c.draw > 0 && c.allocated === 0 && y.push({ label: "No power allocated", tone: "warning" }), c.isUnderpowered && y.push({ label: "Underpowered", tone: "warning" }), h.isCritical ? y.push({ label: "Critical", tone: "critical" }) : h.isDamaged && y.push({ label: "Damaged", tone: "damage" }), c.isOffline && y.push({ label: "Offline", tone: "muted" }));
  const p = y.some((v) => v.tone === "warning"), f = h.isBroken ? "is-broken" : h.isCritical ? "is-critical" : p ? "is-underpowered" : h.isDamaged ? "is-damaged" : c.isOffline ? "is-offline" : r.isCoolingDown ? "is-cooling" : o.enabled ? "is-online" : "is-untagged", g = y.map((v) => $(v.label));
  r.isCoolingDown && g.push($("Cooling down"));
  const b = g.join(" · ") || $(o.enabled ? "Operational" : "Unconfigured");
  return {
    ...n,
    item: {
      name: a.name ?? "Unnamed Item",
      img: a.img || "icons/svg/item-bag.svg",
      description: Ci(a),
      uuid: a.uuid,
      equipment: o
    },
    issues: y,
    issuePriority: h.isBroken ? 5 : h.isCritical ? 4 : p ? 3 : h.isDamaged ? 2 : c.isOffline ? 1 : 0,
    stateSummary: b,
    primaryState: g[0] ?? b,
    pinStateClass: f
  };
}
async function Oi() {
  var o, r, h, c, y, p;
  const e = B();
  let t = null;
  const i = ((o = game.user) == null ? void 0 : o.isGM) === !0, n = He();
  let a = i, s = i;
  if (e) {
    a = Ie(e), s = Pe(e);
    const f = await Promise.all(e.slots.map(Fi)), g = it({ ...e, slots: f }), b = Di({ slots: f, power: g, stats: e.stats }), v = new Set([
      (r = b.speed.stat) == null ? void 0 : r.id,
      (h = b.capacity.stat) == null ? void 0 : h.id,
      ...b.speed.metrics.map((l) => {
        var w;
        return (w = l.stat) == null ? void 0 : w.id;
      }),
      ...b.capacity.metrics.map((l) => {
        var w;
        return (w = l.stat) == null ? void 0 : w.id;
      })
    ].filter(Boolean)), u = Ti(f), m = f.map((l) => {
      var w;
      return {
        ...l,
        categoryStyle: je(l.category),
        projectionLabel: ((w = l.item) == null ? void 0 : w.name) ?? l.label,
        showAnchor: l.hasAnchor && (l.item || n),
        stateSummary: l.stateSummary ?? $("Empty slot"),
        primaryState: l.primaryState ?? l.stateSummary ?? $("Empty slot"),
        pinStateClass: l.pinStateClass ?? "is-empty",
        isSelectedEquipment: !!(u && l.id === u.id)
      };
    }), d = e.stats.filter((l) => !v.has(l.id) && !(e.fuel.enabled && l.label.trim().toLowerCase() === "fuel"));
    t = {
      ...e,
      isActiveShip: ((c = de()) == null ? void 0 : c.id) === e.id,
      fuelGauge: e.fuel.enabled ? Zt(e.fuel) : null,
      slots: m,
      power: g,
      dashboard: b,
      installedSlots: m.filter((l) => l.item),
      integritySlots: m.filter((l) => {
        var w, k;
        return ((k = (w = l.item) == null ? void 0 : w.equipment) == null ? void 0 : k.enabled) && l.item.equipment.durability.enabled;
      }).sort((l, w) => w.issuePriority - l.issuePriority),
      telemetry: [b.speed, b.capacity].map((l) => {
        const w = l.metrics.find((E) => E.hasValue), k = l.metrics.map((E) => ({ ...E, visible: n || E.hasValue })), S = n || l.hasValue;
        return {
          ...l,
          displayValue: l.hasValue || !w ? l.value : `${$(w.label)} ${w.value}`,
          isUnset: !l.hasValue && !w,
          visible: i || l.hasValue || !!w,
          showPrimary: S,
          hasVisibleFields: S || k.some((E) => E.visible),
          metrics: k
        };
      }),
      hasAlerts: g.isOverBudget || b.alerts.length > 0,
      noticeCount: b.alerts.length + Number(g.isOverBudget),
      noticeLabel: b.alerts.length + Number(g.isOverBudget) === 1 ? "System notice" : "System notices",
      urgentAlert: b.alerts.find((l) => l.issuePriority >= 2),
      additionalStats: d,
      showStatistics: d.length > 0 || n,
      poweredSlots: m.filter((l) => {
        var w, k;
        return ((k = (w = l.item) == null ? void 0 : w.equipment) == null ? void 0 : k.enabled) && l.item.equipment.power.enabled;
      }),
      engineeringSystems: m.filter((l) => {
        var w;
        return l.item && (l.item.missing || ((w = l.item.equipment) == null ? void 0 : w.enabled));
      }).sort((l, w) => (w.issuePriority ?? 0) - (l.issuePriority ?? 0)),
      statPreview: d.filter((l) => l.value).slice(0, 2),
      equipmentCategories: Yt(m),
      selectedEquipmentSlot: m.find((l) => l.isSelectedEquipment),
      powerGrid: Bi(m, g)
    };
  }
  return {
    canEdit: i,
    isEditing: n,
    canConfigure: i && (n || z === "loadout"),
    canEquip: a,
    canActivateSystems: s,
    selectedProfile: t,
    pages: wt.map((f) => ({ ...f, isActive: f.id === z })),
    modes: li.map((f) => ({ ...f, isActive: f.id === me })),
    isOverview: z === "overview",
    isEngineering: z === "engineering",
    isLoadout: z === "loadout",
    compactLoadout: ((p = (y = game.user) == null ? void 0 : y.getFlag) == null ? void 0 : p.call(y, A, "compactLoadout")) === !0,
    showPower: me === "power",
    showIntegrity: me === "integrity"
  };
}
function $(e) {
  var i, n, a;
  const t = `HOLODOCK.${((i = String(e).match(/[a-z0-9]+/gi)) == null ? void 0 : i.join("_").toLowerCase()) ?? ""}`;
  return (a = (n = game.i18n) == null ? void 0 : n.has) != null && a.call(n, t) ? game.i18n.localize(t) : String(e);
}
function He() {
  var e, t, i;
  return ((e = game.user) == null ? void 0 : e.isGM) === !0 && ((i = (t = game.user) == null ? void 0 : t.getFlag) == null ? void 0 : i.call(t, A, "editMode")) === !0;
}
function ht() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function V(e, t = null) {
  var n;
  const i = (t == null ? void 0 : t[0]) ?? t ?? ((n = e == null ? void 0 : e.element) == null ? void 0 : n[0]) ?? (e == null ? void 0 : e.element);
  return i instanceof HTMLElement ? i : null;
}
function Y() {
  ie != null && ie.rendered && ie.requestRender();
}
function Te(e) {
  var n, a;
  const t = (e == null ? void 0 : e[0]) ?? e, i = ((n = t == null ? void 0 : t.querySelector) == null ? void 0 : n.call(t, "form")) ?? ((a = t == null ? void 0 : t.closest) == null ? void 0 : a.call(t, "form"));
  return Object.fromEntries(new FormData(i).entries());
}
function Hi(e) {
  var s, o;
  const t = (e == null ? void 0 : e[0]) ?? e, i = ((s = t == null ? void 0 : t.querySelector) == null ? void 0 : s.call(t, "form")) ?? ((o = t == null ? void 0 : t.closest) == null ? void 0 : o.call(t, "form")), n = new FormData(i), a = String(n.get("category") || "");
  return {
    id: String(n.get("id") || ""),
    label: String(n.get("label") || a),
    category: a,
    description: String(n.get("description") || ""),
    requiredCategory: String(n.get("requiredCategory") || ""),
    requiredTags: St(n.get("requiredTags"))
  };
}
function Ni(e) {
  var a, s;
  const t = (e == null ? void 0 : e[0]) ?? e, i = ((a = t == null ? void 0 : t.querySelector) == null ? void 0 : a.call(t, "form")) ?? ((s = t == null ? void 0 : t.closest) == null ? void 0 : s.call(t, "form")), n = new FormData(i);
  return {
    hiddenFromPlayers: te(n, "hiddenFromPlayers"),
    allowPlayerEquip: te(n, "allowPlayerEquip"),
    allowPlayerActivate: te(n, "allowPlayerActivate")
  };
}
function Ne(e) {
  if (!D("configure ships")) return;
  const t = (n) => q($(n)), i = new Dialog({
    title: $("Configure ship"),
    content: `<form class="hd-dialog-form hd-ship-form">
      <fieldset><legend>${t("Vessel identity")}</legend>
        <div class="hd-form-grid">
          <label>${t("Ship name")}<input type="text" name="name" value="${q(e.name)}"></label>
          <label>${t("Class / type")}<input type="text" name="shipClass" value="${q(e.shipClass)}"></label>
        </div>
      </fieldset>
      <fieldset><legend>${t("Vessel projection")}</legend>
        <div class="hd-config-projection">
          <img data-projection-preview src="${q(e.image || K)}" alt="${t("Ship image preview")}">
          <div class="hd-dialog-form">
            <label>${t("Image path")}<input type="text" name="image" value="${q(e.image)}"></label>
            <button type="button" class="hd-btn-config" data-browse>${t("Choose ship image")}</button>
          </div>
        </div>
      </fieldset>
      <fieldset><legend>${t("Miniature")}</legend>
        <div class="hd-config-projection hd-config-miniature">
          <div class="hd-miniature-preview"><img data-miniature-preview alt="${t("Miniature preview")}"></div>
          <div class="hd-dialog-form">
            <label>${t("Image path")}<input type="text" name="miniature" value="${q(e.miniature)}"></label>
            <button type="button" class="hd-btn-config" data-browse-miniature>${t("Choose miniature")}</button>
            <label>${t("Rotate until the nose points up")}<input type="range" min="0" max="359" step="1" name="miniatureRotation" value="${e.miniatureRotation}"></label>
          </div>
        </div>
        <small class="hd-muted">${t("Galaxy Map shows the active ship as this miniature. Top-down art works best.")}</small>
      </fieldset>
      <fieldset><legend>${t("Vessel systems")}</legend>
        <label>${t("Reactor capacity")}<input type="number" min="0" step="1" name="powerCapacity" value="${e.powerCapacity}"></label>
        <label class="hd-check"><input type="checkbox" name="usesFuel" ${e.fuel.enabled ? "checked" : ""}> ${t("This ship uses fuel")}</label>
        <div class="hd-form-grid" data-fuel-fields>
          <label>${t("Current fuel")}<input type="number" min="0" step="any" name="fuelValue" value="${e.fuel.value}"></label>
          <label>${t("Maximum fuel")}<input type="number" min="0" step="any" name="fuelMax" value="${e.fuel.max}"></label>
        </div>
      </fieldset>
      <fieldset><legend>${t("Management")}</legend>
        <button type="button" data-permissions class="hd-btn-config">${t("Player permissions")}</button>
        <details><summary>${t("Manage statistics")}</summary>
          <button type="button" data-add-stat class="hd-btn-config">${t("Add statistic")}</button>
        </details>
        <details><summary>${t("Manage profiles")}</summary>
          <div class="hd-controls">
            <button type="button" data-create class="hd-btn-config">${t("New ship profile")}</button>
            <button type="button" data-delete-profile class="hd-btn-danger">${t("Delete ship profile")}</button>
          </div>
        </details>
      </fieldset>
    </form>`,
    buttons: {
      save: {
        label: $("Save ship"),
        callback: (n) => {
          const { usesFuel: a, fuelValue: s, fuelMax: o, ...r } = Te(n), h = Object.fromEntries(Object.entries(r).filter(([y, p]) => p !== String(e[y] ?? ""))), c = Object.fromEntries(Object.entries({ enabled: !!a, value: Number(s), max: Number(o) }).filter(([y, p]) => p !== e.fuel[y]));
          if (Object.keys(c).length && (h.fuel = c), Object.keys(h).length) return Dt(e.id, h);
        }
      },
      cancel: { label: $("Cancel") }
    },
    default: "save",
    render: (n) => {
      var u, m, d, l, w, k;
      const a = V(null, n), s = a == null ? void 0 : a.querySelector("input[name=image]"), o = a == null ? void 0 : a.querySelector("[data-projection-preview]"), r = () => {
        o && s && (o.src = s.value.trim() || K);
      };
      s == null || s.addEventListener("change", r), o == null || o.addEventListener("error", () => {
        o.src.endsWith(K) || (o.src = K);
      }), (u = a == null ? void 0 : a.querySelector("[data-browse]")) == null || u.addEventListener("click", () => {
        !s || typeof FilePicker > "u" || new FilePicker({ type: "image", current: s.value, callback: (S) => {
          s.value = S, r();
        } }).browse();
      });
      const h = a == null ? void 0 : a.querySelector("input[name=miniature]"), c = a == null ? void 0 : a.querySelector("input[name=miniatureRotation]"), y = a == null ? void 0 : a.querySelector("[data-miniature-preview]"), p = () => {
        if (!h || !c || !y) return;
        const S = h.value.trim();
        y.hidden = !S, S && y.getAttribute("src") !== S && (y.src = S), y.style.rotate = `${c.value}deg`;
      };
      h == null || h.addEventListener("change", p), c == null || c.addEventListener("input", p), (m = a == null ? void 0 : a.querySelector("[data-browse-miniature]")) == null || m.addEventListener("click", () => {
        !h || typeof FilePicker > "u" || new FilePicker({ type: "image", current: h.value, callback: (S) => {
          h.value = S, p();
        } }).browse();
      }), p();
      const f = a == null ? void 0 : a.querySelector("input[name=usesFuel]"), g = a == null ? void 0 : a.querySelector("[data-fuel-fields]"), b = () => {
        f && g && (g.hidden = !f.checked);
      };
      f == null || f.addEventListener("change", b), b(), (d = a == null ? void 0 : a.querySelector("[data-permissions]")) == null || d.addEventListener("click", () => {
        const S = L(e.id);
        S && ji(S);
      }), (l = a == null ? void 0 : a.querySelector("[data-create]")) == null || l.addEventListener("click", async () => {
        const S = await Ke();
        S && (await i.close(), Ne(S));
      }), (w = a == null ? void 0 : a.querySelector("[data-delete-profile]")) == null || w.addEventListener("click", async () => {
        await Tt(e.id) && await i.close();
      }), (k = a == null ? void 0 : a.querySelector("[data-add-stat]")) == null || k.addEventListener("click", () => Me({}, e.id, v)), v();
      function v() {
        var C, I, R;
        const S = (C = L(e.id)) == null ? void 0 : C.stats;
        if (!S || !a) return;
        const E = (I = a.querySelector("[data-add-stat]")) == null ? void 0 : I.parentElement;
        if (E) {
          E.querySelectorAll(".hd-stat-row").forEach((P) => P.remove());
          for (const P of S) {
            const U = document.createElement("div");
            U.className = "hd-stat-row";
            const M = document.createElement("span");
            M.textContent = `${P.label} · ${P.value}`;
            const F = document.createElement("button");
            F.type = "button", F.textContent = $("Edit"), F.onclick = () => Me(P, e.id, v);
            const O = document.createElement("button");
            O.type = "button", O.textContent = $("Delete"), O.onclick = async () => {
              await Qe(e.id, P.id) && v();
            }, U.append(M, F, O), (R = E.querySelector("[data-add-stat]")) == null || R.before(U);
          }
        }
      }
    }
  }, { classes: ["holodock-window", "hd-dialog"], width: 580 });
  i.render(!0);
}
function ji(e) {
  if (!D("set HoloDock player rights")) return;
  const t = vt(e.permissions), i = (n) => n ? "checked" : "";
  new Dialog({
    title: `Player Rights: ${e.name}`,
    content: `
      <form class="hd-dialog-form hd-permissions-form">
        <label class="hd-check">
          <input type="checkbox" name="hiddenFromPlayers" ${i(t.hiddenFromPlayers)}>
          <span>Hide ship from players</span>
        </label>
        <label class="hd-check">
          <input type="checkbox" name="allowPlayerEquip" ${i(t.allowPlayerEquip)}>
          <span>Allow players to drag equipment into empty slots</span>
        </label>
        <label class="hd-check">
          <input type="checkbox" name="allowPlayerActivate" ${i(t.allowPlayerActivate)}>
          <span>Allow players to activate systems</span>
        </label>
        <p class="hd-muted">When activation is disabled, players keep a read-only ship view.</p>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: (n) => Je(e.id, Ni(n))
      },
      cancel: {
        icon: '<i class="fa-solid fa-xmark"></i>',
        label: "Cancel"
      }
    },
    default: "save"
  }, {
    classes: ["holodock-window", "hd-dialog"],
    width: 460
  }).render(!0);
}
function Ui(e, t) {
  if (!D("place hardpoints")) return;
  const i = (n, a) => `<label>${q($(n))}
    <input type="number" name="${n}" value="${a}" min="0" max="100" step="any">
  </label>`;
  new Dialog({
    title: $("Hardpoint coordinates"),
    content: `<form class="hd-dialog-form">
      <p>${q($("Coordinates are percentages of the ship image, measured from its top left"))}</p>
      ${i("X", t.anchorX ?? 50)}
      ${i("Y", t.anchorY ?? 50)}
    </form>`,
    buttons: {
      save: {
        label: $("Save"),
        callback: (n) => {
          const { X: a, Y: s } = Te(n);
          if (a != null && a.trim() && (s != null && s.trim())) return Ze(e, t.id, Number(a), Number(s));
        }
      },
      cancel: { label: $("Cancel") }
    }
  }, { classes: ["holodock-window", "hd-dialog"], width: 400 }).render(!0);
}
function Be(e = {}) {
  if (!D("edit equipment slots")) return;
  const t = B();
  if (!t) return;
  const i = Q({ label: "New Slot", category: ne[0], ...e }), n = De().map((a) => `<option value="${q(a)}">`).join("");
  new Dialog({
    title: e.id ? "Edit Equipment Slot" : "Add Equipment Slot",
    content: `
      <form class="hd-dialog-form">
        <input type="hidden" name="id" value="${q(i.id)}">
        <label>
          <span>${q($("Slot name"))}</span>
          <input type="text" name="label" value="${e.id ? q(i.label) : ""}">
        </label>
        <label>
          <span>Slot Type</span>
          <input type="text" name="category" value="${q(i.category)}">
          <datalist id="hd-slot-categories">${n}</datalist>
        </label>
        <label>
          <span>Description</span>
          <textarea name="description" rows="4">${q(i.description)}</textarea>
        </label>
        <fieldset>
          <legend>Compatibility</legend>
          <label>
            <span>Required Ship Equipment Category</span>
            <input type="text" name="requiredCategory" value="${q(i.requiredCategory)}" list="hd-slot-categories" placeholder="Optional">
          </label>
          <label>
            <span>Required Tags</span>
            <input type="text" name="requiredTags" value="${q(i.requiredTags.join(", "))}" placeholder="turret, external">
          </label>
        </fieldset>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: (a) => Rt(t.id, Hi(a))
      },
      cancel: {
        icon: '<i class="fa-solid fa-xmark"></i>',
        label: "Cancel"
      }
    },
    default: "save"
  }, {
    classes: ["holodock-window", "hd-dialog"],
    width: 480
  }).render(!0);
}
function Me(e = {}, t = j, i) {
  if (!D("edit ship statistics")) return;
  const n = L(t);
  if (!n) return;
  const a = ee({ label: "New Statistic", ...e });
  new Dialog({
    title: e.id ? "Edit Ship Statistic" : "Add Ship Statistic",
    content: `
      <form class="hd-dialog-form">
        <input type="hidden" name="id" value="${q(a.id)}">
        <label>
          <span>Label</span>
          <input type="text" name="label" value="${q(a.label)}">
        </label>
        <label>
          <span>Value</span>
          <input type="text" name="value" value="${q(a.value)}">
        </label>
        <label>
          <span>Note</span>
          <textarea name="note" rows="3">${q(a.note)}</textarea>
        </label>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: async (s) => {
          await Ae(n.id, Te(s)) && (i == null || i());
        }
      },
      cancel: {
        icon: '<i class="fa-solid fa-xmark"></i>',
        label: "Cancel"
      }
    },
    default: "save"
  }, {
    classes: ["holodock-window", "hd-dialog"],
    width: 420
  }).render(!0);
}
function te(e, t) {
  return e.get(t) === "on";
}
function Gi(e) {
  var s, o;
  const t = (e == null ? void 0 : e[0]) ?? e, i = ((s = t == null ? void 0 : t.querySelector) == null ? void 0 : s.call(t, "form")) ?? ((o = t == null ? void 0 : t.closest) == null ? void 0 : o.call(t, "form")), n = new FormData(i), a = String(n.get("tags") || "").split(",").map((r) => r.trim()).filter(Boolean);
  return {
    enabled: te(n, "enabled"),
    category: String(n.get("category") || ""),
    tags: a,
    activation: {
      enabled: te(n, "activation.enabled"),
      label: String(n.get("activation.label") || ""),
      actionType: String(n.get("activation.actionType") || ""),
      cooldown: x(n.get("activation.cooldown"), 0),
      resourceCost: String(n.get("activation.resourceCost") || ""),
      durabilityCost: x(n.get("activation.durabilityCost"), 0),
      blockWhenBroken: te(n, "activation.blockWhenBroken"),
      lastActivatedAt: 0,
      combatId: "",
      combatRound: 0
    },
    durability: {
      enabled: te(n, "durability.enabled"),
      value: x(n.get("durability.value"), 0),
      max: x(n.get("durability.max"), 0),
      brokenAt: x(n.get("durability.brokenAt"), 0),
      damagedBelow: x(n.get("durability.damagedBelow"), kt),
      criticalBelow: x(n.get("durability.criticalBelow"), qt)
    },
    power: {
      enabled: te(n, "power.enabled"),
      draw: x(n.get("power.draw"), 0),
      allocated: x(n.get("power.allocated"), x(n.get("power.draw"), 0)),
      online: te(n, "power.online"),
      autoOffline: !1
    }
  };
}
function ae(e) {
  if (!D("tag ship equipment") || !e) return;
  const t = String(e.uuid ?? e.id ?? e.name ?? "item"), i = Date.now();
  if (t === ot && i - rt < 500) return;
  ot = t, rt = i;
  const n = T(e), a = De().map((p) => `<option value="${q(p)}">`).join(""), s = (p) => p ? "checked" : "", o = (p) => q($(p)), r = (p, f, g, b = "any", v = "") => `<label>${o(p)}
    <input ${typeof g == "number" ? `type="number" min="0" step="${b}"` : 'type="text"'} name="${f}" value="${q(String(g))}"${v ? ` placeholder="${o(v)}"` : ""}>
  </label>`, h = (p, f, g) => `<label class="hd-check">
    <input type="checkbox" name="${f}" ${s(g)}> ${o(p)}</label>`, c = /* @__PURE__ */ new Map([
    ["Weapon", [!0, !0, !0]],
    ["Engine", [!1, !0, !0]],
    ["Shield", [!0, !0, !0]],
    ["Utility", [!0, !1, !1]],
    ["Passive", [!1, !1, !1]],
    ["Custom", [!1, !1, !1]]
  ]), y = ["activation", "durability", "power"];
  new Dialog({
    title: `${$("Configure equipment")} · ${e.name ?? $("Item")}`,
    content: `
      <form class="hd-dialog-form hd-equipment-form">
        ${h("Ship Equipment", "enabled", n.enabled)}
        <label>${o("Category")}
          <input type="text" name="category" value="${q(n.category)}" list="hd-equipment-categories">
          <datalist id="hd-equipment-categories">${a}</datalist>
        </label>
        <div class="hd-controls">
          <label>${o("Capability preset")}
            <select name="preset">
              <option value="">${o("Choose preset")}</option>
              ${Array.from(c.keys(), (p) => `<option value="${p}">${o(p)}</option>`).join("")}
            </select>
          </label>
          <button type="button" data-apply-preset>${o("Apply preset")}</button>
        </div>
        <fieldset>
          <legend>${o("Capabilities")}</legend>
          ${h("Can be activated", "activation.enabled", n.activation.enabled)}
          <div class="hd-form-grid" data-capability="activation">
            ${r("Button label", "activation.label", n.activation.label, "any", "Fire, Launch, Scan")}
            ${r("Resource cost", "activation.resourceCost", n.activation.resourceCost)}
            ${r("Cooldown (rounds)", "activation.cooldown", n.activation.cooldown)}
          </div>
          ${h("Tracks durability", "durability.enabled", n.durability.enabled)}
          <div class="hd-form-grid" data-capability="durability">
            ${r("Maximum durability", "durability.max", n.durability.max)}
            ${r("Current durability", "durability.value", n.durability.value)}
          </div>
          ${h("Requires power", "power.enabled", n.power.enabled)}
          <div data-capability="power">${r("Power draw", "power.draw", n.power.draw, "1")}</div>
        </fieldset>
        <details class="hd-advanced">
          <summary>${o("Advanced equipment settings")}</summary>
          ${r("Tags", "tags", n.tags.join(", "))}
          <div class="hd-form-grid" data-capability="activation">
            ${r("Durability cost", "activation.durabilityCost", n.activation.durabilityCost)}
            ${h("Block activation when broken", "activation.blockWhenBroken", n.activation.blockWhenBroken)}
          </div>
          <div class="hd-form-grid" data-capability="durability">
            ${r("Broken at", "durability.brokenAt", n.durability.brokenAt)}
            ${r("Damaged below (%)", "durability.damagedBelow", n.durability.damagedBelow, "1")}
            ${r("Critical below (%)", "durability.criticalBelow", n.durability.criticalBelow, "1")}
          </div>
          <div data-capability="power">
            ${r("Power allocation", "power.allocated", n.power.allocated, "1")}
            ${h("Online", "power.online", n.power.online)}
          </div>
        </details>
      </form>
    `,
    render: (p) => {
      var v, u;
      const f = (v = V(null, p)) == null ? void 0 : v.querySelector("form");
      if (!f) return;
      const g = y.map((m) => f.elements.namedItem(`${m}.enabled`)), b = () => y.forEach((m, d) => {
        f.querySelectorAll(`[data-capability="${m}"]`).forEach((l) => {
          l.hidden = !g[d].checked;
        });
      });
      g.forEach((m) => m.addEventListener("change", b)), (u = f.querySelector("[data-apply-preset]")) == null || u.addEventListener("click", () => {
        const m = c.get(f.elements.namedItem("preset").value);
        if (!m) return;
        const d = f.elements.namedItem("enabled");
        d.checked = !0, m.forEach((l, w) => {
          g[w].checked = l;
        }), b();
      }), b();
    },
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: $("Save"),
        callback: (p) => {
          const f = Gi(p), g = {};
          f.enabled !== n.enabled && (g.enabled = f.enabled), f.category !== n.category && (g.category = f.category), f.tags.join(",") !== n.tags.join(",") && (g.tags = f.tags);
          for (const b of y) {
            const v = { ...n[b] }, u = Object.fromEntries(Object.entries(f[b]).filter(
              ([m, d]) => (
                // Keep runtime state and the stored action type; none of these have a field here.
                !["lastActivatedAt", "combatId", "combatRound", "autoOffline", "actionType"].includes(m) && v[m] !== d
              )
            ));
            Object.keys(u).length && Object.assign(g, { [b]: u });
          }
          if (Object.keys(g).length) return ce(e, g);
        }
      },
      cancel: { label: $("Cancel") }
    },
    default: "save"
  }, {
    classes: ["holodock-window", "hd-dialog"],
    width: 520
  }).render(!0);
}
function Vi(e) {
  if (!D("edit ship equipment durability")) return;
  const t = T(e);
  !t.enabled || !t.durability.enabled || new Dialog({
    title: `Set Durability: ${e.name ?? "Item"}`,
    content: `
      <form class="hd-dialog-form">
        <label>
          <span>Current Durability</span>
          <input type="number" min="0" max="${t.durability.max}" step="1" name="value" value="${t.durability.value}">
        </label>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: (i) => {
          const n = Te(i);
          return ge(e, x(n.value, t.durability.value));
        }
      },
      cancel: {
        icon: '<i class="fa-solid fa-xmark"></i>',
        label: "Cancel"
      }
    },
    default: "save"
  }, {
    classes: ["holodock-window", "hd-dialog"],
    width: 360
  }).render(!0);
}
function _i() {
  const e = game.items;
  if (!e) return [];
  if (Array.isArray(e)) return e;
  if (Array.isArray(e.contents)) return e.contents;
  try {
    return Array.from(e);
  } catch {
    return [];
  }
}
function Wi(e) {
  return _i().filter((t) => {
    var i;
    return (t == null ? void 0 : t.documentName) === "Item" || ((i = t == null ? void 0 : t.constructor) == null ? void 0 : i.name) === "Item";
  }).map((t) => {
    const i = T(t), n = ye(e, t);
    return {
      id: String(t.id ?? t.uuid ?? G("item")),
      uuid: String(t.uuid ?? ""),
      name: String(t.name ?? "Unnamed Item"),
      img: String(t.img || "icons/svg/item-bag.svg"),
      type: String(t.type || "Item"),
      status: Ai(i),
      compatible: n.ok,
      reason: n.reason ?? "",
      shipEquipment: i.enabled,
      category: i.enabled ? i.category : "",
      tagsText: i.tags.join(", ")
    };
  }).filter((t) => t.uuid).sort((t, i) => t.compatible !== i.compatible ? t.compatible ? -1 : 1 : t.shipEquipment !== i.shipEquipment ? t.shipEquipment ? -1 : 1 : t.name.localeCompare(i.name));
}
function ft(e) {
  return `
    <button type="button" class="hd-equipment-pick ${e.compatible ? "" : "is-incompatible"}" data-hd-pick-item="${q(e.uuid)}">
      <img src="${q(e.img)}" alt="">
      <span>
        <strong>${q(e.name)}</strong>
        ${e.status ? `<small>${q(e.status)}</small>` : ""}
        ${e.tagsText ? `<em>${q(e.tagsText)}</em>` : ""}
        ${e.reason ? `<em>${q(e.reason)}</em>` : ""}
      </span>
    </button>
  `;
}
function zi(e, t) {
  if (!D("equip items")) return;
  const i = L(e), n = i == null ? void 0 : i.slots.find((c) => c.id === t);
  if (!i || !n) return;
  const a = Q(n), s = Wi(a), o = s.filter((c) => c.compatible), r = s.filter((c) => !c.compatible), h = new Dialog({
    title: `Choose Equipment: ${n.label}`,
    content: `
      <section class="hd-equipment-browser">
        <p class="hd-muted">${q(Ht(a) || "No slot compatibility rules set.")}</p>
        <div class="hd-equipment-pick-list">
          ${o.length ? o.map(ft).join("") : '<p class="hd-muted">No compatible world items found.</p>'}
        </div>
        ${r.length ? `
          <details class="hd-incompatible-equipment">
            <summary>${r.length} incompatible item${r.length === 1 ? "" : "s"}</summary>
            <div class="hd-equipment-pick-list">
              ${r.map(ft).join("")}
            </div>
          </details>
        ` : ""}
      </section>
    `,
    buttons: {
      close: {
        icon: '<i class="fa-solid fa-xmark"></i>',
        label: "Close"
      }
    },
    default: "close"
  }, {
    classes: ["holodock-window", "hd-dialog"],
    width: 700,
    height: 640
  });
  h.render(!0), window.setTimeout(() => {
    const c = V(h);
    c == null || c.querySelectorAll("[data-hd-pick-item]").forEach((y) => {
      y.addEventListener("click", async () => {
        const p = y.dataset.hdPickItem ?? "";
        await tt(i.id, n.id, p) && h.close();
      });
    });
  }, 0);
}
function Re(e) {
  var i, n, a;
  const t = [
    e == null ? void 0 : e.document,
    e == null ? void 0 : e.item,
    e == null ? void 0 : e.object,
    e == null ? void 0 : e._document,
    (i = e == null ? void 0 : e.options) == null ? void 0 : i.document
  ];
  for (const s of t) {
    if (!s) continue;
    const o = s.documentName ?? ((n = s.constructor) == null ? void 0 : n.documentName), r = String(((a = s.constructor) == null ? void 0 : a.name) ?? "");
    if (o === "Item" || r.includes("Item") && s.type !== void 0 && s.setFlag && s.getFlag) return s;
  }
  return null;
}
function we(e, t) {
  var a;
  if (!((a = game.user) != null && a.isGM)) return;
  const i = Re(e);
  if (!i || !Array.isArray(t) || t.some((s) => (s == null ? void 0 : s.class) === "hd-edit-equipment" || (s == null ? void 0 : s.className) === "hd-edit-equipment")) return;
  const n = {
    label: "Ship Equipment",
    title: "HoloDock Ship Equipment",
    class: "hd-edit-equipment",
    className: "hd-edit-equipment",
    icon: "fas fa-rocket",
    onclick: () => ae(i),
    onClick: () => ae(i)
  };
  t.unshift(n);
}
function Yi(e, t) {
  var n;
  if (!((n = game.user) != null && n.isGM)) return;
  const i = Re(e);
  !i || !Array.isArray(t) || t.some((a) => (a == null ? void 0 : a.action) === "holodockShipEquipment" || (a == null ? void 0 : a.class) === "hd-edit-equipment") || t.unshift({
    action: "holodockShipEquipment",
    label: "Ship Equipment",
    title: "HoloDock Ship Equipment",
    icon: "fas fa-rocket",
    class: "hd-edit-equipment",
    visible: !0,
    ownership: "OWNER",
    onClick: () => ae(i),
    onclick: () => ae(i)
  });
}
function nt(e, t = null) {
  var r, h, c, y, p, f, g;
  const i = V(null, t), n = ((r = e == null ? void 0 : e.element) == null ? void 0 : r[0]) ?? (e == null ? void 0 : e.element) ?? ((h = e == null ? void 0 : e._element) == null ? void 0 : h[0]) ?? (e == null ? void 0 : e._element), a = ((c = e == null ? void 0 : e.window) == null ? void 0 : c.element) ?? ((y = e == null ? void 0 : e.window) == null ? void 0 : y.frame), s = e != null && e.id && ((p = globalThis.CSS) != null && p.escape) ? CSS.escape(e.id) : "", o = [
    a,
    (f = n == null ? void 0 : n.closest) == null ? void 0 : f.call(n, ".application, .app, .window-app"),
    n,
    (g = i == null ? void 0 : i.closest) == null ? void 0 : g.call(i, ".application, .app, .window-app"),
    e != null && e.id ? document.getElementById(e.id) : null,
    s ? document.querySelector(`#${s}`) : null,
    e != null && e.appId ? document.querySelector(`[data-appid="${e.appId}"], [data-application-id="${e.appId}"]`) : null
  ];
  for (const b of o)
    if (b instanceof HTMLElement) return b;
  return null;
}
function ue(e, t = {}) {
  const i = /* @__PURE__ */ new Set(["holodock-window", "hd-dialog", ...t.classes ?? []]);
  return e.defaultYes === !1 && i.add("hd-confirm-destructive"), Dialog.confirm({ ...e, options: { ...t, classes: [...i] } });
}
function pt(e, t) {
  var h, c;
  if (!((c = (h = e == null ? void 0 : e.options) == null ? void 0 : h.classes) != null && c.includes("hd-dialog"))) return;
  const i = nt(e, t), n = i == null ? void 0 : i.querySelector(".window-content");
  if (!n || n.querySelector(".hd-dialog-heading")) return;
  const a = document.createElement("header");
  a.className = "hd-dialog-heading";
  const s = document.createElement("h2");
  s.textContent = e.title;
  const o = document.createElement("button");
  o.type = "button", o.className = "hd-btn-icon", o.setAttribute("aria-label", $("Close")), o.title = $("Close"), o.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>', o.addEventListener("click", () => e.close()), a.append(s, o), n.prepend(a);
  const r = i.classList.contains("hd-confirm-destructive");
  for (const y of n.querySelectorAll(".dialog-buttons button"))
    y.dataset.button === "save" && y.classList.add("hd-btn-primary"), y.dataset.button === "yes" && y.classList.add(r ? "hd-btn-danger" : "hd-btn-primary");
  (e.options.height == null || e.options.height === "auto") && e.setPosition({ height: "auto" });
}
function Xi(e, t) {
  class i extends Dialog {
    constructor(c, y) {
      super(c, y);
    }
    // Foundry's default Enter handler submits a footer action. This dialog uses content buttons.
    _onKeyDown(c) {
      var f;
      const y = V(this), p = document.activeElement;
      if (y != null && y.contains(p)) {
        if (c.key === "Escape")
          super._onKeyDown(c);
        else if (c.key === "Enter" && p instanceof HTMLButtonElement)
          c.preventDefault(), c.stopPropagation(), p.click();
        else if (c.key === "Tab") {
          const g = [...y.querySelectorAll(".hd-dialog-heading button, .hd-ship-carousel button:not(:disabled)")], b = g[0], v = g.at(-1);
          (!c.shiftKey && p === v || c.shiftKey && p === b) && (c.preventDefault(), (f = c.shiftKey ? v : b) == null || f.focus());
        }
      }
    }
  }
  const n = (h) => q($(h)), a = '<img alt="" draggable="false"><span></span>';
  let s = j, o = () => {
  };
  const r = new i({
    title: $("Switch ship"),
    content: `<section class="hd-ship-carousel" aria-label="${n("Ship carousel")}">
      <div class="hd-ship-preview is-previous" aria-hidden="true">${a}</div>
      <div class="hd-ship-preview is-next" aria-hidden="true">${a}</div>
      <button type="button" class="hd-ship-preview is-current" data-hd-ship-choice>${a}</button>
      <button type="button" class="hd-ship-arrow is-previous" data-hd-ship-direction="-1" aria-label="${n("Previous ship")}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
      <button type="button" class="hd-ship-arrow is-next" data-hd-ship-direction="1" aria-label="${n("Next ship")}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
      <span class="hd-sr-only" role="status" data-hd-ship-preview-status></span>
    </section>`,
    buttons: {},
    render: (h) => {
      var m;
      const c = (m = V(null, h)) == null ? void 0 : m.querySelector(".hd-ship-carousel");
      if (!c) return;
      const y = c.querySelector("[data-hd-ship-choice]"), p = c.querySelector(".hd-ship-preview.is-previous"), f = c.querySelector(".hd-ship-preview.is-next"), g = c.querySelector("[data-hd-ship-preview-status]"), b = c.querySelectorAll("[data-hd-ship-direction]"), v = (d, l) => {
        var E;
        const w = d.querySelector("img"), k = d.querySelector("span"), S = l.image || K;
        w.dataset.source !== S && (w.dataset.source = S, w.src = S), k.textContent = l.id === ((E = de()) == null ? void 0 : E.id) ? `${l.name} · ${$("Active ship")}` : l.name;
      };
      for (const d of c.querySelectorAll("img"))
        d.addEventListener("error", () => {
          d.getAttribute("src") !== K && (d.src = K);
        });
      const u = (d = 0) => {
        const l = Ee();
        if (!l.length) {
          r.close();
          return;
        }
        const w = Math.max(0, l.findIndex((C) => C.id === s)), k = (C) => l[(w + d + C + l.length) % l.length], S = k(0);
        s = S.id, v(y, S), y.dataset.hdShipChoice = S.id;
        const E = `${$("Select ship")} · ${S.name}`;
        y.setAttribute("aria-label", E), g.textContent !== S.name && (g.textContent = S.name), p.hidden = f.hidden = l.length === 1, l.length > 1 && (v(p, k(-1)), v(f, k(1)));
        for (const C of b) C.disabled = l.length === 1;
        d && l.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches && (y.getAnimations().forEach((C) => C.cancel()), y.animate(
          [{ opacity: 0.48, translate: `${d * 20}px 0` }, { opacity: 1, translate: "0 0" }],
          { duration: 190, easing: "ease-out" }
        ));
      };
      o = () => u(), y.addEventListener("click", () => {
        if (!Ee().some((d) => d.id === s)) return u();
        r.close(), e(s);
      });
      for (const d of b) d.addEventListener("click", () => u(Number(d.dataset.hdShipDirection)));
      c.addEventListener("keydown", (d) => {
        const l = d.key === "ArrowLeft" ? -1 : d.key === "ArrowRight" ? 1 : 0;
        l && (d.preventDefault(), d.stopPropagation(), u(l));
      }), u(), y.focus({ preventScroll: !0 });
    },
    close: t
  }, {
    classes: ["holodock-window", "hd-dialog", "hd-ship-picker"],
    width: Math.min(780, window.innerWidth - 24)
  });
  return { dialog: r, refresh: () => o() };
}
function ve(e, t = null) {
  var h;
  if (!((h = game.user) != null && h.isGM)) return;
  const i = Re(e);
  if (!i) return;
  const n = nt(e, t);
  if (!n || n.querySelector(".hd-edit-equipment, [data-hd-edit-equipment]")) return;
  const a = n.querySelector(".window-header, header.window-header, .app-header, header");
  if (!a) return;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-edit-equipment hd-item-sheet-header-fallback", s.dataset.hdEditEquipment = "true", s.title = "HoloDock Ship Equipment", s.innerHTML = '<i class="fas fa-rocket"></i><span class="sr-only">Ship Equipment</span>', s.addEventListener("click", (c) => {
    c.preventDefault(), c.stopPropagation(), ae(i);
  });
  const o = a.querySelector(".window-controls, .header-controls, .window-header-buttons, .window-buttons, menu"), r = a.querySelector(".close, [data-action='close']");
  o ? o.prepend(s) : r ? a.insertBefore(s, r) : a.append(s);
}
function Ki(e, t = null) {
  ve(e, t), window.setTimeout(() => ve(e, t), 0), window.setTimeout(() => ve(e, t), 100), window.setTimeout(() => ve(e, t), 300);
}
function pe(e, t = null) {
  Ki(e, t);
  const i = nt(e, t), n = Re(e);
  !i || !n || i.dataset.hdEquipmentHeaderListener === "true" || (i.dataset.hdEquipmentHeaderListener = "true", i.addEventListener("click", (a) => {
    var o, r;
    (r = (o = a.target) == null ? void 0 : o.closest) != null && r.call(o, "[data-action='holodockShipEquipment'], .hd-edit-equipment") && (a.preventDefault(), a.stopPropagation(), ae(n));
  }));
}
class Ji extends ri {
  constructor() {
    super(...arguments), this.linkingSlotId = "", this.viewState = /* @__PURE__ */ new Map(), this.revealInspector = !1, this.telemetrySelection = /* @__PURE__ */ new Map(), this.bayKey = "", this.bayClosing = !1, this.projectedShips = /* @__PURE__ */ new Set(), this.previousFeedback = /* @__PURE__ */ new Map(), this.renderedProfileId = "", this.renderedPage = "", this.returnToLoadout = !1, this.restoreShipPickerFocus = !1, this.pendingActivation = /* @__PURE__ */ new Set();
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holodock",
      title: he,
      classes: ["holodock-window"],
      template: yt,
      popOut: !0,
      minimizable: !1,
      resizable: !0,
      width: 1280,
      height: 820
    });
  }
  async getData() {
    var a, s;
    const t = (a = V(this)) == null ? void 0 : a.querySelector(".hd-app");
    this.previousReactorFill = (s = t == null ? void 0 : t.querySelector(".hd-reactor-fill")) == null ? void 0 : s.getAttribute("stroke-dasharray"), this.previousFeedback = new Map(Array.from((t == null ? void 0 : t.querySelectorAll("[data-hd-feedback]")) ?? [], (o) => [
      `${!!o.closest(".hd-inspector")}:${o.dataset.hdFeedback}`,
      o.dataset.hdFeedbackValue
    ]));
    const i = document.activeElement, n = t != null && t.contains(i) ? Array.from((i == null ? void 0 : i.attributes) ?? []).find(
      (o) => o.name.startsWith("data-hd-")
    ) : void 0;
    return this.focusState = n && i instanceof HTMLElement ? {
      name: n.name,
      value: n.value,
      inInspector: !!i.closest(".hd-inspector"),
      delta: i.dataset.hdDurabilityDelta
    } : void 0, t && this.renderedProfileId && this.viewState.set(`${this.renderedProfileId}/${this.renderedPage}`, {
      scroll: new Map(Array.from(t.querySelectorAll("[data-hd-scroll]"), (o) => [o.dataset.hdScroll, o.scrollTop])),
      disclosures: new Set(Array.from(t.querySelectorAll("[data-hd-disclosure][open]"), (o) => o.dataset.hdDisclosure))
    }), Oi();
  }
  requestRender() {
    !this.rendered || this.renderFrame || (this.renderFrame = window.requestAnimationFrame(() => {
      this.renderFrame = void 0, this.render(!0);
    }));
  }
  activateListeners(t) {
    var y, p, f, g, b, v;
    super.activateListeners(t);
    const i = V(this, t);
    if (!i) return;
    const n = i.matches(".hd-app") ? i : i.querySelector(".hd-app");
    n != null && n.clientHeight && n.style.setProperty("--hd-view-height", `${n.clientHeight}px`);
    const a = ((y = B()) == null ? void 0 : y.id) ?? "", s = this.renderedProfileId === a && this.renderedPage === z, o = this.renderedPage;
    this.renderedProfileId = a, this.renderedPage = z;
    const r = this.viewState.get(`${a}/${z}`);
    if (this.activateBay(i, a), r && (i.querySelectorAll("[data-hd-disclosure]").forEach((u) => {
      u.open = r.disclosures.has(u.dataset.hdDisclosure);
    }), i.querySelectorAll("[data-hd-scroll]").forEach((u) => {
      u.scrollTop = r.scroll.get(u.dataset.hdScroll) ?? 0;
    })), s && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const u = i.querySelector(".hd-reactor-fill"), m = u == null ? void 0 : u.getAttribute("stroke-dasharray");
      this.previousReactorFill && m && m !== this.previousReactorFill && u.animate([{ strokeDasharray: this.previousReactorFill }, { strokeDasharray: m }], { duration: 180, easing: "ease-out" });
      for (const d of i.querySelectorAll("[data-hd-feedback]")) {
        const l = `${!!d.closest(".hd-inspector")}:${d.dataset.hdFeedback}`;
        this.previousFeedback.has(l) && this.previousFeedback.get(l) !== d.dataset.hdFeedbackValue && d.classList.add("hd-value-changed");
      }
    }
    const h = this.focusState;
    let c;
    if (s && h && (c = Array.from(i.querySelectorAll(`[${h.name}]`)).find((u) => u.getAttribute(h.name) === h.value && !!u.closest(".hd-inspector") === h.inInspector && u.dataset.hdDurabilityDelta === h.delta)), !s && o && o !== z && (c = i.querySelector("[data-hd-page][aria-current]")), this.restoreShipPickerFocus && (c = i.querySelector("[data-hd-open-ship-picker]"), this.restoreShipPickerFocus = !1), c == null || c.focus({ preventScroll: !0 }), this.bayReturnFocus && !i.querySelector("[data-hd-bay]:not([hidden])") && this.focusBayReturn(i), this.revealInspector) {
      this.revealInspector = !1;
      const u = i.querySelector(".hd-inspector"), m = i.querySelector(".hd-workspace");
      u && m && !u.closest("[data-hd-bay]") && u.getBoundingClientRect().top > m.getBoundingClientRect().bottom - 120 && u.scrollIntoView({ block: "start" });
    }
    (p = this.shipPicker) == null || p.refresh(), (f = i.querySelector("[data-hd-open-ship-picker]")) == null || f.addEventListener("click", () => {
      if (this.shipPicker) return this.shipPicker.dialog.bringToTop();
      this.shipPicker = Xi((u) => {
        u !== j && (j = u, _ = "", this.linkingSlotId = "", this.returnToLoadout = !1, this.restoreShipPickerFocus = !0, Ye(u).finally(() => this.requestRender()));
      }, () => {
        var u, m;
        this.shipPicker && (this.shipPicker = void 0, (m = (u = V(this)) == null ? void 0 : u.querySelector("[data-hd-open-ship-picker]")) == null || m.focus({ preventScroll: !0 }));
      }), this.shipPicker.dialog.render(!0);
    }), i.querySelectorAll("[data-hd-page]").forEach((u) => {
      u.addEventListener("click", () => {
        const m = u.dataset.hdPage ?? "overview";
        wt.some((d) => d.id === m) && (this.linkingSlotId = "", this.returnToLoadout = !1, u.closest("[data-hd-bay]") && this.telemetrySelection.delete(a), z = m, u.dataset.hdPageMode && (me = u.dataset.hdPageMode), this.requestRender());
      });
    }), i.querySelectorAll("[data-hd-engineering-mode]").forEach((u) => {
      u.addEventListener("click", () => {
        me = u.dataset.hdEngineeringMode ?? "power", this.requestRender();
      });
    }), i.querySelectorAll("[data-hd-select-equipment]").forEach((u) => {
      u.addEventListener("click", () => {
        _ = u.dataset.hdSelectEquipment ?? "", this.revealInspector = !0, this.requestRender();
      });
    }), (g = i.querySelector("[data-hd-equipment-select]")) == null || g.addEventListener("change", (u) => {
      _ = u.currentTarget.value, this.revealInspector = !!_, this.requestRender();
    }), i.querySelectorAll("[data-hd-action]").forEach((u) => {
      u.addEventListener("click", async () => {
        const m = u.dataset.hdAction;
        if (m === "close") {
          await this.close();
          return;
        }
        const d = B();
        if (m === "create-profile") {
          const l = await Ke();
          l && Ne(l);
        }
        m === "set-active-ship" && d && await Xe(d.id), m === "refuel" && d && await $e(d.id, d.fuel.max), m === "configure-profile" && d && Ne(d), m === "create-slot" && Be(), m === "create-stat" && Me(), m === "clear-selection" && (_ = "", this.requestRender()), m === "return-loadout" && (z = "loadout", this.linkingSlotId = "", this.returnToLoadout = !1, this.requestRender());
      });
    }), i.querySelectorAll("[data-hd-edit-stat]").forEach((u) => {
      u.addEventListener("click", (m) => {
        const d = B(), l = d == null ? void 0 : d.stats.find((w) => w.id === m.currentTarget.dataset.hdEditStat);
        l && Me(l);
      });
    }), i.querySelectorAll("[data-hd-stat-value]").forEach((u) => {
      u.addEventListener("change", async () => {
        const m = L(a), d = m == null ? void 0 : m.stats.find((l) => l.id === u.dataset.hdStatValue);
        !m || u.dataset.hdStatValue && !d || !d && !u.value.trim() || await Ae(m.id, {
          ...d,
          label: (d == null ? void 0 : d.label) ?? u.dataset.hdStatLabel,
          value: u.value
        });
      });
    }), (b = i.querySelector("[data-hd-fuel-value]")) == null || b.addEventListener("change", async (u) => {
      const m = u.currentTarget;
      if (m.value.trim() === "" || !m.checkValidity()) return this.requestRender();
      await $e(a, Number(m.value));
    }), i.querySelectorAll("[data-hd-unset-stat]").forEach((u) => {
      u.addEventListener("click", async () => {
        var l, w;
        const m = (l = u.parentElement) == null ? void 0 : l.querySelector("[data-hd-stat-value]"), d = (w = L(a)) == null ? void 0 : w.stats.find((k) => k.id === (m == null ? void 0 : m.dataset.hdStatValue));
        d && await Ae(a, { ...d, value: "" });
      });
    }), i.querySelectorAll("[data-hd-delete-stat]").forEach((u) => {
      u.addEventListener("click", async (m) => {
        const d = B(), l = m.currentTarget.dataset.hdDeleteStat ?? "";
        d && await Qe(d.id, l);
      });
    }), i.querySelectorAll("[data-hd-edit-slot]").forEach((u) => {
      u.addEventListener("click", (m) => {
        const d = B(), l = d == null ? void 0 : d.slots.find((w) => w.id === m.currentTarget.dataset.hdEditSlot);
        l && Be(l);
      });
    }), i.querySelectorAll("[data-hd-delete-slot]").forEach((u) => {
      u.addEventListener("click", async (m) => {
        const d = B(), l = m.currentTarget.dataset.hdDeleteSlot ?? "";
        d && await Bt(d.id, l);
      });
    }), i.querySelectorAll("[data-hd-browse-equipment]").forEach((u) => {
      u.addEventListener("click", (m) => {
        const d = B(), l = m.currentTarget.dataset.hdBrowseEquipment ?? "";
        d && zi(d.id, l);
      });
    }), i.querySelectorAll("[data-hd-open-item]").forEach((u) => {
      u.addEventListener("click", async (m) => {
        var k, S, E;
        const d = B(), l = d == null ? void 0 : d.slots.find((C) => C.id === m.currentTarget.dataset.hdOpenItem), w = await N((l == null ? void 0 : l.itemUuid) ?? "");
        (k = w == null ? void 0 : w.sheet) != null && k.render ? w.sheet.render(!0) : (E = (S = ui.notifications) == null ? void 0 : S.warn) == null || E.call(S, "That item could not be found.");
      });
    }), i.querySelectorAll("[data-hd-configure-item]").forEach((u) => {
      u.addEventListener("click", async () => {
        var l;
        const m = (l = L(a)) == null ? void 0 : l.slots.find((w) => w.id === u.dataset.hdConfigureItem), d = await N((m == null ? void 0 : m.itemUuid) ?? "");
        d && ae(d);
      });
    }), i.querySelectorAll("[data-hd-activate-equipment]").forEach((u) => {
      const m = u.dataset.hdActivateEquipment ?? "", d = `${a}/${m}`;
      this.pendingActivation.has(d) && (u.disabled = !0), u.addEventListener("click", async () => {
        var k, S, E, C, I, R, P, U, M, F;
        if (this.pendingActivation.has(d)) return;
        const l = L(a), w = l == null ? void 0 : l.slots.find((O) => O.id === m);
        if (!(!l || !w || !Pe(l))) {
          this.pendingActivation.add(d), u.disabled = !0;
          try {
            const O = await N(w.itemUuid ?? "");
            if (!O) {
              (S = (k = ui.notifications) == null ? void 0 : k.warn) == null || S.call(k, $("Equipment is unavailable"));
              return;
            }
            const J = await Pt(O, { profile: l, slot: w });
            J.blocked || !J.ok ? (C = (E = ui.notifications) == null ? void 0 : E.warn) == null || C.call(E, J.message) : (J.stateSaved && (this.activationFeedback = { profileId: a, slotId: m, expiresAt: Date.now() + 1400 }), J.stateSaved ? J.message && ((U = (P = ui.notifications) == null ? void 0 : P.info) == null || U.call(P, J.message)) : (R = (I = ui.notifications) == null ? void 0 : I.warn) == null || R.call(I, $("Activation state could not be saved")));
          } catch (O) {
            console.warn(`${A} | Failed to activate ship equipment.`, O), (F = (M = ui.notifications) == null ? void 0 : M.warn) == null || F.call(M, $("Equipment activation failed"));
          } finally {
            this.pendingActivation.delete(d), this.requestRender();
          }
        }
      });
    }), (v = i.querySelector("[data-hd-edit-mode]")) == null || v.addEventListener("click", async () => {
      var u;
      (u = game.user) != null && u.isGM && (await game.user.setFlag(A, "editMode", !He()), this.requestRender());
    }), this.activateIntegrityActions(i), i.querySelectorAll("[data-hd-durability-adjust]").forEach((u) => {
      u.addEventListener("click", async (m) => {
        var E, C;
        const d = B(), l = m.currentTarget, w = d == null ? void 0 : d.slots.find((I) => I.id === l.dataset.hdDurabilityAdjust), k = await N((w == null ? void 0 : w.itemUuid) ?? "");
        if (!k) {
          (C = (E = ui.notifications) == null ? void 0 : E.warn) == null || C.call(E, "That ship equipment could not be found.");
          return;
        }
        const S = T(k);
        !S.enabled || !S.durability.enabled || await ge(k, S.durability.value + x(l.dataset.hdDurabilityDelta, 0));
      });
    }), i.querySelectorAll("[data-hd-durability-set]").forEach((u) => {
      u.addEventListener("click", async (m) => {
        var k, S;
        const d = B(), l = d == null ? void 0 : d.slots.find((E) => E.id === m.currentTarget.dataset.hdDurabilitySet), w = await N((l == null ? void 0 : l.itemUuid) ?? "");
        w ? Vi(w) : (S = (k = ui.notifications) == null ? void 0 : k.warn) == null || S.call(k, "That ship equipment could not be found.");
      });
    }), i.querySelectorAll("[data-hd-durability-value]").forEach((u) => {
      u.addEventListener("change", async (m) => {
        var S, E;
        const d = B(), l = m.currentTarget, w = d == null ? void 0 : d.slots.find((C) => C.id === l.dataset.hdDurabilityValue), k = await N((w == null ? void 0 : w.itemUuid) ?? "");
        if (!k) {
          (E = (S = ui.notifications) == null ? void 0 : S.warn) == null || E.call(S, "That ship equipment could not be found.");
          return;
        }
        await ge(k, x(l.value, 0));
      });
    }), i.querySelectorAll("[data-hd-power-toggle]").forEach((u) => {
      u.addEventListener("click", async (m) => {
        var E, C, I;
        if (!((E = game.user) != null && E.isGM)) return;
        const d = B(), l = m.currentTarget, w = d == null ? void 0 : d.slots.find((R) => R.id === l.dataset.hdPowerToggle), k = await N((w == null ? void 0 : w.itemUuid) ?? "");
        if (!k) {
          (I = (C = ui.notifications) == null ? void 0 : C.warn) == null || I.call(C, "That ship equipment could not be found.");
          return;
        }
        const S = T(k);
        !S.enabled || !S.power.enabled || await $t(k, l.dataset.hdPowerOnline === "true");
      });
    }), i.querySelectorAll("[data-hd-power-track]").forEach((u) => {
      const m = u.closest(".hd-system-metric"), d = u.querySelector("[data-hd-power-range]"), l = m.querySelector("[data-hd-power-allocation]"), w = m.querySelector("[data-hd-power-excess]"), k = Number(u.dataset.hdPowerRequired);
      let S = Number(u.dataset.hdPowerMax);
      const E = (I) => {
        u.style.setProperty("--hd-fill", `${100 * I / S}%`), u.style.setProperty("--hd-required", `${100 * k / S}%`), u.classList.toggle("has-excess", I > k), w.hidden = I <= k, w.textContent = `+${I - k} ${$("above requirement")}`, d == null || d.setAttribute("aria-valuetext", `${I} / ${k}`);
      };
      if (E(Number(u.dataset.hdPowerTrack)), !d) return;
      const C = async () => {
        var M, F, O, J;
        if (!((M = game.user) != null && M.isGM)) return;
        const I = Z(l ? l.value : d.value);
        S = Math.max(S, I), l && (l.value = String(I)), d.max = String(S), d.value = String(I), E(I);
        const R = (l == null ? void 0 : l.dataset.hdPowerAllocation) ?? d.dataset.hdPowerSlot, P = (F = L(this.renderedProfileId)) == null ? void 0 : F.slots.find((Kt) => Kt.id === R), U = await N((P == null ? void 0 : P.itemUuid) ?? "");
        if (!U) {
          (J = (O = ui.notifications) == null ? void 0 : O.warn) == null || J.call(O, "That ship equipment could not be found.");
          return;
        }
        await Ct(U, I);
      };
      l == null || l.addEventListener("change", C), d.addEventListener("input", () => {
        l && (l.value = d.value), E(d.valueAsNumber);
      }), d.addEventListener("change", () => {
        l && (l.value = d.value), C();
      }), l == null || l.addEventListener("keydown", (I) => {
        if (!["ArrowUp", "ArrowDown"].includes(I.key)) return;
        I.preventDefault();
        const R = Z(l.value, Number(u.dataset.hdPowerTrack));
        l.value = String(R + (I.key === "ArrowUp" ? 1 : -1)), C();
      });
    }), i.querySelectorAll("[data-hd-loadout-view]").forEach((u) => {
      u.addEventListener("click", async () => {
        await game.user.setFlag(A, "compactLoadout", u.dataset.hdLoadoutView === "compact"), this.requestRender();
      });
    }), i.querySelectorAll("[data-hd-remove-item]").forEach((u) => {
      u.addEventListener("click", async (m) => {
        var k, S;
        const d = B(), l = m.currentTarget.dataset.hdRemoveItem ?? "", w = (k = d == null ? void 0 : d.slots.find((E) => E.id === l)) == null ? void 0 : k.itemUuid;
        if (d && w && await ue({
          title: $("Remove equipment"),
          content: `<p>${q($("Remove this equipment from the slot?"))}</p>`,
          defaultYes: !1
        })) {
          const E = (S = L(d.id)) == null ? void 0 : S.slots.find((C) => C.id === l);
          (E == null ? void 0 : E.itemUuid) === w && await _t(d.id, l);
        }
      });
    }), this.activateSlotMenus(i), this.activateSlotDrops(i), this.activateSlotAnchors(i), this.updateCooldown(i);
  }
  /** Hit and Repair open a small amount field on the system, so the GM never has to do the subtraction. */
  activateIntegrityActions(t) {
    t.querySelectorAll("[data-hd-integrity-action]").forEach((i) => {
      const n = i.closest(".hd-integrity-metric"), a = n == null ? void 0 : n.querySelector("[data-hd-integrity-form]"), s = a == null ? void 0 : a.querySelector("input[name=amount]"), o = a == null ? void 0 : a.querySelector("[data-hd-integrity-form-label]");
      !a || !s || !o || i.addEventListener("click", () => {
        const r = i.dataset.hdIntegrityAction, h = x(i.dataset.hdIntegrityValue, 0), c = x(i.dataset.hdIntegrityMax, 0);
        if (!a.hidden && a.dataset.hdIntegrityMode === r) {
          a.hidden = !0;
          return;
        }
        a.dataset.hdIntegrityMode = r, a.hidden = !1, o.textContent = $(r === "hit" ? "Damage" : "Repair by"), s.max = String(r === "repair" ? Math.max(1, c - h) : Math.max(1, h)), s.value = String(r === "repair" ? Math.max(1, c - h) : Math.max(1, Math.ceil(c / 10))), n.querySelectorAll("[data-hd-integrity-action]").forEach((y) => {
          y.setAttribute("aria-expanded", String(y === i));
        }), s.focus(), s.select();
      });
    }), t.querySelectorAll("[data-hd-integrity-form]").forEach((i) => {
      var a;
      const n = () => {
        var s;
        i.hidden = !0, (s = i.closest(".hd-integrity-metric")) == null || s.querySelectorAll("[data-hd-integrity-action]").forEach((o) => {
          o.setAttribute("aria-expanded", "false");
        });
      };
      (a = i.querySelector("[data-hd-integrity-cancel]")) == null || a.addEventListener("click", n), i.addEventListener("keydown", (s) => {
        s.key === "Escape" && (s.preventDefault(), s.stopPropagation(), n());
      }), i.addEventListener("submit", async (s) => {
        var p, f, g, b;
        if (s.preventDefault(), !((p = game.user) != null && p.isGM)) return;
        const o = (f = L(this.renderedProfileId)) == null ? void 0 : f.slots.find((v) => v.id === i.dataset.hdIntegrityForm), r = await N((o == null ? void 0 : o.itemUuid) ?? "");
        if (!r) {
          (b = (g = ui.notifications) == null ? void 0 : g.warn) == null || b.call(g, "That ship equipment could not be found.");
          return;
        }
        const h = T(r);
        if (!h.enabled || !h.durability.enabled) return;
        const c = Math.max(0, x(i.elements.namedItem("amount").value, 0)), y = i.dataset.hdIntegrityMode === "repair" ? 1 : -1;
        n(), await ge(r, h.durability.value + y * c);
      });
    });
  }
  /**
   * The Overview side bay holds one detail view at a time: a telemetry panel or the equipment inspector.
   * It is part of the window, so Foundry's drag moves it along. It unfolds only when it opens, not on re-render.
   */
  activateBay(t, i) {
    var b, v;
    (b = this.bayListeners) == null || b.abort(), this.bayListeners = void 0;
    const n = t.matches(".hd-app") ? t : t.querySelector(".hd-app"), a = n == null ? void 0 : n.querySelector("[data-hd-bay]");
    if (!n || !a) {
      this.bayKey = "", this.updateBayClip();
      return;
    }
    const s = new AbortController();
    this.bayListeners = s;
    const o = { signal: s.signal }, r = [...n.querySelectorAll("[data-hd-telemetry]")], h = [...a.querySelectorAll("[data-hd-telemetry-panel]")], c = a.querySelector("[data-hd-bay-equipment]"), y = a.querySelector("[data-hd-bay-kicker]");
    c && this.telemetrySelection.delete(i);
    const p = (u, m) => {
      var k;
      for (const S of r) S.setAttribute("aria-expanded", String(!c && S.dataset.hdTelemetry === u));
      for (const S of h) S.hidden = !!c || S.dataset.hdTelemetryPanel !== u;
      const d = c ?? h.find((S) => !S.hidden), l = c ? `equipment:${c.dataset.hdBayEquipment}` : d ? `telemetry:${u}` : "", w = !!this.bayKey;
      y && (y.textContent = (d == null ? void 0 : d.dataset.hdBayKickerText) ?? ""), a.hidden = !l, n.toggleAttribute("data-hd-bay-open", !!l), l || this.updateBayClip(), l && (this.updateBaySide(), ht() || (w ? l !== this.bayKey && ((k = a.querySelector(".hd-bay-body")) == null || k.animate(
        [{ opacity: 0.3, transform: "translateY(-4px)" }, { opacity: 1, transform: "none" }],
        { duration: 160, easing: "ease-out" }
      )) : this.unfoldBay(a))), this.bayKey = l;
    }, f = this.telemetrySelection.get(i) ?? "";
    p(r.some((u) => u.dataset.hdTelemetry === f) ? f : "");
    for (const u of r) u.addEventListener("click", () => {
      const m = u.dataset.hdTelemetry ?? "";
      if (u.getAttribute("aria-expanded") === "true") {
        this.closeBay();
        return;
      }
      if (this.telemetrySelection.set(i, m), this.bayReturnFocus = [`[data-hd-telemetry="${m}"]`], c) {
        _ = "", this.requestRender();
        return;
      }
      p(m);
    }, o);
    (v = a.querySelector("[data-hd-bay-close]")) == null || v.addEventListener("click", () => void this.closeBay(), o), window.addEventListener("keydown", (u) => {
      if (u.key !== "Escape" || a.hidden || !a.isConnected || this.linkingSlotId || u.defaultPrevented) return;
      const m = V(this), d = u.target instanceof Node ? u.target : null, l = !!(m && d && m.contains(d));
      if (d instanceof Element && d.closest("[data-hd-integrity-form]")) return;
      const w = !d || d === document.body || d === document.documentElement;
      !l && !(w && (ui.activeWindow ?? this) === this) || (u.preventDefault(), u.stopImmediatePropagation(), this.closeBay());
    }, { ...o, capture: !0 }), window.addEventListener("resize", () => this.updateBaySide(), o);
    const g = new ResizeObserver(() => this.updateBayClip());
    g.observe(a), s.signal.addEventListener("abort", () => g.disconnect());
  }
  /**
   * The window keeps its corner-cut clip-path, which also hides anything Foundry or a skin paints on the
   * window's square box. While the bay is attached outside, the clip grows a strip around the bay.
   */
  updateBayClip() {
    const t = V(this);
    if (!t) return;
    const i = t.querySelector(".hd-app"), n = i == null ? void 0 : i.querySelector("[data-hd-bay]"), a = i == null ? void 0 : i.dataset.hdBaySide;
    if (!n || n.hidden || a !== "start" && a !== "end") {
      t.style.removeProperty("clip-path");
      return;
    }
    const s = t.offsetWidth, o = t.offsetHeight, r = Number.parseFloat(getComputedStyle(t).getPropertyValue("--hd-window-cut")) || 18, h = t.getBoundingClientRect(), c = n.getBoundingClientRect(), y = 56, p = Math.max(r, c.top - h.top - y), f = Math.min(o - r, c.bottom - h.top + y), g = (u, m) => `${Math.round(u)}px ${Math.round(m)}px`, b = {
      top: [g(r, 0), g(s - r, 0), g(s, r)],
      right: [g(s, o - r), g(s - r, o), g(r, o), g(0, o - r)],
      left: [g(0, r)]
    }, v = a === "end" ? (() => {
      const u = c.right - h.left + y;
      return [...b.top, g(s, p), g(u, p), g(u, f), g(s, f), ...b.right, ...b.left];
    })() : (() => {
      const u = c.left - h.left - y;
      return [...b.top, ...b.right, g(0, f), g(u, f), g(u, p), g(0, p), ...b.left];
    })();
    t.style.clipPath = `polygon(${v.join(", ")})`;
  }
  /** Attach the bay to whichever window edge has room on screen, or lay it over the window when neither does. */
  updateBaySide() {
    const t = V(this), i = t == null ? void 0 : t.querySelector(".hd-app"), n = i == null ? void 0 : i.querySelector("[data-hd-bay]");
    if (!t || !i || !n || n.hidden) {
      this.updateBayClip();
      return;
    }
    const a = getComputedStyle(i), s = (Number.parseFloat(a.getPropertyValue("--hd-bay-width")) || 340) + (Number.parseFloat(a.getPropertyValue("--hd-bay-gap")) || 10), o = t.getBoundingClientRect(), r = 6, h = o.right + s <= window.innerWidth - r, c = o.left - s >= r, y = i.dataset.hdBaySide, p = y === "start" && c ? "start" : h ? "end" : c ? "start" : "inset";
    p !== y && (i.dataset.hdBaySide = p), this.updateBayClip();
  }
  unfoldBay(t) {
    var o;
    const i = ((o = t.closest(".hd-app")) == null ? void 0 : o.dataset.hdBaySide) ?? "end", n = t.querySelector(".hd-bay-shell"), a = t.querySelector(".hd-bay-struts"), s = i === "start" ? "inset(0 0 0 100%)" : i === "end" ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)";
    for (const r of t.getAnimations({ subtree: !0 })) r.cancel();
    a == null || a.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 120, easing: "ease-out" }), n == null || n.animate(
      [{ clipPath: s, opacity: 0.4 }, { clipPath: "inset(0 0 0 0)", opacity: 1 }],
      { duration: 260, delay: 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
    );
  }
  /** Returns the fold animations. They hold their end state until cancelled, so cancel them once the bay is hidden. */
  async foldBay(t) {
    var r;
    if (t.hidden || ht()) return [];
    const i = ((r = t.closest(".hd-app")) == null ? void 0 : r.dataset.hdBaySide) ?? "end", n = i === "start" ? "inset(0 0 0 100%)" : i === "end" ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)", a = t.querySelector(".hd-bay-shell"), s = t.querySelector(".hd-bay-struts"), o = [
      a == null ? void 0 : a.animate(
        [{ clipPath: "inset(0 0 0 0)", opacity: 1 }, { clipPath: n, opacity: 0.3 }],
        { duration: 170, easing: "ease-in", fill: "forwards" }
      ),
      s == null ? void 0 : s.animate(
        [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
        { duration: 90, delay: 120, easing: "ease-in", fill: "forwards" }
      )
    ].filter(Boolean);
    return await Promise.all(o.map((h) => h.finished.catch(() => {
    }))), o;
  }
  async closeBay() {
    var o, r, h;
    const t = (o = V(this)) == null ? void 0 : o.querySelector(".hd-app"), i = t == null ? void 0 : t.querySelector("[data-hd-bay]");
    if (!t || !i || this.bayClosing) return;
    this.bayClosing = !0;
    let n = [];
    try {
      n = await this.foldBay(i);
    } finally {
      this.bayClosing = !1;
    }
    const a = ((r = B()) == null ? void 0 : r.id) ?? "";
    this.telemetrySelection.delete(a);
    const s = (h = i.querySelector("[data-hd-bay-equipment]")) == null ? void 0 : h.dataset.hdBayEquipment;
    if (this.bayKey = "", s) {
      this.bayReturnFocus = [`[data-hd-callout="${s}"]:not([hidden])`, `[data-hd-anchor-slot="${s}"]`, "[data-hd-equipment-select]"], _ = "", this.requestRender();
      return;
    }
    i.hidden = !0;
    for (const c of n) c.cancel();
    t.removeAttribute("data-hd-bay-open"), t.querySelectorAll("[data-hd-telemetry]").forEach((c) => c.setAttribute("aria-expanded", "false")), this.updateBayClip(), this.focusBayReturn(t);
  }
  focusBayReturn(t) {
    const i = this.bayReturnFocus;
    this.bayReturnFocus = void 0;
    for (const n of i ?? []) {
      const a = t.querySelector(n);
      if (a) {
        a.focus({ preventScroll: !0 });
        return;
      }
    }
  }
  setPosition(t = {}) {
    const i = super.setPosition(t);
    return this.updateBaySide(), i;
  }
  activateSlotMenus(t) {
    var h;
    (h = this.slotMenuListeners) == null || h.abort();
    const i = [...t.querySelectorAll("[data-hd-slot-menu]")];
    if (!i.length) return;
    const n = t.matches(".hd-app") ? t : t.querySelector(".hd-app");
    if (!n) return;
    const a = new AbortController();
    this.slotMenuListeners = a;
    const s = { signal: a.signal };
    let o;
    function r(c = !1) {
      o && (o.menu.hidden = !0, o.button.setAttribute("aria-expanded", "false"), c && o.button.focus({ preventScroll: !0 }), o = void 0);
    }
    for (const c of i) {
      const y = c.parentElement.querySelector("[data-hd-slot-menu-content]");
      y && (c.addEventListener("click", () => {
        var u;
        if ((o == null ? void 0 : o.button) === c) {
          r();
          return;
        }
        r(), n.append(y), y.hidden = !1, c.setAttribute("aria-expanded", "true");
        const p = n.getBoundingClientRect(), f = c.getBoundingClientRect(), g = 12, b = p.height - y.offsetHeight - g, v = f.bottom - p.top + 4;
        y.style.left = `${Math.max(g, Math.min(f.right - p.left - y.offsetWidth, p.width - y.offsetWidth - g))}px`, y.style.top = `${Math.max(g, v <= b ? v : Math.min(b, f.top - p.top - y.offsetHeight - 4))}px`, o = { button: c, menu: y }, (u = y.querySelector("button")) == null || u.focus({ preventScroll: !0 });
      }, s), y.addEventListener("click", (p) => {
        p.target.closest("button") && r(!0);
      }, s));
    }
    document.addEventListener("pointerdown", (c) => {
      const y = c.target;
      o && !o.menu.contains(y) && !o.button.contains(y) && r();
    }, s), document.addEventListener("focusin", (c) => {
      const y = c.target;
      o && !o.menu.contains(y) && !o.button.contains(y) && r();
    }, s), n.addEventListener("scroll", (c) => {
      o && !o.menu.contains(c.target) && r();
    }, { ...s, capture: !0 }), n.addEventListener("keydown", (c) => {
      o && c.key === "Escape" && (c.preventDefault(), c.stopPropagation(), r(!0));
    }, s), window.addEventListener("resize", () => r(), s);
  }
  updateCooldown(t) {
    window.clearTimeout(this.cooldownTimer);
    const i = t.querySelector("[data-hd-cooldown]");
    if (!i) return;
    const n = () => {
      const a = Number(i.dataset.hdCooldown) - Date.now();
      if (a <= 0) {
        this.requestRender();
        return;
      }
      const s = i.querySelector("strong"), o = String(Math.ceil(a / 6e3));
      s.textContent !== o && (s.textContent = o), this.cooldownTimer = window.setTimeout(n, (a % 6e3 || 6e3) + 10);
    };
    n();
  }
  activateSlotDrops(t) {
    t.querySelectorAll("[data-hd-slot-id]").forEach((i) => {
      i.addEventListener("dragover", (n) => {
        const a = B(), s = i.dataset.hdSlotId ?? "", o = a == null ? void 0 : a.slots.find((r) => r.id === s);
        !a || !Ie(a) || !o || (n.preventDefault(), i.classList.add("is-drop-hover"));
      }), i.addEventListener("dragleave", () => i.classList.remove("is-drop-hover")), i.addEventListener("drop", async (n) => {
        var c, y, p, f;
        i.classList.remove("is-drop-hover"), n.preventDefault();
        const a = L(this.renderedProfileId), s = i.dataset.hdSlotId ?? "", o = a == null ? void 0 : a.slots.find((g) => g.id === s);
        if (!a || !o) return;
        if (!Ie(a)) {
          (y = (c = ui.notifications) == null ? void 0 : c.warn) == null || y.call(c, $("Equipment installation is restricted for this ship"));
          return;
        }
        const r = $i(n), h = r.uuid ?? r.documentUuid ?? r.itemUuid ?? "";
        if (!a || !h) {
          (f = (p = ui.notifications) == null ? void 0 : p.warn) == null || f.call(p, "Drop a Foundry Item onto an equipment slot.");
          return;
        }
        await tt(a.id, s, h);
      });
    });
  }
  activateSlotAnchors(t) {
    var y, p;
    (y = this.linkResizeObserver) == null || y.disconnect(), this.linkResizeObserver = void 0;
    const i = this.renderedProfileId;
    t.querySelectorAll("[data-hd-link-slot]").forEach((f) => {
      f.addEventListener("click", () => {
        var g;
        (g = game.user) != null && g.isGM && (this.linkingSlotId = f.dataset.hdLinkSlot ?? "", this.returnToLoadout = !0, z = "overview", this.requestRender());
      });
    }), t.querySelectorAll("[data-hd-hardpoint-coordinates]").forEach((f) => {
      f.addEventListener("click", () => {
        var b;
        const g = (b = L(i)) == null ? void 0 : b.slots.find((v) => v.id === f.dataset.hdHardpointCoordinates);
        g && Ui(i, g);
      });
    }), t.querySelectorAll("[data-hd-clear-link]").forEach((f) => {
      f.addEventListener("click", () => Ot(i, f.dataset.hdClearLink ?? ""));
    });
    const n = t.querySelector("[data-hd-ship-map]");
    if (!n) return;
    const a = n.querySelector("[data-hd-placement-note]"), s = t.querySelector("[data-hd-action=return-loadout]"), o = () => {
      n.classList.toggle("is-placing", !!this.linkingSlotId), a.hidden = !this.linkingSlotId, s.hidden = !this.returnToLoadout;
    };
    o();
    const r = n.closest(".hd-app"), h = () => {
      r && r.style.setProperty("--hd-view-height", `${r.clientHeight}px`), this.syncShipLinks(t);
    };
    typeof ResizeObserver < "u" && (this.linkResizeObserver = new ResizeObserver(h), this.linkResizeObserver.observe(r ?? n), r && this.linkResizeObserver.observe(n)), (p = n.querySelector("img")) == null || p.addEventListener("load", h), window.requestAnimationFrame(h), t.addEventListener("keydown", (f) => {
      f.key !== "Escape" || !this.linkingSlotId || (f.stopPropagation(), this.linkingSlotId = "", o());
    }), n.addEventListener("click", async (f) => {
      var v;
      if (!((v = game.user) != null && v.isGM) || !this.linkingSlotId) return;
      const g = this.getImageAnchorPoint(n, f.clientX, f.clientY), b = this.linkingSlotId;
      this.linkingSlotId = "", o(), await Ze(i, b, g.x, g.y);
    });
    const c = new Map([...n.querySelectorAll("[data-hd-callout]")].map((f) => [f.dataset.hdCallout, f]));
    n.querySelectorAll("[data-hd-anchor-slot]").forEach((f) => {
      const g = f.dataset.hdAnchorSlot ?? "", b = c.get(g);
      let v = null;
      const u = (m) => {
        var l, w;
        if (this.linkingSlotId && m.detail || (m.stopPropagation(), m.currentTarget === v && m.detail)) return;
        const d = (l = L(i)) == null ? void 0 : l.slots.find((k) => k.id === g);
        d != null && d.itemUuid ? (_ = g, this.revealInspector = !0, this.requestRender()) : d && ((w = game.user) != null && w.isGM) && Be(d);
      };
      for (const m of [f, b].filter(Boolean)) {
        He() && this.activateProjectionDrag(m, n, t, i, g, (l) => {
          v = l ? m : null;
        });
        const d = () => {
          const l = [f, b].some((w) => w == null ? void 0 : w.matches(":hover,:focus"));
          f.classList.toggle("is-highlighted", l), b == null || b.classList.toggle("is-highlighted", l), l && (b != null && b.hidden) ? this.drawSlotLinks(t) : this.highlightPath(n, f, l);
        };
        m.addEventListener("click", u);
        for (const l of ["pointerenter", "pointerleave", "focus", "blur"])
          m.addEventListener(l, d);
      }
    });
  }
  activateProjectionDrag(t, i, n, a, s, o) {
    const r = t.hasAttribute("data-hd-callout"), h = r ? "hdLabelX" : "hdAnchorX", c = r ? "hdLabelY" : "hdAnchorY", y = i.querySelector("[data-hd-link-lines]");
    let p, f = !1;
    t.addEventListener("pointerdown", (b) => {
      var l;
      if (!((l = game.user) != null && l.isGM) || b.button !== 0 || !b.isPrimary || this.linkingSlotId || p || f) return;
      const v = t.dataset[h], u = t.dataset[c], m = t.getBoundingClientRect(), d = y.getBoundingClientRect();
      o(!1), p = {
        pointerId: b.pointerId,
        pointerX: b.clientX,
        pointerY: b.clientY,
        startX: r ? 100 * (m.left - d.left) / Math.max(1, d.width - m.width) : Number(v),
        startY: r ? 100 * (m.top - d.top) / Math.max(1, d.height - m.height) : Number(u),
        previousX: v,
        previousY: u,
        moved: !1
      }, t.setPointerCapture(b.pointerId);
    }), t.addEventListener("pointermove", (b) => {
      if (!p || p.pointerId !== b.pointerId) return;
      const v = b.clientX - p.pointerX, u = b.clientY - p.pointerY;
      if (!p.moved && Math.hypot(v, u) < 4) return;
      p.moved = !0, o(!0), t.classList.add("is-dragging");
      const m = r ? y.getBoundingClientRect() : this.getShipImageRect(i), d = Math.max(1, m.width - (r ? t.offsetWidth : 0)), l = Math.max(1, m.height - (r ? t.offsetHeight : 0));
      t.dataset[h] = String(Math.min(100, Math.max(0, p.startX + 100 * v / d))), t.dataset[c] = String(Math.min(100, Math.max(0, p.startY + 100 * u / l))), this.syncShipLinks(n);
    });
    const g = async (b) => {
      var u, m;
      if (!p || p.pointerId !== b.pointerId) return;
      const v = p;
      if (p = void 0, t.classList.remove("is-dragging"), !!v.moved) {
        f = !0;
        try {
          const d = Number(t.dataset[h]), l = Number(t.dataset[c]), w = r ? { labelPosition: { x: d, y: l } } : { anchorX: d, anchorY: l };
          if (b.type === "pointerup" && await Ft(a, s, w)) return;
        } catch (d) {
          const l = r ? "Could not move the label" : "Could not move the hardpoint";
          console.warn(`HoloDock: ${l}`, d), (m = (u = ui.notifications) == null ? void 0 : u.error) == null || m.call(u, $(l));
        } finally {
          f = !1;
        }
        v.previousX === void 0 ? delete t.dataset[h] : t.dataset[h] = v.previousX, v.previousY === void 0 ? delete t.dataset[c] : t.dataset[c] = v.previousY, this.syncShipLinks(n);
      }
    };
    t.addEventListener("pointerup", g), t.addEventListener("pointercancel", g), t.addEventListener("lostpointercapture", g);
  }
  highlightPath(t, i, n) {
    const a = t.querySelector(`[data-hd-path="${CSS.escape(i.dataset.hdAnchorSlot ?? "")}"]`);
    a == null || a.classList.toggle("is-highlighted", n);
  }
  getImageAnchorPoint(t, i, n) {
    const a = this.getShipImageRect(t), s = Math.min(100, Math.max(0, (i - a.left) / a.width * 100)), o = Math.min(100, Math.max(0, (n - a.top) / a.height * 100));
    return { x: s, y: o };
  }
  getShipImageRect(t) {
    const i = t.querySelector("img"), n = i == null ? void 0 : i.getBoundingClientRect();
    if (n != null && n.width && (n != null && n.height) && (i != null && i.naturalWidth) && (i != null && i.naturalHeight)) {
      const a = i.naturalWidth / i.naturalHeight, s = n.width / n.height;
      if (a > s) {
        const h = n.width / a, c = n.top + (n.height - h) / 2;
        return new DOMRect(n.left, c, n.width, h);
      }
      const o = n.height * a, r = n.left + (n.width - o) / 2;
      return new DOMRect(r, n.top, o, n.height);
    }
    return n != null && n.width && (n != null && n.height) ? n : t.getBoundingClientRect();
  }
  positionSlotPins(t) {
    const i = t.querySelector("[data-hd-ship-map]");
    if (!i) return;
    const n = this.getShipImageRect(i), a = i.getBoundingClientRect();
    t.querySelectorAll("[data-hd-anchor-slot]").forEach((s) => {
      const o = Number(s.dataset.hdAnchorX), r = Number(s.dataset.hdAnchorY);
      if (!Number.isFinite(o) || !Number.isFinite(r)) return;
      const h = n.left - a.left + n.width * o / 100, c = n.top - a.top + n.height * r / 100;
      s.style.left = `${h}px`, s.style.top = `${c}px`;
    });
  }
  syncShipLinks(t) {
    this.positionSlotPins(t), this.drawSlotLinks(t);
  }
  drawSlotLinks(t) {
    const i = t.querySelector("[data-hd-link-lines]"), n = i == null ? void 0 : i.parentElement;
    if (!(i != null && i.isConnected) || !n) return;
    const a = i.getBoundingClientRect();
    if (!a.width || !a.height) return;
    const s = this.getShipImageRect(n);
    i.setAttribute("viewBox", `0 0 ${a.width} ${a.height}`);
    const o = this.activationFeedback, r = new Map([...n.querySelectorAll("[data-hd-callout]")].map((f) => [f.dataset.hdCallout, f])), h = [...n.querySelectorAll("[data-hd-anchor-slot]")].map((f) => {
      const g = f.dataset.hdAnchorSlot, b = r.get(g), v = f.getBoundingClientRect(), u = Number(b == null ? void 0 : b.dataset.hdLabelX), m = Number(b == null ? void 0 : b.dataset.hdLabelY);
      return {
        pin: f,
        id: g,
        label: b,
        labelX: u,
        labelY: m,
        manual: Number.isFinite(u) && Number.isFinite(m),
        x: v.left + v.width / 2 - a.left,
        y: v.top + v.height / 2 - a.top,
        right: Number(f.dataset.hdAnchorX) >= 50,
        selected: f.getAttribute("aria-pressed") === "true",
        active: (o == null ? void 0 : o.profileId) === this.renderedProfileId && o.slotId === g && o.expiresAt > Date.now()
      };
    }), c = !this.projectedShips.has(this.renderedProfileId);
    this.projectedShips.add(this.renderedProfileId);
    const y = document.createDocumentFragment(), p = (f, g, b, v, u) => {
      const { pin: m, label: d, id: l, x: w, y: k, selected: S, active: E } = f, C = u ? g : g + v, I = (C - w) * 0.55, R = (u ? 1 : -1) * Math.max(0, 17 - Math.abs(b - k));
      d.style.left = `${g}px`, d.style.top = `${b}px`, d.dataset.hdSide = u ? "right" : "left", m.classList.toggle("is-firing", E);
      const P = document.createElementNS("http://www.w3.org/2000/svg", "path");
      P.setAttribute("d", `M ${w} ${k} C ${w + I} ${k + R}, ${C - I} ${b + R}, ${C} ${b}`), P.setAttribute("data-hd-path", l), P.setAttribute("pathLength", "100"), P.classList.add("hd-link-line", m.dataset.hdAnchorState || "is-empty");
      for (const U of m.classList) U.startsWith("category-") && P.classList.add(U);
      P.classList.toggle("is-highlighted", m.matches(":hover,:focus") || d.matches(":hover,:focus")), P.classList.toggle("is-selected", S), P.classList.toggle("is-firing", E), P.classList.toggle("is-entering", c && !E), y.append(P);
    };
    for (const f of h.filter((g) => g.manual)) {
      const { label: g, labelX: b, labelY: v, x: u } = f;
      g.hidden = !1;
      const m = g.offsetWidth, d = g.offsetHeight, l = Math.max(0, a.width - m) * b / 100, w = d / 2 + Math.max(0, a.height - d) * v / 100;
      p(f, l, w, m, l + m / 2 >= u);
    }
    for (const f of [!1, !0]) {
      const g = h.filter((M) => !M.manual && M.right === f && M.label).sort((M, F) => M.y - F.y);
      if (!g.length) continue;
      const b = g[0].label;
      b.hidden = !1;
      const v = b.offsetWidth, u = b.offsetHeight, m = Math.min(a.width * 0.035, 18), d = m + u / 2, l = a.height - d, w = u + 5, k = Math.max(1, Math.floor((l - d) / w) + 1), S = g.slice(0, k), E = g.find((M) => M.selected || M.pin.matches(":focus,:hover"));
      E && !S.includes(E) && (S[S.length - 1] = E), S.sort((M, F) => M.y - F.y);
      const C = new Set(S);
      for (const M of g) M.label.hidden = !C.has(M);
      const I = (d + l) / 2, R = S.map((M) => I + (M.y - I) * 0.8 + (f ? 13 : -13)), P = Jt(R, d, l, w), U = f ? Math.min(a.width - m - v, s.right - a.left + m) : Math.max(m, s.left - a.left - v - m);
      for (const [M, F] of S.entries())
        p(F, U, P[M], v, f);
    }
    i.replaceChildren(y);
  }
  async close(t = {}) {
    var n, a, s;
    const i = this.shipPicker;
    return this.shipPicker = void 0, await (i == null ? void 0 : i.dialog.close()), this.renderFrame && ((globalThis.cancelAnimationFrame ?? window.clearTimeout)(this.renderFrame), this.renderFrame = void 0), window.clearTimeout(this.cooldownTimer), (n = this.slotMenuListeners) == null || n.abort(), (a = this.bayListeners) == null || a.abort(), this.bayListeners = void 0, this.bayKey = "", (s = this.linkResizeObserver) == null || s.disconnect(), this.linkResizeObserver = void 0, ie = null, super.close(t);
  }
}
async function Xt() {
  return fe || (fe = (async () => (ie || (ie = new Ji()), await ie.render(!0), ie))().finally(() => {
    fe = null;
  }), fe);
}
function Qi() {
  game.settings.register(A, Ue, {
    name: "HoloDock Ship Profiles",
    hint: "World-level ship profile and loadout data.",
    scope: "world",
    config: !1,
    type: Object,
    default: {},
    onChange: () => {
      Y(), Oe();
    }
  }), game.settings.register(A, _e, {
    name: "HoloDock Active Ship",
    hint: "The ship the party is using.",
    scope: "world",
    config: !1,
    type: String,
    default: "",
    onChange: () => {
      j = "", _ = "", Y(), Oe();
    }
  }), game.settings.register(A, Ge, {
    name: "HoloDock Slot Categories",
    hint: "Reusable equipment slot categories for HoloDock.",
    scope: "world",
    config: !1,
    type: Array,
    default: ne,
    onChange: Y
  }), game.settings.register(A, Ve, {
    name: "HoloDock Default Ship Profile",
    hint: "The ship profile this user opens by default.",
    scope: "client",
    config: !1,
    type: String,
    default: "",
    onChange: Y
  }), game.settings.register(A, gt, {
    name: "Enable Chat Cards",
    hint: "Post HoloDock activation results and install request cards to chat.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0
  });
}
function Zi() {
  const e = {
    open: Xt,
    getProfiles: ze,
    getProfile: L,
    getActiveShip: de,
    setActiveShip: Xe,
    setShipFuel: $e,
    getTravelShip: Lt,
    spendTravelFuel: gi,
    createProfile: Ke,
    updateProfileMetadata: Dt,
    updateProfilePermissions: Je,
    deleteProfile: Tt,
    upsertSlot: Rt,
    deleteSlot: Bt,
    upsertStat: Ae,
    deleteStat: Qe,
    setSlotAnchor: Ze,
    clearSlotAnchor: Ot,
    equipItem: tt,
    unequipItem: _t,
    getCategories: De,
    getShipPowerBudget: it,
    getShipEquipmentData: T,
    isShipEquipment: di,
    validateItemForSlot: ye,
    setShipEquipmentData: ce,
    updateShipEquipmentDurability: ge,
    updateShipEquipmentPowerState: $t,
    updateShipEquipmentPowerAllocation: Ct,
    activateEquipment: Pt
  };
  game.holodock = e;
  const t = game.modules.get(A);
  t && (t.api = e);
}
function en() {
  const e = game.modules.get("holosuite-core");
  return (e != null && e.active ? e.api : null) ?? game.holosuite ?? globalThis.HoloSuiteCoreApi ?? null;
}
function Fe() {
  var i;
  const e = en();
  if (!(e != null && e.registerApp)) return !1;
  const t = {
    brandingInApp: !0,
    id: A,
    title: "HoloDock",
    icon: "fas fa-rocket",
    premium: !1,
    playerVisible: !0,
    description: "View and manage system-agnostic ship loadouts.",
    open: () => Xt()
  };
  return e.registerApp(t), (i = e.registerWhatsNew) == null || i.call(e, {
    moduleId: A,
    title: "HoloDock",
    tier: "free",
    version: "1.0.0",
    updated: "2026-07-22",
    icon: "fas fa-rocket",
    url: "https://github.com/Thuurvdv/holodock/releases/tag/v1.0.0",
    entries: [
      {
        title: "Keep every ship loadout in one place",
        summary: "Build a ship profile, place equipment in its slots, manage power and damage, and choose what the crew is allowed to install or switch on.",
        tags: ["Foundry v12-v14"]
      }
    ]
  }), !0;
}
function tn() {
  if (Fe()) return;
  let e = 0;
  const t = () => {
    e += 1, !(Fe() || e >= 20) && window.setTimeout(t, 250);
  };
  Hooks.once("holosuite-core.apiReady", () => Fe()), window.setTimeout(t, 250);
}
Hooks.once("init", async () => {
  Qi(), Handlebars.registerHelper("hdT", $), await loadTemplates([yt]);
});
Hooks.once("ready", () => {
  Zi(), Oe(), ki();
  const e = (t) => {
    var n;
    const i = t == null ? void 0 : t.uuid;
    i && (Se.delete(i), (n = B()) != null && n.slots.some((a) => a.itemUuid === i) && Y());
  };
  Hooks.on("updateItem", e), Hooks.on("deleteItem", e), Hooks.on("createItem", e), Hooks.on("updateCombat", (t, i) => {
    (i == null ? void 0 : i.round) !== void 0 && Y();
  }), Hooks.on("deleteCombat", Y), Hooks.on("getApplicationHeaderButtons", we), Hooks.on("getApplicationV1HeaderButtons", we), Hooks.on("getDocumentSheetHeaderButtons", we), Hooks.on("getItemSheetHeaderButtons", we), Hooks.on("getHeaderControlsApplicationV2", Yi), Hooks.on("renderDialog", pt), Hooks.on("renderApplicationV1", pt), Hooks.on("renderItemSheet", pe), Hooks.on("renderItemSheetV2", pe), Hooks.on("renderApplication", pe), Hooks.on("renderApplicationV1", pe), Hooks.on("renderApplicationV2", pe), Hooks.on("renderChatMessage", ut), Hooks.on("renderChatMessageHTML", ut), tn(), console.log(`${A} | Ready. API available at game.holodock.`);
});
