import { distributeCallouts, getEquipmentCategoryStyle } from "./presentation";
import { normalizeFuel, normalizeRotation, prepareFuel, type ShipFuel } from "./ship-travel";
import type { HoloSuiteAppRegistration } from "./shared";
import { getApplicationBase } from "./shared/application-base";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_IMAGE,
  FLAG_SHIP_EQUIPMENT,
  LEGACY_DEFAULT_IMAGES,
  MODULE_ID,
  MODULE_TITLE,
  SETTING_ACTIVE_SHIP,
  SETTING_CATEGORIES,
  SETTING_CHAT_CARDS_ENABLED,
  SETTING_DEFAULT_PROFILE,
  SETTING_PROFILES,
  TEMPLATE_PATH
} from "./constants";
import { clone, createId, escapeHtml, requireGM } from "./utils";

type ShipSlot = {
  id: string;
  label: string;
  category: string;
  description: string;
  requiredCategory: string;
  requiredTags: string[];
  anchorX?: number;
  anchorY?: number;
  labelPosition?: { x: number; y: number };
  itemUuid?: string;
};

type ShipStat = {
  id: string;
  label: string;
  value: string;
  note: string;
};

type ShipPermissions = {
  hiddenFromPlayers: boolean;
  allowPlayerEquip: boolean;
  allowPlayerActivate: boolean;
};

type ShipProfile = {
  id: string;
  name: string;
  shipClass: string;
  image: string;
  /** Top-down art that Galaxy Map moves along its routes. Its nose points up once rotated. */
  miniature: string;
  miniatureRotation: number;
  fuel: ShipFuel;
  powerCapacity: number;
  permissions: ShipPermissions;
  stats: ShipStat[];
  slots: ShipSlot[];
};

type ShipEquipmentData = {
  enabled: boolean;
  category: string;
  tags: string[];
  activation: {
    enabled: boolean;
    label: string;
    actionType: string;
    cooldown: number;
    resourceCost: string;
    durabilityCost: number;
    blockWhenBroken: boolean;
    lastActivatedAt: number;
    /** Combat the last activation happened in; its rounds then drive the cooldown instead of the clock. */
    combatId: string;
    combatRound: number;
  };
  durability: {
    enabled: boolean;
    value: number;
    max: number;
    brokenAt: number;
    /** Percent of max below which the system reads as Damaged. */
    damagedBelow: number;
    /** Percent of max below which the system reads as Critical. */
    criticalBelow: number;
  };
  power: {
    enabled: boolean;
    draw: number;
    allocated: number;
    online: boolean;
    /** Shut down by damage or missing power, so it restarts by itself once the cause is gone. */
    autoOffline: boolean;
  };
};

type ActivationResult = {
  ok: boolean;
  handled: boolean;
  blocked: boolean;
  message: string;
  consequences?: string[];
  stateSaved?: boolean;
};

type EquipmentPickOption = {
  id: string;
  uuid: string;
  name: string;
  img: string;
  type: string;
  status: string;
  compatible: boolean;
  reason: string;
  shipEquipment: boolean;
  category: string;
  tagsText: string;
};

type ShipPowerBudget = {
  capacity: number;
  used: number;
  remaining: number;
  overage: number;
  hasCapacity: boolean;
  isOverBudget: boolean;
  summary: string;
};

type HoloDockSocketMessage = {
  action: "equipItem" | "equipItemResult" | "saveActivationConsequences" | "activationConsequencesResult";
  requestId?: string;
  userId?: string;
  profileId?: string;
  slotId?: string;
  itemUuid?: string;
  ok?: boolean;
  message?: string;
};

const LegacyApplication = getApplicationBase();

let holodockApp: HoloDockApp | null = null;
let holodockOpenPromise: Promise<HoloDockApp> | null = null;
let selectedProfileId = "";
let selectedPage = "overview";
let selectedEquipmentSlotId = "";
let engineeringMode = "power";
const ENGINEERING_MODES = [
  { id: "power", label: "Power" },
  { id: "integrity", label: "Integrity" },
  { id: "diagnostics", label: "Diagnostics" }
];
let lastEquipmentDialogOpenKey = "";
let lastEquipmentDialogOpenAt = 0;
const itemResolveCache = new Map<string, Promise<any | null>>();
const activationSaveRequests = new Map<string, (ok: boolean) => void>();
const SOCKET_NAME = `module.${MODULE_ID}`;

const HOLODOCK_PAGES = [
  { id: "overview", label: "Overview", icon: "fa-solid fa-display" },
  { id: "engineering", label: "Engineering", icon: "fa-solid fa-bolt" },
  { id: "loadout", label: "Loadout", icon: "fa-solid fa-layer-group" }
];

function normalizeSlot(data: Partial<ShipSlot> = {}): ShipSlot {
  const anchorX = Number(data.anchorX);
  const anchorY = Number(data.anchorY);
  const category = String(data.category || data.label || DEFAULT_CATEGORIES[0]).trim() || DEFAULT_CATEGORIES[0];
  return {
    id: String(data.id || createId("slot")),
    label: String(data.label || category).trim() || category,
    category,
    description: String(data.description || "").trim(),
    requiredCategory: String(data.requiredCategory || "").trim(),
    requiredTags: Array.isArray(data.requiredTags)
      ? data.requiredTags.map((tag) => String(tag).trim()).filter(Boolean)
      : [],
    anchorX: Number.isFinite(anchorX) ? Math.min(100, Math.max(0, anchorX)) : undefined,
    anchorY: Number.isFinite(anchorY) ? Math.min(100, Math.max(0, anchorY)) : undefined,
    labelPosition: Number.isFinite(data.labelPosition?.x) && Number.isFinite(data.labelPosition?.y) ? {
      x: Math.min(100, Math.max(0, data.labelPosition.x)),
      y: Math.min(100, Math.max(0, data.labelPosition.y))
    } : undefined,
    itemUuid: String(data.itemUuid || "").trim() || undefined
  };
}

function normalizeStat(data: Partial<ShipStat> = {}): ShipStat {
  return {
    id: String(data.id || createId("stat")),
    label: String(data.label || "Statistic").trim() || "Statistic",
    value: String(data.value ?? "").trim(),
    note: String(data.note || "").trim()
  };
}

function normalizePermissions(data: Partial<ShipPermissions> = {}): ShipPermissions {
  return {
    hiddenFromPlayers: data.hiddenFromPlayers === true,
    allowPlayerEquip: data.allowPlayerEquip === true,
    allowPlayerActivate: data.allowPlayerActivate !== false
  };
}

function normalizeProfile(data: Partial<ShipProfile> = {}): ShipProfile {
  const image = String(data.image || DEFAULT_IMAGE).trim() || DEFAULT_IMAGE;
  return {
    id: String(data.id || createId("ship")),
    name: String(data.name || "Party Ship").trim() || "Party Ship",
    shipClass: String(data.shipClass || "").trim(),
    image: LEGACY_DEFAULT_IMAGES.includes(image) ? DEFAULT_IMAGE : image,
    miniature: String(data.miniature || "").trim(),
    miniatureRotation: normalizeRotation(data.miniatureRotation),
    fuel: normalizeFuel(data.fuel),
    powerCapacity: normalizePowerUnits(data.powerCapacity),
    permissions: normalizePermissions(data.permissions),
    stats: Array.isArray(data.stats) ? data.stats.map(normalizeStat) : [],
    slots: Array.isArray(data.slots) ? data.slots.map(normalizeSlot) : []
  };
}

function normalizeNumber(value: unknown, fallback = 0): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function normalizePowerUnits(value: unknown, fallback = 0): number {
  return Math.max(0, Math.round(normalizeNumber(value, fallback)));
}

