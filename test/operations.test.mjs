import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const bundle = readFileSync(new URL("../dist/main.js", import.meta.url), "utf8");

function setup() {
  const callbacks = new Map();
  const socketListeners = new Map();
  const responses = [];
  const cards = [];
  const hooks = [];
  const combats = Object.assign(new Map(), { active: null });
  const settings = new Map([["chatCardsEnabled", false]]);
  const gm = { id: "gm", isGM: true, active: true };
  const player = { id: "player", isGM: false, active: true };
  const users = new Map([[gm.id, gm], [player.id, player]]);
  const item = {
    uuid: "Item.pulseCannon",
    name: "Pulse cannon",
    documentName: "Item",
    flag: {},
    getFlag() { return this.flag; },
    async setFlag(_module, _name, value) { this.flag = structuredClone(value); },
    async unsetFlag() { this.flag = {}; }
  };
  const items = new Map([[item.uuid, item]]);
  // Copies are created through the Item's own document class.
  class FakeItem {
    static failNext = false;
    static async create(data) {
      if (FakeItem.failNext) throw new Error("creation failed");
      const copy = Object.assign(new FakeItem(), {
        ...item, name: data.name, uuid: `Item.copy${items.size}`, flag: structuredClone(data.flags.holodock.shipEquipment)
      });
      items.set(copy.uuid, copy);
      return copy;
    }
    toObject() { return { _id: "source", name: this.name, flags: { holodock: { shipEquipment: structuredClone(this.flag) } } }; }
  }
  Object.setPrototypeOf(item, FakeItem.prototype);

  const core = { active: true, api: { registerApp() {} } };
  const game = {
    user: gm,
    combats,
    users: Object.assign(users, { contents: [gm, player], activeGM: gm }),
    settings: {
      get: (_module, key) => settings.get(key),
      set: async (_module, key, value) => settings.set(key, value)
    },
    modules: new Map([["holosuite-core", core], ["holodock", {}]]),
    socket: {
      on: (event, callback) => socketListeners.set(event, callback),
      emit: (_event, response) => responses.push(response)
    }
  };

  runInNewContext(bundle, {
    foundry: { utils: { deepClone: structuredClone, escapeHTML: String } },
    Application: class {},
    Dialog: { confirm: async () => true },
    ChatMessage: { create: async (data) => { cards.push(data.content); return data; } },
    Hooks: {
      once: (event, callback) => callbacks.set(event, callback),
      on() {},
      callAll: (name, ...details) => hooks.push([name, ...details])
    },
    game,
    ui: {},
    window: { setTimeout() {} },
    console: { log() {}, warn() {} },
    fromUuid: async (uuid) => items.get(uuid) ?? null
  });
  callbacks.get("ready")();

  const profile = {
    id: "ship",
    permissions: { allowPlayerActivate: true },
    slots: [{ id: "mount", category: "Weapons", label: "Forward mount", itemUuid: item.uuid }]
  };
  settings.set("profiles", { ship: profile });

  return {
    api: game.holodock,
    item,
    game,
    profile,
    player,
    receive: socketListeners.get("module.holodock"),
    responses,
    settings,
    items,
    cards,
    combats,
    FakeItem,
    hooks
  };
}

async function fitCannon(api, item) {
  await api.setShipEquipmentData(item, {
    enabled: true,
    category: "Weapons",
    activation: { enabled: true, resourceCost: "1 cell", durabilityCost: 1, cooldown: 3 },
    durability: { enabled: true, value: 5, max: 5 },
    power: { enabled: true, draw: 5, allocated: 5.5 }
  });
}

test("GM activation derives durability and cooldown from the current equipment", async () => {
  const { api, item } = setup();
  await fitCannon(api, item);
  await api.setShipEquipmentData(item, { enabled: true, activation: { cooldown: 0 } });
  const first = await api.activateEquipment(item);
  const second = await api.activateEquipment(item);
  assert.equal(first.stateSaved, true);
  assert.equal(second.ok, true);
  assert.equal(item.flag.durability.value, 3);
  assert.equal(item.flag.power.allocated, 6);
  assert.ok(item.flag.activation.lastActivatedAt > 0);
  assert.ok(first.consequences.includes("Resource cost: 1 cell"));
});

test("whole-number allocation can exceed required power and only contributes to draw while online", async () => {
  const { api, item } = setup();
  await fitCannon(api, item);
  const budget = () => api.getShipPowerBudget({
    powerCapacity: 8,
    slots: [{ item: { equipment: api.getShipEquipmentData(item) } }]
  });
  await api.updateShipEquipmentPowerAllocation(item, 8.5);
  assert.equal(item.flag.power.draw, 5);
  assert.equal(budget().used, 9);
  assert.equal(budget().overage, 1);
  await api.updateShipEquipmentPowerState(item, false);
  assert.equal(budget().used, 0);
  assert.equal(item.flag.power.allocated, 9);
  await api.updateShipEquipmentPowerState(item, true);
  await api.updateShipEquipmentPowerAllocation(item, 4.25);
  assert.equal(item.flag.power.allocated, 4);
  const activation = await api.activateEquipment(item);
  assert.equal(activation.blocked, true);
  assert.equal(item.flag.durability.value, 5);
});

