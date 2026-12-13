const assert = require("assert");
const AIDGetopt = require("../src/aid-getopt");
const GetoptAID = AIDGetopt;

console.log("==================================================================");
console.log("  TEST SUITE: AID-Getopt (Layer 1 Option Parser & Layer 2 Router)");
console.log("==================================================================");

// ============================================================================
// PART 1: Layer 1 Core Option Parser (GetoptAID.getopt)
// ============================================================================

console.log("\n--- Part 1: Layer 1 Core Option Parser ---");

// Test 1.1: Boolean flags and Perl compact syntax
{
    const spec = {
        "version|v": false,
        "help|h|?":  false,
        "verbose|V+": 0
    };
    const r1 = GetoptAID.getopt("-v", spec);
    assert.strictEqual(r1.flags.version, true);
    assert.strictEqual(r1.target, "");

    const r2 = GetoptAID.getopt("--help", spec);
    assert.strictEqual(r2.flags.help, true);

    const r3 = GetoptAID.getopt("-?", spec);
    assert.strictEqual(r3.flags.help, true);

    const r4 = GetoptAID.getopt("-V -V -V", spec);
    assert.strictEqual(r4.flags.verbose, 3);
    console.log("   ✔ Boolean flags and Perl '+' counter modifier passed");
}

// Test 1.2: Perl-style type specifications (=s, =i, :s)
{
    const spec = {
        "mode|m=s":    "entity",
        "sides|d=i":   20,
        "redo|r:s":    false
    };
    const r1 = GetoptAID.getopt("-m classic -d 6", spec);
    assert.strictEqual(r1.flags.mode, "classic");
    assert.strictEqual(r1.flags.sides, 6);

    const r2 = GetoptAID.getopt("--mode=classic -d=100", spec);
    assert.strictEqual(r2.flags.mode, "classic");
    assert.strictEqual(r2.flags.sides, 100);

    const r3 = GetoptAID.getopt("-r Molly", spec);
    assert.strictEqual(r3.flags.redo, "Molly");

    const r4 = GetoptAID.getopt("-r", spec);
    assert.strictEqual(r4.flags.redo, true);
    console.log("   ✔ Perl-style typed specs (=s, =i, :s optional) passed");
}

// Test 1.3: Perl-style Array Accumulator (@) and Hash Accumulator (%)
{
    const spec = {
        "tag|t=s@":   [],
        "stat|s=s%":  {}
    };
    const r1 = GetoptAID.getopt('-t "Cyberpunk" -t Hacker -t "High Tech"', spec);
    assert.deepStrictEqual(r1.flags.tag, ["Cyberpunk", "Hacker", "High Tech"]);

    const r2 = GetoptAID.getopt("-s hp=100 -s mana=50 -s str=18", spec);
    assert.deepStrictEqual(r2.flags.stat, { hp: "100", mana: "50", str: "18" });
    console.log("   ✔ Perl-style array accumulator (@) and hash accumulator (%) passed");
}

// Test 1.4: Perl-style Closures / Action Callbacks
{
    let modeSet = "";
    let helpCalled = false;

    const spec = {
        "help|h": () => { helpCalled = true; return "Displaying Help Screen"; },
        "mode|m=s": (val) => { modeSet = val; return `Switched mode to ${val}`; }
    };

    const r1 = GetoptAID.getopt("-h", spec);
    assert.strictEqual(helpCalled, true);
    assert.strictEqual(r1.output, "Displaying Help Screen");

    const r2 = GetoptAID.getopt("-m classic", spec);
    assert.strictEqual(modeSet, "classic");
    assert.strictEqual(r2.output, "Switched mode to classic");
    console.log("   ✔ Perl-style closures and output string capture passed");
}

// Test 1.5: Mobile smart dashes, smart quotes, and trailing punctuation
{
    const spec = {
        "preset|P=s": null,
        "person|p": { type: "typeFlag", entityType: "Person" }
    };

    const r1 = GetoptAID.getopt('—preset lite “Molly Millions” –p', spec);
    assert.strictEqual(r1.flags.preset, "lite");
    assert.strictEqual(r1.flags.entityType, "Person");
    assert.strictEqual(r1.target, "Molly Millions");
    console.log("   ✔ Mobile smart dashes (—, –) and curly quotes (“ ”) normalized");
}