function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((tag) => String(tag).trim()).filter(Boolean);
  return String(value || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function normalizeShipEquipmentData(data: Partial<ShipEquipmentData> = {}): ShipEquipmentData {
  const durabilityMax = Math.max(0, normalizeNumber(data.durability?.max, 0));
  const durabilityValue = Math.min(durabilityMax, Math.max(0, normalizeNumber(data.durability?.value, durabilityMax)));
  const category = String(data.category || DEFAULT_CATEGORIES[0]).trim() || DEFAULT_CATEGORIES[0];
  const normalized = {
    enabled: data.enabled === true,
    category,
    tags: normalizeTags(data.tags),
    activation: {
      enabled: data.activation?.enabled === true,
      label: String(data.activation?.label || "Activate").trim() || "Activate",
      actionType: String(data.activation?.actionType || "").trim(),
      cooldown: Math.max(0, normalizeNumber(data.activation?.cooldown, 0)),
      resourceCost: String(data.activation?.resourceCost || "").trim(),
      durabilityCost: Math.max(0, normalizeNumber(data.activation?.durabilityCost, 0)),
      blockWhenBroken: data.activation?.blockWhenBroken !== false,
      lastActivatedAt: Math.max(0, normalizeNumber(data.activation?.lastActivatedAt, 0)),
      combatId: String(data.activation?.combatId || ""),
      combatRound: Math.max(0, normalizeNumber(data.activation?.combatRound, 0))
    },
    durability: {
      enabled: data.durability?.enabled === true,
      value: durabilityValue,
      max: durabilityMax,
      brokenAt: Math.max(0, normalizeNumber(data.durability?.brokenAt, 0)),
      ...normalizeDamageThresholds(data.durability)
    },
    power: {
      enabled: data.power?.enabled === true,
      draw: normalizePowerUnits(data.power?.draw),
      allocated: normalizePowerUnits(data.power?.allocated, normalizePowerUnits(data.power?.draw)),
      online: data.power?.online !== false,
      autoOffline: data.power?.autoOffline === true
    }
  };
  return applyShipEquipmentAutomations(normalized);
}

const DEFAULT_DAMAGED_BELOW = 75;
const DEFAULT_CRITICAL_BELOW = 25;

function normalizeDamageThresholds(data: Partial<ShipEquipmentData["durability"]> = {}): { damagedBelow: number; criticalBelow: number } {
  const percent = (value: unknown, fallback: number) => Math.min(100, Math.max(0, normalizeNumber(value, fallback)));
  const damagedBelow = percent(data?.damagedBelow, DEFAULT_DAMAGED_BELOW);
  return { damagedBelow, criticalBelow: Math.min(damagedBelow, percent(data?.criticalBelow, DEFAULT_CRITICAL_BELOW)) };
}

function applyShipEquipmentAutomations(equipment: ShipEquipmentData): ShipEquipmentData {
  const automated = clone(equipment) as ShipEquipmentData;
  const isBroken = automated.enabled
    && automated.durability.enabled
    && automated.durability.value <= automated.durability.brokenAt;
  const hasNoRequiredPower = automated.enabled
    && automated.power.enabled
    && automated.power.draw > 0
    && automated.power.allocated <= 0;

  if (!automated.enabled) return automated;
  if (automated.power.enabled && (hasNoRequiredPower || isBroken)) {
    if (automated.power.online) automated.power.autoOffline = true;
    automated.power.online = false;
  } else if (automated.power.enabled && automated.power.autoOffline) {
    automated.power.online = true;
    automated.power.autoOffline = false;
  }
  return automated;
}

function getShipEquipmentData(item: any): ShipEquipmentData {
  return normalizeShipEquipmentData(item?.getFlag?.(MODULE_ID, FLAG_SHIP_EQUIPMENT) ?? {});
}

function isShipEquipment(item: any): boolean {
  return getShipEquipmentData(item).enabled;
}

async function setShipEquipmentData(item: any, data: Partial<ShipEquipmentData>, options: { requireGm?: boolean } = {}): Promise<ShipEquipmentData | null> {
  if (options.requireGm !== false && !requireGM("tag ship equipment")) return null;
  if (!item?.setFlag) return null;
  const current = getShipEquipmentData(item);
  const normalized = normalizeShipEquipmentData({
    ...current,
    ...data,
    tags: data.tags ?? current.tags,
    activation: {
      ...current.activation,
      ...data.activation
    },
    durability: {
      ...current.durability,
      ...data.durability
    },
    power: {
      ...current.power,
      // An explicit on/off choice replaces an automatic shutdown.
      ...(data.power?.online === undefined ? {} : { autoOffline: false }),
      ...data.power
    }
  });
  if (!normalized.enabled) {
    await item.unsetFlag?.(MODULE_ID, FLAG_SHIP_EQUIPMENT);
    refreshOpenApp();
    return normalized;
  }
  await item.setFlag(MODULE_ID, FLAG_SHIP_EQUIPMENT, normalized);
  await rememberCategory(normalized.category);
  refreshOpenApp();
  return normalized;
}

async function updateShipEquipmentDurability(item: any, value: number, options: { requireGm?: boolean } = {}): Promise<ShipEquipmentData | null> {
  const current = getShipEquipmentData(item);
  const max = Math.max(0, current.durability.max);
  const clampedValue = Math.min(max, Math.max(0, normalizeNumber(value, current.durability.value)));
  return setShipEquipmentData(item, {
    enabled: current.enabled,
    durability: {
      ...current.durability,
      value: clampedValue
    }
  }, options);
}

async function updateShipEquipmentPowerState(item: any, online: boolean): Promise<ShipEquipmentData | null> {
  const current = getShipEquipmentData(item);
  if (!current.enabled || !current.power.enabled) return null;
  return setShipEquipmentData(item, {
    enabled: current.enabled,
    power: {
      ...current.power,
      online: online === true,
      autoOffline: false
    }
  });
}

async function updateShipEquipmentPowerAllocation(item: any, allocated: number): Promise<ShipEquipmentData | null> {
  const current = getShipEquipmentData(item);
  if (!current.enabled || !current.power.enabled) return null;
  return setShipEquipmentData(item, {
    enabled: current.enabled,
    power: {
      ...current.power,
      allocated: normalizePowerUnits(allocated, current.power.allocated)
    }
  });
}

type DurabilityState = {
  isBroken: boolean;
  isCritical: boolean;
  isDamaged: boolean;
  isWorn: boolean;
  value: number;
  max: number;
  percent: number;
};

/**
 * Status ladder: Operational (possibly worn) → Damaged → Critical → Broken.
 * Small scratches stay Operational so a 94/100 system does not alarm the whole ship.
 */
function getDurabilityState(equipment: ShipEquipmentData): DurabilityState {
  const durability = equipment.durability;
  const hasDurability = equipment.enabled && durability.enabled;
  const max = Math.max(0, durability.max);
  const value = Math.min(max, Math.max(0, durability.value));
  const percent = max > 0 ? (100 * value) / max : 100;
  const { damagedBelow, criticalBelow } = normalizeDamageThresholds(durability);
  const isBroken = hasDurability && value <= durability.brokenAt;
  const isDamaged = hasDurability && !isBroken && max > 0 && percent < damagedBelow;
  const isCritical = isDamaged && percent < criticalBelow;
  const isWorn = hasDurability && !isBroken && !isDamaged && max > 0 && value < max;
  return { isBroken, isCritical, isDamaged, isWorn, value, max, percent };
}

function getRunningCombat(): any | null {
  const combats = game.combats;
  const isRunning = (combat: any) => combat?.round > 0;
  if (isRunning(combats?.active)) return combats.active;
  return combats?.find?.((combat: any) => combat.active && isRunning(combat)) ?? null;
}

/** Combat rounds when fired during combat, six real seconds per round otherwise. The end of that combat clears it. */
function getCooldownState(activation: ShipEquipmentData["activation"]): { remaining: number; readyAt: number } {
  const ready = { remaining: 0, readyAt: 0 };
  if (activation.cooldown <= 0 || activation.lastActivatedAt <= 0) return ready;
  if (activation.combatId) {
    const combat = game.combats?.get?.(activation.combatId);
    if (!combat?.round) return ready;
    const remaining = Math.ceil(activation.combatRound + activation.cooldown - combat.round);
    return { remaining: Math.max(0, Math.min(Math.ceil(activation.cooldown), remaining)), readyAt: 0 };
  }
  const readyAt = activation.lastActivatedAt + activation.cooldown * 6000;
  const remaining = Math.ceil((readyAt - Date.now()) / 6000);
  return remaining > 0 ? { remaining, readyAt } : ready;
}

async function createHoloDockChatMessage(content: string, flags: Record<string, unknown> = {}): Promise<any | null> {
  if (!areChatCardsEnabled()) return null;
  const chatMessage = getChatMessageClass();
  if (!chatMessage?.create) {
    ui.notifications?.warn?.("Foundry chat is not available.");
    return null;
  }

  let speaker: Record<string, unknown> = { alias: game.user?.name ?? MODULE_TITLE };
  try {
    speaker = chatMessage.getSpeaker?.({ actor: game.user?.character ?? undefined, alias: game.user?.name }) ?? speaker;
  } catch (error) {
    console.debug(`${MODULE_ID} | Could not resolve chat speaker, using fallback.`, error);
  }

  try {
    return await chatMessage.create({
      user: game.user?.id,
      speaker,
      content,
      flags
    });
  } catch (error) {
    console.warn(`${MODULE_ID} | Failed to create HoloDock chat card.`, error);
    ui.notifications?.warn?.("HoloDock could not create a chat card. Check the console for details.");
    return null;
  }
}

function getChatMessageClass(): any {
  const global = globalThis as any;
  return global.ChatMessage
    ?? global.CONFIG?.ChatMessage?.documentClass
    ?? global.foundry?.documents?.ChatMessage
    ?? global.foundry?.data?.ChatMessage;
}

function areChatCardsEnabled(): boolean {
  return game.settings.get(MODULE_ID, SETTING_CHAT_CARDS_ENABLED) !== false;
}

async function createActivationChatCard(item: any, result: ActivationResult, context: Record<string, unknown> = {}): Promise<void> {
  const equipment = getShipEquipmentData(item);
  const durability = getDurabilityState(equipment);
  const slot = context.slot as ShipSlot | undefined;
  const profile = context.profile as ShipProfile | undefined;
  const outcome = result.blocked || !result.ok ? "Blocked" : "Activated";
  const content = `
    <article class="hd-chat-card ${result.blocked || !result.ok ? "is-blocked" : "is-activated"}">
      <header>
        <img src="${escapeHtml(item?.img || "icons/svg/item-bag.svg")}" alt="">
        <div>
          <p class="hd-kicker">HoloDock Activation</p>
          <h3>${escapeHtml(item?.name ?? "Ship Equipment")}</h3>
        </div>
      </header>
      <dl>
        <div><dt>Outcome</dt><dd>${escapeHtml(outcome)}</dd></div>
        ${profile ? `<div><dt>Ship</dt><dd>${escapeHtml(profile.name)}</dd></div>` : ""}
        ${slot ? `<div><dt>Slot</dt><dd>${escapeHtml(slot.label)}</dd></div>` : ""}
        ${equipment.activation.resourceCost ? `<div><dt>Resource</dt><dd>${escapeHtml(equipment.activation.resourceCost)}</dd></div>` : ""}
        ${equipment.activation.cooldown ? `<div><dt>Cooldown</dt><dd>${equipment.activation.cooldown} rounds</dd></div>` : ""}
        ${equipment.durability.enabled ? `<div><dt>Durability</dt><dd>${durability.value} / ${durability.max}</dd></div>` : ""}
      </dl>
      ${result.consequences?.length ? `<ul>${result.consequences.map((entry) => `<li>${escapeHtml(entry)}</li>`).join("")}</ul>` : ""}
      ${result.message ? `<p>${escapeHtml(result.message)}</p>` : ""}
    </article>
  `;
  await createHoloDockChatMessage(content);
}

async function activateEquipment(item: any, context: Record<string, unknown> = {}): Promise<ActivationResult> {
  if (!game.user?.isGM) {
    const requestedProfile = context.profile as ShipProfile | undefined;
    const requestedSlot = context.slot as ShipSlot | undefined;
    const profile = requestedProfile
      ? getProfile(requestedProfile.id)
      : getVisibleProfiles().find((ship) => canUserActivate(ship) && ship.slots.some((slot) => slot.itemUuid === item?.uuid));
    const slot = profile?.slots.find((candidate) => candidate.itemUuid && candidate.itemUuid === item?.uuid
      && (!requestedSlot || candidate.id === requestedSlot.id));
    if (!profile || !canUserActivate(profile) || !slot) {
      return { ok: false, handled: false, blocked: true, message: "Players are not allowed to activate systems on this ship." };
    }
    context = { ...context, profile, slot };
  }
  const equipment = getShipEquipmentData(item);
  if (!equipment.enabled || !equipment.activation.enabled) {
    return { ok: false, handled: false, blocked: true, message: "That item is not configured as activatable ship equipment." };
  }

  if (equipment.power.enabled && !equipment.power.online) {
    const result = { ok: false, handled: false, blocked: true, message: "That ship equipment is offline." };
    await createActivationChatCard(item, result, context);
    return result;
  }

  if (equipment.power.enabled && equipment.power.allocated < equipment.power.draw) {
    const result = { ok: false, handled: false, blocked: true, message: "That ship equipment does not have enough allocated power." };
    await createActivationChatCard(item, result, context);
    return result;
  }

  const durabilityState = getDurabilityState(equipment);
  if (equipment.activation.blockWhenBroken && durabilityState.isBroken) {
    const result = { ok: false, handled: false, blocked: true, message: "That ship equipment is broken." };
    await createActivationChatCard(item, result, context);
    return result;
  }

  if (equipment.activation.durabilityCost > 0 && equipment.durability.enabled && durabilityState.value <= 0) {
    const result = {
      ok: false,
      handled: false,
      blocked: true,
      message: "That ship equipment has no durability left to spend.",
      consequences: [`Required durability: ${equipment.activation.durabilityCost}`]
    };
    await createActivationChatCard(item, result, context);
    return result;
  }

  const cooldown = getCooldownState(equipment.activation).remaining;
  if (cooldown > 0) {
    const result = {
      ok: false,
      handled: false,
      blocked: true,
      message: `That ship equipment is cooling down: ${cooldown} round${cooldown === 1 ? "" : "s"} remaining.`
    };
    await createActivationChatCard(item, result, context);
    return result;
  }

  const activation = {
    item,
    equipment,
    durabilityState,
    handled: false,
    blocked: false,
    message: "",
    consequences: [] as string[],
    ...context
  };
  Hooks.callAll(`${MODULE_ID}.activateEquipment`, activation);

  if (activation.blocked) {
    const result = {
      ok: false,
      handled: activation.handled === true,
      blocked: true,
      message: String(activation.message || "Ship equipment activation was blocked."),
      consequences: activation.consequences
    };
    await createActivationChatCard(item, result, context);
    return result;
  }

  const consequences = [...activation.consequences];
  if (equipment.activation.durabilityCost > 0 && equipment.durability.enabled) {
    const nextDurability = Math.max(0, durabilityState.value - equipment.activation.durabilityCost);
    consequences.push(`Durability spent: ${equipment.activation.durabilityCost} (${nextDurability}/${durabilityState.max} remaining)`);
  }
  if (equipment.activation.resourceCost) {
    consequences.push(`Resource cost: ${equipment.activation.resourceCost}`);
  }
  if (equipment.activation.cooldown > 0) {
    consequences.push(`Cooldown started: ${equipment.activation.cooldown} round${equipment.activation.cooldown === 1 ? "" : "s"}`);
  }
  let savedConsequences = false;
  try {
    savedConsequences = await saveActivationConsequences(item, context);
  } catch (error) {
    console.warn(`${MODULE_TITLE} | Failed to save activation consequences`, error);
  }
  if (!savedConsequences && consequences.length) {
    consequences.push("Consequence state could not be saved; check item permissions.");
  }

  const handled = activation.handled === true || consequences.length > 0;
  const result = {
    ok: true,
    handled,
    blocked: false,
    message: String(activation.message || "Ship equipment activated."),
    stateSaved: savedConsequences,
    consequences
  };
  Hooks.callAll(`${MODULE_ID}.equipmentActivated`, { item, equipment: getShipEquipmentData(item), result, ...context });
  await createActivationChatCard(item, result, context);
  return result;
}

// Recompute writes from the current Item instead of accepting equipment settings from the socket.
const activationWrites = new Map<string, Promise<boolean>>();

function commitActivation(item: any, allowed: () => boolean): Promise<boolean> {
  const key = String(item.uuid);
  const previous = activationWrites.get(key) ?? Promise.resolve(false);
  const write = previous.catch(() => false).then(async () => {
    if (!allowed()) return false;
    const current = getShipEquipmentData(item);
    const { power, durability, activation } = current;
    const state = getDurabilityState(current);
    if (!current.enabled || !activation.enabled || getCooldownState(activation).remaining > 0
      || (power.enabled && (!power.online || power.allocated < power.draw))
      || (activation.blockWhenBroken && state.isBroken)
      || (durability.enabled && activation.durabilityCost > 0 && state.value <= 0)) return false;
    const combat = getRunningCombat();
    const update: Partial<ShipEquipmentData> = {
      activation: {
        ...activation,
        lastActivatedAt: Date.now(),
        combatId: String(combat?.id ?? ""),
        combatRound: combat?.round ?? 0
      }
    };
    if (durability.enabled && activation.durabilityCost > 0) {
      update.durability = { ...durability, value: Math.max(0, state.value - activation.durabilityCost) };
    }
    return Boolean(await setShipEquipmentData(item, update));
  }).finally(() => {
    if (activationWrites.get(key) === write) activationWrites.delete(key);
  });
  activationWrites.set(key, write);
  return write;
}

async function saveActivationConsequences(item: any, context: Record<string, unknown>): Promise<boolean> {
  if (game.user?.isGM) {
    return commitActivation(item, () => game.user?.isGM === true);
  }
  const profile = context.profile as ShipProfile | undefined;
  const slot = context.slot as ShipSlot | undefined;
  if (!profile?.id || !slot?.id || !item?.uuid) return false;
  const requestId = createId("activate");
  return new Promise((resolve) => {
    const timeout = window.setTimeout(() => {
      activationSaveRequests.delete(requestId);
      resolve(false);
    }, 5000);
    activationSaveRequests.set(requestId, (ok) => {
      window.clearTimeout(timeout);
      resolve(ok);
    });
    emitSocketMessage({
      action: "saveActivationConsequences",
      requestId,
      userId: game.user?.id,
      profileId: profile.id,
      slotId: slot.id,
      itemUuid: item.uuid
    });
  });
}

function getProfileStore(): Record<string, ShipProfile> {
  const raw = game.settings.get(MODULE_ID, SETTING_PROFILES);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const normalized: Record<string, ShipProfile> = {};
  for (const profile of Object.values(raw as Record<string, ShipProfile>)) {
    const ship = normalizeProfile(profile);
    normalized[ship.id] = ship;
  }
  return normalized;
}

function getProfiles(): ShipProfile[] {
  return Object.values(getProfileStore()).sort((left, right) => left.name.localeCompare(right.name));
}

function getVisibleProfiles(): ShipProfile[] {
  const profiles = getProfiles();
  if (game.user?.isGM) return profiles;
  return profiles.filter((profile) => !profile.permissions.hiddenFromPlayers);
}

function getDefaultProfileId(): string {
  return String(game.settings.get(MODULE_ID, SETTING_DEFAULT_PROFILE) || "");
}

async function setDefaultProfileId(profileId: string): Promise<void> {
  await game.settings.set(MODULE_ID, SETTING_DEFAULT_PROFILE, profileId);
}

function getActiveShip(): ShipProfile | null {
  const id = String(game.settings.get(MODULE_ID, SETTING_ACTIVE_SHIP) || "");
  return id ? getProfile(id) : null;
}

/** The trip Galaxy Map is running or has paused, if any. The ship has to stay the same until it ends. */
function getTripInProgress(): { title: string } | null {
  const galaxyMap = game.modules.get("galaxy-map");
  return galaxyMap?.active ? galaxyMap.api?.getTripInProgress?.() ?? null : null;
}

async function setActiveShip(profileId: string): Promise<boolean> {
  if (!requireGM("choose the active ship")) return false;
  const profile = getProfile(profileId);
  if (!profile) return false;
  const active = getActiveShip();
  if (active?.id === profile.id) return true;
  const trip = active && getTripInProgress();
  if (trip) {
    ui.notifications?.warn?.(`${hdT("Finish the current trip before changing the active ship")}: ${trip.title}`);
    return false;
  }
  if (profile.permissions.hiddenFromPlayers) {
    const reveal = await confirmHoloDock({
      title: hdT("Reveal ship"),
      content: `<p><strong>${escapeHtml(profile.name)}</strong> ${escapeHtml(hdT("is hidden from players. Reveal it and make it the active ship?"))}</p>`,
      defaultYes: true
    });
    if (!reveal || !await updateProfilePermissions(profile.id, { hiddenFromPlayers: false })) return false;
  }
  await game.settings.set(MODULE_ID, SETTING_ACTIVE_SHIP, profile.id);
  return true;
}

async function setShipFuel(profileId: string, value: number): Promise<ShipProfile | null> {
  if (!requireGM("change ship fuel")) return null;
  const profiles = clone(getProfileStore());
  const profile = profiles[profileId];
  if (!profile) return null;
  profile.fuel = normalizeFuel({ ...profile.fuel, value: Math.max(0, normalizeNumber(value, profile.fuel.value)) });
  await saveProfileStore(profiles);
  return profile;
}

/** What Galaxy Map needs to know about the active ship. Fuel is null when the ship does not use it. */
function getTravelShip(): any {
  const ship = getActiveShip();
  if (!ship || (!game.user?.isGM && ship.permissions.hiddenFromPlayers)) return null;
  return {
    id: ship.id,
    name: ship.name,
    miniature: ship.miniature,
    miniatureRotation: ship.miniatureRotation,
    fuel: ship.fuel.enabled ? { value: ship.fuel.value, max: ship.fuel.max } : null
  };
}

async function spendTravelFuel(amount: number): Promise<boolean> {
  const ship = getActiveShip();
  if (!ship?.fuel.enabled || !(amount > 0)) return false;
  return Boolean(await setShipFuel(ship.id, ship.fuel.value - amount));
}

let announcedTravelShip = "";
/** Other modules redraw on this hook, so it only fires when something they can see has changed. */
function announceTravelShip(): void {
  const ship = getTravelShip();
  const signature = JSON.stringify(ship);
  if (signature === announcedTravelShip) return;
  announcedTravelShip = signature;
  Hooks.callAll(`${MODULE_ID}.travelShipChanged`, ship);
}

async function saveProfileStore(profiles: Record<string, ShipProfile>, options: { requireGm?: boolean } = {}): Promise<void> {
  if (options.requireGm !== false && !requireGM("save ship loadouts")) return;
  await game.settings.set(MODULE_ID, SETTING_PROFILES, profiles);
  refreshOpenApp();
}

function getCategories(): string[] {
  const raw = game.settings.get(MODULE_ID, SETTING_CATEGORIES);
  const categories = Array.isArray(raw) ? raw.map((entry) => String(entry).trim()).filter(Boolean) : [];
  return categories.length ? [...new Set(categories)] : DEFAULT_CATEGORIES;
}

async function rememberCategory(category: string): Promise<void> {
  const cleaned = String(category || "").trim();
  if (!cleaned || !game.user?.isGM) return;
  const categories = getCategories();
  if (categories.some((entry) => entry.toLowerCase() === cleaned.toLowerCase())) return;
  await game.settings.set(MODULE_ID, SETTING_CATEGORIES, [...categories, cleaned]);
}

function getSelectedProfile(): ShipProfile | null {
  const profiles = getVisibleProfiles();
  if (!profiles.length) return null;
  if (!selectedProfileId || !profiles.some((profile) => profile.id === selectedProfileId)) {
    const preferred = [getActiveShip()?.id, getDefaultProfileId()].find((id) => profiles.some((profile) => profile.id === id));
    selectedProfileId = preferred ?? profiles[0].id;
    selectedEquipmentSlotId = "";
  }
  return profiles.find((profile) => profile.id === selectedProfileId) ?? null;
}

function getProfile(profileId = selectedProfileId): ShipProfile | null {
  const profile = getProfileStore()[profileId];
  return profile ? normalizeProfile(profile) : null;
}

async function createProfile(): Promise<ShipProfile | null> {
  if (!requireGM("create ship profiles")) return null;
  const profile = normalizeProfile({
    id: createId("ship"),
    name: "New Ship",
    shipClass: "",
    image: DEFAULT_IMAGE,
    powerCapacity: 0,
    stats: [
      normalizeStat({ id: createId("stat"), label: "Speed", value: "6", note: "" }),
      normalizeStat({ id: createId("stat"), label: "Cruise Speed", value: "4", note: "Efficient travel" }),
      normalizeStat({ id: createId("stat"), label: "Fuel", value: "100%", note: "" }),
      normalizeStat({ id: createId("stat"), label: "Defense", value: "10", note: "" }),
      normalizeStat({ id: createId("stat"), label: "Capacity", value: "6", note: "Crew and passengers" }),
      normalizeStat({ id: createId("stat"), label: "Cargo", value: "2 tons", note: "Available hold" })
    ],
    slots: DEFAULT_CATEGORIES.slice(0, 4).map((category) => normalizeSlot({
      id: createId("slot"),
      label: category,
      category
    }))
  });
  const profiles = getProfileStore();
  profiles[profile.id] = profile;
  await saveProfileStore(profiles);
  selectedProfileId = profile.id;
  selectedEquipmentSlotId = "";
  await setDefaultProfileId(profile.id);
  if (Object.keys(profiles).length === 1) await setActiveShip(profile.id);
  return profile;
}

async function updateProfileMetadata(profileId: string, metadata: Partial<ShipProfile>): Promise<ShipProfile | null> {
  if (!requireGM("update ship profiles")) return null;
  const profiles = clone(getProfileStore());
  const existing = profiles[profileId];
  if (!existing) return null;
  const updated = normalizeProfile({
    ...existing,
    name: metadata.name ?? existing.name,
    shipClass: metadata.shipClass ?? existing.shipClass,
    image: metadata.image ?? existing.image,
    miniature: metadata.miniature ?? existing.miniature,
    miniatureRotation: metadata.miniatureRotation ?? existing.miniatureRotation,
    fuel: { ...existing.fuel, ...metadata.fuel },
    powerCapacity: metadata.powerCapacity ?? existing.powerCapacity,
    permissions: existing.permissions,
    stats: existing.stats,
    slots: existing.slots
  });
  profiles[profileId] = updated;
  await saveProfileStore(profiles);
  return updated;
}

async function updateProfilePermissions(profileId: string, permissions: Partial<ShipPermissions>): Promise<ShipProfile | null> {
  if (!requireGM("update HoloDock player rights")) return null;
  const profiles = clone(getProfileStore());
  const existing = profiles[profileId];
  if (!existing) return null;
  const updated = normalizeProfile({
    ...existing,
    permissions: {
      ...existing.permissions,
      ...permissions
    }
  });
  profiles[profileId] = updated;
  await saveProfileStore(profiles);
  return updated;
}

async function deleteProfile(profileId = selectedProfileId): Promise<boolean> {
  if (!requireGM("delete ship profiles")) return false;
  const profile = getProfile(profileId);
  if (!profile) return false;
  const confirmed = await confirmHoloDock({
    title: "Delete Ship Profile",
    content: `<p>Delete <strong>${escapeHtml(profile.name)}</strong>?</p>`,
    defaultYes: false
  });
  if (!confirmed) return false;
  const profiles = clone(getProfileStore());
  delete profiles[profileId];
  if (selectedProfileId === profileId) {
    selectedProfileId = Object.keys(profiles)[0] ?? "";
    selectedEquipmentSlotId = "";
  }
  await saveProfileStore(profiles);
  if (getDefaultProfileId() === profileId) await setDefaultProfileId(selectedProfileId);
  return true;
}

async function upsertStat(profileId: string, statData: Partial<ShipStat>): Promise<ShipStat | null> {
  if (!requireGM("edit ship statistics")) return null;
  const profiles = clone(getProfileStore());
  const profile = profiles[profileId];
  if (!profile) return null;
  const stat = normalizeStat(statData);
  const index = profile.stats.findIndex((candidate) => candidate.id === stat.id);
  if (index >= 0) profile.stats[index] = { ...profile.stats[index], ...stat };
  else profile.stats.push(stat);
  profiles[profileId] = normalizeProfile(profile);
  await saveProfileStore(profiles);
  return stat;
}

async function deleteStat(profileId: string, statId: string): Promise<boolean> {
  if (!requireGM("delete ship statistics")) return false;
  const profile = getProfile(profileId);
  if (!profile) return false;
  const stat = profile.stats.find((candidate) => candidate.id === statId);
  if (!stat) return false;
  const confirmed = await confirmHoloDock({
    title: "Delete Ship Statistic",
    content: `<p>Delete <strong>${escapeHtml(stat.label)}</strong>?</p>`,
    defaultYes: false
  });
  if (!confirmed) return false;
  const profiles = getProfileStore();
  const latest = profiles[profileId];
  if (!latest) return false;
  latest.stats = latest.stats.filter((stat) => stat.id !== statId);
  await saveProfileStore(profiles);
  return true;
}

async function upsertSlot(profileId: string, slotData: Partial<ShipSlot>): Promise<ShipSlot | null> {
  if (!requireGM("edit equipment slots")) return null;
  const profiles = clone(getProfileStore());
  const profile = profiles[profileId];
  if (!profile) return null;
  const index = profile.slots.findIndex((candidate) => candidate.id === slotData.id);
  const slot = normalizeSlot(index >= 0 ? { ...profile.slots[index], ...slotData } : slotData);
  if (index >= 0) profile.slots[index] = slot;
  else profile.slots.push(slot);
  profiles[profileId] = normalizeProfile(profile);
  await saveProfileStore(profiles);
  await rememberCategory(slot.category);
  if (slot.requiredCategory) await rememberCategory(slot.requiredCategory);
  return slot;
}

async function deleteSlot(profileId: string, slotId: string): Promise<boolean> {
  if (!requireGM("delete equipment slots")) return false;
  const profile = getProfile(profileId);
  if (!profile) return false;
  const slot = profile.slots.find((candidate) => candidate.id === slotId);
  if (!slot) return false;
  const confirmed = await confirmHoloDock({
    title: "Delete Equipment Slot",
    content: `<p>Delete <strong>${escapeHtml(slot.label)}</strong>?</p>`,
    defaultYes: false
  });
  if (!confirmed) return false;
  const profiles = getProfileStore();
  const latest = profiles[profileId];
  if (!latest) return false;
  latest.slots = latest.slots.filter((slot) => slot.id !== slotId);
  await saveProfileStore(profiles);
  return true;
}

async function setSlotAnchor(profileId: string, slotId: string, anchorX: number, anchorY: number): Promise<boolean> {
  return setSlotProjectionPosition(profileId, slotId, { anchorX, anchorY });
}

async function setSlotProjectionPosition(profileId: string, slotId: string,
  position: Pick<ShipSlot, "anchorX" | "anchorY" | "labelPosition">): Promise<boolean> {
  if (!requireGM("move equipment links")) return false;
  const profiles = clone(getProfileStore());
  const slots = profiles[profileId]?.slots;
  const index = slots?.findIndex((slot) => slot.id === slotId) ?? -1;
  if (index < 0) return false;
  slots[index] = normalizeSlot({ ...slots[index], ...position });
  await saveProfileStore(profiles);
  return true;
}

async function clearSlotAnchor(profileId: string, slotId: string): Promise<boolean> {
  if (!requireGM("clear equipment links")) return false;
  const profiles = clone(getProfileStore());
  const slot = profiles[profileId]?.slots.find((candidate) => candidate.id === slotId);
  if (!slot) return false;
  delete slot.anchorX;
  delete slot.anchorY;
  delete slot.labelPosition;
  await saveProfileStore(profiles);
  return true;
}

function getSlotCompatibilitySummary(slot: ShipSlot): string {
  const rules: string[] = [];
  if (slot.requiredCategory) rules.push(`Category: ${slot.requiredCategory}`);
  if (slot.requiredTags.length) rules.push(`Tags: ${slot.requiredTags.join(", ")}`);
  return rules.join(" | ");
}

function getInstallEquipmentData(slot: ShipSlot, item: any): ShipEquipmentData {
  const current = getShipEquipmentData(item);
  if (current.enabled) return current;
  return normalizeShipEquipmentData({
    ...current,
    enabled: true,
    category: slot.requiredCategory || slot.category
  });
}

function validateItemForSlot(slot: ShipSlot, item: any, equipment = getInstallEquipmentData(slot, item)): { ok: boolean; reason?: string } {
  if (slot.requiredCategory && equipment.category.toLowerCase() !== slot.requiredCategory.toLowerCase()) {
    return { ok: false, reason: `That slot requires ${slot.requiredCategory} ship equipment.` };
  }

  const itemTags = new Set(equipment.tags.map((tag) => tag.toLowerCase()));
  const missingTags = slot.requiredTags.filter((tag) => !itemTags.has(tag.toLowerCase()));
  if (missingTags.length) {
    return { ok: false, reason: `That slot requires tag${missingTags.length === 1 ? "" : "s"}: ${missingTags.join(", ")}.` };
  }

  return { ok: true };
}

function isInstalledElsewhere(itemUuid: string, profileId: string, slotId: string): boolean {
  return getProfiles().some((profile) => profile.slots.some((slot) => slot.itemUuid === itemUuid
    && (profile.id !== profileId || slot.id !== slotId)));
}

function isCompendiumItem(item: any): boolean {
  return Boolean(item?.pack) || String(item?.uuid ?? "").startsWith("Compendium.");
}

/** Slots track power and damage on the Item itself, so every slot needs a world Item of its own. */
async function createSlotCopy(item: any, equipment: ShipEquipmentData, resetState: boolean): Promise<any> {
  const data = item.toObject();
  delete data._id;
  delete data.folder;
  if (data.system?.container) data.system.container = null;
  const copied = clone(equipment);
  if (resetState) {
    copied.durability.value = copied.durability.max;
    Object.assign(copied.activation, { lastActivatedAt: 0, combatId: "", combatRound: 0 });
  }
  data.flags = {
    ...data.flags,
    [MODULE_ID]: { ...data.flags?.[MODULE_ID], [FLAG_SHIP_EQUIPMENT]: normalizeShipEquipmentData(copied) }
  };
  const copy = await item.constructor.create(data);
  if (!copy) throw new Error("Foundry did not create the Item copy.");
  await rememberCategory(copied.category);
  return copy;
}

async function confirmEquipmentInstall(slot: ShipSlot, item: any, willConvert: boolean, replacing = false, copyNote = ""): Promise<boolean> {
  return confirmHoloDock({
    title: replacing ? "Replace Ship Equipment" : "Install Ship Equipment",
    content: `
      <section class="hd-install-confirm">
        <i class="fas fa-rocket"></i>
        <div>
          <p>${replacing
            ? `Replace the current equipment in <strong>${escapeHtml(slot.label)}</strong> with <strong>${escapeHtml(item?.name ?? "this item")}</strong>?`
            : `Install <strong>${escapeHtml(item?.name ?? "this item")}</strong> into <strong>${escapeHtml(slot.label)}</strong>?`}</p>
          ${willConvert ? `<p class="hd-muted">This item will be converted into HoloDock ship equipment so it can be tracked by the ship.</p>` : `<p class="hd-muted">This item is already HoloDock ship equipment and will be assigned to this slot.</p>`}
          ${copyNote ? `<p class="hd-muted">${escapeHtml(copyNote)}</p>` : ""}
        </div>
      </section>
    `,
    defaultYes: true
  }, {
    classes: ["holodock-window", "hd-dialog", "hd-install-dialog"],
    width: 440
  });
}

function canUserEquip(profile: ShipProfile | null): boolean {
  return game.user?.isGM === true || (profile?.permissions.allowPlayerEquip === true && profile.permissions.hiddenFromPlayers !== true);
}

function canUserActivate(profile: ShipProfile | null): boolean {
  return game.user?.isGM === true || (profile?.permissions.allowPlayerActivate === true && profile.permissions.hiddenFromPlayers !== true);
}

async function performEquipmentInstall(profileId: string, slotId: string, itemUuid: string, options: { openEditor?: boolean } = {}): Promise<{ ok: boolean; message: string }> {
  const item = await resolveItem(itemUuid);
  if (!item) {
    return { ok: false, message: "Drop a Foundry Item onto the equipment slot." };
  }
  const profiles = clone(getProfileStore());
  const profile = profiles[profileId];
  const slot = profile?.slots.find((candidate) => candidate.id === slotId);
  if (!profile || !slot) return { ok: false, message: "That ship slot could not be found." };
  if (!game.user?.isGM) {
    return { ok: false, message: "Players are not allowed to install equipment on this ship." };
  }
  const normalizedSlot = normalizeSlot(slot);
  const currentEquipment = getShipEquipmentData(item);
  const installEquipment = getInstallEquipmentData(normalizedSlot, item);
  const compatibility = validateItemForSlot(normalizedSlot, item, installEquipment);
  if (!compatibility.ok) {
    return { ok: false, message: compatibility.reason ?? "That item is not compatible with this ship slot." };
  }
  const isDuplicate = isInstalledElsewhere(item.uuid, profileId, slotId);
  let copy: any = null;
  const cancel = async (message: string) => {
    try {
      await copy?.delete?.();
    } catch (error) {
      console.warn(`${MODULE_TITLE} | Failed to remove an unused Item copy`, error);
    }
    return { ok: false, message };
  };
  try {
    if (isDuplicate || isCompendiumItem(item)) {
      copy = await createSlotCopy(item, installEquipment, isDuplicate);
    } else if (!currentEquipment.enabled) {
      const converted = await setShipEquipmentData(item, installEquipment);
      if (!converted?.enabled) return { ok: false, message: "That item could not be converted into ship equipment." };
    }
    const installed = copy ?? item;
    const latest = getProfileStore();
    const latestSlot = latest[profileId]?.slots.find((candidate) => candidate.id === slotId);
    if (!latestSlot || latestSlot.itemUuid !== slot.itemUuid) return cancel("The slot changed while installing equipment.");
    const currentCompatibility = validateItemForSlot(latestSlot, installed);
    if (!currentCompatibility.ok) return cancel(currentCompatibility.reason ?? "The slot restrictions changed.");
    latestSlot.itemUuid = installed.uuid;
    await saveProfileStore(latest);
    if (options.openEditor && !currentEquipment.enabled) window.setTimeout(() => openShipEquipmentDialog(installed), 50);
    return { ok: true, message: `${copy ? "A copy of " : ""}${item.name ?? "Item"} ${copy ? "was " : ""}installed in ${normalizedSlot.label}.` };
  } catch (error) {
    console.warn(`${MODULE_TITLE} | Failed to install ship equipment`, error);
    return cancel("That item could not be installed. Check the console for details.");
  }
}

function getPrimaryActiveGmId(): string {
  const users = game.users;
  const list = Array.isArray(users) ? users : Array.isArray(users?.contents) ? users.contents : Array.from(users ?? []);
  const activeGms = list
    .filter((user: any) => user?.active && user?.isGM)
    .sort((left: any, right: any) => String(left.id ?? "").localeCompare(String(right.id ?? "")));
  return String(activeGms[0]?.id ?? "");
}

function emitSocketMessage(message: HoloDockSocketMessage): void {
  game.socket?.emit?.(SOCKET_NAME, message);
}

function getUserName(userId: string | undefined): string {
  const users = game.users;
  const user = users?.get?.(userId) ?? users?.find?.((candidate: any) => candidate?.id === userId);
  return String(user?.name || "A player");
}

async function confirmGmEquipmentInstallRequest(message: HoloDockSocketMessage): Promise<boolean> {
  const profile = getProfile(String(message.profileId || ""));
  const slot = profile?.slots.find((candidate) => candidate.id === message.slotId);
  const item = await resolveItem(String(message.itemUuid || ""));
  if (!profile || !slot || !item) return false;
  return confirmHoloDock({
    title: "Player Ship Equipment Install",
    content: `
      <section class="hd-install-confirm">
        <i class="fa-solid fa-user-shield"></i>
        <div>
          <p><strong>${escapeHtml(getUserName(message.userId))}</strong> wants to install <strong>${escapeHtml(item.name ?? "this item")}</strong>.</p>
          <p class="hd-muted">Ship: ${escapeHtml(profile.name)} | Slot: ${escapeHtml(slot.label)}</p>
          <p class="hd-muted">Approving will convert the item to HoloDock ship equipment if needed and place it in the empty slot.</p>
        </div>
      </section>
    `,
    defaultYes: true
  }, {
    classes: ["holodock-window", "hd-dialog", "hd-install-dialog"],
    width: 480
  });
}

async function requestGmEquipmentInstall(profileId: string, slotId: string, itemUuid: string): Promise<boolean> {
  const requestId = createId("equip");
  const profile = getProfile(profileId);
  const slot = profile?.slots.find((candidate) => candidate.id === slotId);
  const item = await resolveItem(itemUuid);
  if (!profile || !slot || !item) {
    ui.notifications?.warn?.("That ship equipment request could not be prepared.");
    return false;
  }
  if (!areChatCardsEnabled()) {
    emitSocketMessage({
      action: "equipItem",
      requestId,
      userId: game.user?.id,
      profileId,
      slotId,
      itemUuid
    });
    ui.notifications?.info?.("HoloDock sent the install request to the GM.");
    return true;
  }
  const message = await createHoloDockChatMessage(`
      <article class="hd-chat-card hd-install-request-card" data-hd-install-request="${escapeHtml(requestId)}" data-hd-profile-id="${escapeHtml(profileId)}" data-hd-slot-id="${escapeHtml(slotId)}" data-hd-item-uuid="${escapeHtml(itemUuid)}" data-hd-user-id="${escapeHtml(game.user?.id ?? "")}">
        <header>
          <img src="${escapeHtml(item.img || "icons/svg/item-bag.svg")}" alt="">
          <div>
            <p class="hd-kicker">HoloDock Install Request</p>
            <h3>${escapeHtml(item.name ?? "Ship Equipment")}</h3>
          </div>
        </header>
        <dl>
          <div><dt>Player</dt><dd>${escapeHtml(game.user?.name ?? "Player")}</dd></div>
          <div><dt>Ship</dt><dd>${escapeHtml(profile.name)}</dd></div>
          <div><dt>Slot</dt><dd>${escapeHtml(slot.label)}</dd></div>
        </dl>
        <p>A player wants to install this item as HoloDock ship equipment.</p>
        <footer class="hd-chat-actions">
          <button type="button" data-hd-install-approve="${escapeHtml(requestId)}"><i class="fa-solid fa-check"></i> Approve</button>
          <button type="button" data-hd-install-reject="${escapeHtml(requestId)}"><i class="fa-solid fa-xmark"></i> Reject</button>
        </footer>
      </article>
    `,
    {
      [MODULE_ID]: {
        installRequest: {
          requestId,
          userId: game.user?.id,
          profileId,
          slotId,
          itemUuid,
          status: "pending"
        }
      }
    }
  );
  if (!message) return false;
  ui.notifications?.info?.("HoloDock posted the install request to chat.");
  return true;
}

function canApproveInstallRequest(request: HoloDockSocketMessage): boolean {
  const profile = getProfile(String(request.profileId || ""));
  const slot = profile?.slots.find((candidate) => candidate.id === request.slotId);
  return Boolean(game.users?.get?.(request.userId) && profile?.permissions.allowPlayerEquip
    && !profile.permissions.hiddenFromPlayers && slot && !slot.itemUuid);
}

async function approveInstallRequest(request: HoloDockSocketMessage): Promise<{ ok: boolean; message: string }> {
  if (!canApproveInstallRequest(request)) {
    return { ok: false, message: "This ship or equipment slot no longer accepts player installations." };
  }
  return performEquipmentInstall(String(request.profileId), String(request.slotId), String(request.itemUuid), {
    openEditor: false
  });
}

function registerSocketHandlers(): void {
  const handledActivations = new Set<string>();
  game.socket?.on?.(SOCKET_NAME, async (message: HoloDockSocketMessage) => {
    if (!message || typeof message !== "object") return;
    if (message.action === "activationConsequencesResult") {
      if (message.userId && message.userId !== game.user?.id) return;
      const resolver = activationSaveRequests.get(String(message.requestId || ""));
      if (!resolver) return;
      activationSaveRequests.delete(String(message.requestId || ""));
      resolver(message.ok === true);
      refreshOpenApp();
      return;
    }
    if (message.action === "saveActivationConsequences") {
      if (!game.user?.isGM || game.user.id !== getPrimaryActiveGmId()) return;
      const allowed = () => {
        const profile = getProfile(String(message.profileId || ""));
        const slot = profile?.slots.find((candidate) => candidate.id === message.slotId);
        return !!message.requestId && !!game.users?.get?.(message.userId)?.active && !!message.itemUuid
          && profile?.permissions.allowPlayerActivate === true && !profile.permissions.hiddenFromPlayers
          && slot?.itemUuid === message.itemUuid;
      };
      if (!allowed()) {
        emitSocketMessage({
          action: "activationConsequencesResult",
          requestId: message.requestId,
          userId: message.userId,
          ok: false,
          message: "Players are not allowed to activate systems on this ship."
        });
        return;
      }
      const key = `${message.userId}/${message.requestId}`;
      if (handledActivations.has(key)) return;
      handledActivations.add(key);
      window.setTimeout(() => handledActivations.delete(key), 30_000);
      const item = await resolveItem(String(message.itemUuid || ""));
      let ok = false;
      if (item) {
        try {
          ok = await commitActivation(item, allowed);
        } catch (error) {
          console.warn(`${MODULE_TITLE} | Failed to save activation consequences`, error);
        }
      }
      emitSocketMessage({
        action: "activationConsequencesResult",
        requestId: message.requestId,
        userId: message.userId,
        ok,
        message: ok ? "Ship equipment activation saved." : "Ship equipment activation could not be saved."
      });
      return;
    }
    if (message.action === "equipItemResult") {
      if (message.userId && message.userId !== game.user?.id) return;
      if (message.ok) ui.notifications?.info?.(message.message ?? "Ship equipment installed.");
      else ui.notifications?.warn?.(message.message ?? "Ship equipment could not be installed.");
      refreshOpenApp();
      return;
    }
    if (message.action !== "equipItem") return;
    if (!game.user?.isGM || game.user.id !== getPrimaryActiveGmId()) return;
    if (!canApproveInstallRequest(message)) {
      emitSocketMessage({
        action: "equipItemResult",
        requestId: message.requestId,
        userId: message.userId,
        ok: false,
        message: "Players are not allowed to install equipment on this ship."
      });
      return;
    }
    const approved = await confirmGmEquipmentInstallRequest(message);
    if (!approved) {
      emitSocketMessage({
        action: "equipItemResult",
        requestId: message.requestId,
        userId: message.userId,
        ok: false,
        message: "The GM rejected the ship equipment install request."
      });
      return;
    }
    const result = await approveInstallRequest(message);
    emitSocketMessage({
      action: "equipItemResult",
      requestId: message.requestId,
      userId: message.userId,
      ok: result.ok,
      message: result.message
    });
  });
}

function getChatMessageFromRender(app: any, html: any = null): any | null {
  const candidates = [app?.document, app?.message, app?.object, app];
  for (const candidate of candidates) {
    if (candidate?.getFlag && candidate?.setFlag) return candidate;
  }
  return null;
}

async function resolveInstallRequestFromChat(message: any, card: HTMLElement): Promise<any | null> {
  const flag = message?.getFlag?.(MODULE_ID, "installRequest") ?? {};
  const request = {
    requestId: String(flag.requestId || card.dataset.hdInstallRequest || ""),
    userId: String(flag.userId || card.dataset.hdUserId || ""),
    profileId: String(flag.profileId || card.dataset.hdProfileId || ""),
    slotId: String(flag.slotId || card.dataset.hdSlotId || ""),
    itemUuid: String(flag.itemUuid || card.dataset.hdItemUuid || ""),
    status: String(flag.status || "pending")
  };
  return request.requestId && request.profileId && request.slotId && request.itemUuid ? request : null;
}

async function updateInstallRequestChatCard(message: any, status: "approved" | "rejected", resultMessage: string): Promise<void> {
  const current = message?.getFlag?.(MODULE_ID, "installRequest") ?? {};
  await message?.setFlag?.(MODULE_ID, "installRequest", { ...current, status, resultMessage });
  const content = String(message?.content || "");
  const statusHtml = `<p class="hd-install-request-status ${status === "approved" ? "is-approved" : "is-rejected"}">${escapeHtml(resultMessage)}</p>`;
  const nextContent = content.replace(/<footer class="hd-chat-actions">[\s\S]*?<\/footer>/, statusHtml);
  if (nextContent !== content) await message?.update?.({ content: nextContent });
}

function activateInstallRequestChatCard(app: any, html: any = null): void {
  const root = getElement(null, html);
  const message = getChatMessageFromRender(app, html);
  if (!root || !message) return;
  root.querySelectorAll<HTMLElement>("[data-hd-install-request]").forEach((card) => {
    const bind = (selector: string, handler: (request: any) => Promise<void>) => {
      card.querySelector<HTMLElement>(selector)?.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!game.user?.isGM) {
          ui.notifications?.warn?.("Only the GM can answer ship equipment install requests.");
          return;
        }
        const request = await resolveInstallRequestFromChat(message, card);
        if (!request || request.status !== "pending") return;
        await handler(request);
      });
    };
    bind("[data-hd-install-approve]", async (request) => {
      const result = await approveInstallRequest(request);
      await updateInstallRequestChatCard(message, result.ok ? "approved" : "rejected", result.message);
      if (result.ok) ui.notifications?.info?.(result.message);
      else ui.notifications?.warn?.(result.message);
    });
    bind("[data-hd-install-reject]", async () => {
      await updateInstallRequestChatCard(message, "rejected", "The GM rejected the ship equipment install request.");
      ui.notifications?.info?.("Ship equipment install request rejected.");
    });
  });
}

