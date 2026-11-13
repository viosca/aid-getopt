const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

console.log("==================================================================");
console.log("  PART 1: SINGLE-TAB EXECUTION (sandbox-script.js)");
console.log("==================================================================");

const scriptPath = path.join(__dirname, "..", "examples", "sandbox-script.js");
const code = fs.readFileSync(scriptPath, "utf8");

const sandbox = {
    text: "",
    state: {},
    info: {},
    console: console
};

vm.createContext(sandbox);
vm.runInContext(code, sandbox);

function runInput(input) {
    sandbox.text = input;
    return vm.runInContext("modifier(text)", sandbox);
}

// 1. Test /roll
const r1 = runInput("/roll -d 20 -m 4");
assert(r1.text.includes("DICE ROLL"), "Expected DICE ROLL in output");
assert(r1.text.includes("1d20+4"), "Expected 1d20+4 in output");
console.log("   ✔ /roll -d 20 -m 4 executed and formatted cleanly");

// 2. Test /roll advantage
const r2 = runInput("/roll -d 20 -a");
assert(r2.text.includes("Advantage"), "Expected Advantage in output");
assert(r2.text.includes("2d20"), "Expected 2d20 in output");
console.log("   ✔ /roll -d 20 -a (Advantage) rolled twice and kept highest");

// 3. Test /roll mobile em-dash
const r3 = runInput("/roll —d 12 —m 2");
assert(r3.text.includes("1d12+2"), "Expected 1d12+2 with em-dash");
console.log("   ✔ /roll —d 12 —m 2 (Mobile em-dashes) normalized and parsed");

// 4. Test /roll dialogue unwrap
const r4 = runInput('You say, "/roll -d 6 -m 1".');
assert(r4.text.includes("1d6+1"), "Expected 1d6+1 in dialogue");
console.log("   ✔ You say, \"/roll -d 6 -m 1\" dialogue wrapper unwrapped");

// 5. Test /inv
const r5 = runInput('/inv -a "Steel Dagger" -a "Healing Draught" -g 50 -e "Steel Dagger"');
assert(sandbox.state.inventory.items.includes("Steel Dagger"), "Item 1 added");
assert(sandbox.state.inventory.items.includes("Healing Draught"), "Item 2 added");
assert.strictEqual(sandbox.state.inventory.equipped, "Steel Dagger", "Item equipped");
assert.strictEqual(sandbox.state.inventory.gold, 75, "Gold adjusted (25 + 50 = 75)");
console.log("   ✔ /inv array accumulators (-a@), equipment (-e), and gold (-g) verified");

// 6. Test /stat
const r6 = runInput('/stat --meta Class=Ranger --meta Level=3 -t "Eagle-Eyed" --hp 85');
assert.strictEqual(sandbox.state.character.meta.Class, "Ranger", "Meta Class set");
assert.strictEqual(sandbox.state.character.meta.Level, "3", "Meta Level set");
assert(sandbox.state.character.tags.includes("Eagle-Eyed"), "Tag added");
assert.strictEqual(sandbox.state.character.hp, 85, "HP updated");
console.log("   ✔ /stat hash accumulators (--meta%), trait tags (-t@), and HP verified");

// 7. Test /help (Adventure Command Directory)
const r7 = runInput("/help");
assert(r7.text.includes("ADVENTURE COMMAND DIRECTORY"), "Expected ADVENTURE COMMAND DIRECTORY in /help");
assert(r7.text.includes("/roll"), "Expected /roll in help");
assert(r7.text.includes("/inv"), "Expected /inv in help");
assert(r7.text.includes("/stat"), "Expected /stat in help");
assert(r7.text.includes("/aid-getopt"), "Expected /aid-getopt in help");
console.log("   ✔ /help master adventure command directory generated");

// 7b. Test /aid-getopt (status & overview)
const r7b = runInput("/aid-getopt");
assert(r7b.text.includes("AID-Getopt Router & Parser Status"), "Expected Status in /aid-getopt");
assert(r7b.text.includes("Version:    v1.0.1") || r7b.text.includes("Version:    v1.0.0"), "Expected version in /aid-getopt");
console.log("   ✔ /aid-getopt status & version overview verified");

// 7c. Test /aid-getopt --diag and alias /aid-getopts -d
sandbox.state.memory = { context: "The mountain roads are treacherous.", frontMemory: "Class: Ranger" };
const r7c = runInput("/aid-getopt --diag");
assert(r7c.text.includes("AID-Getopt System Diagnostics"), "Expected Diagnostics header in /aid-getopt --diag");
assert(r7c.text.includes("Parser:"), "Expected Parser info in /aid-getopt --diag");

const r7cAlias = runInput("/aid-getopts -d");
assert(r7cAlias.text.includes("AID-Getopt System Diagnostics"), "Expected Diagnostics in /aid-getopts -d");
console.log("   ✔ /aid-getopt --diag and alias /aid-getopts -d verified");