// Test 1.6: End-of-options delimiter (--)
{
    const spec = {
        "version|v": false
    };
    const r = GetoptAID.getopt('-- -v -NotAFlag-', spec);
    assert.strictEqual(r.flags.version, false);
    assert.strictEqual(r.target, "-v -NotAFlag-");
    console.log("   ✔ POSIX '--' delimiter stops option parsing");
}


// ============================================================================
// PART 2: Layer 2 Multi-Script Command Router (GetoptAID.cli)
// ============================================================================

console.log("\n--- Part 2: Layer 2 Multi-Script Command Router ---");

// Test 2.1: Router registration and dispatch
{
    const app = GetoptAID.cli();

    app.command("roll", {
        options: {
            "sides|d=i": 20,
            "mod|m=i":   0,
            "adv|a":     false
        },
        action: (opts, args, target) => {
            const roll = 15 + opts.mod;
            return `Rolled d${opts.sides} + ${opts.mod} = ${roll} for ${target}`;
        }
    });

    // Player inputs command
    const res = app.dispatch("/roll -d 6 -m 3 Fireball Damage");
    assert.strictEqual(res.matched, true);
    assert.strictEqual(res.command, "roll");
    assert.strictEqual(res.flags.sides, 6);
    assert.strictEqual(res.flags.mod, 3);
    assert.strictEqual(res.target, "Fireball Damage");
    assert.strictEqual(res.output, "Rolled d6 + 3 = 18 for Fireball Damage");
    console.log("   ✔ Command router registered, parsed options via Layer 1, and executed action");
}

// Test 2.2: Dialogue unwrapping (Say/Do mode)
{
    const app = GetoptAID.cli();
    app.command("ec", {
        aliases: ["ac"],
        options: {
            "person|p": { type: "typeFlag", entityType: "Person" }
        },
        action: (opts, args, target) => `Created ${opts.entityType} card: ${target}`
    });

    const res1 = app.dispatch('Joe says, "/ec -p Molly."');
    assert.strictEqual(res1.matched, true);
    assert.strictEqual(res1.command, "ec");
    assert.strictEqual(res1.flags.entityType, "Person");
    assert.strictEqual(res1.target, "Molly");
    assert.strictEqual(res1.output, "Created Person card: Molly");

    const res2 = app.dispatch('> You ask, "/ac -p Case!"');
    assert.strictEqual(res2.matched, true);
    assert.strictEqual(res2.command, "ec"); // matched alias ac -> canonical ec
    assert.strictEqual(res2.target, "Case");

    // Test Do mode unwrapping ("> You /cmd." or "You /cmd.")
    const res3 = app.dispatch('> You /ec -p Armitage.');
    assert.strictEqual(res3.matched, true);
    assert.strictEqual(res3.target, "Armitage");

    const res4 = app.dispatch('You /ec -p Wintermute.');
    assert.strictEqual(res4.matched, true);
    assert.strictEqual(res4.target, "Wintermute");

    // Test trailing period in raw slash command ("/ec.")
    const res5 = app.dispatch('/ec.');
    assert.strictEqual(res5.matched, true);

    // Test 3rd-person Do mode with custom character names (single & multi-word)
    const res6 = app.dispatch('> Jonathon /ec -p Riviera.');
    assert.strictEqual(res6.matched, true);
    assert.strictEqual(res6.target, "Riviera");

    const res7 = app.dispatch('> Jonathan GrandCox /ec -p Maelcum.');
    assert.strictEqual(res7.matched, true);
    assert.strictEqual(res7.target, "Maelcum");

    // Test 3rd-person Say mode
    const res8 = app.dispatch('> Jonathan GrandCox says, "/ec -p Aerol."');
    assert.strictEqual(res8.matched, true);
    assert.strictEqual(res8.target, "Aerol");

    // Test Authoring Mode bracketed prompt wrapper
    const res9 = app.dispatch("> [AI, polish and write this author's  input into the story:]  Author as Jonathon /ec -p Dixie.");
    assert.strictEqual(res9.matched, true);
    assert.strictEqual(res9.target, "Dixie");

    // Test Authoring Mode in Story mode (no '>')
    const res10 = app.dispatch("[AI, polish and write this author's  input into the story:]  Author as Jonathon /ec -p Straylight");
    assert.strictEqual(res10.matched, true);
    assert.strictEqual(res10.target, "Straylight");

    console.log("   ✔ Dialogue unwrapping across Say/Do quotes, 3rd-person names, authoring wrappers, and aliases verified");
}