async function equipItem(profileId: string, slotId: string, itemUuid: string): Promise<boolean> {
  const profileForPermission = getProfile(profileId);
  if (!canUserEquip(profileForPermission)) {
    ui.notifications?.warn?.("Players are not allowed to install equipment on this ship.");
    return false;
  }
  const item = await resolveItem(itemUuid);
  if (!item) {
    ui.notifications?.warn?.("Drop a Foundry Item onto the equipment slot.");
    return false;
  }
  const slot = profileForPermission?.slots.find((candidate) => candidate.id === slotId);
  if (!slot) return false;
  if (!game.user?.isGM && slot.itemUuid) {
    ui.notifications?.warn?.(hdT("Players can install equipment into empty slots"));
    return false;
  }
  const isReplacing = Boolean(slot.itemUuid);
  const currentEquipment = getShipEquipmentData(item);
  const installEquipment = getInstallEquipmentData(normalizeSlot(slot), item);
  const compatibility = validateItemForSlot(normalizeSlot(slot), item, installEquipment);
  if (!compatibility.ok) {
    ui.notifications?.warn?.(compatibility.reason ?? "That item is not compatible with this ship slot.");
    return false;
  }
  const copyNote = isInstalledElsewhere(item.uuid, profileId, slotId)
    ? "This item is already installed in another slot, so HoloDock will create a separate copy with its own power and damage."
    : isCompendiumItem(item) ? "HoloDock will create a world copy of this compendium item." : "";
  const confirmed = await confirmEquipmentInstall(normalizeSlot(slot), item, !currentEquipment.enabled, isReplacing, copyNote);
  if (!confirmed) return false;
  if (!game.user?.isGM) return requestGmEquipmentInstall(profileId, slotId, itemUuid);
  const result = await performEquipmentInstall(profileId, slotId, itemUuid, { openEditor: true });
  if (result.ok) ui.notifications?.info?.(result.message);
  else ui.notifications?.warn?.(result.message);
  return result.ok;
}

async function unequipItem(profileId: string, slotId: string): Promise<boolean> {
  if (!requireGM("remove equipped items")) return false;
  const profiles = clone(getProfileStore());
  const slot = profiles[profileId]?.slots.find((candidate) => candidate.id === slotId);
  if (!slot) return false;
  delete slot.itemUuid;
  await saveProfileStore(profiles);
  return true;
}

async function resolveItem(uuid: string): Promise<any | null> {
  const cleaned = String(uuid || "").trim();
  const resolveUuid = (globalThis as any).fromUuid;
  if (!cleaned || typeof resolveUuid !== "function") return null;
  const cached = itemResolveCache.get(cleaned);
  if (cached) return cached;

  const pending = (async () => {
    try {
      const document = await resolveUuid(cleaned);
      if (document?.documentName === "Item") return document;
      if (document?.constructor?.name === "Item") return document;
      return null;
    } catch (error) {
      console.warn(`${MODULE_ID} | Failed to resolve item UUID "${cleaned}".`, error);
      return null;
    }
  })();
  itemResolveCache.set(cleaned, pending);
  const item = await pending;
  if (!item) itemResolveCache.delete(cleaned);
  return item;
}

function getDragData(event: DragEvent): any {
  try {
    const textEditor = (globalThis as any).TextEditor ?? foundry?.applications?.ux?.TextEditor;
    if (textEditor?.getDragEventData) return textEditor.getDragEventData(event);
  } catch {
    // Fall back to direct JSON parsing below.
  }

  try {
    return JSON.parse(event.dataTransfer?.getData("text/plain") || "{}");
  } catch {
    return {};
  }
}

function extractItemDescription(item: any): string {
  const description = item?.system?.description?.value
    ?? item?.system?.description
    ?? item?.description
    ?? "";
  if (typeof description === "string") return description.trim();
  if (description?.value) return String(description.value).trim();
  return "";
}

function getShipEquipmentStatus(equipment: ShipEquipmentData): string {
  if (!equipment.enabled) return "";
  const parts = [`Ship Equipment: ${equipment.category}`];
  if (equipment.durability.enabled && equipment.durability.max > 0) {
    parts.push(`Durability ${equipment.durability.value}/${equipment.durability.max}`);
  }
  if (equipment.power.enabled && equipment.power.draw > 0) {
    parts.push(`Power ${equipment.power.allocated}/${equipment.power.draw} ${equipment.power.online ? "online" : "offline"}`);
  }
  return parts.join(" | ");
}

function prepareShipEquipmentData(equipment: ShipEquipmentData): any {
  const durability = equipment.durability;
  const { isBroken, isCritical, isDamaged, isWorn, value, max, percent } = getDurabilityState(equipment);
  const isOffline = equipment.power.enabled && !equipment.power.online;
  const isNoPower = equipment.power.enabled && equipment.power.online && equipment.power.draw > 0 && equipment.power.allocated <= 0;
  const isUnderpowered = equipment.power.enabled && equipment.power.online && !isNoPower && equipment.power.allocated < equipment.power.draw;
  const { remaining: cooldownRemaining, readyAt: cooldownReadyAt } = getCooldownState(equipment.activation);
  const isCoolingDown = equipment.activation.enabled && cooldownRemaining > 0;
  const noDurability = equipment.activation.durabilityCost > 0 && durability.enabled && value <= 0;
  const isBlocked = isOffline || isNoPower || isUnderpowered || (equipment.activation.blockWhenBroken && isBroken) || noDurability || isCoolingDown;
  return {
    ...equipment,
    tagsText: equipment.tags.join(", "),
    hasTags: equipment.tags.length > 0,
    durability: {
      ...durability,
      value,
      max,
      state: isBroken ? "Broken" : isCritical ? "Critical" : isDamaged ? "Damaged" : "Operational",
      isBroken,
      isCritical,
      isDamaged,
      isWorn,
      percent: Math.round(percent),
      canRepair: max > 0 && value < max,
      statusClass: isBroken || isCritical ? "hd-metric-danger" : isDamaged ? "hd-metric-warning" : "hd-metric-ready"
    },
    power: {
      ...equipment.power,
      state: equipment.power.online ? (isNoPower ? "No Power" : isUnderpowered ? "Low Power" : "Online") : "Offline",
      allocationText: `${equipment.power.allocated} / ${equipment.power.draw}`,
      sliderMax: Math.max(1, equipment.power.draw, equipment.power.allocated),
      hasExcess: equipment.power.allocated > equipment.power.draw,
      excess: Math.max(0, equipment.power.allocated - equipment.power.draw),
      statusClass: isOffline ? "hd-metric-offline" : isUnderpowered || isNoPower ? "hd-metric-warning" : "hd-metric-ready",
      cannotGoOnline: isBroken || (equipment.power.draw > 0 && equipment.power.allocated <= 0),
      isOffline,
      isNoPower,
      isUnderpowered
    },
    activation: {
      ...equipment.activation,
      isBlocked,
      isCoolingDown,
      cooldownRemaining,
      cooldownReadyAt,
      blockedReason: isOffline
        ? "Equipment offline"
        : isNoPower
          ? "No power allocated"
          : isUnderpowered
            ? "Low allocated power"
            : equipment.activation.blockWhenBroken && isBroken
              ? "Equipment broken"
              : noDurability ? "No durability left to spend" : "",
    }
  };
}

function getShipPowerBudget(profile: Pick<ShipProfile, "powerCapacity"> & { slots: any[] }): ShipPowerBudget {
  const capacity = normalizePowerUnits(profile.powerCapacity);
  const used = profile.slots.reduce((total, slot) => {
    const power = slot?.item?.equipment?.power;
    if (!power?.enabled || power.online === false) return total;
    return total + normalizePowerUnits(power.allocated, normalizePowerUnits(power.draw));
  }, 0);
  const remaining = capacity > 0 ? capacity - used : 0;
  const overage = capacity > 0 ? Math.max(0, used - capacity) : 0;
  const hasCapacity = capacity > 0;
  const isOverBudget = hasCapacity && used > capacity;
  return {
    capacity,
    used,
    remaining,
    overage,
    hasCapacity,
    isOverBudget,
    summary: hasCapacity ? `${used} / ${capacity}` : `${used} draw`
  };
}

function findStatsByLabels(stats: ShipStat[], labels: string[]): ShipStat[] {
  const normalizedLabels = labels.map((label) => label.toLowerCase());
  return stats.filter((stat) => normalizedLabels.some((label) => stat.label.toLowerCase().includes(label)));
}

function findStatByLabels(stats: ShipStat[], labels: string[]): ShipStat | null {
  return findStatsByLabels(stats, labels)[0] ?? null;
}

function prepareNamedStat(stats: ShipStat[], label: string, labels: string[], fallback = "Unset", editLabel = label): any {
  const stat = findStatByLabels(stats, labels);
  const hasValue = Boolean(stat?.value?.trim());
  const key = editLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    key,
    label,
    value: stat?.value || hdT(fallback),
    inputValue: stat?.value || "",
    note: stat?.note || "",
    stat,
    statId: stat?.id || "",
    editLabel: stat?.label || editLabel,
    hasValue
  };
}

function prepareStatVital(stats: ShipStat[], fallbackLabel: string, page: string, icon: string): any {
  const stat = stats[0] ?? null;
  const hasValue = Boolean(stat?.value?.trim());
  return {
    key: page,
    label: fallbackLabel,
    value: stat?.value || hdT("Unset"),
    inputValue: stat?.value || "",
    note: stat?.note || (stat ? stat.label : "Add ship statistic"),
    icon,
    page,
    stat,
    statId: stat?.id || "",
    editLabel: stat?.label || fallbackLabel,
    hasValue
  };
}

function prepareSpeedProfile(stats: ShipStat[]): any {
  const speedStat = stats.find((stat) => /^(current )?speed$/i.test(stat.label))
    ?? stats.find((stat) => /speed/i.test(stat.label) && !/cruise|max|top/i.test(stat.label))
    ?? null;
  return {
    ...prepareStatVital(speedStat ? [speedStat] : [], "Speed", "speed", "fa-gauge-high"),
    metrics: [
      prepareNamedStat(stats, "Cruise", ["cruise"], "Unset", "Cruise Speed"),
      prepareNamedStat(stats, "Maximum", ["max speed", "maximum speed", "top speed", "maximum"], "Unset", "Maximum Speed"),
      prepareNamedStat(stats, "Thrust", ["thrust", "acceleration"])
    ]
  };
}

function prepareCapacityProfile(stats: ShipStat[]): any {
  const capacityStat = stats.find((stat) => /^(capacity|occupancy)$/i.test(stat.label))
    ?? findStatByLabels(stats, ["capacity", "occupancy"]);
  return {
    ...prepareStatVital(capacityStat ? [capacityStat] : [], "Capacity", "capacity", "fa-users"),
    metrics: [
      prepareNamedStat(stats, "Crew", ["crew"]),
      prepareNamedStat(stats, "Berths", ["berth"]),
      prepareNamedStat(stats, "Cargo", ["cargo", "hold"]),
      prepareNamedStat(stats, "Life Support", ["life support", "life-support"])
    ]
  };
}