test("GM handles an authorized player activation once and uses the installed Item's settings", async () => {
  const { api, item, receive, responses } = setup();
  await fitCannon(api, item);
  const request = {
    action: "saveActivationConsequences",
    requestId: "activate-test",
    userId: "player",
    profileId: "ship",
    slotId: "mount",
    itemUuid: item.uuid
  };
  await Promise.all([receive(request), receive(request)]);
  assert.equal(item.flag.durability.value, 4);
  assert.equal(item.flag.activation.resourceCost, "1 cell");
  assert.equal(responses.length, 1);
  assert.equal(responses[0].ok, true);
});

test("hidden ships reject player operation through both the API and GM socket handler", async () => {
  const { api, item, game, profile, player, receive, responses } = setup();
  await fitCannon(api, item);
  profile.permissions.hiddenFromPlayers = true;
  await receive({
    action: "saveActivationConsequences",
    requestId: "activate-hidden",
    userId: player.id,
    profileId: profile.id,
    slotId: profile.slots[0].id,
    itemUuid: item.uuid
  });
  game.user = player;
  const result = await api.activateEquipment(item, { profile, slot: profile.slots[0] });
  assert.equal(responses[0].ok, false);
  assert.equal(result.blocked, true);
  assert.equal(item.flag.durability.value, 5);
});

test("existing profile data keeps slot names, hardpoints, and zero-valued statistics", () => {
  const { api, profile } = setup();
  Object.assign(profile.slots[0], { anchorX: 42.5, anchorY: 33.25 });
  profile.stats = [{ id: "crew", label: "Crew", value: 0, note: "Currently uncrewed" }];
  const existing = api.getProfile(profile.id);
  assert.equal(existing.slots[0].label, "Forward mount");
  assert.equal(existing.slots[0].anchorX, 42.5);
  assert.equal(existing.slots[0].anchorY, 33.25);
  assert.equal(existing.slots[0].labelPosition, undefined);
  assert.equal(existing.stats[0].value, "0");
  assert.equal(existing.stats[0].note, "Currently uncrewed");
});

test("older fractional power settings read as whole units", async () => {
  const { api, item, profile } = setup();
  await fitCannon(api, item);
  Object.assign(item.flag.power, { allocated: 5.6, draw: 4.7 });
  profile.powerCapacity = 8.4;
  const equipment = api.getShipEquipmentData(item);
  assert.equal(equipment.power.allocated, 6);
  assert.equal(equipment.power.draw, 5);
  assert.equal(api.getProfile(profile.id).powerCapacity, 8);
  assert.equal(api.getShipPowerBudget({ powerCapacity: 8.4, slots: [{ item: { equipment: item.flag } }] }).remaining, 2);
});

test("equipment without costs reports a successful activation", async () => {
  const { api, item, settings, cards } = setup();
  settings.set("chatCardsEnabled", true);
  await api.setShipEquipmentData(item, { enabled: true, activation: { enabled: true, label: "Fire" } });
  const result = await api.activateEquipment(item);
  assert.equal(result.ok, true);
  assert.equal(result.message, "Ship equipment activated.");
  assert.match(cards[0], /<dd>Activated<\/dd>/);
});

test("a cooldown blocks reactivation outside combat until its time has passed", async () => {
  const { api, item } = setup();
  await fitCannon(api, item);
  await api.activateEquipment(item);
  const blocked = await api.activateEquipment(item);
  assert.equal(blocked.blocked, true);
  assert.match(blocked.message, /3 rounds remaining/);
  assert.equal(item.flag.durability.value, 4);
  item.flag.activation.lastActivatedAt -= 18_001;
  assert.equal((await api.activateEquipment(item)).ok, true);
});

test("a cooldown started in combat follows that combat's rounds and ends with it", async () => {
  const { api, item, combats } = setup();
  await fitCannon(api, item);
  const combat = { id: "fight", active: true, round: 2 };
  combats.set(combat.id, combat);
  combats.active = combat;
  await api.activateEquipment(item);
  item.flag.activation.lastActivatedAt -= 60_000;
  combat.round = 4;
  assert.match((await api.activateEquipment(item)).message, /1 round remaining/);
  combat.round = 5;
  assert.equal((await api.activateEquipment(item)).ok, true);
  combats.delete(combat.id);
  combats.active = null;
  assert.equal((await api.activateEquipment(item)).ok, true);
});

test("an authorized player cannot bypass a cooldown through the GM socket", async () => {
  const { api, item, receive, responses } = setup();
  await fitCannon(api, item);
  const request = { action: "saveActivationConsequences", userId: "player", profileId: "ship", slotId: "mount", itemUuid: item.uuid };
  await receive({ ...request, requestId: "one" });
  await receive({ ...request, requestId: "two" });
  assert.deepEqual(responses.map((response) => response.ok), [true, false]);
  assert.equal(item.flag.durability.value, 4);
});