// Test 2.3: Non-interfering Pipeline Passthrough (The Multi-Script Golden Rule!)
{
    const app = GetoptAID.cli();
    app.command("ec", {
        action: () => "Handled EC"
    });

    // Case A: Input intended for another script (e.g. /roll)
    const resA = app.dispatch("/roll -d 20");
    assert.strictEqual(resA.matched, false);
    assert.strictEqual(resA.text, "/roll -d 20");

    // Case B: Regular narrative story action
    const resB = app.dispatch("Molly drew her flechette pistol.");
    assert.strictEqual(resB.matched, false);
    assert.strictEqual(resB.text, "Molly drew her flechette pistol.");
    console.log("   ✔ Unrecognized slash commands and story prose cleanly pass through (matched: false)");
}

// Test 2.4: Simulation of AI Dungeon Multi-Script Pipeline
{
    // Script 1: Entity-Cards
    const script1 = GetoptAID.cli().command("ec", {
        options: { "mode|m=s": "entity" },
        action: (opts) => `[EC] Switched to ${opts.mode}`
    });

    // Script 2: Player's Custom Dice Roller
    const script2 = GetoptAID.cli().command("roll", {
        options: { "sides|d=i": 20 },
        action: (opts) => `[DICE] Rolled ${opts.sides}`
    });

    function runPipeline(input) {
        let currentText = input;
        let responseMessage = null;

        // Script 1 in pipeline
        const r1 = script1.dispatch(currentText);
        if (r1.matched) {
            responseMessage = r1.output;
            currentText = ""; // consumed!
        }

        // Script 2 in pipeline
        if (currentText) {
            const r2 = script2.dispatch(currentText);
            if (r2.matched) {
                responseMessage = r2.output;
                currentText = ""; // consumed!
            }
        }

        return { finalStoryText: currentText, playerMessage: responseMessage };
    }

    // Pipeline Turn 1: Player executes /ec
    const turn1 = runPipeline("/ec -m classic");
    assert.strictEqual(turn1.playerMessage, "[EC] Switched to classic");
    assert.strictEqual(turn1.finalStoryText, "");

    // Pipeline Turn 2: Player executes /roll (Script 1 ignores it, Script 2 handles it!)
    const turn2 = runPipeline("/roll -d 100");
    assert.strictEqual(turn2.playerMessage, "[DICE] Rolled 100");
    assert.strictEqual(turn2.finalStoryText, "");

    // Pipeline Turn 3: Player inputs regular story action (Neither script consumes it!)
    const turn3 = runPipeline("Molly stepped into the night.");
    assert.strictEqual(turn3.playerMessage, null);
    assert.strictEqual(turn3.finalStoryText, "Molly stepped into the night.");

    console.log("   ✔ AI Dungeon multi-script pipeline simulation passed with 100% harmony");
}

// Part 3: In-Engine selfTest() Verification
console.log("\n--- Part 3: In-Engine selfTest() Diagnostic Verification ---");
{
    const report = AIDGetopt.selfTest();
    assert.strictEqual(report.failed, 0, `Expected 0 failures, got ${report.failed}`);
    assert.strictEqual(report.passed, report.total, "All selfTest items should pass");
    assert(report.formatted.includes("ALL 11 TESTS PASSED"), "Formatted report should confirm success");
    console.log("   ✔ AID-Getopt selfTest() executed cleanly with 100% success");
}