function getShipCondition(profile: {
  power: ShipPowerBudget;
  systems: any[];
  brokenSystems: number;
  damagedSystems: number;
  offlineSystems: number;
  underpoweredSystems: number;
}): any {
  if (profile.brokenSystems > 0 || (profile.power.isOverBudget && profile.underpoweredSystems > 0)) {
    return {
      level: "critical",
      label: "Critical",
      note: profile.brokenSystems > 0 ? `${profile.brokenSystems} broken system${profile.brokenSystems === 1 ? "" : "s"}` : "Power grid failing",
      icon: "fa-triangle-exclamation"
    };
  }
  if (profile.damagedSystems > 0 || profile.underpoweredSystems > 0 || profile.power.isOverBudget) {
    const issueCount = profile.damagedSystems + profile.underpoweredSystems + (profile.power.isOverBudget ? 1 : 0);
    return {
      level: "compromised",
      label: "Compromised",
      note: `${issueCount} active issue${issueCount === 1 ? "" : "s"}`,
      icon: "fa-shield-halved"
    };
  }
  if (!profile.systems.length || !profile.power.hasCapacity || profile.offlineSystems > 0) {
    return {
      level: "strained",
      label: profile.offlineSystems ? "Standby" : "Untracked",
      note: profile.offlineSystems ? `${profile.offlineSystems} offline` : !profile.systems.length ? "No tracked equipment" : "Reactor capacity untracked",
      icon: "fa-gauge-simple-low"
    };
  }
  return {
    level: "nominal",
    label: "Nominal",
    note: "All tracked systems ready",
    icon: "fa-circle-check"
  };
}

function getShipDashboard(profile: { slots: any[]; power: ShipPowerBudget; stats: ShipStat[] }): any {
  const systems = profile.slots.filter((slot) => slot.item?.equipment?.enabled);
  const brokenSystems = systems.filter((slot) => slot.item.equipment.durability.isBroken).length;
  const damagedSystems = systems.filter((slot) => slot.item.equipment.durability.isDamaged).length;
  const criticalSystems = systems.filter((slot) => slot.item.equipment.durability.isCritical).length;
  const tracked = systems.filter((slot) => slot.item.equipment.durability.enabled && slot.item.equipment.durability.max > 0);
  const integrityPercent = tracked.length
    ? Math.round(tracked.reduce((total, slot) => total + slot.item.equipment.durability.percent, 0) / tracked.length)
    : null;
  const powered = systems.filter((slot) => slot.item.equipment.power.enabled);
  const offlineSystems = powered.filter((slot) => slot.item.equipment.power.isOffline).length;
  const underpoweredSystems = powered.filter((slot) => {
    const { draw, allocated, isOffline } = slot.item.equipment.power;
    return allocated < draw && (!isOffline || allocated === 0);
  }).length;
  const condition = getShipCondition({ power: profile.power, systems, brokenSystems, damagedSystems, offlineSystems, underpoweredSystems });
  const alerts = profile.slots
    .filter((slot) => slot.issues?.length)
    .sort((left, right) => right.issuePriority - left.issuePriority);
  return {
    condition,
    alerts,
    onlineSystems: powered.length - offlineSystems,
    hasOfflineSystems: offlineSystems > 0 || underpoweredSystems > 0,
    poweredSystems: powered.length,
    brokenSystems,
    damagedSystems,
    criticalSystems,
    integrityPercent,
    hasIntegrity: integrityPercent !== null,
    speed: prepareSpeedProfile(profile.stats),
    capacity: prepareCapacityProfile(profile.stats)
  };
}

function prepareEquipmentCategories(slots: any[]): any[] {
  const grouped = new Map<string, any[]>();
  for (const slot of slots) {
    const category = String(slot.category || "Unassigned");
    if (!grouped.has(category)) grouped.set(category, []);
    grouped.get(category)?.push(slot);
  }
  return Array.from(grouped.entries()).map(([category, entries]) => ({
    category,
    categoryStyle: getEquipmentCategoryStyle(category),
    multiple: entries.length > 1,
    count: entries.length,
    equippedCount: entries.filter((slot) => slot.itemUuid).length,
    slots: entries
  }));
}

function getSelectedEquipmentSlot(slots: any[]): any | null {
  return slots.find((slot) => slot.id === selectedEquipmentSlotId && slot.item) ?? null;
}

/**
 * Reactor orb geometry (120x120 viewBox, core radius 46 around 60,60): the core glows at full output and a
 * hatched "drawn" layer rises from the bottom to the share of output currently in use, topped by a wave.
 */
function prepareReactorOrb(power: ShipPowerBudget): any {
  const fraction = power.hasCapacity ? Math.min(1, power.used / power.capacity) : 0;
  const top = 14 + 92 * (1 - fraction);
  const crests = Array.from({ length: 20 }, () => "t 10 0").join(" ");
  const wave = `M -40 ${top.toFixed(2)} q 5 -2.6 10 0 ${crests}`;
  return {
    hasDraw: power.hasCapacity && power.used > 0,
    drawPercent: Math.round(fraction * 100),
    loadPercent: power.hasCapacity ? Math.round((100 * power.used) / power.capacity) : 0,
    waveLine: wave,
    waveFill: `${wave} V 120 H -40 Z`
  };
}

function preparePowerGrid(slots: any[], power: ShipPowerBudget): any {
  const powered = slots.filter((slot) => slot.item?.equipment?.enabled && slot.item.equipment.power.enabled);
  const visible = Math.min(12, powered.length);
  const online = powered.filter((slot) => slot.item.equipment.power.online).length;
  const allocated = powered.reduce((sum, slot) => sum + slot.item.equipment.power.allocated, 0);
  return {
    allocated,
    orb: prepareReactorOrb(power),
    // Power reserved by systems that are switched off: it only counts once they come back online.
    reserved: Math.max(0, allocated - power.used),
    free: power.hasCapacity ? Math.max(0, power.capacity - power.used) : 0,
    bus: powered
      .filter((slot) => slot.item.equipment.power.online && slot.item.equipment.power.allocated > 0)
      .map((slot) => ({
        id: slot.id,
        name: slot.item.name,
        allocated: slot.item.equipment.power.allocated,
        categoryKey: slot.categoryStyle?.key ?? getEquipmentCategoryStyle(slot.category).key,
        pinStateClass: slot.pinStateClass
      })),
    percent: power.hasCapacity ? Math.min(100, 100 * power.used / power.capacity) : 0,
    segments: Array.from({ length: visible }, (_, index) => {
      return { fill: Math.round(Math.max(0, Math.min(1, online * visible / powered.length - index)) * 100) };
    }),
    groups: prepareEquipmentCategories(powered).map((group) => ({
      ...group,
      draw: getShipPowerBudget({ powerCapacity: 0, slots: group.slots }).used
    }))
  };
}

async function prepareSlotForRender(slot: ShipSlot): Promise<any> {
  const hasAnchor = Number.isFinite(slot.anchorX) && Number.isFinite(slot.anchorY);
  const compatibilitySummary = getSlotCompatibilitySummary(slot);
  const preparedSlot = {
    ...slot,
    hasAnchor,
    locationLabel: slot.label === slot.category ? slot.category : [slot.category, slot.label].join(" · "),
    compatibilitySummary,
    hasCompatibilityRules: Boolean(compatibilitySummary)
  };
  if (!slot.itemUuid) return { ...preparedSlot, item: null };
  const item = await resolveItem(slot.itemUuid);
  if (!item) {
    return {
      ...preparedSlot,
      issues: [{ label: "Item unavailable", tone: "warning" }],
      issuePriority: 2,
      pinStateClass: "is-unavailable",
      stateSummary: hdT("Item unavailable"),
      item: {
        name: "Missing Item",
        img: "icons/svg/hazard.svg",
        status: "Stored UUID no longer resolves",
        missing: true
      }
    };
  }

  const equipment = getShipEquipmentData(item);
  const preparedEquipment = prepareShipEquipmentData(equipment);
  const { activation, durability, power } = preparedEquipment;
  const issues: { label: string; tone: string }[] = [];
  if (preparedEquipment.enabled) {
    if (durability.isBroken) issues.push({ label: "Broken", tone: "critical" });
    if (power.enabled && power.draw > 0 && power.allocated === 0) issues.push({ label: "No power allocated", tone: "warning" });
    if (power.isUnderpowered) issues.push({ label: "Underpowered", tone: "warning" });
    if (durability.isCritical) issues.push({ label: "Critical", tone: "critical" });
    else if (durability.isDamaged) issues.push({ label: "Damaged", tone: "damage" });
    if (power.isOffline) issues.push({ label: "Offline", tone: "muted" });
  }
  const hasPowerWarning = issues.some((issue) => issue.tone === "warning");
  const pinState = durability.isBroken ? "is-broken"
    : durability.isCritical ? "is-critical"
    : hasPowerWarning ? "is-underpowered"
    : durability.isDamaged ? "is-damaged"
    : power.isOffline ? "is-offline"
    : activation.isCoolingDown ? "is-cooling"
    : preparedEquipment.enabled ? "is-online" : "is-untagged";
  const statusNames = issues.map((issue) => hdT(issue.label));
  if (activation.isCoolingDown) statusNames.push(hdT("Cooling down"));
  const stateSummary = statusNames.join(" · ") || hdT(preparedEquipment.enabled ? "Operational" : "Unconfigured");

  return {
    ...preparedSlot,
    item: {
      name: item.name ?? "Unnamed Item",
      img: item.img || "icons/svg/item-bag.svg",
      description: extractItemDescription(item),
      uuid: item.uuid,
      equipment: preparedEquipment
    },
    issues,
    issuePriority: durability.isBroken ? 5 : durability.isCritical ? 4 : hasPowerWarning ? 3 : durability.isDamaged ? 2 : power.isOffline ? 1 : 0,
    stateSummary,
    primaryState: statusNames[0] ?? stateSummary,
    pinStateClass: pinState
  };
}

async function getRenderContext(): Promise<any> {
  const selectedProfile = getSelectedProfile();
  let preparedProfile: any = null;
  const isGM = game.user?.isGM === true;
  const isEditing = isEditMode();
  let canEquip = isGM;
  let canActivateSystems = isGM;
  if (selectedProfile) {
    canEquip = canUserEquip(selectedProfile);
    canActivateSystems = canUserActivate(selectedProfile);
    const slots = await Promise.all(selectedProfile.slots.map(prepareSlotForRender));
    const power = getShipPowerBudget({ ...selectedProfile, slots });
    const dashboard = getShipDashboard({ slots, power, stats: selectedProfile.stats });
    const featuredStatIds = new Set([
      dashboard.speed.stat?.id,
      dashboard.capacity.stat?.id,
      ...dashboard.speed.metrics.map((metric: any) => metric.stat?.id),
      ...dashboard.capacity.metrics.map((metric: any) => metric.stat?.id)
    ].filter(Boolean));
    const selectedSlot = getSelectedEquipmentSlot(slots);
    const visualSlots = slots.map((slot) => ({
      ...slot,
      categoryStyle: getEquipmentCategoryStyle(slot.category),
      projectionLabel: slot.item?.name ?? slot.label,
      showAnchor: slot.hasAnchor && (slot.item || isEditing),
      stateSummary: slot.stateSummary ?? hdT("Empty slot"),
      primaryState: slot.primaryState ?? slot.stateSummary ?? hdT("Empty slot"),
      pinStateClass: slot.pinStateClass ?? "is-empty",
      isSelectedEquipment: Boolean(selectedSlot && slot.id === selectedSlot.id)
    }));
    const additionalStats = selectedProfile.stats.filter((stat) => !featuredStatIds.has(stat.id)
      // The gauge replaces the descriptive Fuel statistic that new ships start with.
      && !(selectedProfile.fuel.enabled && stat.label.trim().toLowerCase() === "fuel"));
    preparedProfile = {
      ...selectedProfile,
      isActiveShip: getActiveShip()?.id === selectedProfile.id,
      fuelGauge: selectedProfile.fuel.enabled ? prepareFuel(selectedProfile.fuel) : null,
      slots: visualSlots,
      power,
      dashboard,
      installedSlots: visualSlots.filter((slot) => slot.item),
      integritySlots: visualSlots.filter((slot) => slot.item?.equipment?.enabled && slot.item.equipment.durability.enabled)
        .sort((left, right) => right.issuePriority - left.issuePriority),
      telemetry: [dashboard.speed, dashboard.capacity].map((stat) => {
        const detail = stat.metrics.find((metric: any) => metric.hasValue);
        const metrics = stat.metrics.map((metric: any) => ({ ...metric, visible: isEditing || metric.hasValue }));
        const showPrimary = isEditing || stat.hasValue;
        return {
          ...stat,
          displayValue: stat.hasValue || !detail ? stat.value : `${hdT(detail.label)} ${detail.value}`,
          isUnset: !stat.hasValue && !detail,
          visible: isGM || stat.hasValue || Boolean(detail),
          showPrimary,
          hasVisibleFields: showPrimary || metrics.some((metric: any) => metric.visible),
          metrics
        };
      }),
      hasAlerts: power.isOverBudget || dashboard.alerts.length > 0,
      noticeCount: dashboard.alerts.length + Number(power.isOverBudget),
      noticeLabel: dashboard.alerts.length + Number(power.isOverBudget) === 1 ? "System notice" : "System notices",
      urgentAlert: dashboard.alerts.find((slot) => slot.issuePriority >= 2),
      additionalStats,
      showStatistics: additionalStats.length > 0 || isEditing,
      poweredSlots: visualSlots.filter((slot) => slot.item?.equipment?.enabled && slot.item.equipment.power.enabled),
      engineeringSystems: visualSlots
        .filter((slot) => slot.item && (slot.item.missing || slot.item.equipment?.enabled))
        .sort((left, right) => (right.issuePriority ?? 0) - (left.issuePriority ?? 0)),
      statPreview: additionalStats.filter((stat) => stat.value).slice(0, 2),
      equipmentCategories: prepareEquipmentCategories(visualSlots),
      selectedEquipmentSlot: visualSlots.find((slot) => slot.isSelectedEquipment),
      powerGrid: preparePowerGrid(visualSlots, power)
    };
  }
  return {
    canEdit: isGM,
    isEditing,
    canConfigure: isGM && (isEditing || selectedPage === "loadout"),
    canEquip,
    canActivateSystems,
    selectedProfile: preparedProfile,
    pages: HOLODOCK_PAGES.map((page) => ({ ...page, isActive: page.id === selectedPage })),
    modes: ENGINEERING_MODES.map((mode) => ({ ...mode, isActive: mode.id === engineeringMode })),
    isOverview: selectedPage === "overview",
    isEngineering: selectedPage === "engineering",
    isLoadout: selectedPage === "loadout",
    compactLoadout: game.user?.getFlag?.(MODULE_ID, "compactLoadout") === true,
    showPower: engineeringMode === "power",
    showIntegrity: engineeringMode === "integrity"
  };
}

function hdT(label: string): string {
  const key = `HOLODOCK.${String(label).match(/[a-z0-9]+/gi)?.join("_").toLowerCase() ?? ""}`;
  return game.i18n?.has?.(key) ? game.i18n.localize(key) : String(label);
}

/** Edit mode is a GM's per-user preference: play mode shows verbs and pips, edit mode adds setup controls. */
function isEditMode(): boolean {
  return game.user?.isGM === true && game.user?.getFlag?.(MODULE_ID, "editMode") === true;
}