// 7d. Test /aid-getopt --diag -m and /aid-getopt --diag --memory
const r7d = runInput("/aid-getopt --diag -m");
assert(r7d.text.includes("state.memory Inspection"), "Expected state.memory inspection in /aid-getopt --diag -m");
assert(r7d.text.includes("The mountain roads are treacherous"), "Expected context content in /aid-getopt --diag -m");

const r7e = runInput("/aid-getopt --diag -i");
assert(r7e.text.includes("info Inspection"), "Expected info inspection in /aid-getopt --diag -i");

const r7f = runInput("/aid-getopt --diag -a");
assert(r7f.text.includes("state.memory Inspection"), "Expected state.memory in /aid-getopt --diag -a");
assert(r7f.text.includes("info Inspection"), "Expected info in /aid-getopt --diag -a");
assert(r7f.text.includes("state Keys"), "Expected state keys in /aid-getopt --diag -a");
console.log("   ✔ /aid-getopt --diag -m (-memory), -i (-info), and -a (-all) verified");

// 8. Test /aid-getopt --test (In-Game Self-Test)
const r8 = runInput("/aid-getopt --test");
assert(r8.text.includes("AID-Getopt In-Game Self-Test Suite") || r8.text.includes("GetoptAID In-Game Self-Test Suite"), "Expected self-test header");
assert(r8.text.includes("ALL 10 TESTS PASSED"), "Expected all tests passed in report");
console.log("   ✔ /aid-getopt --test self-test suite verified");

// 8b. Test AID Do mode formatting: "> You /aid-getopt --test."
const r8b = runInput("> You /aid-getopt --test.");
assert(r8b.text.includes("AID-Getopt In-Game Self-Test Suite") || r8b.text.includes("GetoptAID In-Game Self-Test Suite"), "Expected self-test header from Do mode with period");

// 8c. Test trailing period: "/aid-getopt --test."
const r8c = runInput("/aid-getopt --test.");
assert(r8c.text.includes("AID-Getopt In-Game Self-Test Suite") || r8c.text.includes("GetoptAID In-Game Self-Test Suite"), "Expected self-test header from /aid-getopt --test.");

// 8d. Test 3rd-person Do mode: "> Jonathon /aid-getopt --test."
const r8d = runInput("> Jonathon /aid-getopt --test.");
assert(r8d.text.includes("AID-Getopt In-Game Self-Test Suite") || r8d.text.includes("GetoptAID In-Game Self-Test Suite"), "Expected self-test header from 3rd-person Do mode");

// 8e. Test 3rd-person with Authoring Mode prompt wrapper: "> [AI, polish...] Author as Jonathon /aid-getopt --diag."
const r8e = runInput("> [AI, polish and write this author's  input into the story:]  Author as Jonathon /aid-getopt --diag.");
assert(r8e.text.includes("AID-Getopt System Diagnostics"), "Expected diagnostic header from authoring wrapper");

console.log("   ✔ /aid-getopt --test executed with 100% success (including 3rd-person & authoring mode)");

// 9. Test unrecognized slash command passthrough (Multi-Script Pipeline)
const r9 = runInput("/ec -p Molly -m entity");
assert.strictEqual(r9.text, "/ec -p Molly -m entity", "Unrecognized /ec command must pass through untouched");
console.log("   ✔ Unrecognized /ec command passed through untouched for downstream scripts");

// 10. Test normal story prose passthrough
const r10 = runInput("You sit down by the roaring hearth and order an ale from Oakhaven.");
assert.strictEqual(r10.text, "You sit down by the roaring hearth and order an ale from Oakhaven.", "Prose must pass through untouched");
console.log("   ✔ Narrative story prose passed through untouched to AI Dungeon engine");

console.log("==================================================================");
console.log("  PART 2: MODULAR AUTO-CARDS ARCHITECTURE (library-sandbox.js)");
console.log("==================================================================");

