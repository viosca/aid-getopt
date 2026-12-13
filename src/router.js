/**
 * AID-Getopt - POSIX/GNU-Style Option Parser & Multi-Script Slash Command Router for AI Dungeon
 *
 * Architecture:
 * - Layer 1: Core Option Parser (powered by `ungetopt`)
 *   POSIX & GNU-style option parsing, Perl-style compact specs ("mode|m=s", "tags|t=s@"),
 *   array/hash accumulators, closures/action callbacks, and mobile typography tolerance.
 * - Layer 2: Command Router & Multi-Script Dispatcher (AIDGetopt.cli / AIDGetopt.CLI)
 *   Multi-command slash router with dialogue unwrapping and non-interfering pipeline passthrough
 *   (matched: false) for sequential script execution in AI Dungeon.
 *
 * @version 1.2.0
 * @author Randy Viosca (@Random_Variable on AI Dungeon)
 * @license MIT
 */
(function(root, factory) {
    if (typeof module === "object" && module.exports) {
        module.exports = factory(require("ungetopt"));
    } else {
        root.AIDGetopt = root.GetoptAID = factory(root.ungetopt);
    }
})(typeof globalThis !== "undefined" ? globalThis : this, function(ungetopt) {
    "use strict";

    const VERSION = "1.2.0";
    const GIT_HASH = "dev";
    const BUILD_TIME = "dev";

    /**
     * Unwraps player input across Say, Do, and Story modes in AI Dungeon.
     * Supports:
     * - 2nd-person Do/Say (e.g. "> You /cmd.", "> You say, '/cmd'")
     * - 3rd-person Do/Say with single/multi-word character names (e.g. "> Jonathon /cmd.", "> Jonathan GrandCox says, '/cmd'")
     * - Multiplayer actor prefixes (e.g. "> PlayerOne /cmd.")
     * - Authoring mode & prompt-wrapper prefixes (e.g. "> [AI, polish...] Author as Jonathon /cmd")
     * - Trailing punctuation cleaning (.!?,;:)) while preserving option flags like -?
     *
     * @param {string} input Raw input string
     * @returns {string} Unwrapped command line string
     */
    function unwrapCommandInput(input) {
        if (!input || typeof input !== "string") return "";

        let str = input.trim();

        // 1. Dialogue wrapper unpacking (Say mode: 2nd person, 3rd person, multiplayer, or authoring prefix)
        // Matches: > You say, "..." / Jonathon asks, "..." / > [AI...] Author as X says, "..."
        const sayMatch = str.match(/(?:^|\n)(?:>\s*)?(?:[^\n"“]+?)\s*(?:says?|asks?|exclaims?|shouts?),?\s*["“]([\s\S]*?)["”][\s.!?]*$/i);
        if (sayMatch) {
            str = sayMatch[1].trim();
            if (str.startsWith("/") && (str.match(/"/g) || []).length % 2 === 1) {
                str += '"';
            }
        } else {
            // 2. Action prefix unpacking (Do mode: e.g. "> You /cmd", "> Jonathon /cmd", "> [AI...] Author as Jonathon /cmd")
            // When input starts with ">", unwrap the actor prefix (which can be any character name / prompt wrapper before the slash command)
            const doMatchWithGt = str.match(/^(?:>\s*)(?:[^\n/]+?\s+)?(\/[a-zA-Z][a-zA-Z0-9_-]*(?:[\s\S]*?)?)[.!?,;:)]*$/i);
            if (doMatchWithGt) {
                str = doMatchWithGt[1].trim();
            } else {
                // Story mode or raw input without ">": allow optional bracketed AI instructions, "Author as...", or "You:"
                const doMatchRaw = str.match(/^(?:(?:\[[^\]]*\]\s*)*(?:Author\s+as\s+[^\n/]+?\s+)?|(?:You:?\s+))?(\/[a-zA-Z][a-zA-Z0-9_-]*(?:[\s\S]*?)?)[.!?,;:)]*$/i);
                if (doMatchRaw) {
                    str = doMatchRaw[1].trim();
                }
            }
        }

        // 3. Clean trailing speech/sentence punctuation at end of command (preserving -? and closing quotes)
        if (str !== "-?" && str !== "--?") {
            str = str.replace(/(?<=\S)[.!?,;:)]+$/, "");
        }

        return str;
    }

    /**
     * Adapts AI Dungeon domain-specific `typeFlag` (`entityType`) definitions into
     * standard `ungetopt` boolean definitions with action callbacks.
     */
    function adaptSpecForAid(rawSpec) {
        if (!rawSpec || typeof rawSpec !== "object") return {};
        const adapted = {};
        for (const [pattern, rawDef] of Object.entries(rawSpec)) {
            if (
                rawDef &&
                typeof rawDef === "object" &&
                !Array.isArray(rawDef) &&
                rawDef.type === "typeFlag"
            ) {
                const origAction = rawDef.action;
                const entityType = rawDef.entityType;
                const copy = Object.assign({}, rawDef, {
                    type: "boolean",
                    action: (val, key, ctx) => {
                        if (val && entityType) {
                            ctx.flags.entityType = entityType;
                            ctx.flags.matchedAlias = ctx.flag.replace(/^-{1,2}/, "").toLowerCase();
                        }
                        if (typeof origAction === "function") {
                            return origAction(entityType || val, key, ctx);
                        }
                    }
                });
                delete copy.entityType;
                adapted[pattern] = copy;
            } else {
                adapted[pattern] = rawDef;
            }
        }
        return adapted;
    }

    /**
     * Tokenizes a command line string.
     * In default "aid" mode: unwraps Say/Do dialogue, respects single/double/smart quotes,
     * and normalizes trailing punctuation.
     * In "posix" mode: scans POSIX single/double quotes and backslash escapes without
     * dialogue unwrapping or trailing dot stripping (preserving `.`, `..`, `./dir/.`).
     *
     * @param {string} input Raw command line string
     * @param {Object} [options] Tokenization options ({ mode?: "aid" | "posix" })
     * @returns {Array<{ text: string, isQuoted: boolean }>} Array of tokens
     */
    function tokenize(input, options = {}) {
        if (options && options.mode === "posix") {
            return ungetopt.tokenize(input, { mode: "posix" });
        }
        return ungetopt.tokenize(input, {
            mode: "relaxed",
            preprocess: unwrapCommandInput
        });
    }

    /**
     * Compiles a declarative or Perl-style options specification into a normalized lookup map.
     */
    function compileSpec(rawSpec = {}) {
        const compiled = ungetopt.compileSpec(adaptSpecForAid(rawSpec));
        if (rawSpec && typeof rawSpec === "object") {
            for (const [pattern, rawDef] of Object.entries(rawSpec)) {
                if (
                    rawDef &&
                    typeof rawDef === "object" &&
                    !Array.isArray(rawDef) &&
                    rawDef.type === "typeFlag"
                ) {
                    const canonicalName = pattern.split("|")[0].replace(/[=!:+].*$/, "").trim();
                    if (compiled[canonicalName]) {
                        compiled[canonicalName].type = "typeFlag";
                        if (rawDef.entityType !== undefined) {
                            compiled[canonicalName].entityType = rawDef.entityType;
                        }
                    }
                }
            }
        }
        return compiled;
    }

    /**
     * Layer 1: Core Option Parser (delegated to `ungetopt`)
     *
     * @param {string|Array} input String or pre-tokenized array
     * @param {Object} spec Options specification object
     * @param {Object} [options] Parsing options ({ mode?: "aid" | "posix", unknownFlags?: "error" | "operand" })
     * @returns {{ flags: Object, operands: Array<string>, target: string, errors: Array<string>, output: string, present: Array<string>, hasFlag: Function, isPresent: Function }}
     */
    function getopt(input, spec = {}, options = {}) {
        const isPosix = Boolean(options && options.mode === "posix");
        const adapted = adaptSpecForAid(spec);

        if (isPosix) {
            return ungetopt.posix(input, adapted, {
                unknownFlags: options.unknownFlags
            });
        }

        return ungetopt.relaxed(input, adapted, {
            unknownFlags: options.unknownFlags || "operand",
            preprocess: unwrapCommandInput
        });
    }

    /**
     * Convenience wrapper running getopt() in strict POSIX/GNU mode.
     *
     * @param {string|Array} input String or pre-tokenized array
     * @param {Object} spec Options specification object
     * @param {Object} [options] Additional options
     * @returns {{ flags: Object, operands: Array<string>, target: string, errors: Array<string>, output: string, present: Array<string>, hasFlag: Function, isPresent: Function }}
     */
    function posix(input, spec = {}, options = {}) {
        return getopt(input, spec, Object.assign({}, options, { mode: "posix" }));
    }

    /**
     * Layer 2: Command Router & Multi-Script Dispatcher
     * Manages multiple slash commands, handles dialogue wrappers, and guarantees
     * non-interfering passthrough for sequential script execution in AI Dungeon.
     */
    class Router {
        constructor() {
            this.commands = new Map();
        }

        /**
         * Registers a slash command.
         *
         * @param {string} name Command name (e.g. "roll", "ec", "inv")
         * @param {Object} def Command definition { aliases, options, action, description }
         * @returns {Router} this
         */
        command(name, def = {}) {
            const canonical = name.toLowerCase().replace(/^\/+/, "");
            const entry = Object.assign({ name: canonical }, def);
            this.commands.set(canonical, entry);

            if (Array.isArray(def.aliases)) {
                for (const alias of def.aliases) {
                    this.commands.set(alias.toLowerCase().replace(/^\/+/, ""), entry);
                }
            }
            return this;
        }

        /**
         * Dispatches an incoming player input string.
         * If the input matches a registered command, it parses its options and executes its action.
         * If the input does NOT match any command, it immediately returns { matched: false },
         * allowing the input to pass through untouched down the AI Dungeon script sequence!
         *
         * @param {string} input Player input string
         * @param {*} [context] Optional game/adventure context object passed to action callbacks
         * @returns {{ matched: boolean, command?: string, flags?: Object, operands?: Array<string>, target?: string, output?: string, errors?: Array<string>, text?: string }}
         */
        dispatch(input, context) {
            if (!input || typeof input !== "string") {
                return { matched: false, text: input };
            }

            const str = unwrapCommandInput(input);

            // Check if input begins with a slash command: e.g. /roll or /ec
            const cmdMatch = str.match(/^\/([a-zA-Z][a-zA-Z0-9_-]*)(?:\s+([\s\S]*)|$)/);
            if (!cmdMatch) {
                return { matched: false, text: input };
            }

            const cmdName = cmdMatch[1].toLowerCase();
            const restArgs = cmdMatch[2] || "";

            if (!this.commands.has(cmdName)) {
                // Not registered with this router: pass through down the pipeline!
                return { matched: false, text: input };
            }

            const cmdDef = this.commands.get(cmdName);

            // Reuse Layer 1 (getopt) to parse arguments for this specific command!
            const parsed = getopt(restArgs, cmdDef.options || {});

            let output = parsed.output || "";
            if (typeof cmdDef.action === "function") {
                const actionRet = cmdDef.action(parsed.flags, parsed.operands, parsed.target, context);
                if (typeof actionRet === "string") {
                    output = actionRet + (output ? "\n" + output : "");
                }
            }

            return {
                matched: true,
                command: cmdDef.name,
                flags: parsed.flags,
                operands: parsed.operands,
                target: parsed.target,
                output,
                errors: parsed.errors
            };
        }

        /**
         * Generates formatted command help reference.
         * @param {Object} [options]
         * @param {boolean} [options.cscp=true] Include cross-slot commands discovered via CSCP
         * @returns {string} Formatted help listing
         */
        help(options = {}) {
            let out = "Commands:\n";
            const seen = new Set();
            for (const [_, cmd] of this.commands) {
                if (seen.has(cmd.name)) continue;
                seen.add(cmd.name);
                const aliasStr = cmd.aliases?.length ? ` (aliases: /${cmd.aliases.join(", /")})` : "";
                const descStr = cmd.description ? ` - ${cmd.description}` : "";
                out += `  /${cmd.name}${aliasStr}${descStr}\n`;
            }

            if (options.cscp !== false) {
                try {
                    const cscp = typeof loadCSCP === "function" ? loadCSCP() : null;
                    const pkt = cscp && typeof cscp.read === "function" ? cscp.read() : null;
                    if (pkt && pkt.modules && typeof pkt.modules === "object") {
                        let headerAdded = false;
                        for (const [mName, mod] of Object.entries(pkt.modules)) {
                            if (!mod || typeof mod !== "object") continue;
                            const cmds = Array.isArray(mod.commands) && mod.commands.length > 0
                                ? mod.commands
                                : (mod.prefix ? [mod.prefix] : []);
                            for (const c of cmds) {
                                const clean = String(c).toLowerCase().replace(/^\/+/, "");
                                if (clean && !seen.has(clean)) {
                                    seen.add(clean);
                                    if (!headerAdded) {
                                        out += "\nCross-Slot Commands (CSCP):\n";
                                        headerAdded = true;
                                    }
                                    const desc = mod.helpSummary || mod.description ? ` - ${mod.helpSummary || mod.description}` : "";
                                    out += `  /${clean}${desc}\n`;
                                }
                            }
                        }
                    }
                } catch (_) {}
            }

            return out;
        }
    }

    /**
     * Factory function creating a new Command Router (Layer 2).
     */
    function cli() {
        return new Router();
    }

    /**
     * Executes an in-engine self-test suite verifying Layer 1 option parsing,
     * Layer 2 command routing, mobile normalization, and pipeline passthrough.
     * Ideal for in-game diagnostic slash commands (e.g. /test) in AI Dungeon.
     *
     * @param {Object} [options]
     * @param {boolean} [options.verbose=false] Include detailed test descriptions
     * @returns {{ passed: number, failed: number, total: number, results: Array<{ name: string, passed: boolean, error?: string }>, formatted: string }}
     */
    function selfTest(options = {}) {
        const results = [];

        function run(name, fn) {
            try {
                fn();
                results.push({ name, passed: true });
            } catch (err) {
                results.push({ name, passed: false, error: err.message || String(err) });
            }
        }

        // Test 1: Short & long boolean flags
        run("Short & long boolean flags (-v, --help)", () => {
            const r = getopt("-v --help", { "verbose|v": false, "help|h": false });
            if (r.flags.verbose !== true || r.flags.help !== true) throw new Error("Flags not set to true");
        });

        // Test 2: Typed arguments and default values
        run("Typed arguments (=s, =i) and defaults", () => {
            const r = getopt("-m raw -c 5", { "mode|m=s": "auto", "count|c=i": 1 });
            if (r.flags.mode !== "raw") throw new Error(`Expected mode "raw", got "${r.flags.mode}"`);
            if (r.flags.count !== 5) throw new Error(`Expected count 5, got ${r.flags.count}`);
        });

        // Test 3: Array accumulator (@)
        run("Array accumulators (@)", () => {
            const r = getopt("-t fire -t magic", { "tag|t=s@": [] });
            if (!Array.isArray(r.flags.tag) || r.flags.tag.length !== 2 || r.flags.tag[0] !== "fire" || r.flags.tag[1] !== "magic") {
                throw new Error(`Array mismatch: ${JSON.stringify(r.flags.tag)}`);
            }
        });

        // Test 4: Hash accumulator (%)
        run("Hash accumulators (%)", () => {
            const r = getopt("--meta class=Rogue --meta level=3", { "meta=s%": {} });
            if (!r.flags.meta || r.flags.meta.class !== "Rogue" || r.flags.meta.level !== "3") {
                throw new Error(`Hash mismatch: ${JSON.stringify(r.flags.meta)}`);
            }
        });

        // Test 5: Incremental counter modifier (+)
        run("Incremental counter (+)", () => {
            const r = getopt("-v -v -v", { "verbose|v+": 0 });
            if (r.flags.verbose !== 3) throw new Error(`Expected 3, got ${r.flags.verbose}`);
        });

        // Test 6: Mobile smart dashes and curly quotes
        run("Mobile smart dashes (—, –) and curly quotes (“ ”)", () => {
            const r = getopt("—mode “epic quest” –c 10", { "mode|m=s": "", "count|c=i": 0 });
            if (r.flags.mode !== "epic quest") throw new Error(`Smart quote target mismatch: ${r.flags.mode}`);
            if (r.flags.count !== 10) throw new Error(`Smart dash flag mismatch: ${r.flags.count}`);
        });

        // Test 7: POSIX '--' delimiter stops option parsing
        run("POSIX '--' delimiter stops option parsing", () => {
            const r = getopt("-- -v literalWord", { "verbose|v": false });
            if (r.flags.verbose !== false) throw new Error("Option parsed after -- delimiter");
            if (!r.operands.includes("-v")) throw new Error("-v should be literal operand");
        });

        // Test 8: Layer 2 Router registration & dispatch
        run("Layer 2 Router dispatch & action routing", () => {
            const testApp = cli();
            let actionRan = false;
            testApp.command("testroll", {
                options: { "sides|d=i": 20 },
                action: (opts, args, target) => {
                    actionRan = true;
                    return `Rolled ${opts.sides} for ${target}`;
                }
            });
            const res = testApp.dispatch("/testroll -d 10 Dragon");
            if (!res.matched) throw new Error("Command failed to match");
            if (!actionRan) throw new Error("Action did not execute");
            if (res.flags.sides !== 10) throw new Error(`Expected sides 10, got ${res.flags.sides}`);
            if (res.target !== "Dragon") throw new Error(`Expected target Dragon, got ${res.target}`);
        });

        // Test 9: Dialogue unwrapping across 2nd/3rd person, multiplayer, and authoring mode
        run("Say/Do dialogue & 3rd-person unwrapping", () => {
            const testApp = cli();
            testApp.command("check", {
                options: { "val|v=i": 0 },
                action: (opts) => `OK:${opts.val}`
            });
            const r1 = testApp.dispatch('Joe says, "/check -v 42."');
            if (!r1.matched || r1.flags.val !== 42) throw new Error("Dialogue with trailing period inside quote failed");
            const r2 = testApp.dispatch('> You say, "/check -v 99".');
            if (!r2.matched || r2.flags.val !== 99) throw new Error("Dialogue with trailing period outside quote failed");
            const r3 = testApp.dispatch('> Jonathon /check -v 100.');
            if (!r3.matched || r3.flags.val !== 100) throw new Error("3rd-person Do mode with custom character name failed");
            const r4 = testApp.dispatch('> Jonathan GrandCox /check -v 101.');
            if (!r4.matched || r4.flags.val !== 101) throw new Error("3rd-person Do mode with multi-word character name failed");
            const r5 = testApp.dispatch('> [AI, polish...] Author as Jonathon /check -v 200.');
            if (!r5.matched || r5.flags.val !== 200) throw new Error("Authoring mode bracketed wrapper failed");
        });

        // Test 10: Multi-script pipeline passthrough
        run("Multi-script pipeline passthrough (matched: false)", () => {
            const testApp = cli();
            testApp.command("localcmd", {});
            const rOther = testApp.dispatch("/othercreator -x val");
            if (rOther.matched !== false || rOther.text !== "/othercreator -x val") {
                throw new Error("Unregistered slash command was not passed through");
            }
            const rProse = testApp.dispatch("You walk into the tavern.");
            if (rProse.matched !== false || rProse.text !== "You walk into the tavern.") {
                throw new Error("Narrative prose was not passed through");
            }
        });

        // Test 11: Opt-in POSIX mode clustering & dot-path preservation
        run("Opt-in POSIX mode clustering and dot-path preservation", () => {
            const r = posix("-la -vvv -n5 --force .. ./cards/.", {
                "long|l": false,
                "all|a": false,
                "verbose|v+": 0,
                "lines|n=i": 0,
                "force|f": false
            });
            if (r.flags.long !== true || r.flags.all !== true || r.flags.verbose !== 3 || r.flags.lines !== 5 || r.flags.force !== true) {
                throw new Error(`POSIX flags mismatch: ${JSON.stringify(r.flags)}`);
            }
            if (r.operands[0] !== ".." || r.operands[1] !== "./cards/.") {
                throw new Error(`POSIX operands mismatch: ${JSON.stringify(r.operands)}`);
            }
        });

        const passed = results.filter(r => r.passed).length;
        const failed = results.filter(r => !r.passed).length;
        const total = results.length;

        const lines = [
            "==================================================================",
            `  🎯 AID-Getopt In-Game Self-Test Suite (v${VERSION})`,
            `  Build: ${GIT_HASH} [${BUILD_TIME}]`,
            "=================================================================="
        ];

        for (let i = 0; i < results.length; i++) {
            const r = results[i];
            const icon = r.passed ? "✔" : "✖";
            lines.push(`  ${icon} ${i + 1}. ${r.name}`);
            if (!r.passed && r.error) {
                lines.push(`     ⚠️ Error: ${r.error}`);
            }
        }

        lines.push("------------------------------------------------------------------");
        if (failed === 0) {
            lines.push(`  🎉 ALL ${total} TESTS PASSED (100% OPERATIONAL IN AI DUNGEON)`);
        } else {
            lines.push(`  ⚠️ ${failed} OF ${total} TESTS FAILED`);
        }
        lines.push("==================================================================");

        return {
            passed,
            failed,
            total,
            results,
            formatted: lines.join("\n")
        };
    }

    /**
     * Structured metadata for module discovery and introspection.
     */
    function getInfo() {
        return {
            name: "AID-Getopt",
            version: VERSION,
            core: "ungetopt v" + (ungetopt.VERSION || "1.0.0"),
            gitHash: GIT_HASH,
            buildTime: BUILD_TIME,
            environment: (typeof globalThis !== "undefined" && globalThis.state)
                ? "AI Dungeon QuickJS"
                : (typeof process !== "undefined" && process.versions?.node)
                    ? "Node.js"
                    : "JavaScript"
        };
    }

    /**
     * Dynamic StoryCard DLL Bootstrapper for AI Dungeon.
     * Decodes the 16-Variation-Selector (\uFE00..\uFE0F) CSCP client DLL exported
     * by AID-Modules into storyCards[i].keys and hydrates globalThis.AID_CSCP.
     *
     * @returns {Object|null} AID_CSCP client instance or null if unavailable
     */
    function loadCSCP() {
        const root = typeof globalThis !== "undefined" ? globalThis : this;
        if (root.AID_CSCP) return root.AID_CSCP;
        const sc = (typeof storyCards !== "undefined" && Array.isArray(storyCards))
            ? storyCards
            : (Array.isArray(root.storyCards) ? root.storyCards : null);
        if (sc) {
            for (const c of sc) {
                const k = c && c.keys;
                const s = typeof k === "string" ? k.indexOf("\u200D\uFE00\u200D") : -1;
                if (s !== -1) {
                    const e = k.indexOf("\u200D\uFE0F\u200D", s + 3);
                    if (e !== -1 && ((e - (s + 3)) % 2 === 0)) {
                        let js = "";
                        for (let i = s + 3; i < e; i += 2) {
                            js += String.fromCharCode(((k.charCodeAt(i) & 15) << 4) | (k.charCodeAt(i + 1) & 15));
                        }
                        return (0, eval)(js + ";globalThis.AID_CSCP;");
                    }
                }
            }
        }
        return null;
    }

    /**
     * One-line summary for calling scripts' /version and /info commands.
     */
    function getDiag() {
        return `AID-Getopt v${VERSION} (${GIT_HASH}) [${BUILD_TIME}]`;
    }

    const api = {
        name: "AID-Getopt",
        version: VERSION,
        gitHash: GIT_HASH,
        buildTime: BUILD_TIME,
        info: getInfo,
        diag: getDiag,
        loadCSCP,
        unwrapCommandInput,
        // Layer 1: Core Option Parser (powered by ungetopt)
        tokenize,
        getopt,
        parse: getopt,
        getoptLong: getopt,
        posix,
        compileSpec,
        // Layer 2: Command Router
        CLI: Router,
        Router,
        cli,
        // In-game diagnostics & test
        selfTest,
        test: selfTest
    };

    // Safe global environment & module registry for AI Dungeon scripts
    if (typeof globalThis !== "undefined") {
        const modRecord = {
            name: "AID-Getopt",
            version: VERSION,
            gitHash: GIT_HASH,
            buildTime: BUILD_TIME,
            author: "Randy Viosca (@Random_Variable)",
            prefix: "/aid-getopt",
            aliases: ["/aid-getopts"],
            commands: ["/help", "/aid-getopt", "/aid-getopts"],
            description: "POSIX/GNU option parser & multi-script slash command router",
            helpSummary: "Router diagnostics and self-test suite (/aid-getopt --diag, /aid-getopt --test)",
            diag: getDiag
        };
        (globalThis.AID_MODULES ??= {})["aid-getopt"] = modRecord;
        globalThis.AID_MODULES["getopt-aid"] = modRecord; // backward compatibility
        if (!globalThis.AIDGetopt || globalThis.AIDGetopt.version < VERSION) {
            globalThis.AIDGetopt = api;
        }
        if (!globalThis.GetoptAID || globalThis.GetoptAID.version < VERSION) {
            globalThis.GetoptAID = api; // backward compatibility
        }
        globalThis.loadCSCP = loadCSCP;

        // Announce to Cross-Slot Coordination Protocol (CSCP) if available
        try {
            const CSCP = loadCSCP();
            if (CSCP && typeof CSCP.announce === "function") {
                CSCP.announce({
                    name: "aid-getopt",
                    displayName: "AID-Getopt",
                    version: VERSION,
                    provides: ["aid-getopt"],
                    prefix: "/aid-getopt",
                    aliases: ["/aid-getopts"],
                    commands: ["/help", "/aid-getopt", "/aid-getopts"],
                    description: "POSIX/GNU option parser & multi-script slash command router",
                    helpSummary: "Router diagnostics and self-test suite (/aid-getopt --diag, /aid-getopt --test)"
                });
            }
        } catch (_) {}
    }

    return api;
});