test("installing equipment that is already in use gives the second slot its own copy", async () => {
  const { api, item, items, profile, settings } = setup();
  await fitCannon(api, item);
  await api.updateShipEquipmentDurability(item, 2);
  profile.slots.push({ id: "aft", category: "Weapons", label: "Aft mount" });
  assert.equal(await api.equipItem("ship", "aft", item.uuid), true);
  const [mount, aft] = settings.get("profiles").ship.slots;
  assert.equal(mount.itemUuid, item.uuid);
  assert.notEqual(aft.itemUuid, item.uuid);
  assert.equal(items.get(aft.itemUuid).flag.durability.value, 5);
  assert.equal(item.flag.durability.value, 2);
});

test("compendium items are installed as world copies and failures are reported", async () => {
  const { api, item, items, profile, settings, FakeItem } = setup();
  item.uuid = "Compendium.pack.Item.pulseCannon";
  item.setFlag = async () => { throw new Error("locked compendium"); };
  items.set(item.uuid, item);
  profile.slots = [{ id: "aft", category: "Weapons", label: "Aft mount" }];
  FakeItem.failNext = true;
  assert.equal(await api.equipItem("ship", "aft", item.uuid), false);
  FakeItem.failNext = false;
  assert.equal(await api.equipItem("ship", "aft", item.uuid), true);
  const installed = items.get(settings.get("profiles").ship.slots[0].itemUuid);
  assert.match(installed.uuid, /^Item\./);
  assert.equal(installed.flag.enabled, true);
});

test("systems shut down by damage or missing power restart, but a manual shutdown stays off", async () => {
  const { api, item } = setup();
  await fitCannon(api, item);
  await api.updateShipEquipmentDurability(item, 0);
  assert.equal(item.flag.power.online, false);
  await api.updateShipEquipmentDurability(item, 3);
  assert.equal(item.flag.power.online, true);
  await api.updateShipEquipmentPowerAllocation(item, 0);
  assert.equal(item.flag.power.online, false);
  await api.updateShipEquipmentPowerAllocation(item, 5);
  assert.equal(item.flag.power.online, true);
  await api.updateShipEquipmentPowerState(item, false);
  await api.updateShipEquipmentDurability(item, 0);
  await api.updateShipEquipmentDurability(item, 5);
  assert.equal(item.flag.power.online, false);
});

test("editing one ship field keeps the others", async () => {
  const { api } = setup();
  await api.updateProfileMetadata("ship", { name: "Wayfarer", shipClass: "Freighter", image: "ship.webp", powerCapacity: 40 });
  await api.updateProfileMetadata("ship", { powerCapacity: 50 });
  const { name, shipClass, image, powerCapacity } = api.getProfile("ship");
  assert.deepEqual([name, shipClass, image, powerCapacity], ["Wayfarer", "Freighter", "ship.webp", 50]);
});

test("the active ship is shared by the world and revealed before players use it", async () => {
  const { api, game, player, profile, settings } = setup();
  profile.permissions.hiddenFromPlayers = true;
  assert.equal(api.getTravelShip(), null);
  assert.equal(await api.setActiveShip("ship"), true);
  assert.equal(settings.get("activeShip"), "ship");
  assert.equal(api.getProfile("ship").permissions.hiddenFromPlayers, false);
  await api.updateProfileMetadata("ship", { miniature: "ship.png", miniatureRotation: -90 });
  game.user = player;
  const ship = api.getTravelShip();
  assert.deepEqual([ship.miniature, ship.miniatureRotation, ship.fuel], ["ship.png", 270, null]);
  assert.equal(await api.setActiveShip("ship"), false);
  assert.equal(await api.spendTravelFuel(1), false);
});

test("the active ship cannot be swapped during a trip", async () => {
  const { api, game, settings, profile } = setup();
  settings.get("profiles").second = { ...profile, id: "second" };
  await api.setActiveShip("ship");
  let trip = { title: "Outer Rim" };
  game.modules.set("galaxy-map", { active: true, api: { getTripInProgress: () => trip } });
  assert.equal(await api.setActiveShip("second"), false);
  trip = null;
  assert.equal(await api.setActiveShip("second"), true);
});

test("fuel is optional, is spent by trips and never drops below zero", async () => {
  const { api } = setup();
  await api.setActiveShip("ship");
  assert.equal(await api.spendTravelFuel(5), false);
  await api.updateProfileMetadata("ship", { fuel: { enabled: true, max: 20, value: 20 } });
  for (let leg = 0; leg < 3; leg++) await api.spendTravelFuel(5 / 3);
  assert.ok(Math.abs(api.getTravelShip().fuel.value - 15) < 0.001);
  await api.updateProfileMetadata("ship", { fuel: { max: 30 } });
  assert.ok(Math.abs(api.getTravelShip().fuel.value - 15) < 0.001);
  await api.spendTravelFuel(100);
  assert.equal(api.getTravelShip().fuel.value, 0);
  await api.setShipFuel("ship", 99);
  assert.equal(api.getTravelShip().fuel.value, 30);
});