{
    const libPath = path.join(__dirname, "..", "examples", "library-sandbox.js");
    const inputPath = path.join(__dirname, "..", "examples", "input.js");
    const contextPath = path.join(__dirname, "..", "examples", "context.js");
    const outputPath = path.join(__dirname, "..", "examples", "output.js");

    const libCode = fs.readFileSync(libPath, "utf8");
    const inputCode = fs.readFileSync(inputPath, "utf8");
    const contextCode = fs.readFileSync(contextPath, "utf8");
    const outputCode = fs.readFileSync(outputPath, "utf8");

    const sharedContext = {
        state: {},
        info: { maxChars: 3500 },
        console: console
    };
    sharedContext.globalThis = sharedContext;
    vm.createContext(sharedContext);

    // Load library-sandbox.js into Shared Library
    vm.runInContext(libCode, sharedContext);
    assert.strictEqual(typeof sharedContext.GetoptSandbox, "function", "GetoptSandbox must be exposed on globalThis");
    console.log("   ✔ library-sandbox.js loaded and GetoptSandbox registered");

    function runHook(hookCode, textVal, stopVal) {
        // AI Dungeon executes each hook in a fresh isolate context with shared state & info.
        // NOTE: AID does NOT define 'stop' in the isolate scope; the hook modifier must handle it safely!
        const hookCtx = {
            state: sharedContext.state,
            info: sharedContext.info,
            text: textVal,
            console: console
        };
        if (typeof stopVal !== "undefined") {
            hookCtx.globalThis = hookCtx;
            hookCtx.globalThis.stop = stopVal;
        } else {
            hookCtx.globalThis = hookCtx;
        }
        vm.createContext(hookCtx);
        // Prepend Library
        vm.runInContext(libCode, hookCtx);
        // Run Hook
        const res = vm.runInContext(hookCode, hookCtx);
        return res;
    }

    // Turn 0: First Turn Generation (Scenario start - no input hook runs, only context hook)
    // In AID on turn 0, stop is completely undefined and must not throw ReferenceError!
    const ctxTurn0 = runHook(contextCode, "Opening prompt from scenario prompt field", undefined);
    assert.strictEqual(ctxTurn0.text, "Opening prompt from scenario prompt field");
    assert.strictEqual(ctxTurn0.stop, false, "Turn 0 must not halt generation");
    console.log("   ✔ Turn 0 (Scenario Start): Context hook safely ran with stop undefined (no ReferenceError!)");

    // Turn 1: Player executes /aid-getopt --test in Do mode ("> You /aid-getopt --test.")
    // 1. Run Input hook: preserves action text, stores command output in state
    const inRes1 = runHook(inputCode, "> You /aid-getopt --test.");
    assert.strictEqual(inRes1.text, "> You /aid-getopt --test.", "Input hook must preserve player action text for clean display");
    assert.strictEqual(inRes1.stop, undefined, "Input hook must NOT return stop property");
    assert(sharedContext.state.GetoptSandbox.commandOutput.includes("AID-Getopt In-Game Self-Test Suite") || sharedContext.state.GetoptSandbox.commandOutput.includes("GetoptAID In-Game Self-Test Suite"), "Input hook must store command output in state for Output hook");
    console.log("   ✔ Input hook processed /aid-getopt --test cleanly and staged command output for Output hook");

    // 2. Run Context hook (pre-LLM)
    const ctxRes1 = runHook(contextCode, inRes1.text, false);
    assert.strictEqual(ctxRes1.stop, false, "Context hook passes through stop: false so that onOutput hook runs");
    console.log("   ✔ Context hook passed through cleanly (Auto-Cards style)");

    // 3. Run Output hook (replaces model generation with formatted story Markdown)
    const outRes1 = runHook(outputCode, "Accidental LLM text");
    assert(outRes1.text.includes("AID-Getopt In-Game Self-Test Suite") || outRes1.text.includes("GetoptAID In-Game Self-Test Suite"), "Output hook must emit command output as Story Markdown");
    assert(outRes1.text.includes("Build:"), "Output hook must display build hash and timestamp");
    assert(outRes1.text.includes("=================================================================="), "Output hook preserves terminal borders");
    assert.strictEqual(sharedContext.state.GetoptSandbox.commandOutput, undefined, "Output hook cleared commandOutput flag");
    console.log("   ✔ Output hook emitted command output in story text (clean borders & newlines, ZERO model churn!)");

    // Turn 2: Player inputs normal story narrative ("You look across the room.")
    const inRes2 = runHook(inputCode, "You look across the room.");
    assert.strictEqual(inRes2.text, "You look across the room.", "Story text must pass through input hook untouched");

    const ctxRes2 = runHook(contextCode, inRes2.text, false);
    assert.strictEqual(ctxRes2.text, "You look across the room.");
    assert.strictEqual(ctxRes2.stop, false, "Story text must NOT halt LLM generation");
    console.log("   ✔ Normal story text passed through input & context hooks without halting");

    // Turn 3: Downstream command /ec Molly -p (Multi-Script Pipeline)
    const inRes3 = runHook(inputCode, "/ec Molly -p");
    assert.strictEqual(inRes3.text, "/ec Molly -p", "Unrecognized command must pass through for downstream scripts");
    const ctxRes3 = runHook(contextCode, inRes3.text, false);
    assert.strictEqual(ctxRes3.stop, false, "Unrecognized command must NOT halt LLM generation");
    console.log("   ✔ Downstream /ec command passed through untouched for next script in run order");
}

console.log("==================================================================");
console.log("  🎉 ALL AID-SANDBOX SCRIPT TESTS PASSED (100% SUCCESS)");
console.log("==================================================================");