function prefersReducedMotion(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getElement(app: any, html: any = null): HTMLElement | null {
  const root = html?.[0] ?? html ?? app?.element?.[0] ?? app?.element;
  return root instanceof HTMLElement ? root : null;
}

function refreshOpenApp(): void {
  if (holodockApp?.rendered) holodockApp.requestRender();
}

function getFormValues(html: any): Record<string, string> {
  const root = html?.[0] ?? html;
  const form = root?.querySelector?.("form") ?? root?.closest?.("form");
  return Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
}

function getSlotFormValues(html: any): Partial<ShipSlot> {
  const root = html?.[0] ?? html;
  const form = root?.querySelector?.("form") ?? root?.closest?.("form");
  const formData = new FormData(form);
  const category = String(formData.get("category") || "");
  return {
    id: String(formData.get("id") || ""),
    label: String(formData.get("label") || category),
    category,
    description: String(formData.get("description") || ""),
    requiredCategory: String(formData.get("requiredCategory") || ""),
    requiredTags: normalizeTags(formData.get("requiredTags"))
  };
}

function getPermissionFormValues(html: any): Partial<ShipPermissions> {
  const root = html?.[0] ?? html;
  const form = root?.querySelector?.("form") ?? root?.closest?.("form");
  const formData = new FormData(form);
  return {
    hiddenFromPlayers: getCheckbox(formData, "hiddenFromPlayers"),
    allowPlayerEquip: getCheckbox(formData, "allowPlayerEquip"),
    allowPlayerActivate: getCheckbox(formData, "allowPlayerActivate")
  };
}

function openShipConfiguration(profile: ShipProfile): void {
  if (!requireGM("configure ships")) return;
  const text = (label: string) => escapeHtml(hdT(label));
  const dialog = new Dialog({
    title: hdT("Configure ship"),
    content: `<form class="hd-dialog-form hd-ship-form">
      <fieldset><legend>${text("Vessel identity")}</legend>
        <div class="hd-form-grid">
          <label>${text("Ship name")}<input type="text" name="name" value="${escapeHtml(profile.name)}"></label>
          <label>${text("Class / type")}<input type="text" name="shipClass" value="${escapeHtml(profile.shipClass)}"></label>
        </div>
      </fieldset>
      <fieldset><legend>${text("Vessel projection")}</legend>
        <div class="hd-config-projection">
          <img data-projection-preview src="${escapeHtml(profile.image || DEFAULT_IMAGE)}" alt="${text("Ship image preview")}">
          <div class="hd-dialog-form">
            <label>${text("Image path")}<input type="text" name="image" value="${escapeHtml(profile.image)}"></label>
            <button type="button" class="hd-btn-config" data-browse>${text("Choose ship image")}</button>
          </div>
        </div>
      </fieldset>
      <fieldset><legend>${text("Miniature")}</legend>
        <div class="hd-config-projection hd-config-miniature">
          <div class="hd-miniature-preview"><img data-miniature-preview alt="${text("Miniature preview")}"></div>
          <div class="hd-dialog-form">
            <label>${text("Image path")}<input type="text" name="miniature" value="${escapeHtml(profile.miniature)}"></label>
            <button type="button" class="hd-btn-config" data-browse-miniature>${text("Choose miniature")}</button>
            <label>${text("Rotate until the nose points up")}<input type="range" min="0" max="359" step="1" name="miniatureRotation" value="${profile.miniatureRotation}"></label>
          </div>
        </div>
        <small class="hd-muted">${text("Galaxy Map shows the active ship as this miniature. Top-down art works best.")}</small>
      </fieldset>
      <fieldset><legend>${text("Vessel systems")}</legend>
        <label>${text("Reactor capacity")}<input type="number" min="0" step="1" name="powerCapacity" value="${profile.powerCapacity}"></label>
        <label class="hd-check"><input type="checkbox" name="usesFuel" ${profile.fuel.enabled ? "checked" : ""}> ${text("This ship uses fuel")}</label>
        <div class="hd-form-grid" data-fuel-fields>
          <label>${text("Current fuel")}<input type="number" min="0" step="any" name="fuelValue" value="${profile.fuel.value}"></label>
          <label>${text("Maximum fuel")}<input type="number" min="0" step="any" name="fuelMax" value="${profile.fuel.max}"></label>
        </div>
      </fieldset>
      <fieldset><legend>${text("Management")}</legend>
        <button type="button" data-permissions class="hd-btn-config">${text("Player permissions")}</button>
        <details><summary>${text("Manage statistics")}</summary>
          <button type="button" data-add-stat class="hd-btn-config">${text("Add statistic")}</button>
        </details>
        <details><summary>${text("Manage profiles")}</summary>
          <div class="hd-controls">
            <button type="button" data-create class="hd-btn-config">${text("New ship profile")}</button>
            <button type="button" data-delete-profile class="hd-btn-danger">${text("Delete ship profile")}</button>
          </div>
        </details>
      </fieldset>
    </form>`,
    buttons: {
      save: {
        label: hdT("Save ship"),
        callback: (html) => {
          const { usesFuel, fuelValue, fuelMax, ...values } = getFormValues(html);
          const changes: Record<string, unknown> = Object.fromEntries(Object.entries(values)
            .filter(([field, value]) => value !== String(profile[field] ?? "")));
          // Only send edited fuel fields: a trip may have burned fuel while this dialog was open.
          const fuel = Object.fromEntries(Object.entries({ enabled: Boolean(usesFuel), value: Number(fuelValue), max: Number(fuelMax) })
            .filter(([field, value]) => value !== profile.fuel[field]));
          if (Object.keys(fuel).length) changes.fuel = fuel;
          if (Object.keys(changes).length) return updateProfileMetadata(profile.id, changes as Partial<ShipProfile>);
        }
      },
      cancel: { label: hdT("Cancel") }
    },
    default: "save",
    render: (html) => {
      const root = getElement(null, html);
      const input = root?.querySelector<HTMLInputElement>("input[name=image]");
      const preview = root?.querySelector<HTMLImageElement>("[data-projection-preview]");
      const updatePreview = () => { if (preview && input) preview.src = input.value.trim() || DEFAULT_IMAGE; };
      input?.addEventListener("change", updatePreview);
      preview?.addEventListener("error", () => {
        if (!preview.src.endsWith(DEFAULT_IMAGE)) preview.src = DEFAULT_IMAGE;
      });
      root?.querySelector("[data-browse]")?.addEventListener("click", () => {
        if (!input || typeof FilePicker === "undefined") return;
        new FilePicker({ type: "image", current: input.value, callback: (path) => { input.value = path; updatePreview(); } }).browse();
      });
      const miniature = root?.querySelector<HTMLInputElement>("input[name=miniature]");
      const rotation = root?.querySelector<HTMLInputElement>("input[name=miniatureRotation]");
      const miniaturePreview = root?.querySelector<HTMLImageElement>("[data-miniature-preview]");
      const updateMiniature = () => {
        if (!miniature || !rotation || !miniaturePreview) return;
        const path = miniature.value.trim();
        miniaturePreview.hidden = !path;
        if (path && miniaturePreview.getAttribute("src") !== path) miniaturePreview.src = path;
        miniaturePreview.style.rotate = `${rotation.value}deg`;
      };
      miniature?.addEventListener("change", updateMiniature);
      rotation?.addEventListener("input", updateMiniature);
      root?.querySelector("[data-browse-miniature]")?.addEventListener("click", () => {
        if (!miniature || typeof FilePicker === "undefined") return;
        new FilePicker({ type: "image", current: miniature.value, callback: (path) => { miniature.value = path; updateMiniature(); } }).browse();
      });
      updateMiniature();
      const usesFuel = root?.querySelector<HTMLInputElement>("input[name=usesFuel]");
      const fuelFields = root?.querySelector<HTMLElement>("[data-fuel-fields]");
      const updateFuelFields = () => { if (usesFuel && fuelFields) fuelFields.hidden = !usesFuel.checked; };
      usesFuel?.addEventListener("change", updateFuelFields);
      updateFuelFields();
      root?.querySelector("[data-permissions]")?.addEventListener("click", () => {
        const current = getProfile(profile.id);
        if (current) openPermissionsDialog(current);
      });
      root?.querySelector("[data-create]")?.addEventListener("click", async () => {
        const created = await createProfile();
        if (!created) return;
        await dialog.close();
        openShipConfiguration(created);
      });
      root?.querySelector("[data-delete-profile]")?.addEventListener("click", async () => {
        if (await deleteProfile(profile.id)) await dialog.close();
      });
      root?.querySelector("[data-add-stat]")?.addEventListener("click", () => openStatDialog({}, profile.id, refreshStats));
      refreshStats();
      function refreshStats(): void {
        const stats = getProfile(profile.id)?.stats;
        if (!stats || !root) return;
        // Update the list without discarding unsaved ship fields.
        const list = root.querySelector("[data-add-stat]")?.parentElement;
        if (!list) return;
        list.querySelectorAll(".hd-stat-row").forEach((row) => row.remove());
        for (const stat of stats) {
          const row = document.createElement("div");
          row.className = "hd-stat-row";
          const label = document.createElement("span");
          label.textContent = `${stat.label} · ${stat.value}`;
          const edit = document.createElement("button");
          edit.type = "button";
          edit.textContent = hdT("Edit");
          edit.onclick = () => openStatDialog(stat, profile.id, refreshStats);
          const remove = document.createElement("button");
          remove.type = "button";
          remove.textContent = hdT("Delete");
          remove.onclick = async () => { if (await deleteStat(profile.id, stat.id)) refreshStats(); };
          row.append(label, edit, remove);
          list.querySelector("[data-add-stat]")?.before(row);
        }
      }
    }
  }, { classes: ["holodock-window", "hd-dialog"], width: 580 });
  dialog.render(true);
}

function openPermissionsDialog(profile: ShipProfile): void {
  if (!requireGM("set HoloDock player rights")) return;
  const permissions = normalizePermissions(profile.permissions);
  const checked = (value: boolean) => value ? "checked" : "";
  new Dialog({
    title: `Player Rights: ${profile.name}`,
    content: `
      <form class="hd-dialog-form hd-permissions-form">
        <label class="hd-check">
          <input type="checkbox" name="hiddenFromPlayers" ${checked(permissions.hiddenFromPlayers)}>
          <span>Hide ship from players</span>
        </label>
        <label class="hd-check">
          <input type="checkbox" name="allowPlayerEquip" ${checked(permissions.allowPlayerEquip)}>
          <span>Allow players to drag equipment into empty slots</span>
        </label>
        <label class="hd-check">
          <input type="checkbox" name="allowPlayerActivate" ${checked(permissions.allowPlayerActivate)}>
          <span>Allow players to activate systems</span>
        </label>
        <p class="hd-muted">When activation is disabled, players keep a read-only ship view.</p>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: (html) => updateProfilePermissions(profile.id, getPermissionFormValues(html))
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
  }).render(true);
}

function openHardpointDialog(profileId: string, slot: ShipSlot): void {
  if (!requireGM("place hardpoints")) return;
  const position = (axis: string, value: number) => `<label>${escapeHtml(hdT(axis))}
    <input type="number" name="${axis}" value="${value}" min="0" max="100" step="any">
  </label>`;
  new Dialog({
    title: hdT("Hardpoint coordinates"),
    content: `<form class="hd-dialog-form">
      <p>${escapeHtml(hdT("Coordinates are percentages of the ship image, measured from its top left"))}</p>
      ${position("X", slot.anchorX ?? 50)}
      ${position("Y", slot.anchorY ?? 50)}
    </form>`,
    buttons: {
      save: {
        label: hdT("Save"),
        callback: (html) => {
          const { X, Y } = getFormValues(html);
          if (X?.trim() && Y?.trim()) return setSlotAnchor(profileId, slot.id, Number(X), Number(Y));
        }
      },
      cancel: { label: hdT("Cancel") }
    }
  }, { classes: ["holodock-window", "hd-dialog"], width: 400 }).render(true);
}

function openSlotDialog(slot: Partial<ShipSlot> = {}): void {
  if (!requireGM("edit equipment slots")) return;
  const profile = getSelectedProfile();
  if (!profile) return;
  const data = normalizeSlot({ label: "New Slot", category: DEFAULT_CATEGORIES[0], ...slot });
  const categoryOptions = getCategories()
    .map((category) => `<option value="${escapeHtml(category)}">`)
    .join("");

  new Dialog({
    title: slot.id ? "Edit Equipment Slot" : "Add Equipment Slot",
    content: `
      <form class="hd-dialog-form">
        <input type="hidden" name="id" value="${escapeHtml(data.id)}">
        <label>
          <span>${escapeHtml(hdT("Slot name"))}</span>
          <input type="text" name="label" value="${slot.id ? escapeHtml(data.label) : ""}">
        </label>
        <label>
          <span>Slot Type</span>
          <input type="text" name="category" value="${escapeHtml(data.category)}">
          <datalist id="hd-slot-categories">${categoryOptions}</datalist>
        </label>
        <label>
          <span>Description</span>
          <textarea name="description" rows="4">${escapeHtml(data.description)}</textarea>
        </label>
        <fieldset>
          <legend>Compatibility</legend>
          <label>
            <span>Required Ship Equipment Category</span>
            <input type="text" name="requiredCategory" value="${escapeHtml(data.requiredCategory)}" list="hd-slot-categories" placeholder="Optional">
          </label>
          <label>
            <span>Required Tags</span>
            <input type="text" name="requiredTags" value="${escapeHtml(data.requiredTags.join(", "))}" placeholder="turret, external">
          </label>
        </fieldset>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: (html) => upsertSlot(profile.id, getSlotFormValues(html))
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
  }).render(true);
}

function openStatDialog(stat: Partial<ShipStat> = {}, profileId = selectedProfileId, onSave?: () => void): void {
  if (!requireGM("edit ship statistics")) return;
  const profile = getProfile(profileId);
  if (!profile) return;
  const data = normalizeStat({ label: "New Statistic", ...stat });

  new Dialog({
    title: stat.id ? "Edit Ship Statistic" : "Add Ship Statistic",
    content: `
      <form class="hd-dialog-form">
        <input type="hidden" name="id" value="${escapeHtml(data.id)}">
        <label>
          <span>Label</span>
          <input type="text" name="label" value="${escapeHtml(data.label)}">
        </label>
        <label>
          <span>Value</span>
          <input type="text" name="value" value="${escapeHtml(data.value)}">
        </label>
        <label>
          <span>Note</span>
          <textarea name="note" rows="3">${escapeHtml(data.note)}</textarea>
        </label>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: async (html) => {
          if (await upsertStat(profile.id, getFormValues(html))) onSave?.();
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
  }).render(true);
}

function getCheckbox(formData: FormData, name: string): boolean {
  return formData.get(name) === "on";
}

function getShipEquipmentFormData(html: any): ShipEquipmentData {
  const root = html?.[0] ?? html;
  const form = root?.querySelector?.("form") ?? root?.closest?.("form");
  const formData = new FormData(form);
  const tags = String(formData.get("tags") || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  return {
    enabled: getCheckbox(formData, "enabled"),
    category: String(formData.get("category") || ""),
    tags,
    activation: {
      enabled: getCheckbox(formData, "activation.enabled"),
      label: String(formData.get("activation.label") || ""),
      actionType: String(formData.get("activation.actionType") || ""),
      cooldown: normalizeNumber(formData.get("activation.cooldown"), 0),
      resourceCost: String(formData.get("activation.resourceCost") || ""),
      durabilityCost: normalizeNumber(formData.get("activation.durabilityCost"), 0),
      blockWhenBroken: getCheckbox(formData, "activation.blockWhenBroken"),
      lastActivatedAt: 0,
      combatId: "",
      combatRound: 0
    },
    durability: {
      enabled: getCheckbox(formData, "durability.enabled"),
      value: normalizeNumber(formData.get("durability.value"), 0),
      max: normalizeNumber(formData.get("durability.max"), 0),
      brokenAt: normalizeNumber(formData.get("durability.brokenAt"), 0),
      damagedBelow: normalizeNumber(formData.get("durability.damagedBelow"), DEFAULT_DAMAGED_BELOW),
      criticalBelow: normalizeNumber(formData.get("durability.criticalBelow"), DEFAULT_CRITICAL_BELOW)
    },
    power: {
      enabled: getCheckbox(formData, "power.enabled"),
      draw: normalizeNumber(formData.get("power.draw"), 0),
      allocated: normalizeNumber(formData.get("power.allocated"), normalizeNumber(formData.get("power.draw"), 0)),
      online: getCheckbox(formData, "power.online"),
      autoOffline: false
    }
  };
}

function openShipEquipmentDialog(item: any): void {
  if (!requireGM("tag ship equipment")) return;
  if (!item) return;
  const dialogKey = String(item.uuid ?? item.id ?? item.name ?? "item");
  const now = Date.now();
  if (dialogKey === lastEquipmentDialogOpenKey && now - lastEquipmentDialogOpenAt < 500) return;
  lastEquipmentDialogOpenKey = dialogKey;
  lastEquipmentDialogOpenAt = now;
  const data = getShipEquipmentData(item);
  const categoryOptions = getCategories()
    .map((category) => `<option value="${escapeHtml(category)}">`)
    .join("");
  const checked = (value: boolean) => value ? "checked" : "";
  const text = (label: string) => escapeHtml(hdT(label));
  const input = (label: string, name: string, value: string | number, step = "any", placeholder = "") => `<label>${text(label)}
    <input ${typeof value === "number" ? `type="number" min="0" step="${step}"` : 'type="text"'} name="${name}" value="${escapeHtml(String(value))}"${placeholder ? ` placeholder="${text(placeholder)}"` : ""}>
  </label>`;
  const checkbox = (label: string, name: string, value: boolean) => `<label class="hd-check">
    <input type="checkbox" name="${name}" ${checked(value)}> ${text(label)}</label>`;
  const presets = new Map<string, [boolean, boolean, boolean]>([
    ["Weapon", [true, true, true]],
    ["Engine", [false, true, true]],
    ["Shield", [true, true, true]],
    ["Utility", [true, false, false]],
    ["Passive", [false, false, false]],
    ["Custom", [false, false, false]]
  ]);
  const capabilities = ["activation", "durability", "power"] as const;

  new Dialog({
    title: `${hdT("Configure equipment")} · ${item.name ?? hdT("Item")}`,
    content: `
      <form class="hd-dialog-form hd-equipment-form">
        ${checkbox("Ship Equipment", "enabled", data.enabled)}
        <label>${text("Category")}
          <input type="text" name="category" value="${escapeHtml(data.category)}" list="hd-equipment-categories">
          <datalist id="hd-equipment-categories">${categoryOptions}</datalist>
        </label>
        <div class="hd-controls">
          <label>${text("Capability preset")}
            <select name="preset">
              <option value="">${text("Choose preset")}</option>
              ${Array.from(presets.keys(), (preset) => `<option value="${preset}">${text(preset)}</option>`).join("")}
            </select>
          </label>
          <button type="button" data-apply-preset>${text("Apply preset")}</button>
        </div>
        <fieldset>
          <legend>${text("Capabilities")}</legend>
          ${checkbox("Can be activated", "activation.enabled", data.activation.enabled)}
          <div class="hd-form-grid" data-capability="activation">
            ${input("Button label", "activation.label", data.activation.label, "any", "Fire, Launch, Scan")}
            ${input("Resource cost", "activation.resourceCost", data.activation.resourceCost)}
            ${input("Cooldown (rounds)", "activation.cooldown", data.activation.cooldown)}
          </div>
          ${checkbox("Tracks durability", "durability.enabled", data.durability.enabled)}
          <div class="hd-form-grid" data-capability="durability">
            ${input("Maximum durability", "durability.max", data.durability.max)}
            ${input("Current durability", "durability.value", data.durability.value)}
          </div>
          ${checkbox("Requires power", "power.enabled", data.power.enabled)}
          <div data-capability="power">${input("Power draw", "power.draw", data.power.draw, "1")}</div>
        </fieldset>
        <details class="hd-advanced">
          <summary>${text("Advanced equipment settings")}</summary>
          ${input("Tags", "tags", data.tags.join(", "))}
          <div class="hd-form-grid" data-capability="activation">
            ${input("Durability cost", "activation.durabilityCost", data.activation.durabilityCost)}
            ${checkbox("Block activation when broken", "activation.blockWhenBroken", data.activation.blockWhenBroken)}
          </div>
          <div class="hd-form-grid" data-capability="durability">
            ${input("Broken at", "durability.brokenAt", data.durability.brokenAt)}
            ${input("Damaged below (%)", "durability.damagedBelow", data.durability.damagedBelow, "1")}
            ${input("Critical below (%)", "durability.criticalBelow", data.durability.criticalBelow, "1")}
          </div>
          <div data-capability="power">
            ${input("Power allocation", "power.allocated", data.power.allocated, "1")}
            ${checkbox("Online", "power.online", data.power.online)}
          </div>
        </details>
      </form>
    `,
    render: (html) => {
      const form = getElement(null, html)?.querySelector<HTMLFormElement>("form");
      if (!form) return;
      const switches = capabilities.map((name) => form.elements.namedItem(`${name}.enabled`) as HTMLInputElement);
      const refresh = () => capabilities.forEach((name, index) => {
        form.querySelectorAll<HTMLElement>(`[data-capability="${name}"]`).forEach((group) => {
          group.hidden = !switches[index].checked;
        });
      });
      switches.forEach((control) => control.addEventListener("change", refresh));
      form.querySelector("[data-apply-preset]")?.addEventListener("click", () => {
        const preset = presets.get((form.elements.namedItem("preset") as HTMLSelectElement).value);
        if (!preset) return;
        const enabled = form.elements.namedItem("enabled") as HTMLInputElement;
        enabled.checked = true;
        preset.forEach((value, index) => { switches[index].checked = value; });
        refresh();
      });
      refresh();
    },
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: hdT("Save"),
        callback: (html) => {
          const edited = getShipEquipmentFormData(html);
          const patch: Partial<ShipEquipmentData> = {};
          if (edited.enabled !== data.enabled) patch.enabled = edited.enabled;
          if (edited.category !== data.category) patch.category = edited.category;
          if (edited.tags.join(",") !== data.tags.join(",")) patch.tags = edited.tags;
          for (const key of capabilities) {
            const original = { ...data[key] };
            const changes = Object.fromEntries(Object.entries(edited[key]).filter(([field, value]) =>
              // Keep runtime state and the stored action type; none of these have a field here.
              !["lastActivatedAt", "combatId", "combatRound", "autoOffline", "actionType"].includes(field) && original[field] !== value
            ));
            if (Object.keys(changes).length) Object.assign(patch, { [key]: changes });
          }
          if (Object.keys(patch).length) return setShipEquipmentData(item, patch);
        }
      },
      cancel: { label: hdT("Cancel") }
    },
    default: "save"
  }, {
    classes: ["holodock-window", "hd-dialog"],
    width: 520
  }).render(true);
}

function openDurabilityDialog(item: any): void {
  if (!requireGM("edit ship equipment durability")) return;
  const equipment = getShipEquipmentData(item);
  if (!equipment.enabled || !equipment.durability.enabled) return;

  new Dialog({
    title: `Set Durability: ${item.name ?? "Item"}`,
    content: `
      <form class="hd-dialog-form">
        <label>
          <span>Current Durability</span>
          <input type="number" min="0" max="${equipment.durability.max}" step="1" name="value" value="${equipment.durability.value}">
        </label>
      </form>
    `,
    buttons: {
      save: {
        icon: '<i class="fa-solid fa-floppy-disk"></i>',
        label: "Save",
        callback: (html) => {
          const values = getFormValues(html);
          return updateShipEquipmentDurability(item, normalizeNumber(values.value, equipment.durability.value));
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
  }).render(true);
}

function getWorldItems(): any[] {
  const items = game.items;
  if (!items) return [];
  if (Array.isArray(items)) return items;
  if (Array.isArray(items.contents)) return items.contents;
  try {
    return Array.from(items as Iterable<any>);
  } catch {
    return [];
  }
}

function prepareEquipmentPickOptions(slot: ShipSlot): EquipmentPickOption[] {
  return getWorldItems()
    .filter((item) => item?.documentName === "Item" || item?.constructor?.name === "Item")
    .map((item) => {
      const equipment = getShipEquipmentData(item);
      const compatibility = validateItemForSlot(slot, item);
      return {
        id: String(item.id ?? item.uuid ?? createId("item")),
        uuid: String(item.uuid ?? ""),
        name: String(item.name ?? "Unnamed Item"),
        img: String(item.img || "icons/svg/item-bag.svg"),
        type: String(item.type || "Item"),
        status: getShipEquipmentStatus(equipment),
        compatible: compatibility.ok,
        reason: compatibility.reason ?? "",
        shipEquipment: equipment.enabled,
        category: equipment.enabled ? equipment.category : "",
        tagsText: equipment.tags.join(", ")
      };
    })
    .filter((option) => option.uuid)
    .sort((left, right) => {
      if (left.compatible !== right.compatible) return left.compatible ? -1 : 1;
      if (left.shipEquipment !== right.shipEquipment) return left.shipEquipment ? -1 : 1;
      return left.name.localeCompare(right.name);
    });
}

function renderEquipmentPickButton(option: EquipmentPickOption): string {
  return `
    <button type="button" class="hd-equipment-pick ${option.compatible ? "" : "is-incompatible"}" data-hd-pick-item="${escapeHtml(option.uuid)}">
      <img src="${escapeHtml(option.img)}" alt="">
      <span>
        <strong>${escapeHtml(option.name)}</strong>
        ${option.status ? `<small>${escapeHtml(option.status)}</small>` : ""}
        ${option.tagsText ? `<em>${escapeHtml(option.tagsText)}</em>` : ""}
        ${option.reason ? `<em>${escapeHtml(option.reason)}</em>` : ""}
      </span>
    </button>
  `;
}

function openEquipmentBrowser(profileId: string, slotId: string): void {
  if (!requireGM("equip items")) return;
  const profile = getProfile(profileId);
  const slot = profile?.slots.find((candidate) => candidate.id === slotId);
  if (!profile || !slot) return;
  const normalizedSlot = normalizeSlot(slot);
  const options = prepareEquipmentPickOptions(normalizedSlot);
  const compatible = options.filter((option) => option.compatible);
  const incompatible = options.filter((option) => !option.compatible);

  const dialog = new Dialog({
    title: `Choose Equipment: ${slot.label}`,
    content: `
      <section class="hd-equipment-browser">
        <p class="hd-muted">${escapeHtml(getSlotCompatibilitySummary(normalizedSlot) || "No slot compatibility rules set.")}</p>
        <div class="hd-equipment-pick-list">
          ${compatible.length ? compatible.map(renderEquipmentPickButton).join("") : `<p class="hd-muted">No compatible world items found.</p>`}
        </div>
        ${incompatible.length ? `
          <details class="hd-incompatible-equipment">
            <summary>${incompatible.length} incompatible item${incompatible.length === 1 ? "" : "s"}</summary>
            <div class="hd-equipment-pick-list">
              ${incompatible.map(renderEquipmentPickButton).join("")}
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
  dialog.render(true);
  window.setTimeout(() => {
    const element = getElement(dialog);
    element?.querySelectorAll<HTMLElement>("[data-hd-pick-item]").forEach((button) => {
      button.addEventListener("click", async () => {
        const uuid = button.dataset.hdPickItem ?? "";
        const equipped = await equipItem(profile.id, slot.id, uuid);
        if (equipped) dialog.close();
      });
    });
  }, 0);
}

function getItemFromSheetApp(app: any): any | null {
  const candidates = [
    app?.document,
    app?.item,
    app?.object,
    app?._document,
    app?.options?.document
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    const documentName = candidate.documentName ?? candidate.constructor?.documentName;
    const constructorName = String(candidate.constructor?.name ?? "");
    if (documentName === "Item") return candidate;
    if (constructorName.includes("Item") && candidate.type !== undefined && candidate.setFlag && candidate.getFlag) return candidate;
  }
  return null;
}

function addItemSheetHeaderButton(app: any, buttons: any[]): void {
  if (!game.user?.isGM) return;
  const item = getItemFromSheetApp(app);
  if (!item || !Array.isArray(buttons)) return;
  if (buttons.some((button) => button?.class === "hd-edit-equipment" || button?.className === "hd-edit-equipment")) return;
  const control = {
    label: "Ship Equipment",
    title: "HoloDock Ship Equipment",
    class: "hd-edit-equipment",
    className: "hd-edit-equipment",
    icon: "fas fa-rocket",
    onclick: () => openShipEquipmentDialog(item),
    onClick: () => openShipEquipmentDialog(item)
  };
  buttons.unshift(control);
}

function addItemSheetHeaderControl(app: any, controls: any[]): void {
  if (!game.user?.isGM) return;
  const item = getItemFromSheetApp(app);
  if (!item || !Array.isArray(controls)) return;
  if (controls.some((control) => control?.action === "holodockShipEquipment" || control?.class === "hd-edit-equipment")) return;
  controls.unshift({
    action: "holodockShipEquipment",
    label: "Ship Equipment",
    title: "HoloDock Ship Equipment",
    icon: "fas fa-rocket",
    class: "hd-edit-equipment",
    visible: true,
    ownership: "OWNER",
    onClick: () => openShipEquipmentDialog(item),
    onclick: () => openShipEquipmentDialog(item)
  });
}

function getApplicationFrame(app: any, html: any = null): HTMLElement | null {
  const root = getElement(null, html);
  const appElement = app?.element?.[0] ?? app?.element ?? app?._element?.[0] ?? app?._element;
  const windowElement = app?.window?.element ?? app?.window?.frame;
  const escapedId = app?.id && globalThis.CSS?.escape ? CSS.escape(app.id) : "";
  const candidates = [
    windowElement,
    appElement?.closest?.(".application, .app, .window-app"),
    appElement,
    root?.closest?.(".application, .app, .window-app"),
    app?.id ? document.getElementById(app.id) : null,
    escapedId ? document.querySelector(`#${escapedId}`) : null,
    app?.appId ? document.querySelector(`[data-appid="${app.appId}"], [data-application-id="${app.appId}"]`) : null
  ];
  for (const candidate of candidates) {
    if (candidate instanceof HTMLElement) return candidate;
  }
  return null;
}

function confirmHoloDock(data: any, options: { classes?: string[]; width?: number } = {}): Promise<boolean> {
  const classes = new Set(["holodock-window", "hd-dialog", ...(options.classes ?? [])]);
  if (data.defaultYes === false) classes.add("hd-confirm-destructive");
  return Dialog.confirm({ ...data, options: { ...options, classes: [...classes] } });
}

function styleHoloDockDialog(app: any, html: any): void {
  if (!app?.options?.classes?.includes("hd-dialog")) return;
  const frame = getApplicationFrame(app, html);
  const content = frame?.querySelector<HTMLElement>(".window-content");
  if (!content || content.querySelector(".hd-dialog-heading")) return;
  const heading = document.createElement("header");
  heading.className = "hd-dialog-heading";
  const title = document.createElement("h2");
  title.textContent = app.title;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "hd-btn-icon";
  close.setAttribute("aria-label", hdT("Close"));
  close.title = hdT("Close");
  close.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
  close.addEventListener("click", () => app.close());
  heading.append(title, close);
  content.prepend(heading);

  const destructive = frame.classList.contains("hd-confirm-destructive");
  for (const button of content.querySelectorAll<HTMLElement>(".dialog-buttons button")) {
    if (button.dataset.button === "save") button.classList.add("hd-btn-primary");
    if (button.dataset.button === "yes") button.classList.add(destructive ? "hd-btn-danger" : "hd-btn-primary");
  }
  // Foundry measures the window before the render hook adds this heading.
  if (app.options.height == null || app.options.height === "auto") app.setPosition({ height: "auto" });
}

function openShipCarousel(onSelect: (profileId: string) => void, onClose: () => void) {
  class ShipCarouselDialog extends Dialog {
    constructor(data: Record<string, unknown>, options: Record<string, unknown>) {
      super(data, options);
    }

    // Foundry's default Enter handler submits a footer action. This dialog uses content buttons.
    _onKeyDown(event: KeyboardEvent): void {
      const root = getElement(this);
      const focused = document.activeElement;
      if (!root?.contains(focused)) return;
      if (event.key === "Escape") {
        super._onKeyDown(event);
      } else if (event.key === "Enter" && focused instanceof HTMLButtonElement) {
        event.preventDefault();
        event.stopPropagation();
        focused.click();
      } else if (event.key === "Tab") {
        const buttons = [...root.querySelectorAll<HTMLButtonElement>(".hd-dialog-heading button, .hd-ship-carousel button:not(:disabled)")];
        const first = buttons[0];
        const last = buttons.at(-1);
        if ((!event.shiftKey && focused === last) || (event.shiftKey && focused === first)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }
    }
  }

  const text = (label: string) => escapeHtml(hdT(label));
  const artwork = '<img alt="" draggable="false"><span></span>';
  let activeId = selectedProfileId;
  let refresh = () => {};
  const dialog = new ShipCarouselDialog({
    title: hdT("Switch ship"),
    content: `<section class="hd-ship-carousel" aria-label="${text("Ship carousel")}">
      <div class="hd-ship-preview is-previous" aria-hidden="true">${artwork}</div>
      <div class="hd-ship-preview is-next" aria-hidden="true">${artwork}</div>
      <button type="button" class="hd-ship-preview is-current" data-hd-ship-choice>${artwork}</button>
      <button type="button" class="hd-ship-arrow is-previous" data-hd-ship-direction="-1" aria-label="${text("Previous ship")}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
      <button type="button" class="hd-ship-arrow is-next" data-hd-ship-direction="1" aria-label="${text("Next ship")}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
      <span class="hd-sr-only" role="status" data-hd-ship-preview-status></span>
    </section>`,
    buttons: {},
    render: (html) => {
      const carousel = getElement(null, html)?.querySelector<HTMLElement>(".hd-ship-carousel");
      if (!carousel) return;
      const current = carousel.querySelector<HTMLButtonElement>("[data-hd-ship-choice]");
      const previous = carousel.querySelector<HTMLElement>(".hd-ship-preview.is-previous");
      const next = carousel.querySelector<HTMLElement>(".hd-ship-preview.is-next");
      const status = carousel.querySelector<HTMLElement>("[data-hd-ship-preview-status]");
      const arrows = carousel.querySelectorAll<HTMLButtonElement>("[data-hd-ship-direction]");
      const show = (card: HTMLElement, ship: ShipProfile) => {
        const image = card.querySelector("img");
        const name = card.querySelector("span");
        const source = ship.image || DEFAULT_IMAGE;
        if (image.dataset.source !== source) {
          image.dataset.source = source;
          image.src = source;
        }
        name.textContent = ship.id === getActiveShip()?.id ? `${ship.name} · ${hdT("Active ship")}` : ship.name;
      };
      for (const image of carousel.querySelectorAll("img")) {
        image.addEventListener("error", () => {
          if (image.getAttribute("src") !== DEFAULT_IMAGE) image.src = DEFAULT_IMAGE;
        });
      }
      const update = (direction = 0) => {
        const ships = getVisibleProfiles();
        if (!ships.length) {
          void dialog.close();
          return;
        }
        const index = Math.max(0, ships.findIndex((ship) => ship.id === activeId));
        const at = (offset: number) => ships[(index + direction + offset + ships.length) % ships.length];
        const ship = at(0);
        activeId = ship.id;
        show(current, ship);
        current.dataset.hdShipChoice = ship.id;
        const label = `${hdT("Select ship")} · ${ship.name}`;
        current.setAttribute("aria-label", label);
        if (status.textContent !== ship.name) status.textContent = ship.name;
        previous.hidden = next.hidden = ships.length === 1;
        if (ships.length > 1) {
          show(previous, at(-1));
          show(next, at(1));
        }
        for (const arrow of arrows) arrow.disabled = ships.length === 1;
        if (direction && ships.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          current.getAnimations().forEach((animation) => animation.cancel());
          current.animate([{ opacity: .48, translate: `${direction * 20}px 0` }, { opacity: 1, translate: "0 0" }],
            { duration: 190, easing: "ease-out" });
        }
      };
      refresh = () => update();
      current.addEventListener("click", () => {
        if (!getVisibleProfiles().some((ship) => ship.id === activeId)) return update();
        void dialog.close();
        onSelect(activeId);
      });
      for (const arrow of arrows) arrow.addEventListener("click", () => update(Number(arrow.dataset.hdShipDirection)));
      carousel.addEventListener("keydown", (event) => {
        const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
        if (!direction) return;
        event.preventDefault();
        event.stopPropagation();
        update(direction);
      });
      update();
      current.focus({ preventScroll: true });
    },
    close: onClose
  }, {
    classes: ["holodock-window", "hd-dialog", "hd-ship-picker"],
    width: Math.min(780, window.innerWidth - 24)
  });
  return { dialog, refresh: () => refresh() };
}

function addItemSheetHeaderFallback(app: any, html: any = null): void {
  if (!game.user?.isGM) return;
  const item = getItemFromSheetApp(app);
  if (!item) return;
  const frame = getApplicationFrame(app, html);
  if (!frame || frame.querySelector(".hd-edit-equipment, [data-hd-edit-equipment]")) return;
  const header = frame.querySelector<HTMLElement>(".window-header, header.window-header, .app-header, header");
  if (!header) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "hd-edit-equipment hd-item-sheet-header-fallback";
  button.dataset.hdEditEquipment = "true";
  button.title = "HoloDock Ship Equipment";
  button.innerHTML = '<i class="fas fa-rocket"></i><span class="sr-only">Ship Equipment</span>';
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openShipEquipmentDialog(item);
  });
  const controls = header.querySelector<HTMLElement>(".window-controls, .header-controls, .window-header-buttons, .window-buttons, menu");
  const closeButton = header.querySelector<HTMLElement>(".close, [data-action='close']");
  if (controls) controls.prepend(button);
  else if (closeButton) header.insertBefore(button, closeButton);
  else header.append(button);
}

function addItemSheetHeaderFallbackSoon(app: any, html: any = null): void {
  addItemSheetHeaderFallback(app, html);
  window.setTimeout(() => addItemSheetHeaderFallback(app, html), 0);
  window.setTimeout(() => addItemSheetHeaderFallback(app, html), 100);
  window.setTimeout(() => addItemSheetHeaderFallback(app, html), 300);
}

function activateItemSheetHeaderAction(app: any, html: any = null): void {
  addItemSheetHeaderFallbackSoon(app, html);
  const frame = getApplicationFrame(app, html);
  const item = getItemFromSheetApp(app);
  if (!frame || !item || frame.dataset.hdEquipmentHeaderListener === "true") return;
  frame.dataset.hdEquipmentHeaderListener = "true";
  frame.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement | null)?.closest?.("[data-action='holodockShipEquipment'], .hd-edit-equipment");
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    openShipEquipmentDialog(item);
  });
}

