var xt = Object.defineProperty;
var Tt = (e, i, n) => i in e ? xt(e, i, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[i] = n;
var L = (e, i, n) => Tt(e, typeof i != "symbol" ? i + "" : i, n);
function it(e) {
  const i = e.trim().toLowerCase();
  return /^weapons?$/.test(i) ? { key: "weapons", icon: "fa-crosshairs" } : /^defen[cs]e$/.test(i) ? { key: "defense", icon: "fa-shield-halved" } : i === "utility" ? { key: "utility", icon: "fa-screwdriver-wrench" } : /^engines?$/.test(i) ? { key: "engines", icon: "fa-rocket" } : { key: "neutral", icon: "fa-cubes" };
}
function Rt(e, i, n, t) {
  if (!e.length) return [];
  const a = Math.min(t, Math.max(0, n - i) / Math.max(1, e.length - 1)), s = [];
  for (const [o, r] of e.entries()) {
    const h = o === 0 ? i : s[o - 1] + a, f = n - (e.length - 1 - o) * a;
    s.push(Math.max(h, Math.min(f, r)));
  }
  return s;
}
function Ft() {
  var e, i, n;
  return ((i = (e = globalThis.foundry) == null ? void 0 : e.applications) == null ? void 0 : i.api) ?? ((n = foundry == null ? void 0 : foundry.applications) == null ? void 0 : n.api) ?? null;
}
function Ht() {
  var e, i, n;
  return ((i = (e = globalThis.foundry) == null ? void 0 : e.appv1) == null ? void 0 : i.api) ?? ((n = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : n.api) ?? null;
}
function Ot(e = {}, i = {}) {
  var t, a, s;
  const n = ((a = (t = globalThis.foundry) == null ? void 0 : t.utils) == null ? void 0 : a.mergeObject) ?? ((s = foundry == null ? void 0 : foundry.utils) == null ? void 0 : s.mergeObject);
  return typeof n == "function" ? n(e, i, { inplace: !1 }) : { ...e, ...i };
}
function Bt() {
  var e, i, n, t, a;
  return ((n = (i = (e = globalThis.foundry) == null ? void 0 : e.utils) == null ? void 0 : i.randomID) == null ? void 0 : n.call(i, 8)) ?? ((a = (t = foundry == null ? void 0 : foundry.utils) == null ? void 0 : t.randomID) == null ? void 0 : a.call(t, 8)) ?? Math.random().toString(36).slice(2, 10);
}
function Ye(e = {}) {
  return {
    id: String(e.id ?? `legacy-application-${Bt()}`),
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
function Nt(e) {
  return class extends e {
    constructor(t = {}) {
      const a = Ot(new.target.defaultOptions ?? {}, t);
      super(Ye(a));
      L(this, "_v1Options");
      this._v1Options = a;
    }
    static get defaultOptions() {
      return {};
    }
    static get DEFAULT_OPTIONS() {
      return Ye(this.defaultOptions ?? {});
    }
    activateListeners(t) {
    }
    async _renderHTML(t, a) {
      var f, d, m;
      const s = typeof this.getData == "function" ? await this.getData() : {}, o = ((f = this._v1Options) == null ? void 0 : f.template) ?? ((d = this.options) == null ? void 0 : d.template) ?? ((m = this.constructor.defaultOptions) == null ? void 0 : m.template);
      if (!o) return document.createDocumentFragment();
      const r = await globalThis.renderTemplate(o, s), h = document.createElement("template");
      return h.innerHTML = r.trim(), h.content;
    }
    _activateV1Form(t) {
      var s, o;
      if (typeof this._updateObject != "function") return;
      const a = (s = t.matches) != null && s.call(t, "form") ? t : (o = t.querySelector) == null ? void 0 : o.call(t, "form");
      a instanceof HTMLFormElement && a.addEventListener("submit", async (r) => {
        var h;
        r.preventDefault(), r.stopPropagation(), await this._updateObject(r, new FormData(a)), ((h = this._v1Options) == null ? void 0 : h.closeOnSubmit) === !0 && await this.close();
      });
    }
    _replaceHTML(t, a, s) {
      var d, m, y, g;
      a.replaceChildren(t);
      const o = globalThis.jQuery ?? globalThis.$, r = ((d = a.closest) == null ? void 0 : d.call(a, ".window-app, .app, .application")) ?? a, h = o ? o(r) : r;
      try {
        Object.defineProperty(this, "element", {
          value: h,
          configurable: !0,
          writable: !0
        });
      } catch {
        try {
          this.element = h;
        } catch {
        }
      }
      const f = (m = this._v1Options) == null ? void 0 : m.classes;
      Array.isArray(f) && f.length && (a.classList.add(...f), (g = (y = a.closest) == null ? void 0 : y.call(a, ".window-app, .app, .application")) == null || g.classList.add(...f)), this._activateV1Form(a), typeof this.activateListeners == "function" && this.activateListeners(o ? o(a) : a);
    }
  };
}
function Ut() {
  const e = Ft(), i = Ht(), n = globalThis.Application ?? (i == null ? void 0 : i.Application) ?? (e == null ? void 0 : e.ApplicationV1);
  if (n) return n;
  const t = e == null ? void 0 : e.ApplicationV2;
  return t ? Nt(t) : null;
}
const C = "holodock", Ae = "HoloDock", Fe = "profiles", He = "slotCategories", Oe = "defaultProfile", nt = "chatCardsEnabled", xe = "shipEquipment", at = `modules/${C}/templates/holodock.hbs`, W = "modules/holodock/assets/ship-projection.svg", jt = ["icons/svg/space-station.svg", "modules/holodock/assets/SpaceshipDefault.webp"], ne = ["Weapons", "Defense", "Utility", "Engines", "Cargo", "Special"];
function Q(e) {
  var i, n;
  return (i = foundry == null ? void 0 : foundry.utils) != null && i.deepClone ? foundry.utils.deepClone(e) : (n = foundry == null ? void 0 : foundry.utils) != null && n.duplicate ? foundry.utils.duplicate(e) : JSON.parse(JSON.stringify(e ?? {}));
}
function N(e = "hd") {
  var n, t, a;
  const i = ((t = (n = foundry == null ? void 0 : foundry.utils) == null ? void 0 : n.randomID) == null ? void 0 : t.call(n)) ?? ((a = crypto == null ? void 0 : crypto.randomUUID) == null ? void 0 : a.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${e}-${i}`;
}
function q(e) {
  var n;
  if ((n = foundry == null ? void 0 : foundry.utils) != null && n.escapeHTML) return foundry.utils.escapeHTML(String(e ?? ""));
  const i = document.createElement("div");
  return i.textContent = String(e ?? ""), i.innerHTML;
}
function D(e = "edit HoloDock") {
  var i, n, t;
  return (i = game.user) != null && i.isGM ? !0 : ((t = (n = ui.notifications) == null ? void 0 : n.warn) == null || t.call(n, `Only a GM can ${e}.`), !1);
}
const Gt = Ut();
let te = null, ue = null, j = "", _ = "overview", Y = "", fe = "power";
const Vt = [
  { id: "power", label: "Power" },
  { id: "integrity", label: "Integrity" },
  { id: "diagnostics", label: "Diagnostics" }
];
let Xe = "", Ke = 0;
const be = /* @__PURE__ */ new Map(), we = /* @__PURE__ */ new Map(), st = `module.${C}`, ot = [
  { id: "overview", label: "Overview", icon: "fa-solid fa-display" },
  { id: "engineering", label: "Engineering", icon: "fa-solid fa-bolt" },
  { id: "loadout", label: "Loadout", icon: "fa-solid fa-layer-group" }
];
function X(e = {}) {
  var a, s;
  const i = Number(e.anchorX), n = Number(e.anchorY), t = String(e.category || e.label || ne[0]).trim() || ne[0];
  return {
    id: String(e.id || N("slot")),
    label: String(e.label || t).trim() || t,
    category: t,
    description: String(e.description || "").trim(),
    requiredCategory: String(e.requiredCategory || "").trim(),
    requiredTags: Array.isArray(e.requiredTags) ? e.requiredTags.map((o) => String(o).trim()).filter(Boolean) : [],
    anchorX: Number.isFinite(i) ? Math.min(100, Math.max(0, i)) : void 0,
    anchorY: Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : void 0,
    labelPosition: Number.isFinite((a = e.labelPosition) == null ? void 0 : a.x) && Number.isFinite((s = e.labelPosition) == null ? void 0 : s.y) ? {
      x: Math.min(100, Math.max(0, e.labelPosition.x)),
      y: Math.min(100, Math.max(0, e.labelPosition.y))
    } : void 0,
    itemUuid: String(e.itemUuid || "").trim() || void 0
  };
}
function Z(e = {}) {
  return {
    id: String(e.id || N("stat")),
    label: String(e.label || "Statistic").trim() || "Statistic",
    value: String(e.value ?? "").trim(),
    note: String(e.note || "").trim()
  };
}
function rt(e = {}) {
  return {
    hiddenFromPlayers: e.hiddenFromPlayers === !0,
    allowPlayerEquip: e.allowPlayerEquip === !0,
    allowPlayerActivate: e.allowPlayerActivate !== !1
  };
}
function re(e = {}) {
  const i = String(e.image || W).trim() || W;
  return {
    id: String(e.id || N("ship")),
    name: String(e.name || "Party Ship").trim() || "Party Ship",
    shipClass: String(e.shipClass || "").trim(),
    image: jt.includes(i) ? W : i,
    powerCapacity: K(e.powerCapacity),
    permissions: rt(e.permissions),
    stats: Array.isArray(e.stats) ? e.stats.map(Z) : [],
    slots: Array.isArray(e.slots) ? e.slots.map(X) : []
  };
}
function T(e, i = 0) {
  const n = Number(e);
  return Number.isFinite(n) ? n : i;
}
function K(e, i = 0) {
  return Math.max(0, Math.round(T(e, i)));
}
function lt(e) {
  return Array.isArray(e) ? e.map((i) => String(i).trim()).filter(Boolean) : String(e || "").split(",").map((i) => i.trim()).filter(Boolean);
}
function Be(e = {}) {
  var s, o, r, h, f, d, m, y, g, w, l, p, c, u, b, v, S;
  const i = Math.max(0, T((s = e.durability) == null ? void 0 : s.max, 0)), n = Math.min(i, Math.max(0, T((o = e.durability) == null ? void 0 : o.value, i))), t = String(e.category || ne[0]).trim() || ne[0], a = {
    enabled: e.enabled === !0,
    category: t,
    tags: lt(e.tags),
    activation: {
      enabled: ((r = e.activation) == null ? void 0 : r.enabled) === !0,
      label: String(((h = e.activation) == null ? void 0 : h.label) || "Activate").trim() || "Activate",
      actionType: String(((f = e.activation) == null ? void 0 : f.actionType) || "").trim(),
      cooldown: Math.max(0, T((d = e.activation) == null ? void 0 : d.cooldown, 0)),
      resourceCost: String(((m = e.activation) == null ? void 0 : m.resourceCost) || "").trim(),
      durabilityCost: Math.max(0, T((y = e.activation) == null ? void 0 : y.durabilityCost, 0)),
      blockWhenBroken: ((g = e.activation) == null ? void 0 : g.blockWhenBroken) !== !1,
      lastActivatedAt: Math.max(0, T((w = e.activation) == null ? void 0 : w.lastActivatedAt, 0))
    },
    durability: {
      enabled: ((l = e.durability) == null ? void 0 : l.enabled) === !0,
      value: n,
      max: i,
      brokenAt: Math.max(0, T((p = e.durability) == null ? void 0 : p.brokenAt, 0))
    },
    power: {
      enabled: ((c = e.power) == null ? void 0 : c.enabled) === !0,
      draw: K((u = e.power) == null ? void 0 : u.draw),
      allocated: K((b = e.power) == null ? void 0 : b.allocated, K((v = e.power) == null ? void 0 : v.draw)),
      online: ((S = e.power) == null ? void 0 : S.online) !== !1
    }
  };
  return _t(a);
}
function _t(e) {
  const i = Q(e), n = i.enabled && i.durability.enabled && i.durability.value <= i.durability.brokenAt, t = i.enabled && i.power.enabled && i.power.draw > 0 && i.power.allocated <= 0;
  return i.enabled && i.power.enabled && (t || n) && (i.power.online = !1), i;
}
function R(e) {
  var i;
  return Be(((i = e == null ? void 0 : e.getFlag) == null ? void 0 : i.call(e, C, xe)) ?? {});
}
function Wt(e) {
  return R(e).enabled;
}
async function le(e, i, n = {}) {
  var s;
  if (n.requireGm !== !1 && !D("tag ship equipment") || !(e != null && e.setFlag)) return null;
  const t = R(e), a = Be({
    ...t,
    ...i,
    tags: i.tags ?? t.tags,
    activation: {
      ...t.activation,
      ...i.activation
    },
    durability: {
      ...t.durability,
      ...i.durability
    },
    power: {
      ...t.power,
      ...i.power
    }
  });
  return a.enabled ? (await e.setFlag(C, xe, a), await Te(a.category), ie(), a) : (await ((s = e.unsetFlag) == null ? void 0 : s.call(e, C, xe)), ie(), a);
}
async function ve(e, i, n = {}) {
  const t = R(e), a = Math.max(0, t.durability.max), s = Math.min(a, Math.max(0, T(i, t.durability.value)));
  return le(e, {
    enabled: t.enabled,
    durability: {
      ...t.durability,
      value: s
    }
  }, n);
}
async function ct(e, i) {
  const n = R(e);
  return !n.enabled || !n.power.enabled ? null : le(e, {
    enabled: n.enabled,
    power: {
      ...n.power,
      online: i === !0
    }
  });
}
async function dt(e, i) {
  const n = R(e);
  return !n.enabled || !n.power.enabled ? null : le(e, {
    enabled: n.enabled,
    power: {
      ...n.power,
      allocated: K(i, n.power.allocated)
    }
  });
}
function Ce(e) {
  const i = e.durability, n = e.enabled && i.enabled, t = Math.max(0, i.max), a = Math.min(t, Math.max(0, i.value)), s = n && a <= i.brokenAt, o = n && !s && t > 0 && a < t;
  return { isBroken: s, isDamaged: o, value: a, max: t };
}
async function ut(e, i = {}) {
  var a, s, o, r, h, f, d, m, y;
  if (!ht()) return null;
  const n = zt();
  if (!(n != null && n.create))
    return (s = (a = ui.notifications) == null ? void 0 : a.warn) == null || s.call(a, "Foundry chat is not available."), null;
  let t = { alias: ((o = game.user) == null ? void 0 : o.name) ?? Ae };
  try {
    t = ((f = n.getSpeaker) == null ? void 0 : f.call(n, { actor: ((r = game.user) == null ? void 0 : r.character) ?? void 0, alias: (h = game.user) == null ? void 0 : h.name })) ?? t;
  } catch (g) {
    console.debug(`${C} | Could not resolve chat speaker, using fallback.`, g);
  }
  try {
    return await n.create({
      user: (d = game.user) == null ? void 0 : d.id,
      speaker: t,
      content: e,
      flags: i
    });
  } catch (g) {
    return console.warn(`${C} | Failed to create HoloDock chat card.`, g), (y = (m = ui.notifications) == null ? void 0 : m.warn) == null || y.call(m, "HoloDock could not create a chat card. Check the console for details."), null;
  }
}
function zt() {
  var i, n, t, a, s, o;
  const e = globalThis;
  return e.ChatMessage ?? ((n = (i = e.CONFIG) == null ? void 0 : i.ChatMessage) == null ? void 0 : n.documentClass) ?? ((a = (t = e.foundry) == null ? void 0 : t.documents) == null ? void 0 : a.ChatMessage) ?? ((o = (s = e.foundry) == null ? void 0 : s.data) == null ? void 0 : o.ChatMessage);
}
function ht() {
  return game.settings.get(C, nt) !== !1;
}
async function ce(e, i, n = {}) {
  var f;
  const t = R(e), a = Ce(t), s = n.slot, o = n.profile, r = i.blocked || !i.ok ? "Blocked" : i.handled ? "Activated" : "Unhandled", h = `
    <article class="hd-chat-card ${i.blocked || !i.ok ? "is-blocked" : "is-activated"}">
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
        ${t.activation.actionType ? `<div><dt>Action</dt><dd>${q(t.activation.actionType)}</dd></div>` : ""}
        ${t.activation.resourceCost ? `<div><dt>Resource</dt><dd>${q(t.activation.resourceCost)}</dd></div>` : ""}
        ${t.activation.cooldown ? `<div><dt>Cooldown</dt><dd>${t.activation.cooldown} rounds</dd></div>` : ""}
        ${t.durability.enabled ? `<div><dt>Durability</dt><dd>${a.value} / ${a.max}</dd></div>` : ""}
      </dl>
      ${(f = i.consequences) != null && f.length ? `<ul>${i.consequences.map((d) => `<li>${q(d)}</li>`).join("")}</ul>` : ""}
      ${i.message ? `<p>${q(i.message)}</p>` : ""}
    </article>
  `;
  await ut(h);
}
async function ft(e, i = {}) {
  var f;
  if (!((f = game.user) != null && f.isGM)) {
    const d = i.profile, m = i.slot, y = d ? P(d.id) : Se().find((w) => Ee(w) && w.slots.some((l) => l.itemUuid === (e == null ? void 0 : e.uuid))), g = y == null ? void 0 : y.slots.find((w) => w.itemUuid && w.itemUuid === (e == null ? void 0 : e.uuid) && (!m || w.id === m.id));
    if (!y || !Ee(y) || !g)
      return { ok: !1, handled: !1, blocked: !0, message: "Players are not allowed to activate systems on this ship." };
    i = { ...i, profile: y, slot: g };
  }
  const n = R(e);
  if (!n.enabled || !n.activation.enabled)
    return { ok: !1, handled: !1, blocked: !0, message: "That item is not configured as activatable ship equipment." };
  if (n.power.enabled && !n.power.online) {
    const d = { ok: !1, handled: !1, blocked: !0, message: "That ship equipment is offline." };
    return await ce(e, d, i), d;
  }
  if (n.power.enabled && n.power.allocated < n.power.draw) {
    const d = { ok: !1, handled: !1, blocked: !0, message: "That ship equipment does not have enough allocated power." };
    return await ce(e, d, i), d;
  }
  const t = Ce(n);
  if (n.activation.blockWhenBroken && t.isBroken) {
    const d = { ok: !1, handled: !1, blocked: !0, message: "That ship equipment is broken." };
    return await ce(e, d, i), d;
  }
  if (n.activation.durabilityCost > 0 && n.durability.enabled && t.value <= 0) {
    const d = {
      ok: !1,
      handled: !1,
      blocked: !0,
      message: "That ship equipment has no durability left to spend.",
      consequences: [`Required durability: ${n.activation.durabilityCost}`]
    };
    return await ce(e, d, i), d;
  }
  const a = {
    item: e,
    equipment: n,
    durabilityState: t,
    handled: !1,
    blocked: !1,
    message: "",
    consequences: [],
    ...i
  };
  if (Hooks.callAll(`${C}.activateEquipment`, a), a.blocked) {
    const d = {
      ok: !1,
      handled: a.handled === !0,
      blocked: !0,
      message: String(a.message || "Ship equipment activation was blocked."),
      consequences: a.consequences
    };
    return await ce(e, d, i), d;
  }
  const s = [...a.consequences];
  if (n.activation.durabilityCost > 0 && n.durability.enabled) {
    const d = Math.max(0, t.value - n.activation.durabilityCost);
    s.push(`Durability spent: ${n.activation.durabilityCost} (${d}/${t.max} remaining)`);
  }
  n.activation.resourceCost && s.push(`Resource cost: ${n.activation.resourceCost}`), n.activation.cooldown > 0 && s.push(`Cooldown started: ${n.activation.cooldown} round${n.activation.cooldown === 1 ? "" : "s"}`);
  let o = !1;
  try {
    o = await Yt(e, i);
  } catch (d) {
    console.warn(`${Ae} | Failed to save activation consequences`, d);
  }
  !o && s.length && s.push("Consequence state could not be saved; check item permissions.");
  const r = a.handled === !0 || s.length > 0, h = {
    ok: !0,
    handled: r,
    blocked: !1,
    message: String(a.message || (r ? "Ship equipment activated." : "No system handled this ship equipment activation.")),
    stateSaved: o,
    consequences: s
  };
  return Hooks.callAll(`${C}.equipmentActivated`, { item: e, equipment: R(e), result: h, ...i }), await ce(e, h, i), h;
}
const me = /* @__PURE__ */ new Map();
function pt(e, i) {
  const n = String(e.uuid), a = (me.get(n) ?? Promise.resolve(!1)).catch(() => !1).then(async () => {
    if (!i()) return !1;
    const s = R(e), { power: o, durability: r, activation: h } = s, f = Ce(s);
    if (!s.enabled || !h.enabled || o.enabled && (!o.online || o.allocated < o.draw) || h.blockWhenBroken && f.isBroken || r.enabled && h.durabilityCost > 0 && f.value <= 0) return !1;
    const d = { activation: { ...h, lastActivatedAt: Date.now() } };
    return r.enabled && h.durabilityCost > 0 && (d.durability = { ...r, value: Math.max(0, f.value - h.durabilityCost) }), !!await le(e, d);
  }).finally(() => {
    me.get(n) === a && me.delete(n);
  });
  return me.set(n, a), a;
}
async function Yt(e, i) {
  var s;
  if ((s = game.user) != null && s.isGM)
    return pt(e, () => {
      var o;
      return ((o = game.user) == null ? void 0 : o.isGM) === !0;
    });
  const n = i.profile, t = i.slot;
  if (!(n != null && n.id) || !(t != null && t.id) || !(e != null && e.uuid)) return !1;
  const a = N("activate");
  return new Promise((o) => {
    var h;
    const r = window.setTimeout(() => {
      we.delete(a), o(!1);
    }, 5e3);
    we.set(a, (f) => {
      window.clearTimeout(r), o(f);
    }), se({
      action: "saveActivationConsequences",
      requestId: a,
      userId: (h = game.user) == null ? void 0 : h.id,
      profileId: n.id,
      slotId: t.id,
      itemUuid: e.uuid
    });
  });
}
function B() {
  const e = game.settings.get(C, Fe);
  if (!e || typeof e != "object" || Array.isArray(e)) return {};
  const i = {};
  for (const n of Object.values(e)) {
    const t = re(n);
    i[t.id] = t;
  }
  return i;
}
function mt() {
  return Object.values(B()).sort((e, i) => e.name.localeCompare(i.name));
}
function Se() {
  var i;
  const e = mt();
  return (i = game.user) != null && i.isGM ? e : e.filter((n) => !n.permissions.hiddenFromPlayers);
}
function gt() {
  return String(game.settings.get(C, Oe) || "");
}
async function Ne(e) {
  await game.settings.set(C, Oe, e);
}
async function V(e, i = {}) {
  i.requireGm !== !1 && !D("save ship loadouts") || (await game.settings.set(C, Fe, e), ie());
}
function Ie() {
  const e = game.settings.get(C, He), i = Array.isArray(e) ? e.map((n) => String(n).trim()).filter(Boolean) : [];
  return i.length ? [...new Set(i)] : ne;
}
async function Te(e) {
  var t;
  const i = String(e || "").trim();
  if (!i || !((t = game.user) != null && t.isGM)) return;
  const n = Ie();
  n.some((a) => a.toLowerCase() === i.toLowerCase()) || await game.settings.set(C, He, [...n, i]);
}
function F() {
  const e = Se();
  if (!e.length) return null;
  if (!j || !e.some((i) => i.id === j)) {
    const i = gt();
    j = e.some((n) => n.id === i) ? i : e[0].id, Y = "";
  }
  return e.find((i) => i.id === j) ?? null;
}
function P(e = j) {
  const i = B()[e];
  return i ? re(i) : null;
}
async function Ue() {
  if (!D("create ship profiles")) return null;
  const e = re({
    id: N("ship"),
    name: "New Ship",
    shipClass: "",
    image: W,
    powerCapacity: 0,
    stats: [
      Z({ id: N("stat"), label: "Speed", value: "6", note: "" }),
      Z({ id: N("stat"), label: "Cruise Speed", value: "4", note: "Efficient travel" }),
      Z({ id: N("stat"), label: "Fuel", value: "100%", note: "" }),
      Z({ id: N("stat"), label: "Defense", value: "10", note: "" }),
      Z({ id: N("stat"), label: "Capacity", value: "6", note: "Crew and passengers" }),
      Z({ id: N("stat"), label: "Cargo", value: "2 tons", note: "Available hold" })
    ],
    slots: ne.slice(0, 4).map((n) => X({
      id: N("slot"),
      label: n,
      category: n
    }))
  }), i = B();
  return i[e.id] = e, await V(i), j = e.id, Y = "", await Ne(e.id), e;
}
async function yt(e, i) {
  if (!D("update ship profiles")) return null;
  const n = Q(B()), t = n[e];
  if (!t) return null;
  const a = re({
    ...t,
    name: i.name,
    shipClass: i.shipClass,
    image: i.image,
    powerCapacity: i.powerCapacity,
    permissions: t.permissions,
    stats: t.stats,
    slots: t.slots
  });
  return n[e] = a, await V(n), a;
}
async function bt(e, i) {
  if (!D("update HoloDock player rights")) return null;
  const n = Q(B()), t = n[e];
  if (!t) return null;
  const a = re({
    ...t,
    permissions: {
      ...t.permissions,
      ...i
    }
  });
  return n[e] = a, await V(n), a;
}
async function wt(e = j) {
  if (!D("delete ship profiles")) return !1;
  const i = P(e);
  if (!i || !await de({
    title: "Delete Ship Profile",
    content: `<p>Delete <strong>${q(i.name)}</strong>?</p>`,
    defaultYes: !1
  })) return !1;
  const t = Q(B());
  return delete t[e], j === e && (j = Object.keys(t)[0] ?? "", Y = ""), await V(t), gt() === e && await Ne(j), !0;
}
async function ke(e, i) {
  if (!D("edit ship statistics")) return null;
  const n = Q(B()), t = n[e];
  if (!t) return null;
  const a = Z(i), s = t.stats.findIndex((o) => o.id === a.id);
  return s >= 0 ? t.stats[s] = { ...t.stats[s], ...a } : t.stats.push(a), n[e] = re(t), await V(n), a;
}
async function je(e, i) {
  if (!D("delete ship statistics")) return !1;
  const n = P(e);
  if (!n) return !1;
  const t = n.stats.find((r) => r.id === i);
  if (!t || !await de({
    title: "Delete Ship Statistic",
    content: `<p>Delete <strong>${q(t.label)}</strong>?</p>`,
    defaultYes: !1
  })) return !1;
  const s = B(), o = s[e];
  return o ? (o.stats = o.stats.filter((r) => r.id !== i), await V(s), !0) : !1;
}
async function vt(e, i) {
  if (!D("edit equipment slots")) return null;
  const n = Q(B()), t = n[e];
  if (!t) return null;
  const a = t.slots.findIndex((o) => o.id === i.id), s = X(a >= 0 ? { ...t.slots[a], ...i } : i);
  return a >= 0 ? t.slots[a] = s : t.slots.push(s), n[e] = re(t), await V(n), await Te(s.category), s.requiredCategory && await Te(s.requiredCategory), s;
}
async function St(e, i) {
  if (!D("delete equipment slots")) return !1;
  const n = P(e);
  if (!n) return !1;
  const t = n.slots.find((r) => r.id === i);
  if (!t || !await de({
    title: "Delete Equipment Slot",
    content: `<p>Delete <strong>${q(t.label)}</strong>?</p>`,
    defaultYes: !1
  })) return !1;
  const s = B(), o = s[e];
  return o ? (o.slots = o.slots.filter((r) => r.id !== i), await V(s), !0) : !1;
}
async function Ge(e, i, n, t) {
  return kt(e, i, { anchorX: n, anchorY: t });
}
async function kt(e, i, n) {
  var o;
  if (!D("move equipment links")) return !1;
  const t = Q(B()), a = (o = t[e]) == null ? void 0 : o.slots, s = (a == null ? void 0 : a.findIndex((r) => r.id === i)) ?? -1;
  return s < 0 ? !1 : (a[s] = X({ ...a[s], ...n }), await V(t), !0);
}
async function qt(e, i) {
  var a;
  if (!D("clear equipment links")) return !1;
  const n = Q(B()), t = (a = n[e]) == null ? void 0 : a.slots.find((s) => s.id === i);
  return t ? (delete t.anchorX, delete t.anchorY, delete t.labelPosition, await V(n), !0) : !1;
}
function Et(e) {
  const i = [];
  return e.requiredCategory && i.push(`Category: ${e.requiredCategory}`), e.requiredTags.length && i.push(`Tags: ${e.requiredTags.join(", ")}`), i.join(" | ");
}
function Ve(e, i) {
  const n = R(i);
  return n.enabled ? n : Be({
    ...n,
    enabled: !0,
    category: e.requiredCategory || e.category
  });
}
function pe(e, i, n = Ve(e, i)) {
  if (e.requiredCategory && n.category.toLowerCase() !== e.requiredCategory.toLowerCase())
    return { ok: !1, reason: `That slot requires ${e.requiredCategory} ship equipment.` };
  const t = new Set(n.tags.map((s) => s.toLowerCase())), a = e.requiredTags.filter((s) => !t.has(s.toLowerCase()));
  return a.length ? { ok: !1, reason: `That slot requires tag${a.length === 1 ? "" : "s"}: ${a.join(", ")}.` } : { ok: !0 };
}
async function Xt(e, i, n, t = !1) {
  return de({
    title: t ? "Replace Ship Equipment" : "Install Ship Equipment",
    content: `
      <section class="hd-install-confirm">
        <i class="fas fa-rocket"></i>
        <div>
          <p>${t ? `Replace the current equipment in <strong>${q(e.label)}</strong> with <strong>${q((i == null ? void 0 : i.name) ?? "this item")}</strong>?` : `Install <strong>${q((i == null ? void 0 : i.name) ?? "this item")}</strong> into <strong>${q(e.label)}</strong>?`}</p>
          ${n ? '<p class="hd-muted">This item will be converted into HoloDock ship equipment so it can be tracked by the ship.</p>' : '<p class="hd-muted">This item is already HoloDock ship equipment and will be assigned to this slot.</p>'}
        </div>
      </section>
    `,
    defaultYes: !0
  }, {
    classes: ["holodock-window", "hd-dialog", "hd-install-dialog"],
    width: 440
  });
}
function qe(e) {
  var i;
  return ((i = game.user) == null ? void 0 : i.isGM) === !0 || (e == null ? void 0 : e.permissions.allowPlayerEquip) === !0 && e.permissions.hiddenFromPlayers !== !0;
}
function Ee(e) {
  var i;
  return ((i = game.user) == null ? void 0 : i.isGM) === !0 || (e == null ? void 0 : e.permissions.allowPlayerActivate) === !0 && e.permissions.hiddenFromPlayers !== !0;
}
async function $t(e, i, n, t = {}) {
  var l, p, c;
  const a = await U(n);
  if (!a)
    return { ok: !1, message: "Drop a Foundry Item onto the equipment slot." };
  const o = Q(B())[e], r = o == null ? void 0 : o.slots.find((u) => u.id === i);
  if (!o || !r) return { ok: !1, message: "That ship slot could not be found." };
  if (!((l = game.user) != null && l.isGM))
    return { ok: !1, message: "Players are not allowed to install equipment on this ship." };
  const h = X(r), f = R(a), d = Ve(h, a), m = pe(h, a, d);
  if (!m.ok)
    return { ok: !1, message: m.reason ?? "That item is not compatible with this ship slot." };
  if (!f.enabled) {
    const u = await le(a, d, { requireGm: ((p = game.user) == null ? void 0 : p.isGM) !== !0 ? !1 : void 0 });
    if (!(u != null && u.enabled)) return { ok: !1, message: "That item could not be converted into ship equipment." };
  }
  const y = B(), g = (c = y[e]) == null ? void 0 : c.slots.find((u) => u.id === i);
  if (!g || g.itemUuid !== r.itemUuid) return { ok: !1, message: "The slot changed while installing equipment." };
  const w = pe(g, a);
  return w.ok ? (g.itemUuid = a.uuid, await V(y), t.openEditor && !f.enabled && window.setTimeout(() => ae(a), 50), { ok: !0, message: `${a.name ?? "Item"} installed in ${h.label}.` }) : { ok: !1, message: w.reason ?? "The slot restrictions changed." };
}
function Je() {
  var t;
  const e = game.users, n = (Array.isArray(e) ? e : Array.isArray(e == null ? void 0 : e.contents) ? e.contents : Array.from(e ?? [])).filter((a) => (a == null ? void 0 : a.active) && (a == null ? void 0 : a.isGM)).sort((a, s) => String(a.id ?? "").localeCompare(String(s.id ?? "")));
  return String(((t = n[0]) == null ? void 0 : t.id) ?? "");
}
function se(e) {
  var i, n;
  (n = (i = game.socket) == null ? void 0 : i.emit) == null || n.call(i, st, e);
}
function Kt(e) {
  var t, a;
  const i = game.users, n = ((t = i == null ? void 0 : i.get) == null ? void 0 : t.call(i, e)) ?? ((a = i == null ? void 0 : i.find) == null ? void 0 : a.call(i, (s) => (s == null ? void 0 : s.id) === e));
  return String((n == null ? void 0 : n.name) || "A player");
}
async function Jt(e) {
  const i = P(String(e.profileId || "")), n = i == null ? void 0 : i.slots.find((a) => a.id === e.slotId), t = await U(String(e.itemUuid || ""));
  return !i || !n || !t ? !1 : de({
    title: "Player Ship Equipment Install",
    content: `
      <section class="hd-install-confirm">
        <i class="fa-solid fa-user-shield"></i>
        <div>
          <p><strong>${q(Kt(e.userId))}</strong> wants to install <strong>${q(t.name ?? "this item")}</strong>.</p>
          <p class="hd-muted">Ship: ${q(i.name)} | Slot: ${q(n.label)}</p>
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
async function Qt(e, i, n) {
  var h, f, d, m, y, g, w, l, p, c;
  const t = N("equip"), a = P(e), s = a == null ? void 0 : a.slots.find((u) => u.id === i), o = await U(n);
  return !a || !s || !o ? ((f = (h = ui.notifications) == null ? void 0 : h.warn) == null || f.call(h, "That ship equipment request could not be prepared."), !1) : ht() ? await ut(
    `
      <article class="hd-chat-card hd-install-request-card" data-hd-install-request="${q(t)}" data-hd-profile-id="${q(e)}" data-hd-slot-id="${q(i)}" data-hd-item-uuid="${q(n)}" data-hd-user-id="${q(((g = game.user) == null ? void 0 : g.id) ?? "")}">
        <header>
          <img src="${q(o.img || "icons/svg/item-bag.svg")}" alt="">
          <div>
            <p class="hd-kicker">HoloDock Install Request</p>
            <h3>${q(o.name ?? "Ship Equipment")}</h3>
          </div>
        </header>
        <dl>
          <div><dt>Player</dt><dd>${q(((w = game.user) == null ? void 0 : w.name) ?? "Player")}</dd></div>
          <div><dt>Ship</dt><dd>${q(a.name)}</dd></div>
          <div><dt>Slot</dt><dd>${q(s.label)}</dd></div>
        </dl>
        <p>A player wants to install this item as HoloDock ship equipment.</p>
        <footer class="hd-chat-actions">
          <button type="button" data-hd-install-approve="${q(t)}"><i class="fa-solid fa-check"></i> Approve</button>
          <button type="button" data-hd-install-reject="${q(t)}"><i class="fa-solid fa-xmark"></i> Reject</button>
        </footer>
      </article>
    `,
    {
      [C]: {
        installRequest: {
          requestId: t,
          userId: (l = game.user) == null ? void 0 : l.id,
          profileId: e,
          slotId: i,
          itemUuid: n,
          status: "pending"
        }
      }
    }
  ) ? ((c = (p = ui.notifications) == null ? void 0 : p.info) == null || c.call(p, "HoloDock posted the install request to chat."), !0) : !1 : (se({
    action: "equipItem",
    requestId: t,
    userId: (d = game.user) == null ? void 0 : d.id,
    profileId: e,
    slotId: i,
    itemUuid: n
  }), (y = (m = ui.notifications) == null ? void 0 : m.info) == null || y.call(m, "HoloDock sent the install request to the GM."), !0);
}
function At(e) {
  var t, a;
  const i = P(String(e.profileId || "")), n = i == null ? void 0 : i.slots.find((s) => s.id === e.slotId);
  return !!((a = (t = game.users) == null ? void 0 : t.get) != null && a.call(t, e.userId) && (i != null && i.permissions.allowPlayerEquip) && !i.permissions.hiddenFromPlayers && n && !n.itemUuid);
}
async function Ct(e) {
  return At(e) ? $t(String(e.profileId), String(e.slotId), String(e.itemUuid), {
    openEditor: !1
  }) : { ok: !1, message: "This ship or equipment slot no longer accepts player installations." };
}
function Zt() {
  var i, n;
  const e = /* @__PURE__ */ new Set();
  (n = (i = game.socket) == null ? void 0 : i.on) == null || n.call(i, st, async (t) => {
    var o, r, h, f, d, m, y, g;
    if (!t || typeof t != "object") return;
    if (t.action === "activationConsequencesResult") {
      if (t.userId && t.userId !== ((o = game.user) == null ? void 0 : o.id)) return;
      const w = we.get(String(t.requestId || ""));
      if (!w) return;
      we.delete(String(t.requestId || "")), w(t.ok === !0), ie();
      return;
    }
    if (t.action === "saveActivationConsequences") {
      if (!((r = game.user) != null && r.isGM) || game.user.id !== Je()) return;
      const w = () => {
        var v, S, k;
        const u = P(String(t.profileId || "")), b = u == null ? void 0 : u.slots.find(($) => $.id === t.slotId);
        return !!t.requestId && !!((k = (S = (v = game.users) == null ? void 0 : v.get) == null ? void 0 : S.call(v, t.userId)) != null && k.active) && !!t.itemUuid && (u == null ? void 0 : u.permissions.allowPlayerActivate) === !0 && !u.permissions.hiddenFromPlayers && (b == null ? void 0 : b.itemUuid) === t.itemUuid;
      };
      if (!w()) {
        se({
          action: "activationConsequencesResult",
          requestId: t.requestId,
          userId: t.userId,
          ok: !1,
          message: "Players are not allowed to activate systems on this ship."
        });
        return;
      }
      const l = `${t.userId}/${t.requestId}`;
      if (e.has(l)) return;
      e.add(l), window.setTimeout(() => e.delete(l), 3e4);
      const p = await U(String(t.itemUuid || ""));
      let c = !1;
      if (p)
        try {
          c = await pt(p, w);
        } catch (u) {
          console.warn(`${Ae} | Failed to save activation consequences`, u);
        }
      se({
        action: "activationConsequencesResult",
        requestId: t.requestId,
        userId: t.userId,
        ok: c,
        message: c ? "Ship equipment activation saved." : "Ship equipment activation could not be saved."
      });
      return;
    }
    if (t.action === "equipItemResult") {
      if (t.userId && t.userId !== ((h = game.user) == null ? void 0 : h.id)) return;
      t.ok ? (d = (f = ui.notifications) == null ? void 0 : f.info) == null || d.call(f, t.message ?? "Ship equipment installed.") : (y = (m = ui.notifications) == null ? void 0 : m.warn) == null || y.call(m, t.message ?? "Ship equipment could not be installed."), ie();
      return;
    }
    if (t.action !== "equipItem" || !((g = game.user) != null && g.isGM) || game.user.id !== Je()) return;
    if (!At(t)) {
      se({
        action: "equipItemResult",
        requestId: t.requestId,
        userId: t.userId,
        ok: !1,
        message: "Players are not allowed to install equipment on this ship."
      });
      return;
    }
    if (!await Jt(t)) {
      se({
        action: "equipItemResult",
        requestId: t.requestId,
        userId: t.userId,
        ok: !1,
        message: "The GM rejected the ship equipment install request."
      });
      return;
    }
    const s = await Ct(t);
    se({
      action: "equipItemResult",
      requestId: t.requestId,
      userId: t.userId,
      ok: s.ok,
      message: s.message
    });
  });
}
function ei(e, i = null) {
  const n = [e == null ? void 0 : e.document, e == null ? void 0 : e.message, e == null ? void 0 : e.object, e];
  for (const t of n)
    if (t != null && t.getFlag && (t != null && t.setFlag)) return t;
  return null;
}
async function ti(e, i) {
  var a;
  const n = ((a = e == null ? void 0 : e.getFlag) == null ? void 0 : a.call(e, C, "installRequest")) ?? {}, t = {
    requestId: String(n.requestId || i.dataset.hdInstallRequest || ""),
    userId: String(n.userId || i.dataset.hdUserId || ""),
    profileId: String(n.profileId || i.dataset.hdProfileId || ""),
    slotId: String(n.slotId || i.dataset.hdSlotId || ""),
    itemUuid: String(n.itemUuid || i.dataset.hdItemUuid || ""),
    status: String(n.status || "pending")
  };
  return t.requestId && t.profileId && t.slotId && t.itemUuid ? t : null;
}
async function Qe(e, i, n) {
  var r, h, f;
  const t = ((r = e == null ? void 0 : e.getFlag) == null ? void 0 : r.call(e, C, "installRequest")) ?? {};
  await ((h = e == null ? void 0 : e.setFlag) == null ? void 0 : h.call(e, C, "installRequest", { ...t, status: i, resultMessage: n }));
  const a = String((e == null ? void 0 : e.content) || ""), s = `<p class="hd-install-request-status ${i === "approved" ? "is-approved" : "is-rejected"}">${q(n)}</p>`, o = a.replace(/<footer class="hd-chat-actions">[\s\S]*?<\/footer>/, s);
  o !== a && await ((f = e == null ? void 0 : e.update) == null ? void 0 : f.call(e, { content: o }));
}
function Ze(e, i = null) {
  const n = J(null, i), t = ei(e, i);
  !n || !t || n.querySelectorAll("[data-hd-install-request]").forEach((a) => {
    const s = (o, r) => {
      var h;
      (h = a.querySelector(o)) == null || h.addEventListener("click", async (f) => {
        var m, y, g;
        if (f.preventDefault(), f.stopPropagation(), !((m = game.user) != null && m.isGM)) {
          (g = (y = ui.notifications) == null ? void 0 : y.warn) == null || g.call(y, "Only the GM can answer ship equipment install requests.");
          return;
        }
        const d = await ti(t, a);
        !d || d.status !== "pending" || await r(d);
      });
    };
    s("[data-hd-install-approve]", async (o) => {
      var h, f, d, m;
      const r = await Ct(o);
      await Qe(t, r.ok ? "approved" : "rejected", r.message), r.ok ? (f = (h = ui.notifications) == null ? void 0 : h.info) == null || f.call(h, r.message) : (m = (d = ui.notifications) == null ? void 0 : d.warn) == null || m.call(d, r.message);
    }), s("[data-hd-install-reject]", async () => {
      var o, r;
      await Qe(t, "rejected", "The GM rejected the ship equipment install request."), (r = (o = ui.notifications) == null ? void 0 : o.info) == null || r.call(o, "Ship equipment install request rejected.");
    });
  });
}
async function _e(e, i, n) {
  var y, g, w, l, p, c, u, b, v, S, k, $, E, x;
  const t = P(e);
  if (!qe(t))
    return (g = (y = ui.notifications) == null ? void 0 : y.warn) == null || g.call(y, "Players are not allowed to install equipment on this ship."), !1;
  const a = await U(n);
  if (!a)
    return (l = (w = ui.notifications) == null ? void 0 : w.warn) == null || l.call(w, "Drop a Foundry Item onto the equipment slot."), !1;
  const s = t == null ? void 0 : t.slots.find((O) => O.id === i);
  if (!s) return !1;
  if (!((p = game.user) != null && p.isGM) && s.itemUuid)
    return (u = (c = ui.notifications) == null ? void 0 : c.warn) == null || u.call(c, A("Players can install equipment into empty slots")), !1;
  const o = !!s.itemUuid, r = R(a), h = Ve(X(s), a), f = pe(X(s), a, h);
  if (!f.ok)
    return (v = (b = ui.notifications) == null ? void 0 : b.warn) == null || v.call(b, f.reason ?? "That item is not compatible with this ship slot."), !1;
  if (!await Xt(X(s), a, !r.enabled, o)) return !1;
  if (!((S = game.user) != null && S.isGM)) return Qt(e, i, n);
  const m = await $t(e, i, n, { openEditor: !0 });
  return m.ok ? ($ = (k = ui.notifications) == null ? void 0 : k.info) == null || $.call(k, m.message) : (x = (E = ui.notifications) == null ? void 0 : E.warn) == null || x.call(E, m.message), m.ok;
}
async function It(e, i) {
  var a;
  if (!D("remove equipped items")) return !1;
  const n = Q(B()), t = (a = n[e]) == null ? void 0 : a.slots.find((s) => s.id === i);
  return t ? (delete t.itemUuid, await V(n), !0) : !1;
}
async function U(e) {
  const i = String(e || "").trim(), n = globalThis.fromUuid;
  if (!i || typeof n != "function") return null;
  const t = be.get(i);
  if (t) return t;
  const a = (async () => {
    var o;
    try {
      const r = await n(i);
      return (r == null ? void 0 : r.documentName) === "Item" || ((o = r == null ? void 0 : r.constructor) == null ? void 0 : o.name) === "Item" ? r : null;
    } catch (r) {
      return console.warn(`${C} | Failed to resolve item UUID "${i}".`, r), null;
    }
  })();
  be.set(i, a);
  const s = await a;
  return s || be.delete(i), s;
}
function ii(e) {
  var i, n, t;
  try {
    const a = globalThis.TextEditor ?? ((n = (i = foundry == null ? void 0 : foundry.applications) == null ? void 0 : i.ux) == null ? void 0 : n.TextEditor);
    if (a != null && a.getDragEventData) return a.getDragEventData(e);
  } catch {
  }
  try {
    return JSON.parse(((t = e.dataTransfer) == null ? void 0 : t.getData("text/plain")) || "{}");
  } catch {
    return {};
  }
}
function ni(e) {
  var n, t, a;
  const i = ((t = (n = e == null ? void 0 : e.system) == null ? void 0 : n.description) == null ? void 0 : t.value) ?? ((a = e == null ? void 0 : e.system) == null ? void 0 : a.description) ?? (e == null ? void 0 : e.description) ?? "";
  return typeof i == "string" ? i.trim() : i != null && i.value ? String(i.value).trim() : "";
}
function ai(e) {
  if (!e.enabled) return "";
  const i = [`Ship Equipment: ${e.category}`];
  return e.durability.enabled && e.durability.max > 0 && i.push(`Durability ${e.durability.value}/${e.durability.max}`), e.power.enabled && e.power.draw > 0 && i.push(`Power ${e.power.allocated}/${e.power.draw} ${e.power.online ? "online" : "offline"}`), i.join(" | ");
}
function si(e) {
  const i = e.durability, { isBroken: n, isDamaged: t, value: a, max: s } = Ce(e), o = e.power.enabled && !e.power.online, r = e.power.enabled && e.power.online && e.power.draw > 0 && e.power.allocated <= 0, h = e.power.enabled && e.power.online && !r && e.power.allocated < e.power.draw, f = Math.max(0, e.activation.cooldown) * 6e3, d = e.activation.lastActivatedAt + f, m = e.activation.enabled && f > 0 && e.activation.lastActivatedAt > 0 && d > Date.now(), y = m ? Math.max(1, Math.ceil((d - Date.now()) / 6e3)) : 0, g = e.activation.durabilityCost > 0 && i.enabled && a <= 0, w = o || r || h || e.activation.blockWhenBroken && n || g;
  return {
    ...e,
    tagsText: e.tags.join(", "),
    hasTags: e.tags.length > 0,
    durability: {
      ...i,
      value: a,
      max: s,
      state: n ? "Broken" : t ? "Damaged" : "Intact",
      isBroken: n,
      isDamaged: t,
      statusClass: n || t ? "hd-metric-danger" : "hd-metric-ready"
    },
    power: {
      ...e.power,
      state: e.power.online ? r ? "No Power" : h ? "Low Power" : "Online" : "Offline",
      allocationText: `${e.power.allocated} / ${e.power.draw}`,
      sliderMax: Math.max(1, e.power.draw, e.power.allocated),
      hasExcess: e.power.allocated > e.power.draw,
      excess: Math.max(0, e.power.allocated - e.power.draw),
      statusClass: o ? "hd-metric-offline" : h || r ? "hd-metric-warning" : "hd-metric-ready",
      cannotGoOnline: n || e.power.draw > 0 && e.power.allocated <= 0,
      isOffline: o,
      isNoPower: r,
      isUnderpowered: h
    },
    activation: {
      ...e.activation,
      isBlocked: w,
      isCoolingDown: m,
      cooldownRemaining: y,
      cooldownReadyAt: d,
      blockedReason: o ? "Equipment offline" : r ? "No power allocated" : h ? "Low allocated power" : e.activation.blockWhenBroken && n ? "Equipment broken" : g ? "No durability left to spend" : ""
    }
  };
}
function We(e) {
  const i = K(e.powerCapacity), n = e.slots.reduce((r, h) => {
    var d, m;
    const f = (m = (d = h == null ? void 0 : h.item) == null ? void 0 : d.equipment) == null ? void 0 : m.power;
    return !(f != null && f.enabled) || f.online === !1 ? r : r + K(f.allocated, K(f.draw));
  }, 0), t = i > 0 ? i - n : 0, a = i > 0 ? Math.max(0, n - i) : 0, s = i > 0, o = s && n > i;
  return {
    capacity: i,
    used: n,
    remaining: t,
    overage: a,
    hasCapacity: s,
    isOverBudget: o,
    summary: s ? `${n} / ${i}` : `${n} draw`
  };
}
function oi(e, i) {
  const n = i.map((t) => t.toLowerCase());
  return e.filter((t) => n.some((a) => t.label.toLowerCase().includes(a)));
}
function Pt(e, i) {
  return oi(e, i)[0] ?? null;
}
function oe(e, i, n, t = "Unset", a = i) {
  var h;
  const s = Pt(e, n), o = !!((h = s == null ? void 0 : s.value) != null && h.trim());
  return {
    key: a.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    label: i,
    value: (s == null ? void 0 : s.value) || A(t),
    inputValue: (s == null ? void 0 : s.value) || "",
    note: (s == null ? void 0 : s.note) || "",
    stat: s,
    statId: (s == null ? void 0 : s.id) || "",
    editLabel: (s == null ? void 0 : s.label) || a,
    hasValue: o
  };
}
function Lt(e, i, n, t) {
  var o;
  const a = e[0] ?? null, s = !!((o = a == null ? void 0 : a.value) != null && o.trim());
  return {
    key: n,
    label: i,
    value: (a == null ? void 0 : a.value) || A("Unset"),
    inputValue: (a == null ? void 0 : a.value) || "",
    note: (a == null ? void 0 : a.note) || (a ? a.label : "Add ship statistic"),
    icon: t,
    page: n,
    stat: a,
    statId: (a == null ? void 0 : a.id) || "",
    editLabel: (a == null ? void 0 : a.label) || i,
    hasValue: s
  };
}
function ri(e) {
  const i = e.find((n) => /^(current )?speed$/i.test(n.label)) ?? e.find((n) => /speed/i.test(n.label) && !/cruise|max|top/i.test(n.label)) ?? null;
  return {
    ...Lt(i ? [i] : [], "Speed", "speed", "fa-gauge-high"),
    metrics: [
      oe(e, "Cruise", ["cruise"], "Unset", "Cruise Speed"),
      oe(e, "Maximum", ["max speed", "maximum speed", "top speed", "maximum"], "Unset", "Maximum Speed"),
      oe(e, "Thrust", ["thrust", "acceleration"])
    ]
  };
}
function li(e) {
  const i = e.find((n) => /^(capacity|occupancy)$/i.test(n.label)) ?? Pt(e, ["capacity", "occupancy"]);
  return {
    ...Lt(i ? [i] : [], "Capacity", "capacity", "fa-users"),
    metrics: [
      oe(e, "Crew", ["crew"]),
      oe(e, "Berths", ["berth"]),
      oe(e, "Cargo", ["cargo", "hold"]),
      oe(e, "Life Support", ["life support", "life-support"])
    ]
  };
}
function ci(e) {
  if (e.brokenSystems > 0 || e.power.isOverBudget && e.underpoweredSystems > 0)
    return {
      level: "critical",
      label: "Critical",
      note: e.brokenSystems > 0 ? `${e.brokenSystems} broken system${e.brokenSystems === 1 ? "" : "s"}` : "Power grid failing",
      icon: "fa-triangle-exclamation"
    };
  if (e.damagedSystems > 0 || e.underpoweredSystems > 0 || e.power.isOverBudget) {
    const i = e.damagedSystems + e.underpoweredSystems + (e.power.isOverBudget ? 1 : 0);
    return {
      level: "compromised",
      label: "Compromised",
      note: `${i} active issue${i === 1 ? "" : "s"}`,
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
function di(e) {
  const i = e.slots.filter((f) => {
    var d, m;
    return (m = (d = f.item) == null ? void 0 : d.equipment) == null ? void 0 : m.enabled;
  }), n = i.filter((f) => f.item.equipment.durability.isBroken).length, t = i.filter((f) => f.item.equipment.durability.isDamaged).length, a = i.filter((f) => f.item.equipment.power.enabled), s = a.filter((f) => f.item.equipment.power.isOffline).length, o = a.filter((f) => {
    const { draw: d, allocated: m, isOffline: y } = f.item.equipment.power;
    return m < d && (!y || m === 0);
  }).length, r = ci({ power: e.power, systems: i, brokenSystems: n, damagedSystems: t, offlineSystems: s, underpoweredSystems: o }), h = e.slots.filter((f) => {
    var d;
    return (d = f.issues) == null ? void 0 : d.length;
  }).sort((f, d) => d.issuePriority - f.issuePriority);
  return {
    condition: r,
    alerts: h,
    onlineSystems: a.length - s,
    poweredSystems: a.length,
    brokenSystems: n,
    damagedSystems: t,
    speed: ri(e.stats),
    capacity: li(e.stats)
  };
}
function Dt(e) {
  var n;
  const i = /* @__PURE__ */ new Map();
  for (const t of e) {
    const a = String(t.category || "Unassigned");
    i.has(a) || i.set(a, []), (n = i.get(a)) == null || n.push(t);
  }
  return Array.from(i.entries()).map(([t, a]) => ({
    category: t,
    categoryStyle: it(t),
    multiple: a.length > 1,
    count: a.length,
    equippedCount: a.filter((s) => s.itemUuid).length,
    slots: a
  }));
}
function hi(e) {
  return e.find((i) => i.id === Y && i.item) ?? null;
}
function fi(e, i) {
  const n = e.filter((s) => {
    var o, r;
    return ((r = (o = s.item) == null ? void 0 : o.equipment) == null ? void 0 : r.enabled) && s.item.equipment.power.enabled;
  }), t = Math.min(12, n.length), a = n.filter((s) => s.item.equipment.power.online).length;
  return {
    allocated: n.reduce((s, o) => s + o.item.equipment.power.allocated, 0),
    percent: i.hasCapacity ? Math.min(100, 100 * i.used / i.capacity) : 0,
    segments: Array.from({ length: t }, (s, o) => ({ fill: Math.round(Math.max(0, Math.min(1, a * t / n.length - o)) * 100) })),
    groups: Dt(n).map((s) => ({
      ...s,
      draw: We({ powerCapacity: 0, slots: s.slots }).used
    }))
  };
}
async function pi(e) {
  const i = Number.isFinite(e.anchorX) && Number.isFinite(e.anchorY), n = Et(e), t = {
    ...e,
    hasAnchor: i,
    locationLabel: e.label === e.category ? e.category : [e.category, e.label].join(" · "),
    compatibilitySummary: n,
    hasCompatibilityRules: !!n
  };
  if (!e.itemUuid) return { ...t, item: null };
  const a = await U(e.itemUuid);
  if (!a)
    return {
      ...t,
      issues: [{ label: "Item unavailable", tone: "warning" }],
      issuePriority: 2,
      pinStateClass: "is-unavailable",
      stateSummary: A("Item unavailable"),
      item: {
        name: "Missing Item",
        img: "icons/svg/hazard.svg",
        status: "Stored UUID no longer resolves",
        missing: !0
      }
    };
  const s = R(a), o = si(s), { activation: r, durability: h, power: f } = o, d = [];
  o.enabled && (h.isBroken && d.push({ label: "Broken", tone: "critical" }), f.enabled && f.draw > 0 && f.allocated === 0 && d.push({ label: "No power allocated", tone: "warning" }), f.isUnderpowered && d.push({ label: "Underpowered", tone: "warning" }), h.isDamaged && d.push({ label: "Damaged", tone: "damage" }), f.isOffline && d.push({ label: "Offline", tone: "muted" }));
  const m = d.some((l) => l.tone === "warning"), y = h.isBroken ? "is-broken" : m ? "is-underpowered" : h.isDamaged ? "is-damaged" : f.isOffline ? "is-offline" : r.isCoolingDown ? "is-cooling" : o.enabled ? "is-online" : "is-untagged", g = d.map((l) => A(l.label));
  r.isCoolingDown && g.push(A("Cooling down"));
  const w = g.join(" · ") || A(o.enabled ? "Ready" : "Unconfigured");
  return {
    ...t,
    item: {
      name: a.name ?? "Unnamed Item",
      img: a.img || "icons/svg/item-bag.svg",
      description: ni(a),
      uuid: a.uuid,
      equipment: o
    },
    issues: d,
    issuePriority: h.isBroken ? 4 : m ? 3 : h.isDamaged ? 2 : f.isOffline ? 1 : 0,
    stateSummary: w,
    primaryState: g[0] ?? w,
    pinStateClass: y
  };
}
async function mi() {
  var s, o, r, h, f;
  const e = F();
  let i = null;
  const n = ((s = game.user) == null ? void 0 : s.isGM) === !0;
  let t = n, a = n;
  if (e) {
    t = qe(e), a = Ee(e);
    const d = await Promise.all(e.slots.map(pi)), m = We({ ...e, slots: d }), y = di({ slots: d, power: m, stats: e.stats }), g = new Set([
      (o = y.speed.stat) == null ? void 0 : o.id,
      (r = y.capacity.stat) == null ? void 0 : r.id,
      ...y.speed.metrics.map((c) => {
        var u;
        return (u = c.stat) == null ? void 0 : u.id;
      }),
      ...y.capacity.metrics.map((c) => {
        var u;
        return (u = c.stat) == null ? void 0 : u.id;
      })
    ].filter(Boolean)), w = hi(d), l = d.map((c) => {
      var u;
      return {
        ...c,
        categoryStyle: it(c.category),
        projectionLabel: ((u = c.item) == null ? void 0 : u.name) ?? c.label,
        showAnchor: c.hasAnchor && (c.item || n),
        stateSummary: c.stateSummary ?? A("Empty slot"),
        primaryState: c.primaryState ?? c.stateSummary ?? A("Empty slot"),
        pinStateClass: c.pinStateClass ?? "is-empty",
        isSelectedEquipment: !!(w && c.id === w.id)
      };
    }), p = e.stats.filter((c) => !g.has(c.id));
    i = {
      ...e,
      slots: l,
      power: m,
      dashboard: y,
      installedSlots: l.filter((c) => c.item),
      integritySlots: l.filter((c) => {
        var u, b;
        return ((b = (u = c.item) == null ? void 0 : u.equipment) == null ? void 0 : b.enabled) && c.item.equipment.durability.enabled;
      }).sort((c, u) => u.issuePriority - c.issuePriority),
      telemetry: [y.speed, y.capacity].map((c) => {
        const u = c.metrics.find((b) => b.hasValue);
        return {
          ...c,
          displayValue: c.hasValue || !u ? c.value : `${A(u.label)} ${u.value}`,
          visible: n || c.hasValue || !!u,
          showPrimary: n || c.hasValue,
          metrics: c.metrics.map((b) => ({ ...b, visible: n || b.hasValue }))
        };
      }),
      hasAlerts: m.isOverBudget || y.alerts.length > 0,
      noticeCount: y.alerts.length + Number(m.isOverBudget),
      urgentAlert: y.alerts.find((c) => c.issuePriority >= 2),
      additionalStats: p,
      statPreview: p.filter((c) => c.value).slice(0, 2),
      equipmentCategories: Dt(l),
      selectedEquipmentSlot: l.find((c) => c.isSelectedEquipment),
      powerGrid: fi(l, m)
    };
  }
  return {
    canEdit: n,
    canEquip: t,
    canActivateSystems: a,
    selectedProfile: i,
    pages: ot.map((d) => ({ ...d, isActive: d.id === _ })),
    modes: Vt.map((d) => ({ ...d, isActive: d.id === fe })),
    isOverview: _ === "overview",
    isEngineering: _ === "engineering",
    isLoadout: _ === "loadout",
    compactLoadout: ((f = (h = game.user) == null ? void 0 : h.getFlag) == null ? void 0 : f.call(h, C, "compactLoadout")) === !0,
    showPower: fe === "power",
    showIntegrity: fe === "integrity"
  };
}
function A(e) {
  var n, t, a;
  const i = `HOLODOCK.${((n = String(e).match(/[a-z0-9]+/gi)) == null ? void 0 : n.join("_").toLowerCase()) ?? ""}`;
  return (a = (t = game.i18n) == null ? void 0 : t.has) != null && a.call(t, i) ? game.i18n.localize(i) : String(e);
}
function J(e, i = null) {
  var t;
  const n = (i == null ? void 0 : i[0]) ?? i ?? ((t = e == null ? void 0 : e.element) == null ? void 0 : t[0]) ?? (e == null ? void 0 : e.element);
  return n instanceof HTMLElement ? n : null;
}
function ie() {
  te != null && te.rendered && te.requestRender();
}
function Pe(e) {
  var t, a;
  const i = (e == null ? void 0 : e[0]) ?? e, n = ((t = i == null ? void 0 : i.querySelector) == null ? void 0 : t.call(i, "form")) ?? ((a = i == null ? void 0 : i.closest) == null ? void 0 : a.call(i, "form"));
  return Object.fromEntries(new FormData(n).entries());
}
function gi(e) {
  var s, o;
  const i = (e == null ? void 0 : e[0]) ?? e, n = ((s = i == null ? void 0 : i.querySelector) == null ? void 0 : s.call(i, "form")) ?? ((o = i == null ? void 0 : i.closest) == null ? void 0 : o.call(i, "form")), t = new FormData(n), a = String(t.get("category") || "");
  return {
    id: String(t.get("id") || ""),
    label: String(t.get("label") || a),
    category: a,
    description: String(t.get("description") || ""),
    requiredCategory: String(t.get("requiredCategory") || ""),
    requiredTags: lt(t.get("requiredTags"))
  };
}
function yi(e) {
  var a, s;
  const i = (e == null ? void 0 : e[0]) ?? e, n = ((a = i == null ? void 0 : i.querySelector) == null ? void 0 : a.call(i, "form")) ?? ((s = i == null ? void 0 : i.closest) == null ? void 0 : s.call(i, "form")), t = new FormData(n);
  return {
    hiddenFromPlayers: ee(t, "hiddenFromPlayers"),
    allowPlayerEquip: ee(t, "allowPlayerEquip"),
    allowPlayerActivate: ee(t, "allowPlayerActivate")
  };
}
function Re(e) {
  if (!D("configure ships")) return;
  const i = (t) => q(A(t)), n = new Dialog({
    title: A("Configure ship"),
    content: `<form class="hd-dialog-form hd-ship-form">
      <fieldset><legend>${i("Vessel identity")}</legend>
        <div class="hd-form-grid">
          <label>${i("Ship name")}<input type="text" name="name" value="${q(e.name)}"></label>
          <label>${i("Class / type")}<input type="text" name="shipClass" value="${q(e.shipClass)}"></label>
        </div>
      </fieldset>
      <fieldset><legend>${i("Vessel projection")}</legend>
        <div class="hd-config-projection">
          <img data-projection-preview src="${q(e.image || W)}" alt="${i("Ship image preview")}">
          <div class="hd-dialog-form">
            <label>${i("Image path")}<input type="text" name="image" value="${q(e.image)}"></label>
            <button type="button" class="hd-btn-config" data-browse>${i("Choose ship image")}</button>
          </div>
        </div>
      </fieldset>
      <fieldset><legend>${i("Vessel systems")}</legend>
        <label>${i("Reactor capacity")}<input type="number" min="0" step="1" name="powerCapacity" value="${e.powerCapacity}"></label>
      </fieldset>
      <fieldset><legend>${i("Management")}</legend>
        <button type="button" data-permissions class="hd-btn-config">${i("Player permissions")}</button>
        <details><summary>${i("Manage statistics")}</summary>
          <button type="button" data-add-stat class="hd-btn-config">${i("Add statistic")}</button>
        </details>
        <details><summary>${i("Manage profiles")}</summary>
          <div class="hd-controls">
            <button type="button" data-create class="hd-btn-config">${i("New ship profile")}</button>
            <button type="button" data-delete-profile class="hd-btn-danger">${i("Delete ship profile")}</button>
          </div>
        </details>
      </fieldset>
    </form>`,
    buttons: {
      save: {
        label: A("Save ship"),
        callback: (t) => {
          const a = Object.fromEntries(Object.entries(Pe(t)).filter(([s, o]) => o !== String(e[s] ?? "")));
          if (Object.keys(a).length) return yt(e.id, a);
        }
      },
      cancel: { label: A("Cancel") }
    },
    default: "save",
    render: (t) => {
      var f, d, m, y, g;
      const a = J(null, t), s = a == null ? void 0 : a.querySelector("input[name=image]"), o = a == null ? void 0 : a.querySelector("[data-projection-preview]"), r = () => {
        o && s && (o.src = s.value.trim() || W);
      };
      s == null || s.addEventListener("change", r), o == null || o.addEventListener("error", () => {
        o.src.endsWith(W) || (o.src = W);
      }), (f = a == null ? void 0 : a.querySelector("[data-browse]")) == null || f.addEventListener("click", () => {
        !s || typeof FilePicker > "u" || new FilePicker({ type: "image", current: s.value, callback: (w) => {
          s.value = w, r();
        } }).browse();
      }), (d = a == null ? void 0 : a.querySelector("[data-permissions]")) == null || d.addEventListener("click", () => {
        const w = P(e.id);
        w && bi(w);
      }), (m = a == null ? void 0 : a.querySelector("[data-create]")) == null || m.addEventListener("click", async () => {
        const w = await Ue();
        w && (await n.close(), Re(w));
      }), (y = a == null ? void 0 : a.querySelector("[data-delete-profile]")) == null || y.addEventListener("click", async () => {
        await wt(e.id) && await n.close();
      }), (g = a == null ? void 0 : a.querySelector("[data-add-stat]")) == null || g.addEventListener("click", () => $e({}, e.id, h)), h();
      function h() {
        var p, c, u;
        const w = (p = P(e.id)) == null ? void 0 : p.stats;
        if (!w || !a) return;
        const l = (c = a.querySelector("[data-add-stat]")) == null ? void 0 : c.parentElement;
        if (l) {
          l.querySelectorAll(".hd-stat-row").forEach((b) => b.remove());
          for (const b of w) {
            const v = document.createElement("div");
            v.className = "hd-stat-row";
            const S = document.createElement("span");
            S.textContent = `${b.label} · ${b.value}`;
            const k = document.createElement("button");
            k.type = "button", k.textContent = A("Edit"), k.onclick = () => $e(b, e.id, h);
            const $ = document.createElement("button");
            $.type = "button", $.textContent = A("Delete"), $.onclick = async () => {
              await je(e.id, b.id) && h();
            }, v.append(S, k, $), (u = l.querySelector("[data-add-stat]")) == null || u.before(v);
          }
        }
      }
    }
  }, { classes: ["holodock-window", "hd-dialog"], width: 580 });
  n.render(!0);
}
function bi(e) {
  if (!D("set HoloDock player rights")) return;
  const i = rt(e.permissions), n = (t) => t ? "checked" : "";
  new Dialog({
    title: `Player Rights: ${e.name}`,
    content: `
      <form class="hd-dialog-form hd-permissions-form">
        <label class="hd-check">
          <input type="checkbox" name="hiddenFromPlayers" ${n(i.hiddenFromPlayers)}>
          <span>Hide ship from players</span>
        </label>
        <label class="hd-check">
          <input type="checkbox" name="allowPlayerEquip" ${n(i.allowPlayerEquip)}>
          <span>Allow players to drag equipment into empty slots</span>
        </label>
        <label class="hd-check">
          <input type="checkbox" name="allowPlayerActivate" ${n(i.allowPlayerActivate)}>
          <span>Allow players to activate systems</span>
        </label>
        <p class="hd-muted">When activation is disabled, players keep a read-only ship view.</p>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: (t) => bt(e.id, yi(t))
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
function wi(e, i) {
  if (!D("place hardpoints")) return;
  const n = (t, a) => `<label>${q(A(t))}
    <input type="number" name="${t}" value="${a}" min="0" max="100" step="any">
  </label>`;
  new Dialog({
    title: A("Hardpoint coordinates"),
    content: `<form class="hd-dialog-form">
      <p>${q(A("Coordinates are percentages of the ship image, measured from its top left"))}</p>
      ${n("X", i.anchorX ?? 50)}
      ${n("Y", i.anchorY ?? 50)}
    </form>`,
    buttons: {
      save: {
        label: A("Save"),
        callback: (t) => {
          const { X: a, Y: s } = Pe(t);
          if (a != null && a.trim() && (s != null && s.trim())) return Ge(e, i.id, Number(a), Number(s));
        }
      },
      cancel: { label: A("Cancel") }
    }
  }, { classes: ["holodock-window", "hd-dialog"], width: 400 }).render(!0);
}
function De(e = {}) {
  if (!D("edit equipment slots")) return;
  const i = F();
  if (!i) return;
  const n = X({ label: "New Slot", category: ne[0], ...e }), t = Ie().map((a) => `<option value="${q(a)}">`).join("");
  new Dialog({
    title: e.id ? "Edit Equipment Slot" : "Add Equipment Slot",
    content: `
      <form class="hd-dialog-form">
        <input type="hidden" name="id" value="${q(n.id)}">
        <label>
          <span>${q(A("Slot name"))}</span>
          <input type="text" name="label" value="${e.id ? q(n.label) : ""}">
        </label>
        <label>
          <span>Slot Type</span>
          <input type="text" name="category" value="${q(n.category)}">
          <datalist id="hd-slot-categories">${t}</datalist>
        </label>
        <label>
          <span>Description</span>
          <textarea name="description" rows="4">${q(n.description)}</textarea>
        </label>
        <fieldset>
          <legend>Compatibility</legend>
          <label>
            <span>Required Ship Equipment Category</span>
            <input type="text" name="requiredCategory" value="${q(n.requiredCategory)}" list="hd-slot-categories" placeholder="Optional">
          </label>
          <label>
            <span>Required Tags</span>
            <input type="text" name="requiredTags" value="${q(n.requiredTags.join(", "))}" placeholder="turret, external">
          </label>
        </fieldset>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: (a) => vt(i.id, gi(a))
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
function $e(e = {}, i = j, n) {
  if (!D("edit ship statistics")) return;
  const t = P(i);
  if (!t) return;
  const a = Z({ label: "New Statistic", ...e });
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
          await ke(t.id, Pe(s)) && (n == null || n());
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
function ee(e, i) {
  return e.get(i) === "on";
}
function vi(e) {
  var s, o;
  const i = (e == null ? void 0 : e[0]) ?? e, n = ((s = i == null ? void 0 : i.querySelector) == null ? void 0 : s.call(i, "form")) ?? ((o = i == null ? void 0 : i.closest) == null ? void 0 : o.call(i, "form")), t = new FormData(n), a = String(t.get("tags") || "").split(",").map((r) => r.trim()).filter(Boolean);
  return {
    enabled: ee(t, "enabled"),
    category: String(t.get("category") || ""),
    tags: a,
    activation: {
      enabled: ee(t, "activation.enabled"),
      label: String(t.get("activation.label") || ""),
      actionType: String(t.get("activation.actionType") || ""),
      cooldown: T(t.get("activation.cooldown"), 0),
      resourceCost: String(t.get("activation.resourceCost") || ""),
      durabilityCost: T(t.get("activation.durabilityCost"), 0),
      blockWhenBroken: ee(t, "activation.blockWhenBroken"),
      lastActivatedAt: 0
    },
    durability: {
      enabled: ee(t, "durability.enabled"),
      value: T(t.get("durability.value"), 0),
      max: T(t.get("durability.max"), 0),
      brokenAt: T(t.get("durability.brokenAt"), 0)
    },
    power: {
      enabled: ee(t, "power.enabled"),
      draw: T(t.get("power.draw"), 0),
      allocated: T(t.get("power.allocated"), T(t.get("power.draw"), 0)),
      online: ee(t, "power.online")
    }
  };
}
function ae(e) {
  if (!D("tag ship equipment") || !e) return;
  const i = String(e.uuid ?? e.id ?? e.name ?? "item"), n = Date.now();
  if (i === Xe && n - Ke < 500) return;
  Xe = i, Ke = n;
  const t = R(e), a = Ie().map((m) => `<option value="${q(m)}">`).join(""), s = (m) => m ? "checked" : "", o = (m) => q(A(m)), r = (m, y, g, w = "any") => `<label>${o(m)}
    <input ${typeof g == "number" ? `type="number" min="0" step="${w}"` : 'type="text"'} name="${y}" value="${q(String(g))}">
  </label>`, h = (m, y, g) => `<label class="hd-check">
    <input type="checkbox" name="${y}" ${s(g)}> ${o(m)}</label>`, f = /* @__PURE__ */ new Map([
    ["Weapon", [!0, !0, !0]],
    ["Engine", [!1, !0, !0]],
    ["Shield", [!0, !0, !0]],
    ["Utility", [!0, !1, !1]],
    ["Passive", [!1, !1, !1]],
    ["Custom", [!1, !1, !1]]
  ]), d = ["activation", "durability", "power"];
  new Dialog({
    title: `${A("Configure equipment")} · ${e.name ?? A("Item")}`,
    content: `
      <form class="hd-dialog-form hd-equipment-form">
        ${h("Ship Equipment", "enabled", t.enabled)}
        <label>${o("Category")}
          <input type="text" name="category" value="${q(t.category)}" list="hd-equipment-categories">
          <datalist id="hd-equipment-categories">${a}</datalist>
        </label>
        <div class="hd-controls">
          <label>${o("Capability preset")}
            <select name="preset">
              <option value="">${o("Choose preset")}</option>
              ${Array.from(f.keys(), (m) => `<option value="${m}">${o(m)}</option>`).join("")}
            </select>
          </label>
          <button type="button" data-apply-preset>${o("Apply preset")}</button>
        </div>
        <fieldset>
          <legend>${o("Capabilities")}</legend>
          ${h("Can be activated", "activation.enabled", t.activation.enabled)}
          <div class="hd-form-grid" data-capability="activation">
            ${r("Button label", "activation.label", t.activation.label)}
            ${r("Resource cost", "activation.resourceCost", t.activation.resourceCost)}
            ${r("Cooldown (rounds)", "activation.cooldown", t.activation.cooldown)}
          </div>
          ${h("Tracks durability", "durability.enabled", t.durability.enabled)}
          <div class="hd-form-grid" data-capability="durability">
            ${r("Maximum durability", "durability.max", t.durability.max)}
            ${r("Current durability", "durability.value", t.durability.value)}
          </div>
          ${h("Requires power", "power.enabled", t.power.enabled)}
          <div data-capability="power">${r("Power draw", "power.draw", t.power.draw, "1")}</div>
        </fieldset>
        <details class="hd-advanced">
          <summary>${o("Advanced equipment settings")}</summary>
          ${r("Tags", "tags", t.tags.join(", "))}
          <div class="hd-form-grid" data-capability="activation">
            ${r("Action type", "activation.actionType", t.activation.actionType)}
            ${r("Durability cost", "activation.durabilityCost", t.activation.durabilityCost)}
            ${h("Block activation when broken", "activation.blockWhenBroken", t.activation.blockWhenBroken)}
          </div>
          <div data-capability="durability">${r("Broken at", "durability.brokenAt", t.durability.brokenAt)}</div>
          <div data-capability="power">
            ${r("Power allocation", "power.allocated", t.power.allocated, "1")}
            ${h("Online", "power.online", t.power.online)}
          </div>
        </details>
      </form>
    `,
    render: (m) => {
      var l, p;
      const y = (l = J(null, m)) == null ? void 0 : l.querySelector("form");
      if (!y) return;
      const g = d.map((c) => y.elements.namedItem(`${c}.enabled`)), w = () => d.forEach((c, u) => {
        y.querySelectorAll(`[data-capability="${c}"]`).forEach((b) => {
          b.hidden = !g[u].checked;
        });
      });
      g.forEach((c) => c.addEventListener("change", w)), (p = y.querySelector("[data-apply-preset]")) == null || p.addEventListener("click", () => {
        const c = f.get(y.elements.namedItem("preset").value);
        if (!c) return;
        const u = y.elements.namedItem("enabled");
        u.checked = !0, c.forEach((b, v) => {
          g[v].checked = b;
        }), w();
      }), w();
    },
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: A("Save"),
        callback: (m) => {
          const y = vi(m), g = {};
          y.enabled !== t.enabled && (g.enabled = y.enabled), y.category !== t.category && (g.category = y.category), y.tags.join(",") !== t.tags.join(",") && (g.tags = y.tags);
          for (const w of d) {
            const l = { ...t[w] }, p = Object.fromEntries(Object.entries(y[w]).filter(
              ([c, u]) => c !== "lastActivatedAt" && l[c] !== u
            ));
            Object.keys(p).length && Object.assign(g, { [w]: p });
          }
          if (Object.keys(g).length) return le(e, g);
        }
      },
      cancel: { label: A("Cancel") }
    },
    default: "save"
  }, {
    classes: ["holodock-window", "hd-dialog"],
    width: 520
  }).render(!0);
}
function Si(e) {
  if (!D("edit ship equipment durability")) return;
  const i = R(e);
  !i.enabled || !i.durability.enabled || new Dialog({
    title: `Set Durability: ${e.name ?? "Item"}`,
    content: `
      <form class="hd-dialog-form">
        <label>
          <span>Current Durability</span>
          <input type="number" min="0" max="${i.durability.max}" step="1" name="value" value="${i.durability.value}">
        </label>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: (n) => {
          const t = Pe(n);
          return ve(e, T(t.value, i.durability.value));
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
function ki() {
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
function qi(e) {
  return ki().filter((i) => {
    var n;
    return (i == null ? void 0 : i.documentName) === "Item" || ((n = i == null ? void 0 : i.constructor) == null ? void 0 : n.name) === "Item";
  }).map((i) => {
    const n = R(i), t = pe(e, i);
    return {
      id: String(i.id ?? i.uuid ?? N("item")),
      uuid: String(i.uuid ?? ""),
      name: String(i.name ?? "Unnamed Item"),
      img: String(i.img || "icons/svg/item-bag.svg"),
      type: String(i.type || "Item"),
      status: ai(n),
      compatible: t.ok,
      reason: t.reason ?? "",
      shipEquipment: n.enabled,
      category: n.enabled ? n.category : "",
      tagsText: n.tags.join(", ")
    };
  }).filter((i) => i.uuid).sort((i, n) => i.compatible !== n.compatible ? i.compatible ? -1 : 1 : i.shipEquipment !== n.shipEquipment ? i.shipEquipment ? -1 : 1 : i.name.localeCompare(n.name));
}
function et(e) {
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
function Ei(e, i) {
  if (!D("equip items")) return;
  const n = P(e), t = n == null ? void 0 : n.slots.find((f) => f.id === i);
  if (!n || !t) return;
  const a = X(t), s = qi(a), o = s.filter((f) => f.compatible), r = s.filter((f) => !f.compatible), h = new Dialog({
    title: `Choose Equipment: ${t.label}`,
    content: `
      <section class="hd-equipment-browser">
        <p class="hd-muted">${q(Et(a) || "No slot compatibility rules set.")}</p>
        <div class="hd-equipment-pick-list">
          ${o.length ? o.map(et).join("") : '<p class="hd-muted">No compatible world items found.</p>'}
        </div>
        ${r.length ? `
          <details class="hd-incompatible-equipment">
            <summary>${r.length} incompatible item${r.length === 1 ? "" : "s"}</summary>
            <div class="hd-equipment-pick-list">
              ${r.map(et).join("")}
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
    const f = J(h);
    f == null || f.querySelectorAll("[data-hd-pick-item]").forEach((d) => {
      d.addEventListener("click", async () => {
        const m = d.dataset.hdPickItem ?? "";
        await _e(n.id, t.id, m) && h.close();
      });
    });
  }, 0);
}
function Le(e) {
  var n, t, a;
  const i = [
    e == null ? void 0 : e.document,
    e == null ? void 0 : e.item,
    e == null ? void 0 : e.object,
    e == null ? void 0 : e._document,
    (n = e == null ? void 0 : e.options) == null ? void 0 : n.document
  ];
  for (const s of i) {
    if (!s) continue;
    const o = s.documentName ?? ((t = s.constructor) == null ? void 0 : t.documentName), r = String(((a = s.constructor) == null ? void 0 : a.name) ?? "");
    if (o === "Item" || r.includes("Item") && s.type !== void 0 && s.setFlag && s.getFlag) return s;
  }
  return null;
}
function ge(e, i) {
  var a;
  if (!((a = game.user) != null && a.isGM)) return;
  const n = Le(e);
  if (!n || !Array.isArray(i) || i.some((s) => (s == null ? void 0 : s.class) === "hd-edit-equipment" || (s == null ? void 0 : s.className) === "hd-edit-equipment")) return;
  const t = {
    label: "Ship Equipment",
    title: "HoloDock Ship Equipment",
    class: "hd-edit-equipment",
    className: "hd-edit-equipment",
    icon: "fas fa-rocket",
    onclick: () => ae(n),
    onClick: () => ae(n)
  };
  i.unshift(t);
}
function $i(e, i) {
  var t;
  if (!((t = game.user) != null && t.isGM)) return;
  const n = Le(e);
  !n || !Array.isArray(i) || i.some((a) => (a == null ? void 0 : a.action) === "holodockShipEquipment" || (a == null ? void 0 : a.class) === "hd-edit-equipment") || i.unshift({
    action: "holodockShipEquipment",
    label: "Ship Equipment",
    title: "HoloDock Ship Equipment",
    icon: "fas fa-rocket",
    class: "hd-edit-equipment",
    visible: !0,
    ownership: "OWNER",
    onClick: () => ae(n),
    onclick: () => ae(n)
  });
}
function ze(e, i = null) {
  var r, h, f, d, m, y, g;
  const n = J(null, i), t = ((r = e == null ? void 0 : e.element) == null ? void 0 : r[0]) ?? (e == null ? void 0 : e.element) ?? ((h = e == null ? void 0 : e._element) == null ? void 0 : h[0]) ?? (e == null ? void 0 : e._element), a = ((f = e == null ? void 0 : e.window) == null ? void 0 : f.element) ?? ((d = e == null ? void 0 : e.window) == null ? void 0 : d.frame), s = e != null && e.id && ((m = globalThis.CSS) != null && m.escape) ? CSS.escape(e.id) : "", o = [
    a,
    (y = t == null ? void 0 : t.closest) == null ? void 0 : y.call(t, ".application, .app, .window-app"),
    t,
    (g = n == null ? void 0 : n.closest) == null ? void 0 : g.call(n, ".application, .app, .window-app"),
    e != null && e.id ? document.getElementById(e.id) : null,
    s ? document.querySelector(`#${s}`) : null,
    e != null && e.appId ? document.querySelector(`[data-appid="${e.appId}"], [data-application-id="${e.appId}"]`) : null
  ];
  for (const w of o)
    if (w instanceof HTMLElement) return w;
  return null;
}
function de(e, i = {}) {
  const n = /* @__PURE__ */ new Set(["holodock-window", "hd-dialog", ...i.classes ?? []]);
  return e.defaultYes === !1 && n.add("hd-confirm-destructive"), Dialog.confirm({ ...e, options: { ...i, classes: [...n] } });
}
function tt(e, i) {
  var h, f;
  if (!((f = (h = e == null ? void 0 : e.options) == null ? void 0 : h.classes) != null && f.includes("hd-dialog"))) return;
  const n = ze(e, i), t = n == null ? void 0 : n.querySelector(".window-content");
  if (!t || t.querySelector(".hd-dialog-heading")) return;
  const a = document.createElement("header");
  a.className = "hd-dialog-heading";
  const s = document.createElement("h2");
  s.textContent = e.title;
  const o = document.createElement("button");
  o.type = "button", o.className = "hd-btn-icon", o.setAttribute("aria-label", A("Close")), o.title = A("Close"), o.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>', o.addEventListener("click", () => e.close()), a.append(s, o), t.prepend(a);
  const r = n.classList.contains("hd-confirm-destructive");
  for (const d of t.querySelectorAll(".dialog-buttons button"))
    d.dataset.button === "save" && d.classList.add("hd-btn-primary"), d.dataset.button === "yes" && d.classList.add(r ? "hd-btn-danger" : "hd-btn-primary");
  (e.options.height == null || e.options.height === "auto") && e.setPosition({ height: "auto" });
}
function Ai(e, i) {
  class n extends Dialog {
    constructor(f, d) {
      super(f, d);
    }
    // Foundry's default Enter handler submits a footer action. This dialog uses content buttons.
    _onKeyDown(f) {
      var y;
      const d = J(this), m = document.activeElement;
      if (d != null && d.contains(m)) {
        if (f.key === "Escape")
          super._onKeyDown(f);
        else if (f.key === "Enter" && m instanceof HTMLButtonElement)
          f.preventDefault(), f.stopPropagation(), m.click();
        else if (f.key === "Tab") {
          const g = [...d.querySelectorAll(".hd-dialog-heading button, .hd-ship-carousel button:not(:disabled)")], w = g[0], l = g.at(-1);
          (!f.shiftKey && m === l || f.shiftKey && m === w) && (f.preventDefault(), (y = f.shiftKey ? l : w) == null || y.focus());
        }
      }
    }
  }
  const t = (h) => q(A(h)), a = '<img alt="" draggable="false"><span></span>';
  let s = j, o = () => {
  };
  const r = new n({
    title: A("Switch ship"),
    content: `<section class="hd-ship-carousel" aria-label="${t("Ship carousel")}">
      <div class="hd-ship-preview is-previous" aria-hidden="true">${a}</div>
      <div class="hd-ship-preview is-next" aria-hidden="true">${a}</div>
      <button type="button" class="hd-ship-preview is-current" data-hd-ship-choice>${a}</button>
      <button type="button" class="hd-ship-arrow is-previous" data-hd-ship-direction="-1" aria-label="${t("Previous ship")}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
      <button type="button" class="hd-ship-arrow is-next" data-hd-ship-direction="1" aria-label="${t("Next ship")}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
      <span class="hd-sr-only" role="status" data-hd-ship-preview-status></span>
    </section>`,
    buttons: {},
    render: (h) => {
      var c;
      const f = (c = J(null, h)) == null ? void 0 : c.querySelector(".hd-ship-carousel");
      if (!f) return;
      const d = f.querySelector("[data-hd-ship-choice]"), m = f.querySelector(".hd-ship-preview.is-previous"), y = f.querySelector(".hd-ship-preview.is-next"), g = f.querySelector("[data-hd-ship-preview-status]"), w = f.querySelectorAll("[data-hd-ship-direction]"), l = (u, b) => {
        const v = u.querySelector("img"), S = u.querySelector("span"), k = b.image || W;
        v.dataset.source !== k && (v.dataset.source = k, v.src = k), S.textContent = b.name;
      };
      for (const u of f.querySelectorAll("img"))
        u.addEventListener("error", () => {
          u.getAttribute("src") !== W && (u.src = W);
        });
      const p = (u = 0) => {
        const b = Se();
        if (!b.length) {
          r.close();
          return;
        }
        const v = Math.max(0, b.findIndex((E) => E.id === s)), S = (E) => b[(v + u + E + b.length) % b.length], k = S(0);
        s = k.id, l(d, k), d.dataset.hdShipChoice = k.id;
        const $ = `${A("Select ship")} · ${k.name}`;
        d.setAttribute("aria-label", $), g.textContent !== k.name && (g.textContent = k.name), m.hidden = y.hidden = b.length === 1, b.length > 1 && (l(m, S(-1)), l(y, S(1)));
        for (const E of w) E.disabled = b.length === 1;
        u && b.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches && (d.getAnimations().forEach((E) => E.cancel()), d.animate(
          [{ opacity: 0.48, translate: `${u * 20}px 0` }, { opacity: 1, translate: "0 0" }],
          { duration: 190, easing: "ease-out" }
        ));
      };
      o = () => p(), d.addEventListener("click", () => {
        if (!Se().some((u) => u.id === s)) return p();
        r.close(), e(s);
      });
      for (const u of w) u.addEventListener("click", () => p(Number(u.dataset.hdShipDirection)));
      f.addEventListener("keydown", (u) => {
        const b = u.key === "ArrowLeft" ? -1 : u.key === "ArrowRight" ? 1 : 0;
        b && (u.preventDefault(), u.stopPropagation(), p(b));
      }), p(), d.focus({ preventScroll: !0 });
    },
    close: i
  }, {
    classes: ["holodock-window", "hd-dialog", "hd-ship-picker"],
    width: Math.min(780, window.innerWidth - 24)
  });
  return { dialog: r, refresh: () => o() };
}
function ye(e, i = null) {
  var h;
  if (!((h = game.user) != null && h.isGM)) return;
  const n = Le(e);
  if (!n) return;
  const t = ze(e, i);
  if (!t || t.querySelector(".hd-edit-equipment, [data-hd-edit-equipment]")) return;
  const a = t.querySelector(".window-header, header.window-header, .app-header, header");
  if (!a) return;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-edit-equipment hd-item-sheet-header-fallback", s.dataset.hdEditEquipment = "true", s.title = "HoloDock Ship Equipment", s.innerHTML = '<i class="fas fa-rocket"></i><span class="sr-only">Ship Equipment</span>', s.addEventListener("click", (f) => {
    f.preventDefault(), f.stopPropagation(), ae(n);
  });
  const o = a.querySelector(".window-controls, .header-controls, .window-header-buttons, .window-buttons, menu"), r = a.querySelector(".close, [data-action='close']");
  o ? o.prepend(s) : r ? a.insertBefore(s, r) : a.append(s);
}
function Ci(e, i = null) {
  ye(e, i), window.setTimeout(() => ye(e, i), 0), window.setTimeout(() => ye(e, i), 100), window.setTimeout(() => ye(e, i), 300);
}
function he(e, i = null) {
  Ci(e, i);
  const n = ze(e, i), t = Le(e);
  !n || !t || n.dataset.hdEquipmentHeaderListener === "true" || (n.dataset.hdEquipmentHeaderListener = "true", n.addEventListener("click", (a) => {
    var o, r;
    (r = (o = a.target) == null ? void 0 : o.closest) != null && r.call(o, "[data-action='holodockShipEquipment'], .hd-edit-equipment") && (a.preventDefault(), a.stopPropagation(), ae(t));
  }));
}
class Ii extends Gt {
  constructor() {
    super(...arguments);
    L(this, "linkingSlotId", "");
    L(this, "linkResizeObserver");
    L(this, "renderFrame");
    L(this, "viewState", /* @__PURE__ */ new Map());
    L(this, "focusState");
    L(this, "revealInspector", !1);
    L(this, "telemetrySelection", /* @__PURE__ */ new Map());
    L(this, "slotMenuListeners");
    L(this, "projectedShips", /* @__PURE__ */ new Set());
    L(this, "previousReactorFill");
    L(this, "previousFeedback", /* @__PURE__ */ new Map());
    L(this, "renderedProfileId", "");
    L(this, "renderedPage", "");
    L(this, "returnToLoadout", !1);
    L(this, "cooldownTimer");
    L(this, "shipPicker");
    L(this, "restoreShipPickerFocus", !1);
    L(this, "activationFeedback");
    L(this, "pendingActivation", /* @__PURE__ */ new Set());
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holodock",
      title: Ae,
      classes: ["holodock-window"],
      template: at,
      popOut: !0,
      minimizable: !1,
      resizable: !0,
      width: 1280,
      height: 820
    });
  }
  async getData() {
    var s, o;
    const n = (s = J(this)) == null ? void 0 : s.querySelector(".hd-app");
    this.previousReactorFill = (o = n == null ? void 0 : n.querySelector(".hd-reactor-fill")) == null ? void 0 : o.getAttribute("stroke-dasharray"), this.previousFeedback = new Map(Array.from((n == null ? void 0 : n.querySelectorAll("[data-hd-feedback]")) ?? [], (r) => [
      `${!!r.closest(".hd-inspector")}:${r.dataset.hdFeedback}`,
      r.dataset.hdFeedbackValue
    ]));
    const t = document.activeElement, a = n != null && n.contains(t) ? Array.from((t == null ? void 0 : t.attributes) ?? []).find(
      (r) => r.name.startsWith("data-hd-")
    ) : void 0;
    return this.focusState = a && t instanceof HTMLElement ? {
      name: a.name,
      value: a.value,
      inInspector: !!t.closest(".hd-inspector"),
      delta: t.dataset.hdDurabilityDelta
    } : void 0, n && this.renderedProfileId && this.viewState.set(`${this.renderedProfileId}/${this.renderedPage}`, {
      scroll: new Map(Array.from(n.querySelectorAll("[data-hd-scroll]"), (r) => [r.dataset.hdScroll, r.scrollTop])),
      disclosures: new Set(Array.from(n.querySelectorAll("[data-hd-disclosure][open]"), (r) => r.dataset.hdDisclosure))
    }), mi();
  }
  requestRender() {
    !this.rendered || this.renderFrame || (this.renderFrame = window.requestAnimationFrame(() => {
      this.renderFrame = void 0, this.render(!0);
    }));
  }
  activateListeners(n) {
    var m, y, g, w;
    super.activateListeners(n);
    const t = J(this, n);
    if (!t) return;
    const a = t.matches(".hd-app") ? t : t.querySelector(".hd-app");
    a != null && a.clientHeight && a.style.setProperty("--hd-view-height", `${a.clientHeight}px`);
    const s = ((m = F()) == null ? void 0 : m.id) ?? "", o = this.renderedProfileId === s && this.renderedPage === _, r = this.renderedPage;
    this.renderedProfileId = s, this.renderedPage = _;
    const h = this.viewState.get(`${s}/${_}`);
    if (this.activateTelemetryPanels(t, s), h && (t.querySelectorAll("[data-hd-disclosure]").forEach((l) => {
      l.open = h.disclosures.has(l.dataset.hdDisclosure);
    }), t.querySelectorAll("[data-hd-scroll]").forEach((l) => {
      l.scrollTop = h.scroll.get(l.dataset.hdScroll) ?? 0;
    })), o && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const l = t.querySelector(".hd-reactor-fill"), p = l == null ? void 0 : l.getAttribute("stroke-dasharray");
      this.previousReactorFill && p && p !== this.previousReactorFill && l.animate([{ strokeDasharray: this.previousReactorFill }, { strokeDasharray: p }], { duration: 180, easing: "ease-out" });
      for (const c of t.querySelectorAll("[data-hd-feedback]")) {
        const u = `${!!c.closest(".hd-inspector")}:${c.dataset.hdFeedback}`;
        this.previousFeedback.has(u) && this.previousFeedback.get(u) !== c.dataset.hdFeedbackValue && c.classList.add("hd-value-changed");
      }
    }
    const f = this.focusState;
    let d;
    if (o && f && (d = Array.from(t.querySelectorAll(`[${f.name}]`)).find((l) => l.getAttribute(f.name) === f.value && !!l.closest(".hd-inspector") === f.inInspector && l.dataset.hdDurabilityDelta === f.delta)), !o && r && r !== _ && (d = t.querySelector("[data-hd-page][aria-current]")), this.restoreShipPickerFocus && (d = t.querySelector("[data-hd-open-ship-picker]"), this.restoreShipPickerFocus = !1), d == null || d.focus({ preventScroll: !0 }), this.revealInspector) {
      this.revealInspector = !1;
      const l = t.querySelector(".hd-inspector"), p = t.querySelector(".hd-workspace");
      l && p && l.getBoundingClientRect().top > p.getBoundingClientRect().bottom - 120 && l.scrollIntoView({ block: "start" });
    }
    (y = this.shipPicker) == null || y.refresh(), (g = t.querySelector("[data-hd-open-ship-picker]")) == null || g.addEventListener("click", () => {
      if (this.shipPicker) return this.shipPicker.dialog.bringToTop();
      this.shipPicker = Ai((l) => {
        l !== j && (j = l, Y = "", this.linkingSlotId = "", this.returnToLoadout = !1, this.restoreShipPickerFocus = !0, Ne(l).finally(() => this.requestRender()));
      }, () => {
        var l, p;
        this.shipPicker && (this.shipPicker = void 0, (p = (l = J(this)) == null ? void 0 : l.querySelector("[data-hd-open-ship-picker]")) == null || p.focus({ preventScroll: !0 }));
      }), this.shipPicker.dialog.render(!0);
    }), t.querySelectorAll("[data-hd-page]").forEach((l) => {
      l.addEventListener("click", () => {
        const p = l.dataset.hdPage ?? "overview";
        ot.some((c) => c.id === p) && (this.linkingSlotId = "", this.returnToLoadout = !1, _ = p, l.dataset.hdPageMode && (fe = l.dataset.hdPageMode), this.requestRender());
      });
    }), t.querySelectorAll("[data-hd-engineering-mode]").forEach((l) => {
      l.addEventListener("click", () => {
        fe = l.dataset.hdEngineeringMode ?? "power", this.requestRender();
      });
    }), t.querySelectorAll("[data-hd-select-equipment]").forEach((l) => {
      l.addEventListener("click", () => {
        Y = l.dataset.hdSelectEquipment ?? "", this.revealInspector = !0, this.requestRender();
      });
    }), (w = t.querySelector("[data-hd-equipment-select]")) == null || w.addEventListener("change", (l) => {
      Y = l.currentTarget.value, this.revealInspector = !!Y, this.requestRender();
    }), t.querySelectorAll("[data-hd-action]").forEach((l) => {
      l.addEventListener("click", async () => {
        const p = l.dataset.hdAction;
        if (p === "close") {
          await this.close();
          return;
        }
        const c = F();
        if (p === "create-profile") {
          const u = await Ue();
          u && Re(u);
        }
        p === "configure-profile" && c && Re(c), p === "create-slot" && De(), p === "create-stat" && $e(), p === "clear-selection" && (Y = "", this.requestRender()), p === "return-loadout" && (_ = "loadout", this.linkingSlotId = "", this.returnToLoadout = !1, this.requestRender());
      });
    }), t.querySelectorAll("[data-hd-edit-stat]").forEach((l) => {
      l.addEventListener("click", (p) => {
        const c = F(), u = c == null ? void 0 : c.stats.find((b) => b.id === p.currentTarget.dataset.hdEditStat);
        u && $e(u);
      });
    }), t.querySelectorAll("[data-hd-stat-value]").forEach((l) => {
      l.addEventListener("change", async () => {
        const p = P(s), c = p == null ? void 0 : p.stats.find((u) => u.id === l.dataset.hdStatValue);
        !p || l.dataset.hdStatValue && !c || !c && !l.value.trim() || await ke(p.id, {
          ...c,
          label: (c == null ? void 0 : c.label) ?? l.dataset.hdStatLabel,
          value: l.value
        });
      });
    }), t.querySelectorAll("[data-hd-unset-stat]").forEach((l) => {
      l.addEventListener("click", async () => {
        var u, b;
        const p = (u = l.parentElement) == null ? void 0 : u.querySelector("[data-hd-stat-value]"), c = (b = P(s)) == null ? void 0 : b.stats.find((v) => v.id === (p == null ? void 0 : p.dataset.hdStatValue));
        c && await ke(s, { ...c, value: "" });
      });
    }), t.querySelectorAll("[data-hd-delete-stat]").forEach((l) => {
      l.addEventListener("click", async (p) => {
        const c = F(), u = p.currentTarget.dataset.hdDeleteStat ?? "";
        c && await je(c.id, u);
      });
    }), t.querySelectorAll("[data-hd-edit-slot]").forEach((l) => {
      l.addEventListener("click", (p) => {
        const c = F(), u = c == null ? void 0 : c.slots.find((b) => b.id === p.currentTarget.dataset.hdEditSlot);
        u && De(u);
      });
    }), t.querySelectorAll("[data-hd-delete-slot]").forEach((l) => {
      l.addEventListener("click", async (p) => {
        const c = F(), u = p.currentTarget.dataset.hdDeleteSlot ?? "";
        c && await St(c.id, u);
      });
    }), t.querySelectorAll("[data-hd-browse-equipment]").forEach((l) => {
      l.addEventListener("click", (p) => {
        const c = F(), u = p.currentTarget.dataset.hdBrowseEquipment ?? "";
        c && Ei(c.id, u);
      });
    }), t.querySelectorAll("[data-hd-open-item]").forEach((l) => {
      l.addEventListener("click", async (p) => {
        var v, S, k;
        const c = F(), u = c == null ? void 0 : c.slots.find(($) => $.id === p.currentTarget.dataset.hdOpenItem), b = await U((u == null ? void 0 : u.itemUuid) ?? "");
        (v = b == null ? void 0 : b.sheet) != null && v.render ? b.sheet.render(!0) : (k = (S = ui.notifications) == null ? void 0 : S.warn) == null || k.call(S, "That item could not be found.");
      });
    }), t.querySelectorAll("[data-hd-configure-item]").forEach((l) => {
      l.addEventListener("click", async () => {
        var u;
        const p = (u = P(s)) == null ? void 0 : u.slots.find((b) => b.id === l.dataset.hdConfigureItem), c = await U((p == null ? void 0 : p.itemUuid) ?? "");
        c && ae(c);
      });
    }), t.querySelectorAll("[data-hd-activate-equipment]").forEach((l) => {
      const p = l.dataset.hdActivateEquipment ?? "", c = `${s}/${p}`;
      this.pendingActivation.has(c) && (l.disabled = !0), l.addEventListener("click", async () => {
        var v, S, k, $, E, x, O, z, M, G;
        if (this.pendingActivation.has(c)) return;
        const u = P(s), b = u == null ? void 0 : u.slots.find((I) => I.id === p);
        if (!(!u || !b || !Ee(u))) {
          this.pendingActivation.add(c), l.disabled = !0;
          try {
            const I = await U(b.itemUuid ?? "");
            if (!I) {
              (S = (v = ui.notifications) == null ? void 0 : v.warn) == null || S.call(v, A("Equipment is unavailable"));
              return;
            }
            const H = await ft(I, { profile: u, slot: b });
            H.blocked || !H.ok ? ($ = (k = ui.notifications) == null ? void 0 : k.warn) == null || $.call(k, H.message) : (H.stateSaved && H.handled && (this.activationFeedback = { profileId: s, slotId: p, expiresAt: Date.now() + 1400 }), H.stateSaved ? H.message && ((z = (O = ui.notifications) == null ? void 0 : O.info) == null || z.call(O, H.message)) : (x = (E = ui.notifications) == null ? void 0 : E.warn) == null || x.call(E, A("Activation state could not be saved")));
          } catch (I) {
            console.warn(`${C} | Failed to activate ship equipment.`, I), (G = (M = ui.notifications) == null ? void 0 : M.warn) == null || G.call(M, A("Equipment activation failed"));
          } finally {
            this.pendingActivation.delete(c), this.requestRender();
          }
        }
      });
    }), t.querySelectorAll("[data-hd-durability-adjust]").forEach((l) => {
      l.addEventListener("click", async (p) => {
        var k, $;
        const c = F(), u = p.currentTarget, b = c == null ? void 0 : c.slots.find((E) => E.id === u.dataset.hdDurabilityAdjust), v = await U((b == null ? void 0 : b.itemUuid) ?? "");
        if (!v) {
          ($ = (k = ui.notifications) == null ? void 0 : k.warn) == null || $.call(k, "That ship equipment could not be found.");
          return;
        }
        const S = R(v);
        !S.enabled || !S.durability.enabled || await ve(v, S.durability.value + T(u.dataset.hdDurabilityDelta, 0));
      });
    }), t.querySelectorAll("[data-hd-durability-set]").forEach((l) => {
      l.addEventListener("click", async (p) => {
        var v, S;
        const c = F(), u = c == null ? void 0 : c.slots.find((k) => k.id === p.currentTarget.dataset.hdDurabilitySet), b = await U((u == null ? void 0 : u.itemUuid) ?? "");
        b ? Si(b) : (S = (v = ui.notifications) == null ? void 0 : v.warn) == null || S.call(v, "That ship equipment could not be found.");
      });
    }), t.querySelectorAll("[data-hd-durability-value]").forEach((l) => {
      l.addEventListener("change", async (p) => {
        var S, k;
        const c = F(), u = p.currentTarget, b = c == null ? void 0 : c.slots.find(($) => $.id === u.dataset.hdDurabilityValue), v = await U((b == null ? void 0 : b.itemUuid) ?? "");
        if (!v) {
          (k = (S = ui.notifications) == null ? void 0 : S.warn) == null || k.call(S, "That ship equipment could not be found.");
          return;
        }
        await ve(v, T(u.value, 0));
      });
    }), t.querySelectorAll("[data-hd-power-toggle]").forEach((l) => {
      l.addEventListener("click", async (p) => {
        var k, $, E;
        if (!((k = game.user) != null && k.isGM)) return;
        const c = F(), u = p.currentTarget, b = c == null ? void 0 : c.slots.find((x) => x.id === u.dataset.hdPowerToggle), v = await U((b == null ? void 0 : b.itemUuid) ?? "");
        if (!v) {
          (E = ($ = ui.notifications) == null ? void 0 : $.warn) == null || E.call($, "That ship equipment could not be found.");
          return;
        }
        const S = R(v);
        !S.enabled || !S.power.enabled || await ct(v, u.dataset.hdPowerOnline === "true");
      });
    }), t.querySelectorAll("[data-hd-power-track]").forEach((l) => {
      const p = l.closest(".hd-system-metric"), c = l.querySelector("[data-hd-power-range]"), u = p.querySelector("[data-hd-power-allocation]"), b = p.querySelector("[data-hd-power-excess]"), v = Number(l.dataset.hdPowerRequired);
      let S = Number(l.dataset.hdPowerMax);
      const k = (E) => {
        l.style.setProperty("--hd-fill", `${100 * E / S}%`), l.style.setProperty("--hd-required", `${100 * v / S}%`), l.classList.toggle("has-excess", E > v), b.hidden = E <= v, b.textContent = `+${E - v} ${A("above requirement")}`, c == null || c.setAttribute("aria-valuetext", `${E} / ${v}`);
      };
      if (k(Number(l.dataset.hdPowerTrack)), !u || !c) return;
      const $ = async () => {
        var z, M, G, I;
        if (!((z = game.user) != null && z.isGM)) return;
        const E = K(u.value);
        S = Math.max(S, E), u.value = String(E), c.max = String(S), c.value = u.value, k(E);
        const x = (M = P(this.renderedProfileId)) == null ? void 0 : M.slots.find((H) => H.id === u.dataset.hdPowerAllocation), O = await U((x == null ? void 0 : x.itemUuid) ?? "");
        if (!O) {
          (I = (G = ui.notifications) == null ? void 0 : G.warn) == null || I.call(G, "That ship equipment could not be found.");
          return;
        }
        await dt(O, E);
      };
      u.addEventListener("change", $), c.addEventListener("input", () => {
        u.value = c.value, k(c.valueAsNumber);
      }), c.addEventListener("change", () => {
        u.value = c.value, $();
      }), u.addEventListener("keydown", (E) => {
        if (!["ArrowUp", "ArrowDown"].includes(E.key)) return;
        E.preventDefault();
        const x = K(u.value, Number(l.dataset.hdPowerTrack));
        u.value = String(x + (E.key === "ArrowUp" ? 1 : -1)), $();
      });
    }), t.querySelectorAll("[data-hd-loadout-view]").forEach((l) => {
      l.addEventListener("click", async () => {
        await game.user.setFlag(C, "compactLoadout", l.dataset.hdLoadoutView === "compact"), this.requestRender();
      });
    }), t.querySelectorAll("[data-hd-remove-item]").forEach((l) => {
      l.addEventListener("click", async (p) => {
        var v, S;
        const c = F(), u = p.currentTarget.dataset.hdRemoveItem ?? "", b = (v = c == null ? void 0 : c.slots.find((k) => k.id === u)) == null ? void 0 : v.itemUuid;
        if (c && b && await de({
          title: A("Remove equipment"),
          content: `<p>${q(A("Remove this equipment from the slot?"))}</p>`,
          defaultYes: !1
        })) {
          const k = (S = P(c.id)) == null ? void 0 : S.slots.find(($) => $.id === u);
          (k == null ? void 0 : k.itemUuid) === b && await It(c.id, u);
        }
      });
    }), this.activateSlotMenus(t), this.activateSlotDrops(t), this.activateSlotAnchors(t), this.updateCooldown(t);
  }
  activateTelemetryPanels(n, t) {
    const a = [...n.querySelectorAll("[data-hd-telemetry]")], s = [...n.querySelectorAll("[data-hd-telemetry-panel]")], o = (h = "", f = !1) => {
      for (const d of a) d.setAttribute("aria-expanded", String(d.dataset.hdTelemetry === h));
      for (const d of s)
        d.hidden = d.dataset.hdTelemetryPanel !== h, !(d.hidden || !f) && (d.scrollIntoView({ block: "nearest" }), matchMedia("(prefers-reduced-motion: reduce)").matches || d.animate(
          [{ opacity: 0.35, transform: "translateY(-4px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 150, easing: "ease-out" }
        ));
      h ? this.telemetrySelection.set(t, h) : this.telemetrySelection.delete(t);
    };
    if (!a.length) return;
    const r = this.telemetrySelection.get(t);
    o(a.some((h) => h.dataset.hdTelemetry === r) ? r : "");
    for (const h of a) h.addEventListener("click", () => {
      o(h.getAttribute("aria-expanded") === "true" ? "" : h.dataset.hdTelemetry, !0);
    });
  }
  activateSlotMenus(n) {
    var f;
    (f = this.slotMenuListeners) == null || f.abort();
    const t = [...n.querySelectorAll("[data-hd-slot-menu]")];
    if (!t.length) return;
    const a = n.matches(".hd-app") ? n : n.querySelector(".hd-app");
    if (!a) return;
    const s = new AbortController();
    this.slotMenuListeners = s;
    const o = { signal: s.signal };
    let r;
    function h(d = !1) {
      r && (r.menu.hidden = !0, r.button.setAttribute("aria-expanded", "false"), d && r.button.focus({ preventScroll: !0 }), r = void 0);
    }
    for (const d of t) {
      const m = d.parentElement.querySelector("[data-hd-slot-menu-content]");
      m && (d.addEventListener("click", () => {
        var c;
        if ((r == null ? void 0 : r.button) === d) {
          h();
          return;
        }
        h(), a.append(m), m.hidden = !1, d.setAttribute("aria-expanded", "true");
        const y = a.getBoundingClientRect(), g = d.getBoundingClientRect(), w = 12, l = y.height - m.offsetHeight - w, p = g.bottom - y.top + 4;
        m.style.left = `${Math.max(w, Math.min(g.right - y.left - m.offsetWidth, y.width - m.offsetWidth - w))}px`, m.style.top = `${Math.max(w, p <= l ? p : Math.min(l, g.top - y.top - m.offsetHeight - 4))}px`, r = { button: d, menu: m }, (c = m.querySelector("button")) == null || c.focus({ preventScroll: !0 });
      }, o), m.addEventListener("click", (y) => {
        y.target.closest("button") && h(!0);
      }, o));
    }
    document.addEventListener("pointerdown", (d) => {
      const m = d.target;
      r && !r.menu.contains(m) && !r.button.contains(m) && h();
    }, o), document.addEventListener("focusin", (d) => {
      const m = d.target;
      r && !r.menu.contains(m) && !r.button.contains(m) && h();
    }, o), a.addEventListener("scroll", (d) => {
      r && !r.menu.contains(d.target) && h();
    }, { ...o, capture: !0 }), a.addEventListener("keydown", (d) => {
      r && d.key === "Escape" && (d.preventDefault(), d.stopPropagation(), h(!0));
    }, o), window.addEventListener("resize", () => h(), o);
  }
  updateCooldown(n) {
    window.clearTimeout(this.cooldownTimer);
    const t = n.querySelector("[data-hd-cooldown]");
    if (!t) return;
    const a = () => {
      const s = Number(t.dataset.hdCooldown) - Date.now();
      if (s <= 0) {
        this.requestRender();
        return;
      }
      const o = t.querySelector("strong"), r = String(Math.ceil(s / 6e3));
      o.textContent !== r && (o.textContent = r), this.cooldownTimer = window.setTimeout(a, (s % 6e3 || 6e3) + 10);
    };
    a();
  }
  activateSlotDrops(n) {
    n.querySelectorAll("[data-hd-slot-id]").forEach((t) => {
      t.addEventListener("dragover", (a) => {
        const s = F(), o = t.dataset.hdSlotId ?? "", r = s == null ? void 0 : s.slots.find((h) => h.id === o);
        !s || !qe(s) || !r || (a.preventDefault(), t.classList.add("is-drop-hover"));
      }), t.addEventListener("dragleave", () => t.classList.remove("is-drop-hover")), t.addEventListener("drop", async (a) => {
        var d, m, y, g;
        t.classList.remove("is-drop-hover"), a.preventDefault();
        const s = P(this.renderedProfileId), o = t.dataset.hdSlotId ?? "", r = s == null ? void 0 : s.slots.find((w) => w.id === o);
        if (!s || !r) return;
        if (!qe(s)) {
          (m = (d = ui.notifications) == null ? void 0 : d.warn) == null || m.call(d, A("Equipment installation is restricted for this ship"));
          return;
        }
        const h = ii(a), f = h.uuid ?? h.documentUuid ?? h.itemUuid ?? "";
        if (!s || !f) {
          (g = (y = ui.notifications) == null ? void 0 : y.warn) == null || g.call(y, "Drop a Foundry Item onto an equipment slot.");
          return;
        }
        await _e(s.id, o, f);
      });
    });
  }
  activateSlotAnchors(n) {
    var m, y;
    (m = this.linkResizeObserver) == null || m.disconnect(), this.linkResizeObserver = void 0;
    const t = this.renderedProfileId;
    n.querySelectorAll("[data-hd-link-slot]").forEach((g) => {
      g.addEventListener("click", () => {
        var w;
        (w = game.user) != null && w.isGM && (this.linkingSlotId = g.dataset.hdLinkSlot ?? "", this.returnToLoadout = !0, _ = "overview", this.requestRender());
      });
    }), n.querySelectorAll("[data-hd-hardpoint-coordinates]").forEach((g) => {
      g.addEventListener("click", () => {
        var l;
        const w = (l = P(t)) == null ? void 0 : l.slots.find((p) => p.id === g.dataset.hdHardpointCoordinates);
        w && wi(t, w);
      });
    }), n.querySelectorAll("[data-hd-clear-link]").forEach((g) => {
      g.addEventListener("click", () => qt(t, g.dataset.hdClearLink ?? ""));
    });
    const a = n.querySelector("[data-hd-ship-map]");
    if (!a) return;
    const s = a.querySelector("[data-hd-placement-note]"), o = n.querySelector("[data-hd-action=return-loadout]"), r = () => {
      a.classList.toggle("is-placing", !!this.linkingSlotId), s.hidden = !this.linkingSlotId, o.hidden = !this.returnToLoadout;
    };
    r();
    const h = a.closest(".hd-app"), f = () => {
      h && h.style.setProperty("--hd-view-height", `${h.clientHeight}px`), this.syncShipLinks(n);
    };
    typeof ResizeObserver < "u" && (this.linkResizeObserver = new ResizeObserver(f), this.linkResizeObserver.observe(h ?? a), h && this.linkResizeObserver.observe(a)), (y = a.querySelector("img")) == null || y.addEventListener("load", f), window.requestAnimationFrame(f), n.addEventListener("keydown", (g) => {
      g.key !== "Escape" || !this.linkingSlotId || (g.stopPropagation(), this.linkingSlotId = "", r());
    }), a.addEventListener("click", async (g) => {
      var p;
      if (!((p = game.user) != null && p.isGM) || !this.linkingSlotId) return;
      const w = this.getImageAnchorPoint(a, g.clientX, g.clientY), l = this.linkingSlotId;
      this.linkingSlotId = "", r(), await Ge(t, l, w.x, w.y);
    });
    const d = new Map([...a.querySelectorAll("[data-hd-callout]")].map((g) => [g.dataset.hdCallout, g]));
    a.querySelectorAll("[data-hd-anchor-slot]").forEach((g) => {
      var u;
      const w = g.dataset.hdAnchorSlot ?? "", l = d.get(w);
      let p = null;
      const c = (b) => {
        var S, k;
        if (this.linkingSlotId && b.detail || (b.stopPropagation(), b.currentTarget === p && b.detail)) return;
        const v = (S = P(t)) == null ? void 0 : S.slots.find(($) => $.id === w);
        v != null && v.itemUuid ? (Y = w, this.revealInspector = !0, this.requestRender()) : v && ((k = game.user) != null && k.isGM) && De(v);
      };
      for (const b of [g, l].filter(Boolean)) {
        (u = game.user) != null && u.isGM && this.activateProjectionDrag(b, a, n, t, w, (S) => {
          p = S ? b : null;
        });
        const v = () => {
          const S = [g, l].some((k) => k == null ? void 0 : k.matches(":hover,:focus"));
          g.classList.toggle("is-highlighted", S), l == null || l.classList.toggle("is-highlighted", S), S && (l != null && l.hidden) ? this.drawSlotLinks(n) : this.highlightPath(a, g, S);
        };
        b.addEventListener("click", c);
        for (const S of ["pointerenter", "pointerleave", "focus", "blur"])
          b.addEventListener(S, v);
      }
    });
  }
  activateProjectionDrag(n, t, a, s, o, r) {
    const h = n.hasAttribute("data-hd-callout"), f = h ? "hdLabelX" : "hdAnchorX", d = h ? "hdLabelY" : "hdAnchorY", m = t.querySelector("[data-hd-link-lines]");
    let y, g = !1;
    n.addEventListener("pointerdown", (l) => {
      var v;
      if (!((v = game.user) != null && v.isGM) || l.button !== 0 || !l.isPrimary || this.linkingSlotId || y || g) return;
      const p = n.dataset[f], c = n.dataset[d], u = n.getBoundingClientRect(), b = m.getBoundingClientRect();
      r(!1), y = {
        pointerId: l.pointerId,
        pointerX: l.clientX,
        pointerY: l.clientY,
        startX: h ? 100 * (u.left - b.left) / Math.max(1, b.width - u.width) : Number(p),
        startY: h ? 100 * (u.top - b.top) / Math.max(1, b.height - u.height) : Number(c),
        previousX: p,
        previousY: c,
        moved: !1
      }, n.setPointerCapture(l.pointerId);
    }), n.addEventListener("pointermove", (l) => {
      if (!y || y.pointerId !== l.pointerId) return;
      const p = l.clientX - y.pointerX, c = l.clientY - y.pointerY;
      if (!y.moved && Math.hypot(p, c) < 4) return;
      y.moved = !0, r(!0), n.classList.add("is-dragging");
      const u = h ? m.getBoundingClientRect() : this.getShipImageRect(t), b = Math.max(1, u.width - (h ? n.offsetWidth : 0)), v = Math.max(1, u.height - (h ? n.offsetHeight : 0));
      n.dataset[f] = String(Math.min(100, Math.max(0, y.startX + 100 * p / b))), n.dataset[d] = String(Math.min(100, Math.max(0, y.startY + 100 * c / v))), this.syncShipLinks(a);
    });
    const w = async (l) => {
      var c, u;
      if (!y || y.pointerId !== l.pointerId) return;
      const p = y;
      if (y = void 0, n.classList.remove("is-dragging"), !!p.moved) {
        g = !0;
        try {
          const b = Number(n.dataset[f]), v = Number(n.dataset[d]), S = h ? { labelPosition: { x: b, y: v } } : { anchorX: b, anchorY: v };
          if (l.type === "pointerup" && await kt(s, o, S)) return;
        } catch (b) {
          const v = h ? "Could not move the label" : "Could not move the hardpoint";
          console.warn(`HoloDock: ${v}`, b), (u = (c = ui.notifications) == null ? void 0 : c.error) == null || u.call(c, A(v));
        } finally {
          g = !1;
        }
        p.previousX === void 0 ? delete n.dataset[f] : n.dataset[f] = p.previousX, p.previousY === void 0 ? delete n.dataset[d] : n.dataset[d] = p.previousY, this.syncShipLinks(a);
      }
    };
    n.addEventListener("pointerup", w), n.addEventListener("pointercancel", w), n.addEventListener("lostpointercapture", w);
  }
  highlightPath(n, t, a) {
    const s = n.querySelector(`[data-hd-path="${CSS.escape(t.dataset.hdAnchorSlot ?? "")}"]`);
    s == null || s.classList.toggle("is-highlighted", a);
  }
  getImageAnchorPoint(n, t, a) {
    const s = this.getShipImageRect(n), o = Math.min(100, Math.max(0, (t - s.left) / s.width * 100)), r = Math.min(100, Math.max(0, (a - s.top) / s.height * 100));
    return { x: o, y: r };
  }
  getShipImageRect(n) {
    const t = n.querySelector("img"), a = t == null ? void 0 : t.getBoundingClientRect();
    if (a != null && a.width && (a != null && a.height) && (t != null && t.naturalWidth) && (t != null && t.naturalHeight)) {
      const s = t.naturalWidth / t.naturalHeight, o = a.width / a.height;
      if (s > o) {
        const f = a.width / s, d = a.top + (a.height - f) / 2;
        return new DOMRect(a.left, d, a.width, f);
      }
      const r = a.height * s, h = a.left + (a.width - r) / 2;
      return new DOMRect(h, a.top, r, a.height);
    }
    return a != null && a.width && (a != null && a.height) ? a : n.getBoundingClientRect();
  }
  positionSlotPins(n) {
    const t = n.querySelector("[data-hd-ship-map]");
    if (!t) return;
    const a = this.getShipImageRect(t), s = t.getBoundingClientRect();
    n.querySelectorAll("[data-hd-anchor-slot]").forEach((o) => {
      const r = Number(o.dataset.hdAnchorX), h = Number(o.dataset.hdAnchorY);
      if (!Number.isFinite(r) || !Number.isFinite(h)) return;
      const f = a.left - s.left + a.width * r / 100, d = a.top - s.top + a.height * h / 100;
      o.style.left = `${f}px`, o.style.top = `${d}px`;
    });
  }
  syncShipLinks(n) {
    this.positionSlotPins(n), this.drawSlotLinks(n);
  }
  drawSlotLinks(n) {
    const t = n.querySelector("[data-hd-link-lines]"), a = t == null ? void 0 : t.parentElement;
    if (!(t != null && t.isConnected) || !a) return;
    const s = t.getBoundingClientRect();
    if (!s.width || !s.height) return;
    const o = this.getShipImageRect(a);
    t.setAttribute("viewBox", `0 0 ${s.width} ${s.height}`);
    const r = this.activationFeedback, h = new Map([...a.querySelectorAll("[data-hd-callout]")].map((g) => [g.dataset.hdCallout, g])), f = [...a.querySelectorAll("[data-hd-anchor-slot]")].map((g) => {
      const w = g.dataset.hdAnchorSlot, l = h.get(w), p = g.getBoundingClientRect(), c = Number(l == null ? void 0 : l.dataset.hdLabelX), u = Number(l == null ? void 0 : l.dataset.hdLabelY);
      return {
        pin: g,
        id: w,
        label: l,
        labelX: c,
        labelY: u,
        manual: Number.isFinite(c) && Number.isFinite(u),
        x: p.left + p.width / 2 - s.left,
        y: p.top + p.height / 2 - s.top,
        right: Number(g.dataset.hdAnchorX) >= 50,
        selected: g.getAttribute("aria-pressed") === "true",
        active: (r == null ? void 0 : r.profileId) === this.renderedProfileId && r.slotId === w && r.expiresAt > Date.now()
      };
    }), d = !this.projectedShips.has(this.renderedProfileId);
    this.projectedShips.add(this.renderedProfileId);
    const m = document.createDocumentFragment(), y = (g, w, l, p, c) => {
      const { pin: u, label: b, id: v, x: S, y: k, selected: $, active: E } = g, x = c ? w : w + p, O = (x - S) * 0.55, z = (c ? 1 : -1) * Math.max(0, 17 - Math.abs(l - k));
      b.style.left = `${w}px`, b.style.top = `${l}px`, b.dataset.hdSide = c ? "right" : "left", u.classList.toggle("is-firing", E);
      const M = document.createElementNS("http://www.w3.org/2000/svg", "path");
      M.setAttribute("d", `M ${S} ${k} C ${S + O} ${k + z}, ${x - O} ${l + z}, ${x} ${l}`), M.setAttribute("data-hd-path", v), M.setAttribute("pathLength", "100"), M.classList.add("hd-link-line", u.dataset.hdAnchorState || "is-empty");
      for (const G of u.classList) G.startsWith("category-") && M.classList.add(G);
      M.classList.toggle("is-highlighted", u.matches(":hover,:focus") || b.matches(":hover,:focus")), M.classList.toggle("is-selected", $), M.classList.toggle("is-firing", E), M.classList.toggle("is-entering", d && !E), m.append(M);
    };
    for (const g of f.filter((w) => w.manual)) {
      const { label: w, labelX: l, labelY: p, x: c } = g;
      w.hidden = !1;
      const u = w.offsetWidth, b = w.offsetHeight, v = Math.max(0, s.width - u) * l / 100, S = b / 2 + Math.max(0, s.height - b) * p / 100;
      y(g, v, S, u, v + u / 2 >= c);
    }
    for (const g of [!1, !0]) {
      const w = f.filter((I) => !I.manual && I.right === g && I.label).sort((I, H) => I.y - H.y);
      if (!w.length) continue;
      const l = w[0].label;
      l.hidden = !1;
      const p = l.offsetWidth, c = l.offsetHeight, u = Math.min(s.width * 0.035, 18), b = u + c / 2, v = s.height - b, S = c + 5, k = Math.max(1, Math.floor((v - b) / S) + 1), $ = w.slice(0, k), E = w.find((I) => I.selected || I.pin.matches(":focus,:hover"));
      E && !$.includes(E) && ($[$.length - 1] = E), $.sort((I, H) => I.y - H.y);
      const x = new Set($);
      for (const I of w) I.label.hidden = !x.has(I);
      const O = (b + v) / 2, z = $.map((I) => O + (I.y - O) * 0.8 + (g ? 13 : -13)), M = Rt(z, b, v, S), G = g ? Math.min(s.width - u - p, o.right - s.left + u) : Math.max(u, o.left - s.left - p - u);
      for (const [I, H] of $.entries())
        y(H, G, M[I], p, g);
    }
    t.replaceChildren(m);
  }
  async close(n = {}) {
    var a, s;
    const t = this.shipPicker;
    return this.shipPicker = void 0, await (t == null ? void 0 : t.dialog.close()), this.renderFrame && ((globalThis.cancelAnimationFrame ?? window.clearTimeout)(this.renderFrame), this.renderFrame = void 0), window.clearTimeout(this.cooldownTimer), (a = this.slotMenuListeners) == null || a.abort(), (s = this.linkResizeObserver) == null || s.disconnect(), this.linkResizeObserver = void 0, te = null, super.close(n);
  }
}
async function Mt() {
  return ue || (ue = (async () => (te || (te = new Ii()), await te.render(!0), te))().finally(() => {
    ue = null;
  }), ue);
}
function Pi() {
  game.settings.register(C, Fe, {
    name: "HoloDock Ship Profiles",
    hint: "World-level ship profile and loadout data.",
    scope: "world",
    config: !1,
    type: Object,
    default: {},
    onChange: ie
  }), game.settings.register(C, He, {
    name: "HoloDock Slot Categories",
    hint: "Reusable equipment slot categories for HoloDock.",
    scope: "world",
    config: !1,
    type: Array,
    default: ne,
    onChange: ie
  }), game.settings.register(C, Oe, {
    name: "HoloDock Default Ship Profile",
    hint: "The ship profile this user opens by default.",
    scope: "client",
    config: !1,
    type: String,
    default: "",
    onChange: ie
  }), game.settings.register(C, nt, {
    name: "Enable Chat Cards",
    hint: "Post HoloDock activation results and install request cards to chat.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0
  });
}
function Li() {
  const e = {
    open: Mt,
    getProfiles: mt,
    getProfile: P,
    createProfile: Ue,
    updateProfileMetadata: yt,
    updateProfilePermissions: bt,
    deleteProfile: wt,
    upsertSlot: vt,
    deleteSlot: St,
    upsertStat: ke,
    deleteStat: je,
    setSlotAnchor: Ge,
    clearSlotAnchor: qt,
    equipItem: _e,
    unequipItem: It,
    getCategories: Ie,
    getShipPowerBudget: We,
    getShipEquipmentData: R,
    isShipEquipment: Wt,
    validateItemForSlot: pe,
    setShipEquipmentData: le,
    updateShipEquipmentDurability: ve,
    updateShipEquipmentPowerState: ct,
    updateShipEquipmentPowerAllocation: dt,
    activateEquipment: ft
  };
  game.holodock = e;
  const i = game.modules.get(C);
  i && (i.api = e);
}
function Di() {
  const e = game.modules.get("holosuite-core");
  return (e != null && e.active ? e.api : null) ?? game.holosuite ?? globalThis.HoloSuiteCoreApi ?? null;
}
function Me() {
  var n;
  const e = Di();
  if (!(e != null && e.registerApp)) return !1;
  const i = {
    brandingInApp: !0,
    id: C,
    title: "HoloDock",
    icon: "fas fa-rocket",
    premium: !1,
    playerVisible: !0,
    description: "View and manage system-agnostic ship loadouts.",
    open: () => Mt()
  };
  return e.registerApp(i), (n = e.registerWhatsNew) == null || n.call(e, {
    moduleId: C,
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
function Mi() {
  if (Me()) return;
  let e = 0;
  const i = () => {
    e += 1, !(Me() || e >= 20) && window.setTimeout(i, 250);
  };
  Hooks.once("holosuite-core.apiReady", () => Me()), window.setTimeout(i, 250);
}
Hooks.once("init", async () => {
  Pi(), Handlebars.registerHelper("hdT", A), await loadTemplates([at]);
});
Hooks.once("ready", () => {
  Li(), Zt();
  const e = (i) => {
    var t;
    const n = i == null ? void 0 : i.uuid;
    n && (be.delete(n), (t = F()) != null && t.slots.some((a) => a.itemUuid === n) && ie());
  };
  Hooks.on("updateItem", e), Hooks.on("deleteItem", e), Hooks.on("createItem", e), Hooks.on("getApplicationHeaderButtons", ge), Hooks.on("getApplicationV1HeaderButtons", ge), Hooks.on("getDocumentSheetHeaderButtons", ge), Hooks.on("getItemSheetHeaderButtons", ge), Hooks.on("getHeaderControlsApplicationV2", $i), Hooks.on("renderDialog", tt), Hooks.on("renderApplicationV1", tt), Hooks.on("renderItemSheet", he), Hooks.on("renderItemSheetV2", he), Hooks.on("renderApplication", he), Hooks.on("renderApplicationV1", he), Hooks.on("renderApplicationV2", he), Hooks.on("renderChatMessage", Ze), Hooks.on("renderChatMessageHTML", Ze), Mi(), console.log(`${C} | Ready. API available at game.holodock.`);
});
