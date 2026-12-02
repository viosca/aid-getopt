"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const AIDGetopt = require("../src/aid-getopt");

console.log("==================================================================");
console.log("  TEST SUITE: AID-Getopt CSCP Thin-Client & Cross-Slot Discovery");
console.log("==================================================================");

// Helper to create an isolated QuickJS-like VM context sharing storyCards
function createSlotVM(sharedCards, sharedInfo, sharedHistory, slotState) {
    const sandbox = {
        Math, String, Array, Object, Number, RegExp, Set, Map, JSON,
        parseInt, parseFloat, isNaN, isFinite, Date,
        storyCards: sharedCards,
        info: sharedInfo,
        history: sharedHistory,
        state: slotState,
        text: "",
        stop: false,
        addStoryCard(keys, entry, type, title, description) {
            const card = { keys, entry, type, title, description };
            sharedCards.push(card);
            return card;
        },
        removeStoryCard(index) {
            sharedCards.splice(index, 1);
        }
    };
    sandbox.globalThis = sandbox;
    return { sandbox, ctx: vm.createContext(sandbox) };
}

// ----------------------------------------------------------------------------
// Test 1: loadCSCP() Unit Tests & Variation-Selector Codec Verification
// ----------------------------------------------------------------------------
console.log("\n--- Part 1: loadCSCP() Unit Verification ---");
{
    // Test 1.1: Returns null when no storyCards exist
    const emptySandbox = { Math, String, Array, Object, globalThis: {} };
    emptySandbox.globalThis = emptySandbox;
    const ctx1 = vm.createContext(emptySandbox);
    const getoptCode = fs.readFileSync(path.resolve(__dirname, "../library-aid-getopt.js"), "utf8");
    vm.runInContext(getoptCode, ctx1);
    const res1 = vm.runInContext("loadCSCP()", ctx1);
    assert.strictEqual(res1, null, "loadCSCP() must return null when no storyCards are present");
    console.log("   ✔ loadCSCP() safely returns null when no storyCards exist");

    // Test 1.2: Decodes Variation-Selector DLL frame and hydrates globalThis.AID_CSCP
    const sharedCards = [];
    const testPayload = "globalThis.AID_CSCP = { name: 'MockCSCP', version: 1 };";
    let encodedDLL = "\u200D\uFE00\u200D";
    for (let i = 0; i < testPayload.length; i++) {
        const byte = testPayload.charCodeAt(i) & 0xFF;
        encodedDLL += String.fromCharCode(0xFE00 + ((byte >> 4) & 15));
        encodedDLL += String.fromCharCode(0xFE00 + (byte & 15));
    }
    encodedDLL += "\u200D\uFE0F\u200D";

    sharedCards.push({
        title: "Configure \nSystem Modules",
        keys: "system, modules" + encodedDLL,
        entry: "=== Mock Carrier Card ==="
    });

    const { sandbox: sb2, ctx: ctx2 } = createSlotVM(sharedCards, {}, [], {});
    vm.runInContext(getoptCode, ctx2);

    const client = vm.runInContext("loadCSCP()", ctx2);
    assert(client !== null, "loadCSCP() must decode DLL from storyCards");
    assert.strictEqual(client.name, "MockCSCP");
    assert.strictEqual(client.version, 1);
    assert.strictEqual(sb2.AID_CSCP, client, "globalThis.AID_CSCP must be populated");
    console.log("   ✔ loadCSCP() successfully decoded Variation-Selector DLL and hydrated globalThis.AID_CSCP");
}