// ============================================================================
// PART 4: Opt-In POSIX Mode ({ mode: "posix" } & AIDGetopt.posix)
// ============================================================================
console.log("\n--- Part 4: Opt-In POSIX Mode ---");
{
    // 4.1 Default "aid" mode remains unchanged (single-dash long flag, punctuation strip, dialogue unwrap)
    const aidSpec = { "person|p": false };
    const rAid1 = GetoptAID.getopt("-person Molly.", aidSpec);
    assert.strictEqual(rAid1.flags.person, true);
    assert.strictEqual(rAid1.target, "Molly");

    const rAid2 = GetoptAID.getopt('You say, "/ec -person Case."', aidSpec);
    assert.strictEqual(rAid2.flags.person, true);

    // 4.2 Short-flag clustering (-la, -rf, -vvv)
    const lsSpec = {
        "long|l": false,
        "all|a": false,
        "recursive|r": false,
        "force|f": false,
        "verbose|v+": 0
    };
    const rCluster = GetoptAID.posix("-la -rf -vvv", lsSpec);
    assert.strictEqual(rCluster.flags.long, true);
    assert.strictEqual(rCluster.flags.all, true);
    assert.strictEqual(rCluster.flags.recursive, true);
    assert.strictEqual(rCluster.flags.force, true);
    assert.strictEqual(rCluster.flags.verbose, 3);
    assert.deepStrictEqual(rCluster.errors, []);

    // 4.3 Attached values (-n10, -m=yaml) and cluster-tail values (-xvf bundle.tar)
    const tarSpec = {
        "extract|x": false,
        "verbose|v": false,
        "file|f=s": "",
        "lines|n=i": 0,
        "mode|m=s": ""
    };
    const rAttached = GetoptAID.posix("-n10 -m=yaml -xvf bundle.tar", tarSpec);
    assert.strictEqual(rAttached.flags.lines, 10);
    assert.strictEqual(rAttached.flags.mode, "yaml");
    assert.strictEqual(rAttached.flags.extract, true);
    assert.strictEqual(rAttached.flags.verbose, true);
    assert.strictEqual(rAttached.flags.file, "bundle.tar");
    assert.deepStrictEqual(rAttached.errors, []);

    // 4.4 Long flags require '--' in POSIX mode and are case-sensitive
    const caseSpec = {
        "all|a": false,
        "long|l": false,
        "recursive|r": false,
        "recursiveUpper|R": false
    };
    const rLong = GetoptAID.getopt("--all -all -R", caseSpec, { mode: "posix" });
    assert.strictEqual(rLong.flags.all, true);
    assert.strictEqual(rLong.flags.long, true);
    assert.strictEqual(rLong.flags.recursiveUpper, true);
    assert.strictEqual(rLong.flags.recursive, false);
    assert.deepStrictEqual(rLong.errors, []);

    // 4.5 Literal preservation of ., .., ./dir/., -, and raw strings with quotes/periods
    const rPaths = GetoptAID.posix('-la .. . ./cards/. - "You say, \\"/ec -p Molly.\\""', lsSpec);
    assert.deepStrictEqual(rPaths.operands, ["..", ".", "./cards/.", "-", 'You say, "/ec -p Molly."']);
    assert.strictEqual(rPaths.flags.long, true);
    assert.strictEqual(rPaths.flags.all, true);

    // 4.6 Pre-tokenized string[] input
    const rPre = GetoptAID.posix(["-la", "..", "Molly.yaml"], lsSpec);
    assert.strictEqual(rPre.flags.long, true);
    assert.strictEqual(rPre.flags.all, true);
    assert.deepStrictEqual(rPre.operands, ["..", "Molly.yaml"]);

    // 4.7 Unknown flags report errors by default, or pass as operands when unknownFlags: "operand"
    const rErr = GetoptAID.posix("-z --bogus file.txt", lsSpec);
    assert.deepStrictEqual(rErr.errors, ["Unknown option: -z", "Unknown option: --bogus"]);
    assert.deepStrictEqual(rErr.operands, ["file.txt"]);

    const rPass = GetoptAID.posix("-z --bogus file.txt", lsSpec, { unknownFlags: "operand" });
    assert.deepStrictEqual(rPass.errors, []);
    assert.deepStrictEqual(rPass.operands, ["-z", "--bogus", "file.txt"]);

    console.log("   ✔ Opt-in POSIX mode clustering, attached values, dot paths, and strict flags verified");

    // 4.8 Say-mode merged trailing quote restoration
    assert.strictEqual(
        GetoptAID.unwrapCommandInput('> You say, "/ie -think "Elena Vale"'),
        '/ie -think "Elena Vale"'
    );
    assert.strictEqual(
        GetoptAID.unwrapCommandInput('> You say, "/ec -i "The Iron Crown".'),
        '/ec -i "The Iron Crown"'
    );
    assert.strictEqual(
        GetoptAID.unwrapCommandInput('> You say, "/ie -think "Elena Vale""'),
        '/ie -think "Elena Vale"'
    );
    const thinkParsed = GetoptAID.getopt(
        GetoptAID.unwrapCommandInput('> You say, "/ie -think "Elena Vale"').replace(/^\/ie\s+/i, ""),
        { "think|t": { type: "boolean" } }
    );
    assert.strictEqual(thinkParsed.hasFlag("think"), true);
    assert.strictEqual(thinkParsed.target, "Elena Vale");
}

console.log("\n==================================================================");
console.log("  🎉 ALL AID-Getopt UNIT TESTS PASSED (100% SUCCESS)");
console.log("==================================================================");
