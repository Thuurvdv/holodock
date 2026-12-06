import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const bundle = readFileSync(new URL("../dist/main.js", import.meta.url), "utf8");

function setup() {
  const callbacks = new Map();
  const socketListeners = new Map();
  const responses = [];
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

  const core = { active: true, api: { registerApp() {} } };
  const game = {
    user: gm,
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
    Hooks: {
      once: (event, callback) => callbacks.set(event, callback),
      on() {},
      callAll() {}
    },
    game,
    ui: {},
    window: { setTimeout() {} },
    console: { log() {}, warn() {} },
    fromUuid: async (uuid) => uuid === item.uuid ? item : null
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
    responses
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