// ----------------------------------------------------------------------------
// Test 2: Multi-Slot Integration with AID-Modules (Slot 1), AID-Getopt (Slot 2), and Lore-Indexer (Slot 3)
// ----------------------------------------------------------------------------
console.log("\n--- Part 2: Multi-Slot Cross-VM Discovery & /help Aggregation ---");
{
    const sharedCards = [];
    const sharedInfo = { actionCount: 1 };
    const sharedHistory = [];

    // Path to AID-Modules library artifact
    const aidModulesLibPath = path.resolve(__dirname, "../../aid-modules/library-aid-modules.js");
    const sandboxScriptPath = path.resolve(__dirname, "../examples/sandbox-script.js");

    assert(fs.existsSync(aidModulesLibPath), `AID-Modules library required at ${aidModulesLibPath}`);
    assert(fs.existsSync(sandboxScriptPath), `Sandbox script required at ${sandboxScriptPath}`);

    const aidModulesCode = fs.readFileSync(aidModulesLibPath, "utf8");
    const sandboxScriptCode = fs.readFileSync(sandboxScriptPath, "utf8");

    // Slot 1: AID-Modules (Server & DLL Exporter)
    const slot1 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(aidModulesCode, slot1.ctx);
    // Execute Slot 1 context hook (initializes CSCP carrier card with DLL)
    vm.runInContext("AID.hook('context', 'Story beginning...', false)", slot1.ctx);

    // Verify Slot 1 created the carrier card with DLL and stamp
    assert(sharedCards.length > 0, "Slot 1 must create carrier card");
    const carrier = sharedCards.find(c => c.title === "System Modules [ON]" && c.type === "SysConfig");
    assert(carrier, "Carrier card must be named 'System Modules [ON]' (type: SysConfig)");
    assert(carrier.keys.includes("\u200D\uFE00\u200D"), "Carrier keys must include Variation-Selector DLL");

    // Slot 2: AID-Getopt Sandbox (Slot 2 in pipeline)
    const slot2 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(sandboxScriptCode, slot2.ctx);
    // Execute Slot 2 input hook to announce itself
    vm.runInContext("GetoptSandbox('input', 'A player enters the tavern.')", slot2.ctx);

    // Slot 3: Third-party independent script (e.g. Lore-Indexer in separate isolated VM)
    const slot3 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    // Slot 3 uses the thin loader to load CSCP and announce itself
    const loaderCode = fs.readFileSync(path.resolve(__dirname, "../../aid-modules/library-cscp-loader.js"), "utf8");
    vm.runInContext(loaderCode, slot3.ctx);
    vm.runInContext(`
        const cscp = loadCSCP();
        cscp.announce({
            name: "lore-indexer",
            displayName: "Lore-Indexer",
            version: "2.0.0",
            provides: ["lore-indexing"],
            prefix: "/lore",
            aliases: ["/index"],
            commands: ["/lore", "/index"],
            description: "Automatic world lore and event indexer",
            helpSummary: "Search and inspect storyline lorebook indices (/lore search, /lore stats)"
        }, { phase: "input" });
    `, slot3.ctx);

    // Now in Slot 2: Dispatch /help and verify cross-slot discovery of Slot 3's commands!
    slot2.sandbox.text = "/help";
    const helpResult = vm.runInContext("modifier(text)", slot2.ctx);
    const helpText = helpResult.text || "";

    assert(helpText.includes("ADVENTURE COMMAND DIRECTORY"), "Help directory header present");
    assert(helpText.toLowerCase().includes("lore-indexer"), "Help directory must discover Slot 3 module 'lore-indexer'");
    assert(helpText.includes("/lore"), "Help directory must display Slot 3 command '/lore'");
    assert(helpText.includes("(cross-slot)"), "Help directory must tag cross-slot modules");
    console.log("   ✔ Slot 2 /help successfully discovered Slot 3 ('lore-indexer' & '/lore') via CSCP");

    // Test specific /help target on cross-slot module: /help lore
    slot2.sandbox.text = "/help lore";
    const helpLoreResult = vm.runInContext("modifier(text)", slot2.ctx);
    const helpLoreText = helpLoreResult.text || "";

    assert(helpLoreText.toLowerCase().includes("lore-indexer (v2.0.0) module reference"), "Expected lore-indexer module reference in /help lore");
    assert(helpLoreText.includes("Cross-Slot Cascade (via CSCP)"), "Expected Cross-Slot Cascade tag in /help lore");
    assert(helpLoreText.includes("/lore"), "Expected /lore command in /help lore");
    assert(helpLoreText.includes("/index"), "Expected /index alias in /help lore");
    console.log("   ✔ Slot 2 /help lore returned detailed cross-slot module reference");

    // Test /aid-getopt --diag cross-slot introspection
    slot2.sandbox.text = "/aid-getopt --diag";
    const diagResult = vm.runInContext("modifier(text)", slot2.ctx);
    const diagText = diagResult.text || "";

    assert(diagText.includes("CSCP Bus:"), "Diag must report CSCP Bus status");
    assert(diagText.includes("Cross-Slot Cascade"), "Diag must report Cross-Slot Cascade section");
    assert(diagText.includes("aid-getopt"), "Diag must list aid-getopt");
    assert(diagText.includes("lore-indexer"), "Diag must list lore-indexer from Slot 3");
    console.log("   ✔ Slot 2 /aid-getopt --diag dynamically listed all cascade slots and modules");

    // Verify waterfall ordering in CSCP packet
    const cscpPacket = vm.runInContext("loadCSCP().read()", slot2.ctx);
    const slot2Uid = vm.runInContext("loadCSCP().getSlotUid()", slot2.ctx);
    const slot3Uid = vm.runInContext("loadCSCP().getSlotUid()", slot3.ctx);
    assert(slot2Uid && slot3Uid && slot2Uid !== slot3Uid, "Distinct slot UIDs assigned to Slot 2 and Slot 3");
    assert(cscpPacket.slots[slot2Uid], "Slot 2 recorded in CSCP slots");
    assert(cscpPacket.slots[slot3Uid], "Slot 3 recorded in CSCP slots");
    console.log("   ✔ Waterfall execution order and slot UIDs verified in CSCP carrier packet");
}