class HoloDockApp extends LegacyApplication {
  private linkingSlotId = "";
  private linkResizeObserver?: ResizeObserver;
  private renderFrame?: number;

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holodock",
      title: MODULE_TITLE,
      classes: ["holodock-window"],
      template: TEMPLATE_PATH,
      popOut: true,
      minimizable: false,
      resizable: true,
      width: 1280,
      height: 820
    });
  }

  private viewState = new Map<string, { scroll: Map<string, number>; disclosures: Set<string> }>();
  private focusState?: { name: string; value: string; inInspector: boolean; delta?: string };
  private revealInspector = false;
  private telemetrySelection = new Map<string, string>();
  private bayKey = "";
  private bayClosing = false;
  private bayReturnFocus?: string[];
  private bayListeners?: AbortController;
  private slotMenuListeners?: AbortController;
  private projectedShips = new Set<string>();
  private previousReactorFill?: string;
  private previousFeedback = new Map<string, string>();
  private renderedProfileId = "";
  private renderedPage = "";
  private returnToLoadout = false;
  private cooldownTimer?: number;
  private shipPicker?: ReturnType<typeof openShipCarousel>;
  private restoreShipPickerFocus = false;
  private activationFeedback?: { profileId: string; slotId: string; expiresAt: number };
  private pendingActivation = new Set<string>();

  async getData() {
    const root = getElement(this)?.querySelector<HTMLElement>(".hd-app");
    this.previousReactorFill = root?.querySelector(".hd-reactor-fill")?.getAttribute("stroke-dasharray");
    this.previousFeedback = new Map(Array.from(root?.querySelectorAll<HTMLElement>("[data-hd-feedback]") ?? [], (node) => [
      `${Boolean(node.closest(".hd-inspector"))}:${node.dataset.hdFeedback}`, node.dataset.hdFeedbackValue
    ]));
    const focus = document.activeElement;
    const identity = root?.contains(focus) ? Array.from(focus?.attributes ?? []).find((attribute) =>
      attribute.name.startsWith("data-hd-")
    ) : undefined;
    this.focusState = identity && focus instanceof HTMLElement ? {
      name: identity.name,
      value: identity.value,
      inInspector: Boolean(focus.closest(".hd-inspector")),
      delta: focus.dataset.hdDurabilityDelta
    } : undefined;
    if (root && this.renderedProfileId) {
      this.viewState.set(`${this.renderedProfileId}/${this.renderedPage}`, {
        scroll: new Map(Array.from(root.querySelectorAll<HTMLElement>("[data-hd-scroll]"), (node) => [node.dataset.hdScroll, node.scrollTop])),
        disclosures: new Set(Array.from(root.querySelectorAll<HTMLDetailsElement>("[data-hd-disclosure][open]"), (node) => node.dataset.hdDisclosure))
      });
    }
    return getRenderContext();
  }

  requestRender(): void {
    if (!this.rendered || this.renderFrame) return;
    this.renderFrame = window.requestAnimationFrame(() => {
      this.renderFrame = undefined;
      void this.render(true);
    });
  }

  activateListeners(html) {
    super.activateListeners(html);
    const element = getElement(this, html);
    if (!element) return;
    const app = element.matches(".hd-app") ? element : element.querySelector<HTMLElement>(".hd-app");
    if (app?.clientHeight) app.style.setProperty("--hd-view-height", `${app.clientHeight}px`);
    const profileId = getSelectedProfile()?.id ?? "";
    const sameView = this.renderedProfileId === profileId && this.renderedPage === selectedPage;
    const previousPage = this.renderedPage;
    this.renderedProfileId = profileId;
    this.renderedPage = selectedPage;
    const state = this.viewState.get(`${profileId}/${selectedPage}`);
    this.activateBay(element, profileId);
    if (state) {
      element.querySelectorAll<HTMLDetailsElement>("[data-hd-disclosure]").forEach((node) => {
        node.open = state.disclosures.has(node.dataset.hdDisclosure);
      });
      element.querySelectorAll<HTMLElement>("[data-hd-scroll]").forEach((node) => {
        node.scrollTop = state.scroll.get(node.dataset.hdScroll) ?? 0;
      });
    }
    if (sameView && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const gauge = element.querySelector<SVGPathElement>(".hd-reactor-fill");
      const next = gauge?.getAttribute("stroke-dasharray");
      if (this.previousReactorFill && next && next !== this.previousReactorFill) {
        gauge.animate([{ strokeDasharray: this.previousReactorFill }, { strokeDasharray: next }], { duration: 180, easing: "ease-out" });
      }
      for (const node of element.querySelectorAll<HTMLElement>("[data-hd-feedback]")) {
        const key = `${Boolean(node.closest(".hd-inspector"))}:${node.dataset.hdFeedback}`;
        if (this.previousFeedback.has(key) && this.previousFeedback.get(key) !== node.dataset.hdFeedbackValue) {
          node.classList.add("hd-value-changed");
        }
      }
    }
    const focus = this.focusState;
    let restoreFocus: HTMLElement | undefined;
    if (sameView && focus) {
      restoreFocus = Array.from(element.querySelectorAll<HTMLElement>(`[${focus.name}]`))
        .find((node) => node.getAttribute(focus.name) === focus.value
          && Boolean(node.closest(".hd-inspector")) === focus.inInspector
          && node.dataset.hdDurabilityDelta === focus.delta);
    }
    if (!sameView && previousPage && previousPage !== selectedPage) {
      restoreFocus = element.querySelector<HTMLElement>("[data-hd-page][aria-current]");
    }
    if (this.restoreShipPickerFocus) {
      restoreFocus = element.querySelector<HTMLElement>("[data-hd-open-ship-picker]");
      this.restoreShipPickerFocus = false;
    }
    restoreFocus?.focus({ preventScroll: true });
    if (this.bayReturnFocus && !element.querySelector("[data-hd-bay]:not([hidden])")) this.focusBayReturn(element);
    if (this.revealInspector) {
      this.revealInspector = false;
      const inspector = element.querySelector<HTMLElement>(".hd-inspector");
      const workspace = element.querySelector<HTMLElement>(".hd-workspace");
      // The Overview bay sits beside the workspace, so only in-flow inspectors need scrolling into view.
      if (inspector && workspace && !inspector.closest("[data-hd-bay]")
        && inspector.getBoundingClientRect().top > workspace.getBoundingClientRect().bottom - 120) {
        inspector.scrollIntoView({ block: "start" });
      }
    }

    this.shipPicker?.refresh();
    element.querySelector("[data-hd-open-ship-picker]")?.addEventListener("click", () => {
      if (this.shipPicker) return this.shipPicker.dialog.bringToTop();
      this.shipPicker = openShipCarousel((profileId) => {
        if (profileId === selectedProfileId) return;
        selectedProfileId = profileId;
        selectedEquipmentSlotId = "";
        this.linkingSlotId = "";
        this.returnToLoadout = false;
        this.restoreShipPickerFocus = true;
        void setDefaultProfileId(profileId).finally(() => this.requestRender());
      }, () => {
        if (!this.shipPicker) return;
        this.shipPicker = undefined;
        getElement(this)?.querySelector<HTMLElement>("[data-hd-open-ship-picker]")?.focus({ preventScroll: true });
      });
      this.shipPicker.dialog.render(true);
    });

    element.querySelectorAll<HTMLElement>("[data-hd-page]").forEach((button) => {
      button.addEventListener("click", () => {
        const page = button.dataset.hdPage ?? "overview";
        if (!HOLODOCK_PAGES.some((candidate) => candidate.id === page)) return;
        this.linkingSlotId = "";
        this.returnToLoadout = false;
        if (button.closest("[data-hd-bay]")) this.telemetrySelection.delete(profileId);
        selectedPage = page;
        if (button.dataset.hdPageMode) engineeringMode = button.dataset.hdPageMode;
        this.requestRender();
      });
    });

    element.querySelectorAll<HTMLElement>("[data-hd-engineering-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        engineeringMode = button.dataset.hdEngineeringMode ?? "power";
        this.requestRender();
      });
    });

    element.querySelectorAll<HTMLElement>("[data-hd-select-equipment]").forEach((button) => {
      button.addEventListener("click", () => {
        selectedEquipmentSlotId = button.dataset.hdSelectEquipment ?? "";
        this.revealInspector = true;
        this.requestRender();
      });
    });
    element.querySelector<HTMLSelectElement>("[data-hd-equipment-select]")?.addEventListener("change", (event) => {
      selectedEquipmentSlotId = (event.currentTarget as HTMLSelectElement).value;
      this.revealInspector = Boolean(selectedEquipmentSlotId);
      this.requestRender();
    });

    element.querySelectorAll<HTMLElement>("[data-hd-action]").forEach((button) => {
      button.addEventListener("click", async () => {
        const action = button.dataset.hdAction;
        if (action === "close") {
          await this.close();
          return;
        }
        const profile = getSelectedProfile();
        if (action === "create-profile") {
          const created = await createProfile();
          if (created) openShipConfiguration(created);
        }
        if (action === "set-active-ship" && profile) await setActiveShip(profile.id);
        if (action === "refuel" && profile) await setShipFuel(profile.id, profile.fuel.max);
        if (action === "configure-profile" && profile) openShipConfiguration(profile);
        if (action === "create-slot") openSlotDialog();
        if (action === "create-stat") openStatDialog();
        if (action === "clear-selection") {
          selectedEquipmentSlotId = "";
          this.requestRender();
        }
        if (action === "return-loadout") {
          selectedPage = "loadout";
          this.linkingSlotId = "";
          this.returnToLoadout = false;
          this.requestRender();
        }
      });
    });

    element.querySelectorAll("[data-hd-edit-stat]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const profile = getSelectedProfile();
        const stat = profile?.stats.find((candidate) => candidate.id === (event.currentTarget as HTMLElement).dataset.hdEditStat);
        if (stat) openStatDialog(stat);
      });
    });

    element.querySelectorAll<HTMLInputElement>("[data-hd-stat-value]").forEach((input) => {
      input.addEventListener("change", async () => {
        const profile = getProfile(profileId);
        const current = profile?.stats.find((stat) => stat.id === input.dataset.hdStatValue);
        if (!profile || (input.dataset.hdStatValue && !current) || (!current && !input.value.trim())) return;
        await upsertStat(profile.id, {
          ...current,
          label: current?.label ?? input.dataset.hdStatLabel,
          value: input.value
        });
      });
    });

    element.querySelector<HTMLInputElement>("[data-hd-fuel-value]")?.addEventListener("change", async (event) => {
      const input = event.currentTarget as HTMLInputElement;
      if (input.value.trim() === "" || !input.checkValidity()) return this.requestRender();
      await setShipFuel(profileId, Number(input.value));
    });

    element.querySelectorAll<HTMLElement>("[data-hd-unset-stat]").forEach((button) => {
      button.addEventListener("click", async () => {
        const input = button.parentElement?.querySelector<HTMLInputElement>("[data-hd-stat-value]");
        const current = getProfile(profileId)?.stats.find((stat) => stat.id === input?.dataset.hdStatValue);
        if (current) await upsertStat(profileId, { ...current, value: "" });
      });
    });

    element.querySelectorAll("[data-hd-delete-stat]").forEach((button) => {
      button.addEventListener("click", async (event) => {
        const profile = getSelectedProfile();
        const statId = (event.currentTarget as HTMLElement).dataset.hdDeleteStat ?? "";
        if (profile) await deleteStat(profile.id, statId);
      });
    });

    element.querySelectorAll("[data-hd-edit-slot]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const profile = getSelectedProfile();
        const slot = profile?.slots.find((candidate) => candidate.id === (event.currentTarget as HTMLElement).dataset.hdEditSlot);
        if (slot) openSlotDialog(slot);
      });
    });

    element.querySelectorAll("[data-hd-delete-slot]").forEach((button) => {
      button.addEventListener("click", async (event) => {
        const profile = getSelectedProfile();
        const slotId = (event.currentTarget as HTMLElement).dataset.hdDeleteSlot ?? "";
        if (profile) await deleteSlot(profile.id, slotId);
      });
    });

    element.querySelectorAll("[data-hd-browse-equipment]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const profile = getSelectedProfile();
        const slotId = (event.currentTarget as HTMLElement).dataset.hdBrowseEquipment ?? "";
        if (profile) openEquipmentBrowser(profile.id, slotId);
      });
    });

    element.querySelectorAll("[data-hd-open-item]").forEach((button) => {
      button.addEventListener("click", async (event) => {
        const profile = getSelectedProfile();
        const slot = profile?.slots.find((candidate) => candidate.id === (event.currentTarget as HTMLElement).dataset.hdOpenItem);
        const item = await resolveItem(slot?.itemUuid ?? "");
        if (item?.sheet?.render) item.sheet.render(true);
        else ui.notifications?.warn?.("That item could not be found.");
      });
    });

    element.querySelectorAll<HTMLElement>("[data-hd-configure-item]").forEach((button) => {
      button.addEventListener("click", async () => {
        const slot = getProfile(profileId)?.slots.find((candidate) => candidate.id === button.dataset.hdConfigureItem);
        const item = await resolveItem(slot?.itemUuid ?? "");
        if (item) openShipEquipmentDialog(item);
      });
    });

    element.querySelectorAll<HTMLButtonElement>("[data-hd-activate-equipment]").forEach((button) => {
      const slotId = button.dataset.hdActivateEquipment ?? "";
      const key = `${profileId}/${slotId}`;
      if (this.pendingActivation.has(key)) button.disabled = true;
      button.addEventListener("click", async () => {
        if (this.pendingActivation.has(key)) return;
        const profile = getProfile(profileId);
        const slot = profile?.slots.find((candidate) => candidate.id === slotId);
        if (!profile || !slot || !canUserActivate(profile)) return;
        this.pendingActivation.add(key);
        button.disabled = true;
        try {
          const item = await resolveItem(slot.itemUuid ?? "");
          if (!item) {
            ui.notifications?.warn?.(hdT("Equipment is unavailable"));
            return;
          }
          const result = await activateEquipment(item, { profile, slot });
          if (result.blocked || !result.ok) ui.notifications?.warn?.(result.message);
          else {
            if (result.stateSaved) {
              this.activationFeedback = { profileId, slotId, expiresAt: Date.now() + 1400 };
            }
            if (!result.stateSaved) ui.notifications?.warn?.(hdT("Activation state could not be saved"));
            else if (result.message) ui.notifications?.info?.(result.message);
          }
        } catch (error) {
          console.warn(`${MODULE_ID} | Failed to activate ship equipment.`, error);
          ui.notifications?.warn?.(hdT("Equipment activation failed"));
        } finally {
          this.pendingActivation.delete(key);
          this.requestRender();
        }
      });
    });

    element.querySelector<HTMLButtonElement>("[data-hd-edit-mode]")?.addEventListener("click", async () => {
      if (!game.user?.isGM) return;
      await game.user.setFlag(MODULE_ID, "editMode", !isEditMode());
      this.requestRender();
    });

    this.activateIntegrityActions(element);

    element.querySelectorAll("[data-hd-durability-adjust]").forEach((button) => {
      button.addEventListener("click", async (event) => {
        const profile = getSelectedProfile();
        const target = event.currentTarget as HTMLElement;
        const slot = profile?.slots.find((candidate) => candidate.id === target.dataset.hdDurabilityAdjust);
        const item = await resolveItem(slot?.itemUuid ?? "");
        if (!item) {
          ui.notifications?.warn?.("That ship equipment could not be found.");
          return;
        }
        const equipment = getShipEquipmentData(item);
        if (!equipment.enabled || !equipment.durability.enabled) return;
        await updateShipEquipmentDurability(item, equipment.durability.value + normalizeNumber(target.dataset.hdDurabilityDelta, 0));
      });
    });

    element.querySelectorAll("[data-hd-durability-set]").forEach((button) => {
      button.addEventListener("click", async (event) => {
        const profile = getSelectedProfile();
        const slot = profile?.slots.find((candidate) => candidate.id === (event.currentTarget as HTMLElement).dataset.hdDurabilitySet);
        const item = await resolveItem(slot?.itemUuid ?? "");
        if (item) openDurabilityDialog(item);
        else ui.notifications?.warn?.("That ship equipment could not be found.");
      });
    });

    element.querySelectorAll("[data-hd-durability-value]").forEach((input) => {
      input.addEventListener("change", async (event) => {
        const profile = getSelectedProfile();
        const target = event.currentTarget as HTMLInputElement;
        const slot = profile?.slots.find((candidate) => candidate.id === target.dataset.hdDurabilityValue);
        const item = await resolveItem(slot?.itemUuid ?? "");
        if (!item) {
          ui.notifications?.warn?.("That ship equipment could not be found.");
          return;
        }
        await updateShipEquipmentDurability(item, normalizeNumber(target.value, 0));
      });
    });

    element.querySelectorAll("[data-hd-power-toggle]").forEach((button) => {
      button.addEventListener("click", async (event) => {
        if (!game.user?.isGM) return;
        const profile = getSelectedProfile();
        const target = event.currentTarget as HTMLElement;
        const slot = profile?.slots.find((candidate) => candidate.id === target.dataset.hdPowerToggle);
        const item = await resolveItem(slot?.itemUuid ?? "");
        if (!item) {
          ui.notifications?.warn?.("That ship equipment could not be found.");
          return;
        }
        const equipment = getShipEquipmentData(item);
        if (!equipment.enabled || !equipment.power.enabled) return;
        await updateShipEquipmentPowerState(item, target.dataset.hdPowerOnline === "true");
      });
    });

    element.querySelectorAll<HTMLElement>("[data-hd-power-track]").forEach((track) => {
      const metric = track.closest(".hd-system-metric");
      const range = track.querySelector<HTMLInputElement>("[data-hd-power-range]");
      const input = metric.querySelector<HTMLInputElement>("[data-hd-power-allocation]");
      const excess = metric.querySelector<HTMLElement>("[data-hd-power-excess]");
      const required = Number(track.dataset.hdPowerRequired);
      let max = Number(track.dataset.hdPowerMax);
      const paint = (value: number) => {
        track.style.setProperty("--hd-fill", `${100 * value / max}%`);
        track.style.setProperty("--hd-required", `${100 * required / max}%`);
        track.classList.toggle("has-excess", value > required);
        excess.hidden = value <= required;
        excess.textContent = `+${value - required} ${hdT("above requirement")}`;
        range?.setAttribute("aria-valuetext", `${value} / ${required}`);
      };
      paint(Number(track.dataset.hdPowerTrack));
      if (!range) return;
      // Play mode has no exact field: the pips themselves commit.
      const commit = async () => {
        if (!game.user?.isGM) return;
        const value = normalizePowerUnits(input ? input.value : range.value);
        max = Math.max(max, value);
        if (input) input.value = String(value);
        range.max = String(max);
        range.value = String(value);
        paint(value);

        const slotId = input?.dataset.hdPowerAllocation ?? range.dataset.hdPowerSlot;
        const slot = getProfile(this.renderedProfileId)?.slots.find((candidate) => candidate.id === slotId);
        const item = await resolveItem(slot?.itemUuid ?? "");
        if (!item) {
          ui.notifications?.warn?.("That ship equipment could not be found.");
          return;
        }
        await updateShipEquipmentPowerAllocation(item, value);
      };
      input?.addEventListener("change", commit);
      range.addEventListener("input", () => {
        if (input) input.value = range.value;
        paint(range.valueAsNumber);
      });
      range.addEventListener("change", () => {
        if (input) input.value = range.value;
        void commit();
      });
      input?.addEventListener("keydown", (event) => {
        if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const current = normalizePowerUnits(input.value, Number(track.dataset.hdPowerTrack));
        input.value = String(current + (event.key === "ArrowUp" ? 1 : -1));
        void commit();
      });
    });

    element.querySelectorAll<HTMLButtonElement>("[data-hd-loadout-view]").forEach((button) => {
      button.addEventListener("click", async () => {
        await game.user.setFlag(MODULE_ID, "compactLoadout", button.dataset.hdLoadoutView === "compact");
        this.requestRender();
      });
    });

    element.querySelectorAll("[data-hd-remove-item]").forEach((button) => {
      button.addEventListener("click", async (event) => {
        const profile = getSelectedProfile();
        const slotId = (event.currentTarget as HTMLElement).dataset.hdRemoveItem ?? "";
        const itemUuid = profile?.slots.find((slot) => slot.id === slotId)?.itemUuid;
        if (profile && itemUuid && await confirmHoloDock({
          title: hdT("Remove equipment"),
          content: `<p>${escapeHtml(hdT("Remove this equipment from the slot?"))}</p>`,
          defaultYes: false
        })) {
          const current = getProfile(profile.id)?.slots.find((slot) => slot.id === slotId);
          if (current?.itemUuid === itemUuid) await unequipItem(profile.id, slotId);
        }
      });
    });

    this.activateSlotMenus(element);
    this.activateSlotDrops(element);
    this.activateSlotAnchors(element);
    this.updateCooldown(element);
  }

  /** Hit and Repair open a small amount field on the system, so the GM never has to do the subtraction. */
  private activateIntegrityActions(element: HTMLElement): void {
    element.querySelectorAll<HTMLButtonElement>("[data-hd-integrity-action]").forEach((button) => {
      const metric = button.closest<HTMLElement>(".hd-integrity-metric");
      const form = metric?.querySelector<HTMLFormElement>("[data-hd-integrity-form]");
      const amount = form?.querySelector<HTMLInputElement>("input[name=amount]");
      const label = form?.querySelector<HTMLElement>("[data-hd-integrity-form-label]");
      if (!form || !amount || !label) return;
      button.addEventListener("click", () => {
        const action = button.dataset.hdIntegrityAction;
        const value = normalizeNumber(button.dataset.hdIntegrityValue, 0);
        const max = normalizeNumber(button.dataset.hdIntegrityMax, 0);
        if (!form.hidden && form.dataset.hdIntegrityMode === action) {
          form.hidden = true;
          return;
        }
        form.dataset.hdIntegrityMode = action;
        form.hidden = false;
        label.textContent = hdT(action === "hit" ? "Damage" : "Repair by");
        amount.max = action === "repair" ? String(Math.max(1, max - value)) : String(Math.max(1, value));
        amount.value = String(action === "repair" ? Math.max(1, max - value) : Math.max(1, Math.ceil(max / 10)));
        metric.querySelectorAll("[data-hd-integrity-action]").forEach((candidate) => {
          candidate.setAttribute("aria-expanded", String(candidate === button));
        });
        amount.focus();
        amount.select();
      });
    });
    element.querySelectorAll<HTMLFormElement>("[data-hd-integrity-form]").forEach((form) => {
      const close = () => {
        form.hidden = true;
        form.closest(".hd-integrity-metric")?.querySelectorAll("[data-hd-integrity-action]").forEach((candidate) => {
          candidate.setAttribute("aria-expanded", "false");
        });
      };
      form.querySelector("[data-hd-integrity-cancel]")?.addEventListener("click", close);
      form.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        close();
      });
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!game.user?.isGM) return;
        const slot = getProfile(this.renderedProfileId)?.slots.find((candidate) => candidate.id === form.dataset.hdIntegrityForm);
        const item = await resolveItem(slot?.itemUuid ?? "");
        if (!item) {
          ui.notifications?.warn?.("That ship equipment could not be found.");
          return;
        }
        const equipment = getShipEquipmentData(item);
        if (!equipment.enabled || !equipment.durability.enabled) return;
        const amount = Math.max(0, normalizeNumber((form.elements.namedItem("amount") as HTMLInputElement).value, 0));
        const sign = form.dataset.hdIntegrityMode === "repair" ? 1 : -1;
        close();
        await updateShipEquipmentDurability(item, equipment.durability.value + sign * amount);
      });
    });
  }

  /**
   * The Overview side bay holds one detail view at a time: a telemetry panel or the equipment inspector.
   * It is part of the window, so Foundry's drag moves it along. It unfolds only when it opens, not on re-render.
   */
  private activateBay(element: HTMLElement, profileId: string): void {
    this.bayListeners?.abort();
    this.bayListeners = undefined;
    const app = element.matches(".hd-app") ? element : element.querySelector<HTMLElement>(".hd-app");
    const bay = app?.querySelector<HTMLElement>("[data-hd-bay]");
    if (!app || !bay) {
      this.bayKey = "";
      this.updateBayClip();
      return;
    }
    const listeners = new AbortController();
    this.bayListeners = listeners;
    const events = { signal: listeners.signal };
    const cards = [...app.querySelectorAll<HTMLButtonElement>("[data-hd-telemetry]")];
    const panels = [...bay.querySelectorAll<HTMLElement>("[data-hd-telemetry-panel]")];
    const equipment = bay.querySelector<HTMLElement>("[data-hd-bay-equipment]");
    const kicker = bay.querySelector<HTMLElement>("[data-hd-bay-kicker]");
    if (equipment) this.telemetrySelection.delete(profileId);

    const apply = (telemetry: string, animate: boolean) => {
      for (const card of cards) card.setAttribute("aria-expanded", String(!equipment && card.dataset.hdTelemetry === telemetry));
      for (const panel of panels) panel.hidden = Boolean(equipment) || panel.dataset.hdTelemetryPanel !== telemetry;
      const active = equipment ?? panels.find((panel) => !panel.hidden);
      const key = equipment ? `equipment:${equipment.dataset.hdBayEquipment}` : active ? `telemetry:${telemetry}` : "";
      const wasOpen = Boolean(this.bayKey);
      if (kicker) kicker.textContent = active?.dataset.hdBayKickerText ?? "";
      bay.hidden = !key;
      app.toggleAttribute("data-hd-bay-open", Boolean(key));
      if (!key) this.updateBayClip();
      if (key) {
        this.updateBaySide();
        if (animate && !prefersReducedMotion()) {
          if (!wasOpen) this.unfoldBay(bay);
          else if (key !== this.bayKey) {
            bay.querySelector<HTMLElement>(".hd-bay-body")?.animate(
              [{ opacity: .3, transform: "translateY(-4px)" }, { opacity: 1, transform: "none" }],
              { duration: 160, easing: "ease-out" }
            );
          }
        }
      }
      this.bayKey = key;
    };

    const stored = this.telemetrySelection.get(profileId) ?? "";
    apply(cards.some((card) => card.dataset.hdTelemetry === stored) ? stored : "", true);

    for (const card of cards) card.addEventListener("click", () => {
      const key = card.dataset.hdTelemetry ?? "";
      if (card.getAttribute("aria-expanded") === "true") {
        void this.closeBay();
        return;
      }
      this.telemetrySelection.set(profileId, key);
      this.bayReturnFocus = [`[data-hd-telemetry="${key}"]`];
      if (equipment) {
        // Swap the inspector for this panel. The render keeps the bay open and cross-fades its contents.
        selectedEquipmentSlotId = "";
        this.requestRender();
        return;
      }
      apply(key, true);
    }, events);

    bay.querySelector("[data-hd-bay-close]")?.addEventListener("click", () => void this.closeBay(), events);
    // Capture on window so Escape folds the bay before Foundry's keybinding closes the whole window,
    // even when focus fell back to the page after a click on a non-focusable part of the bay.
    window.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || bay.hidden || !bay.isConnected || this.linkingSlotId || event.defaultPrevented) return;
      const host = getElement(this);
      const target = event.target instanceof Node ? event.target : null;
      const inHoloDock = Boolean(host && target && host.contains(target));
      // A small form inside the bay (Hit or Repair amount) closes first.
      if (target instanceof Element && target.closest("[data-hd-integrity-form]")) return;
      const unfocused = !target || target === document.body || target === document.documentElement;
      if (!inHoloDock && !(unfocused && (ui.activeWindow ?? this) === this)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      void this.closeBay();
    }, { ...events, capture: true });
    window.addEventListener("resize", () => this.updateBaySide(), events);
    const resize = new ResizeObserver(() => this.updateBayClip());
    resize.observe(bay);
    listeners.signal.addEventListener("abort", () => resize.disconnect());
  }

  /**
   * The window keeps its corner-cut clip-path, which also hides anything Foundry or a skin paints on the
   * window's square box. While the bay is attached outside, the clip grows a strip around the bay.
   */
  private updateBayClip(): void {
    const element = getElement(this);
    if (!element) return;
    const app = element.querySelector<HTMLElement>(".hd-app");
    const bay = app?.querySelector<HTMLElement>("[data-hd-bay]");
    const side = app?.dataset.hdBaySide;
    if (!bay || bay.hidden || (side !== "start" && side !== "end")) {
      element.style.removeProperty("clip-path");
      return;
    }
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    const cut = Number.parseFloat(getComputedStyle(element).getPropertyValue("--hd-window-cut")) || 18;
    const host = element.getBoundingClientRect();
    const box = bay.getBoundingClientRect();
    const shadow = 56;
    const top = Math.max(cut, box.top - host.top - shadow);
    const bottom = Math.min(height - cut, box.bottom - host.top + shadow);
    const at = (x: number, y: number) => `${Math.round(x)}px ${Math.round(y)}px`;
    const corners = {
      top: [at(cut, 0), at(width - cut, 0), at(width, cut)],
      right: [at(width, height - cut), at(width - cut, height), at(cut, height), at(0, height - cut)],
      left: [at(0, cut)]
    };
    const points = side === "end"
      ? (() => {
        const outer = box.right - host.left + shadow;
        return [...corners.top, at(width, top), at(outer, top), at(outer, bottom), at(width, bottom), ...corners.right, ...corners.left];
      })()
      : (() => {
        const outer = box.left - host.left - shadow;
        return [...corners.top, ...corners.right, at(0, bottom), at(outer, bottom), at(outer, top), at(0, top), ...corners.left];
      })();
    element.style.clipPath = `polygon(${points.join(", ")})`;
  }

  /** Attach the bay to whichever window edge has room on screen, or lay it over the window when neither does. */
  private updateBaySide(): void {
    const element = getElement(this);
    const app = element?.querySelector<HTMLElement>(".hd-app");
    const bay = app?.querySelector<HTMLElement>("[data-hd-bay]");
    if (!element || !app || !bay || bay.hidden) {
      this.updateBayClip();
      return;
    }
    const style = getComputedStyle(app);
    const reach = (Number.parseFloat(style.getPropertyValue("--hd-bay-width")) || 340)
      + (Number.parseFloat(style.getPropertyValue("--hd-bay-gap")) || 10);
    const rect = element.getBoundingClientRect();
    const margin = 6;
    const fitsEnd = rect.right + reach <= window.innerWidth - margin;
    const fitsStart = rect.left - reach >= margin;
    const current = app.dataset.hdBaySide;
    const side = current === "start" && fitsStart ? "start" : fitsEnd ? "end" : fitsStart ? "start" : "inset";
    if (side !== current) app.dataset.hdBaySide = side;
    this.updateBayClip();
  }

  private unfoldBay(bay: HTMLElement): void {
    const side = bay.closest<HTMLElement>(".hd-app")?.dataset.hdBaySide ?? "end";
    const shell = bay.querySelector<HTMLElement>(".hd-bay-shell");
    const struts = bay.querySelector<HTMLElement>(".hd-bay-struts");
    const hidden = side === "start" ? "inset(0 0 0 100%)" : side === "end" ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)";
    for (const animation of bay.getAnimations({ subtree: true })) animation.cancel();
    struts?.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 120, easing: "ease-out" });
    shell?.animate(
      [{ clipPath: hidden, opacity: .4 }, { clipPath: "inset(0 0 0 0)", opacity: 1 }],
      { duration: 260, delay: 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
    );
  }

  /** Returns the fold animations. They hold their end state until cancelled, so cancel them once the bay is hidden. */
  private async foldBay(bay: HTMLElement): Promise<Animation[]> {
    if (bay.hidden || prefersReducedMotion()) return [];
    const side = bay.closest<HTMLElement>(".hd-app")?.dataset.hdBaySide ?? "end";
    const hidden = side === "start" ? "inset(0 0 0 100%)" : side === "end" ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)";
    const shell = bay.querySelector<HTMLElement>(".hd-bay-shell");
    const struts = bay.querySelector<HTMLElement>(".hd-bay-struts");
    const animations = [
      shell?.animate([{ clipPath: "inset(0 0 0 0)", opacity: 1 }, { clipPath: hidden, opacity: .3 }],
        { duration: 170, easing: "ease-in", fill: "forwards" }),
      struts?.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
        { duration: 90, delay: 120, easing: "ease-in", fill: "forwards" })
    ].filter(Boolean);
    await Promise.all(animations.map((animation) => animation.finished.catch(() => undefined)));
    return animations;
  }

  private async closeBay(): Promise<void> {
    const app = getElement(this)?.querySelector<HTMLElement>(".hd-app");
    const bay = app?.querySelector<HTMLElement>("[data-hd-bay]");
    if (!app || !bay || this.bayClosing) return;
    this.bayClosing = true;
    let folded: Animation[] = [];
    try {
      folded = await this.foldBay(bay);
    } finally {
      this.bayClosing = false;
    }
    const profileId = getSelectedProfile()?.id ?? "";
    this.telemetrySelection.delete(profileId);
    const equipment = bay.querySelector<HTMLElement>("[data-hd-bay-equipment]")?.dataset.hdBayEquipment;
    this.bayKey = "";
    if (equipment) {
      this.bayReturnFocus = [`[data-hd-callout="${equipment}"]:not([hidden])`, `[data-hd-anchor-slot="${equipment}"]`, "[data-hd-equipment-select]"];
      selectedEquipmentSlotId = "";
      this.requestRender();
      return;
    }
    bay.hidden = true;
    for (const animation of folded) animation.cancel();
    app.removeAttribute("data-hd-bay-open");
    app.querySelectorAll("[data-hd-telemetry]").forEach((card) => card.setAttribute("aria-expanded", "false"));
    this.updateBayClip();
    this.focusBayReturn(app);
  }

  private focusBayReturn(app: HTMLElement): void {
    const selectors = this.bayReturnFocus;
    this.bayReturnFocus = undefined;
    for (const selector of selectors ?? []) {
      const target = app.querySelector<HTMLElement>(selector);
      if (target) {
        target.focus({ preventScroll: true });
        return;
      }
    }
  }

  setPosition(position = {}) {
    const result = super.setPosition(position);
    this.updateBaySide();
    return result;
  }

  private activateSlotMenus(element: HTMLElement): void {
    this.slotMenuListeners?.abort();
    const triggers = [...element.querySelectorAll<HTMLButtonElement>("[data-hd-slot-menu]")];
    if (!triggers.length) return;
    const app = element.matches(".hd-app") ? element : element.querySelector<HTMLElement>(".hd-app");
    if (!app) return;
    const listeners = new AbortController();
    this.slotMenuListeners = listeners;
    const events = { signal: listeners.signal };
    let active: { button: HTMLButtonElement; menu: HTMLElement } | undefined;

    function dismiss(focus = false): void {
      if (!active) return;
      active.menu.hidden = true;
      active.button.setAttribute("aria-expanded", "false");
      if (focus) active.button.focus({ preventScroll: true });
      active = undefined;
    }

    for (const button of triggers) {
      const menu = button.parentElement.querySelector<HTMLElement>("[data-hd-slot-menu-content]");
      if (!menu) continue;
      button.addEventListener("click", () => {
        if (active?.button === button) {
          dismiss();
          return;
        }
        dismiss();
        app.append(menu);
        menu.hidden = false;
        button.setAttribute("aria-expanded", "true");
        const bounds = app.getBoundingClientRect();
        const trigger = button.getBoundingClientRect();
        const edge = 12;
        const maxY = bounds.height - menu.offsetHeight - edge;
        const preferredY = trigger.bottom - bounds.top + 4;
        menu.style.left = `${Math.max(edge, Math.min(trigger.right - bounds.left - menu.offsetWidth, bounds.width - menu.offsetWidth - edge))}px`;
        menu.style.top = `${Math.max(edge, preferredY <= maxY ? preferredY : Math.min(maxY, trigger.top - bounds.top - menu.offsetHeight - 4))}px`;
        active = { button, menu };
        menu.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
      }, events);
      menu.addEventListener("click", (event) => {
        if ((event.target as HTMLElement).closest("button")) dismiss(true);
      }, events);
    }
    document.addEventListener("pointerdown", (event) => {
      const target = event.target as Node;
      if (active && !active.menu.contains(target) && !active.button.contains(target)) dismiss();
    }, events);
    document.addEventListener("focusin", (event) => {
      const target = event.target as Node;
      if (active && !active.menu.contains(target) && !active.button.contains(target)) dismiss();
    }, events);
    app.addEventListener("scroll", (event) => {
      if (active && !active.menu.contains(event.target as Node)) dismiss();
    }, { ...events, capture: true });
    app.addEventListener("keydown", (event) => {
      if (active && event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        dismiss(true);
      }
    }, events);
    window.addEventListener("resize", () => dismiss(), events);
  }

  private updateCooldown(element: HTMLElement): void {
    window.clearTimeout(this.cooldownTimer);
    const countdown = element.querySelector<HTMLElement>("[data-hd-cooldown]");
    if (!countdown) return;
    const update = () => {
      const remaining = Number(countdown.dataset.hdCooldown) - Date.now();
      if (remaining <= 0) {
        this.requestRender();
        return;
      }
      const rounds = countdown.querySelector("strong");
      const value = String(Math.ceil(remaining / 6000));
      if (rounds.textContent !== value) rounds.textContent = value;
      this.cooldownTimer = window.setTimeout(update, (remaining % 6000 || 6000) + 10);
    };
    update();
  }

  activateSlotDrops(element: HTMLElement): void {
    element.querySelectorAll("[data-hd-slot-id]").forEach((slotElement) => {
      slotElement.addEventListener("dragover", (event) => {
        const profile = getSelectedProfile();
        const slotId = (slotElement as HTMLElement).dataset.hdSlotId ?? "";
        const slot = profile?.slots.find((candidate) => candidate.id === slotId);
        if (!profile || !canUserEquip(profile) || !slot) return;
        event.preventDefault();
        slotElement.classList.add("is-drop-hover");
      });
      slotElement.addEventListener("dragleave", () => slotElement.classList.remove("is-drop-hover"));
      slotElement.addEventListener("drop", async (event) => {
        slotElement.classList.remove("is-drop-hover");
        event.preventDefault();
        const profile = getProfile(this.renderedProfileId);
        const slotId = (slotElement as HTMLElement).dataset.hdSlotId ?? "";
        const slot = profile?.slots.find((candidate) => candidate.id === slotId);
        if (!profile || !slot) return;
        if (!canUserEquip(profile)) {
          ui.notifications?.warn?.(hdT("Equipment installation is restricted for this ship"));
          return;
        }
        const data = getDragData(event as DragEvent);
        const uuid = data.uuid ?? data.documentUuid ?? data.itemUuid ?? "";
        if (!profile || !uuid) {
          ui.notifications?.warn?.("Drop a Foundry Item onto an equipment slot.");
          return;
        }
        await equipItem(profile.id, slotId, uuid);
      });
    });
  }

  activateSlotAnchors(element: HTMLElement): void {
    this.linkResizeObserver?.disconnect();
    this.linkResizeObserver = undefined;
    const profileId = this.renderedProfileId;
    element.querySelectorAll<HTMLElement>("[data-hd-link-slot]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!game.user?.isGM) return;
        this.linkingSlotId = button.dataset.hdLinkSlot ?? "";
        this.returnToLoadout = true;
        selectedPage = "overview";
        this.requestRender();
      });
    });
    element.querySelectorAll<HTMLElement>("[data-hd-hardpoint-coordinates]").forEach((button) => {
      button.addEventListener("click", () => {
        const slot = getProfile(profileId)?.slots.find((candidate) => candidate.id === button.dataset.hdHardpointCoordinates);
        if (slot) openHardpointDialog(profileId, slot);
      });
    });
    element.querySelectorAll<HTMLElement>("[data-hd-clear-link]").forEach((button) => {
      button.addEventListener("click", () => clearSlotAnchor(profileId, button.dataset.hdClearLink ?? ""));
    });

    const map = element.querySelector<HTMLElement>("[data-hd-ship-map]");
    if (!map) return;
    const note = map.querySelector<HTMLElement>("[data-hd-placement-note]");
    const returnButton = element.querySelector<HTMLElement>("[data-hd-action=return-loadout]");
    const setPlacement = () => {
      map.classList.toggle("is-placing", Boolean(this.linkingSlotId));
      note.hidden = !this.linkingSlotId;
      returnButton.hidden = !this.returnToLoadout;
    };
    setPlacement();

    const app = map.closest<HTMLElement>(".hd-app");
    const fitProjection = () => {
      if (app) app.style.setProperty("--hd-view-height", `${app.clientHeight}px`);
      this.syncShipLinks(element);
    };
    if (typeof ResizeObserver !== "undefined") {
      this.linkResizeObserver = new ResizeObserver(fitProjection);
      this.linkResizeObserver.observe(app ?? map);
      if (app) this.linkResizeObserver.observe(map);
    }
    map.querySelector("img")?.addEventListener("load", fitProjection);
    window.requestAnimationFrame(fitProjection);

    element.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !this.linkingSlotId) return;
      event.stopPropagation();
      this.linkingSlotId = "";
      setPlacement();
    });
    map.addEventListener("click", async (event) => {
      if (!game.user?.isGM || !this.linkingSlotId) return;
      const point = this.getImageAnchorPoint(map, event.clientX, event.clientY);
      const slotId = this.linkingSlotId;
      this.linkingSlotId = "";
      setPlacement();
      await setSlotAnchor(profileId, slotId, point.x, point.y);
    });

    const callouts = new Map([...map.querySelectorAll<HTMLElement>("[data-hd-callout]")]
      .map((callout) => [callout.dataset.hdCallout, callout]));
    map.querySelectorAll<HTMLElement>("[data-hd-anchor-slot]").forEach((pin) => {
      const slotId = pin.dataset.hdAnchorSlot ?? "";
      const callout = callouts.get(slotId);
      let draggedControl: HTMLElement | null = null;
      const select = (event: MouseEvent) => {
        if (this.linkingSlotId && event.detail) return;
        event.stopPropagation();
        if (event.currentTarget === draggedControl && event.detail) return;
        const slot = getProfile(profileId)?.slots.find((candidate) => candidate.id === slotId);
        if (slot?.itemUuid) {
          selectedEquipmentSlotId = slotId;
          this.revealInspector = true;
          this.requestRender();
        } else if (slot && game.user?.isGM) {
          openSlotDialog(slot);
        }
      };
      for (const control of [pin, callout].filter(Boolean)) {
        if (isEditMode()) {
          this.activateProjectionDrag(control, map, element, profileId, slotId, (moved) => {
            draggedControl = moved ? control : null;
          });
        }
        const highlight = () => {
          const active = [pin, callout].some((node) => node?.matches(":hover,:focus"));
          pin.classList.toggle("is-highlighted", active);
          callout?.classList.toggle("is-highlighted", active);
          if (active && callout?.hidden) this.drawSlotLinks(element);
          else this.highlightPath(map, pin, active);
        };
        control.addEventListener("click", select);
        for (const event of ["pointerenter", "pointerleave", "focus", "blur"]) {
          control.addEventListener(event, highlight);
        }
      }
    });
  }

  private activateProjectionDrag(control: HTMLElement, map: HTMLElement, element: HTMLElement, profileId: string,
    slotId: string, setDragged: (dragged: boolean) => void): void {
    const isLabel = control.hasAttribute("data-hd-callout");
    const xKey = isLabel ? "hdLabelX" : "hdAnchorX";
    const yKey = isLabel ? "hdLabelY" : "hdAnchorY";
    const lines = map.querySelector<SVGSVGElement>("[data-hd-link-lines]");
    let drag: {
      pointerId: number; pointerX: number; pointerY: number;
      startX: number; startY: number; previousX?: string; previousY?: string; moved: boolean;
    } | undefined;
    let saving = false;

    control.addEventListener("pointerdown", (event) => {
      if (!game.user?.isGM || event.button !== 0 || !event.isPrimary || this.linkingSlotId || drag || saving) return;
      const previousX = control.dataset[xKey];
      const previousY = control.dataset[yKey];
      const label = control.getBoundingClientRect();
      const bounds = lines.getBoundingClientRect();
      setDragged(false);
      drag = {
        pointerId: event.pointerId, pointerX: event.clientX, pointerY: event.clientY,
        startX: isLabel ? 100 * (label.left - bounds.left) / Math.max(1, bounds.width - label.width) : Number(previousX),
        startY: isLabel ? 100 * (label.top - bounds.top) / Math.max(1, bounds.height - label.height) : Number(previousY),
        previousX, previousY, moved: false
      };
      control.setPointerCapture(event.pointerId);
    });

    control.addEventListener("pointermove", (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.pointerX;
      const dy = event.clientY - drag.pointerY;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      setDragged(true);
      control.classList.add("is-dragging");
      const bounds = isLabel ? lines.getBoundingClientRect() : this.getShipImageRect(map);
      const width = Math.max(1, bounds.width - (isLabel ? control.offsetWidth : 0));
      const height = Math.max(1, bounds.height - (isLabel ? control.offsetHeight : 0));
      control.dataset[xKey] = String(Math.min(100, Math.max(0, drag.startX + 100 * dx / width)));
      control.dataset[yKey] = String(Math.min(100, Math.max(0, drag.startY + 100 * dy / height)));
      this.syncShipLinks(element);
    });

    const finish = async (event: PointerEvent) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const previous = drag;
      drag = undefined;
      control.classList.remove("is-dragging");
      if (!previous.moved) return;
      saving = true;
      try {
        const x = Number(control.dataset[xKey]);
        const y = Number(control.dataset[yKey]);
        const position = isLabel ? { labelPosition: { x, y } } : { anchorX: x, anchorY: y };
        if (event.type === "pointerup" && await setSlotProjectionPosition(profileId, slotId, position)) return;
      } catch (error) {
        const message = isLabel ? "Could not move the label" : "Could not move the hardpoint";
        console.warn(`HoloDock: ${message}`, error);
        ui.notifications?.error?.(hdT(message));
      } finally {
        saving = false;
      }
      if (previous.previousX === undefined) delete control.dataset[xKey];
      else control.dataset[xKey] = previous.previousX;
      if (previous.previousY === undefined) delete control.dataset[yKey];
      else control.dataset[yKey] = previous.previousY;
      this.syncShipLinks(element);
    };
    control.addEventListener("pointerup", finish);
    control.addEventListener("pointercancel", finish);
    control.addEventListener("lostpointercapture", finish);
  }

  private highlightPath(map: HTMLElement, pin: HTMLElement, active: boolean): void {
    const path = map.querySelector(`[data-hd-path="${CSS.escape(pin.dataset.hdAnchorSlot ?? "")}"]`);
    path?.classList.toggle("is-highlighted", active);
  }

  getImageAnchorPoint(map: HTMLElement, clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.getShipImageRect(map);
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  }

  getShipImageRect(map: HTMLElement): DOMRect {
    const img = map.querySelector<HTMLImageElement>("img");
    const rect = img?.getBoundingClientRect();
    if (rect?.width && rect?.height && img?.naturalWidth && img?.naturalHeight) {
      const imageRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = rect.width / rect.height;
      if (imageRatio > boxRatio) {
        const height = rect.width / imageRatio;
        const top = rect.top + (rect.height - height) / 2;
        return new DOMRect(rect.left, top, rect.width, height);
      }
      const width = rect.height * imageRatio;
      const left = rect.left + (rect.width - width) / 2;
      return new DOMRect(left, rect.top, width, rect.height);
    }
    if (rect?.width && rect?.height) return rect;
    return map.getBoundingClientRect();
  }

  positionSlotPins(element: HTMLElement): void {
    const map = element.querySelector<HTMLElement>("[data-hd-ship-map]");
    if (!map) return;
    const imageRect = this.getShipImageRect(map);
    const mapRect = map.getBoundingClientRect();
    element.querySelectorAll<HTMLElement>("[data-hd-anchor-slot]").forEach((pin) => {
      const anchorX = Number(pin.dataset.hdAnchorX);
      const anchorY = Number(pin.dataset.hdAnchorY);
      if (!Number.isFinite(anchorX) || !Number.isFinite(anchorY)) return;
      const x = imageRect.left - mapRect.left + (imageRect.width * anchorX) / 100;
      const y = imageRect.top - mapRect.top + (imageRect.height * anchorY) / 100;
      pin.style.left = `${x}px`;
      pin.style.top = `${y}px`;
    });
  }

  syncShipLinks(element: HTMLElement): void {
    this.positionSlotPins(element);
    this.drawSlotLinks(element);
  }

  drawSlotLinks(element: HTMLElement): void {
    const svg = element.querySelector<SVGSVGElement>("[data-hd-link-lines]");
    const map = svg?.parentElement;
    if (!svg?.isConnected || !map) return;
    const bounds = svg.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const image = this.getShipImageRect(map);
    svg.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);

    const feedback = this.activationFeedback;
    const callouts = new Map([...map.querySelectorAll<HTMLElement>("[data-hd-callout]")]
      .map((label) => [label.dataset.hdCallout, label]));
    const entries = [...map.querySelectorAll<HTMLElement>("[data-hd-anchor-slot]")].map((pin) => {
      const id = pin.dataset.hdAnchorSlot;
      const label = callouts.get(id);
      const rect = pin.getBoundingClientRect();
      const labelX = Number(label?.dataset.hdLabelX);
      const labelY = Number(label?.dataset.hdLabelY);
      return {
        pin, id,
        label,
        labelX, labelY,
        manual: Number.isFinite(labelX) && Number.isFinite(labelY),
        x: rect.left + rect.width / 2 - bounds.left,
        y: rect.top + rect.height / 2 - bounds.top,
        right: Number(pin.dataset.hdAnchorX) >= 50,
        selected: pin.getAttribute("aria-pressed") === "true",
        active: feedback?.profileId === this.renderedProfileId && feedback.slotId === id && feedback.expiresAt > Date.now()
      };
    });
    const firstProjection = !this.projectedShips.has(this.renderedProfileId);
    this.projectedShips.add(this.renderedProfileId);
    const paths = document.createDocumentFragment();
    const drawCallout = (entry: typeof entries[number], left: number, centerY: number, width: number, right: boolean) => {
      const { pin, label, id, x, y, selected, active } = entry;
      const endX = right ? left : left + width;
      const control = (endX - x) * .55;
      const bend = (right ? 1 : -1) * Math.max(0, 17 - Math.abs(centerY - y));
      label.style.left = `${left}px`;
      label.style.top = `${centerY}px`;
      label.dataset.hdSide = right ? "right" : "left";
      pin.classList.toggle("is-firing", active);
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M ${x} ${y} C ${x + control} ${y + bend}, ${endX - control} ${centerY + bend}, ${endX} ${centerY}`);
      path.setAttribute("data-hd-path", id);
      path.setAttribute("pathLength", "100");
      path.classList.add("hd-link-line", pin.dataset.hdAnchorState || "is-empty");
      for (const name of pin.classList) if (name.startsWith("category-")) path.classList.add(name);
      path.classList.toggle("is-highlighted", pin.matches(":hover,:focus") || label.matches(":hover,:focus"));
      path.classList.toggle("is-selected", selected);
      path.classList.toggle("is-firing", active);
      path.classList.toggle("is-entering", firstProjection && !active);
      paths.append(path);
    };

    for (const entry of entries.filter((entry) => entry.manual)) {
      const { label, labelX, labelY, x } = entry;
      label.hidden = false;
      const width = label.offsetWidth;
      const height = label.offsetHeight;
      const left = Math.max(0, bounds.width - width) * labelX / 100;
      const centerY = height / 2 + Math.max(0, bounds.height - height) * labelY / 100;
      drawCallout(entry, left, centerY, width, left + width / 2 >= x);
    }

    for (const right of [false, true]) {
      const side = entries.filter((entry) => !entry.manual && entry.right === right && entry.label).sort((a, b) => a.y - b.y);
      if (!side.length) continue;
      const sample = side[0].label;
      sample.hidden = false;
      const labelWidth = sample.offsetWidth;
      const labelHeight = sample.offsetHeight;
      const inset = Math.min(bounds.width * .035, 18);
      const top = inset + labelHeight / 2;
      const bottom = bounds.height - top;
      const spacing = labelHeight + 5;
      const limit = Math.max(1, Math.floor((bottom - top) / spacing) + 1);
      const visible = side.slice(0, limit);
      const pinned = side.find((entry) => entry.selected || entry.pin.matches(":focus,:hover"));
      if (pinned && !visible.includes(pinned)) visible[visible.length - 1] = pinned;
      visible.sort((a, b) => a.y - b.y);
      const visibleSet = new Set(visible);
      for (const entry of side) entry.label.hidden = !visibleSet.has(entry);
      const midpoint = (top + bottom) / 2;
      const desired = visible.map((entry) => midpoint + (entry.y - midpoint) * .8 + (right ? 13 : -13));
      const positions = distributeCallouts(desired, top, bottom, spacing);
      const labelLeft = right
        ? Math.min(bounds.width - inset - labelWidth, image.right - bounds.left + inset)
        : Math.max(inset, image.left - bounds.left - labelWidth - inset);
      for (const [index, entry] of visible.entries()) {
        drawCallout(entry, labelLeft, positions[index], labelWidth, right);
      }
    }
    svg.replaceChildren(paths);
  }

  async close(options = {}) {
    const shipPicker = this.shipPicker;
    this.shipPicker = undefined;
    await shipPicker?.dialog.close();
    if (this.renderFrame) {
      const cancel = globalThis.cancelAnimationFrame ?? window.clearTimeout;
      cancel(this.renderFrame);
      this.renderFrame = undefined;
    }
    window.clearTimeout(this.cooldownTimer);
    this.slotMenuListeners?.abort();
    this.bayListeners?.abort();
    this.bayListeners = undefined;
    this.bayKey = "";
    this.linkResizeObserver?.disconnect();
    this.linkResizeObserver = undefined;
    holodockApp = null;
    return super.close(options);
  }
}

async function openHoloDock(): Promise<HoloDockApp> {
  if (holodockOpenPromise) return holodockOpenPromise;

  holodockOpenPromise = (async () => {
    if (!holodockApp) holodockApp = new HoloDockApp();
    await holodockApp.render(true);
    return holodockApp;
  })().finally(() => {
    holodockOpenPromise = null;
  });

  return holodockOpenPromise;
}

function registerSettings(): void {
  game.settings.register(MODULE_ID, SETTING_PROFILES, {
    name: "HoloDock Ship Profiles",
    hint: "World-level ship profile and loadout data.",
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange: () => {
      refreshOpenApp();
      announceTravelShip();
    }
  });

  game.settings.register(MODULE_ID, SETTING_ACTIVE_SHIP, {
    name: "HoloDock Active Ship",
    hint: "The ship the party is using.",
    scope: "world",
    config: false,
    type: String,
    default: "",
    onChange: () => {
      // Everyone moves to the new active ship. They can still switch to another one afterwards.
      selectedProfileId = "";
      selectedEquipmentSlotId = "";
      refreshOpenApp();
      announceTravelShip();
    }
  });

  game.settings.register(MODULE_ID, SETTING_CATEGORIES, {
    name: "HoloDock Slot Categories",
    hint: "Reusable equipment slot categories for HoloDock.",
    scope: "world",
    config: false,
    type: Array,
    default: DEFAULT_CATEGORIES,
    onChange: refreshOpenApp
  });

  game.settings.register(MODULE_ID, SETTING_DEFAULT_PROFILE, {
    name: "HoloDock Default Ship Profile",
    hint: "The ship profile this user opens by default.",
    scope: "client",
    config: false,
    type: String,
    default: "",
    onChange: refreshOpenApp
  });

  game.settings.register(MODULE_ID, SETTING_CHAT_CARDS_ENABLED, {
    name: "Enable Chat Cards",
    hint: "Post HoloDock activation results and install request cards to chat.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });
}

function registerApi(): void {
  const api = {
    open: openHoloDock,
    getProfiles,
    getProfile,
    getActiveShip,
    setActiveShip,
    setShipFuel,
    getTravelShip,
    spendTravelFuel,
    createProfile,
    updateProfileMetadata,
    updateProfilePermissions,
    deleteProfile,
    upsertSlot,
    deleteSlot,
    upsertStat,
    deleteStat,
    setSlotAnchor,
    clearSlotAnchor,
    equipItem,
    unequipItem,
    getCategories,
    getShipPowerBudget,
    getShipEquipmentData,
    isShipEquipment,
    validateItemForSlot,
    setShipEquipmentData,
    updateShipEquipmentDurability,
    updateShipEquipmentPowerState,
    updateShipEquipmentPowerAllocation,
    activateEquipment
  };

  game.holodock = api;
  const module = game.modules.get(MODULE_ID);
  if (module) module.api = api;
}

function getHoloSuiteApi(): any {
  const holosuite = game.modules.get("holosuite-core");
  return (holosuite?.active ? holosuite.api : null)
    ?? game.holosuite
    ?? (globalThis as any).HoloSuiteCoreApi
    ?? null;
}

function registerWithHoloSuite(): boolean {
  const api = getHoloSuiteApi();
  if (!api?.registerApp) return false;

  const registration: HoloSuiteAppRegistration = {
    brandingInApp: true,
    id: MODULE_ID,
    title: "HoloDock",
    icon: "fas fa-rocket",
    premium: false,
    playerVisible: true,
    description: "View and manage system-agnostic ship loadouts.",
    open: () => openHoloDock()
  };
  api.registerApp(registration);
  api.registerWhatsNew?.({
    moduleId: MODULE_ID,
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
  });
  return true;
}

function registerWithHoloSuiteWhenReady(): void {
  if (registerWithHoloSuite()) return;

  let attempts = 0;
  const retry = () => {
    attempts += 1;
    if (registerWithHoloSuite() || attempts >= 20) return;
    window.setTimeout(retry, 250);
  };

  Hooks.once("holosuite-core.apiReady", () => registerWithHoloSuite());
  window.setTimeout(retry, 250);
}

Hooks.once("init", async () => {
  registerSettings();
  Handlebars.registerHelper("hdT", hdT);
  await loadTemplates([TEMPLATE_PATH]);
});

Hooks.once("ready", () => {
  registerApi();
  announceTravelShip();
  registerSocketHandlers();
  const refreshInstalledItem = (item) => {
    const uuid = item?.uuid;
    if (!uuid) return;
    itemResolveCache.delete(uuid);
    if (getSelectedProfile()?.slots.some((slot) => slot.itemUuid === uuid)) refreshOpenApp();
  };
  Hooks.on("updateItem", refreshInstalledItem);
  Hooks.on("deleteItem", refreshInstalledItem);
  Hooks.on("createItem", refreshInstalledItem);
  Hooks.on("updateCombat", (_combat, changes) => {
    if (changes?.round !== undefined) refreshOpenApp();
  });
  Hooks.on("deleteCombat", refreshOpenApp);
  Hooks.on("getApplicationHeaderButtons", addItemSheetHeaderButton);
  Hooks.on("getApplicationV1HeaderButtons", addItemSheetHeaderButton);
  Hooks.on("getDocumentSheetHeaderButtons", addItemSheetHeaderButton);
  Hooks.on("getItemSheetHeaderButtons", addItemSheetHeaderButton);
  Hooks.on("getHeaderControlsApplicationV2", addItemSheetHeaderControl);
  Hooks.on("renderDialog", styleHoloDockDialog);
  Hooks.on("renderApplicationV1", styleHoloDockDialog);
  Hooks.on("renderItemSheet", activateItemSheetHeaderAction);
  Hooks.on("renderItemSheetV2", activateItemSheetHeaderAction);
  Hooks.on("renderApplication", activateItemSheetHeaderAction);
  Hooks.on("renderApplicationV1", activateItemSheetHeaderAction);
  Hooks.on("renderApplicationV2", activateItemSheetHeaderAction);
  Hooks.on("renderChatMessage", activateInstallRequestChatCard);
  Hooks.on("renderChatMessageHTML", activateInstallRequestChatCard);
  registerWithHoloSuiteWhenReady();
  console.log(`${MODULE_ID} | Ready. API available at game.holodock.`);
});