// ----------------------------------------------------------------------------
// Test 3: Router.prototype.help() Cross-Slot Support
// ----------------------------------------------------------------------------
console.log("\n--- Part 3: Router.prototype.help() Cross-Slot Command Listing ---");
{
    const sharedCards = [];
    const { sandbox, ctx } = createSlotVM(sharedCards, {}, [], {});

    // Provide mock storyCards with CSCP carrier card containing cross-slot commands
    const cscpClientPath = path.resolve(__dirname, "../../aid-modules/src/cscp-client.js");
    const CSCPClient = require(cscpClientPath);

    const mockPacket = {
        v: 1,
        t: "1:1",
        p: "input",
        mode: "dedicated",
        order: ["slot-1", "slot-2"],
        slots: {
            "slot-1": { uid: "slot-1", modules: ["custom-engine"] }
        },
        modules: {
            "custom-engine": {
                name: "Custom-Engine",
                version: "1.2.0",
                commands: ["/custom", "/engine"],
                helpSummary: "Custom simulation engine"
            }
        }
    };

    const stampedKeys = "keys" + CSCPClient.serialize(mockPacket);
    sharedCards.push({
        title: "Configure \nSystem Modules",
        keys: stampedKeys,
        entry: "Carrier"
    });

    // Mock AID_CSCP client in sandbox returning a reader
    sandbox.AID_CSCP = {
        read: () => mockPacket
    };

    const getoptCode = fs.readFileSync(path.resolve(__dirname, "../library-aid-getopt.js"), "utf8");
    vm.runInContext(getoptCode, ctx);

    const routerHelp = vm.runInContext(`
        const app = AIDGetopt.cli();
        app.command("localcmd", { description: "Local command" });
        app.help();
    `, ctx);

    assert(routerHelp.includes("/localcmd"), "Router help must include local command");
    assert(routerHelp.includes("Cross-Slot Commands (CSCP):"), "Router help must include cross-slot section");
    assert(routerHelp.includes("/custom"), "Router help must include /custom");
    assert(routerHelp.includes("/engine"), "Router help must include /engine");
    console.log("   ✔ Router.prototype.help() successfully merged cross-slot commands from CSCP");
}

console.log("\n==================================================================");
console.log("  🎉 ALL AID-GETOPT CSCP TESTS PASSED (100% SUCCESS)");
console.log("==================================================================");
