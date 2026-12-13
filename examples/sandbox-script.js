/**
 * ============================================================================
 * GetoptAID Sandbox Script for AI Dungeon
 * ============================================================================
 * 
 * An interactive slash-command suite demonstrating GetoptAID in AI Dungeon:
 * - /roll (dice roller with sides, counts, modifiers, and advantage)
 * - /inv  (inventory manager with array accumulators and gold tracking)
 * - /stat (character sheet with hash accumulators and trait tags)
 * - /help (automatic manual generator)
 * 
 * Works identically as:
 * 1. A standalone script in your AI Dungeon "Input" modifier tab.
 * 2. A modular script loaded alongside other creators' scripts in the
 *    AI Dungeon Multi-Script Pipeline (cleanly passes through unmatched input).
 * 
 * Author: Randy Viosca (@Random_Variable on AI Dungeon)
 * License: MIT
 */

// ============================================================================
// PART 1: EMBEDDED GetoptAID ENGINE (Layer 1 Parser & Layer 2 Router)
// ============================================================================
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
    const ungetopt = (function() {
        const module = { exports: {} };
        const exports = module.exports;
        "use strict";
        var __defProp = Object.defineProperty;
        var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
        var __getOwnPropNames = Object.getOwnPropertyNames;
        var __hasOwnProp = Object.prototype.hasOwnProperty;
        var __export = (target, all) => {
          for (var name in all)
            __defProp(target, name, { get: all[name], enumerable: true });
        };
        var __copyProps = (to, from, except, desc) => {
          if (from && typeof from === "object" || typeof from === "function") {
            for (let key of __getOwnPropNames(from))
              if (!__hasOwnProp.call(to, key) && key !== except)
                __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
          }
          return to;
        };
        var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

        // src/index.ts
        var index_exports = {};
        __export(index_exports, {
          VERSION: () => VERSION,
          compileSpec: () => compileSpec,
          default: () => index_default,
          getopt: () => getopt,
          getoptLong: () => getoptLong,
          parse: () => parse,
          posix: () => posix,
          relaxed: () => relaxed,
          tokenize: () => tokenize
        });
        module.exports = __toCommonJS(index_exports);
        var VERSION = "1.0.0";
        function cloneDefault(val) {
          if (Array.isArray(val)) {
            return [...val];
          }
          if (typeof val === "object" && val !== null) {
            return Object.assign({}, val);
          }
          return val;
        }
        function tokenize(input, options = {}) {
          if (!input || typeof input !== "string") return [];
          const source = typeof options.preprocess === "function" ? options.preprocess(input) : input;
          if (!source || typeof source !== "string") return [];
          const mode = options.mode ?? "posix";
          if (mode === "posix") {
            const tokens2 = [];
            let current = "";
            let hasToken = false;
            let isQuoted = false;
            let quoteChar = null;
            for (let i = 0; i < source.length; i++) {
              const ch = source[i];
              if (quoteChar === "'") {
                if (ch === "'") {
                  quoteChar = null;
                } else {
                  current += ch;
                }
                continue;
              }
              if (quoteChar === '"') {
                if (ch === '"') {
                  quoteChar = null;
                } else if (ch === "\\" && i + 1 < source.length) {
                  const next = source[i + 1];
                  if (next === '"' || next === "\\" || next === "$" || next === "`") {
                    current += next;
                    i++;
                  } else {
                    current += ch;
                  }
                } else {
                  current += ch;
                }
                continue;
              }
              if (/\s/.test(ch)) {
                if (hasToken) {
                  tokens2.push({ text: current, isQuoted });
                  current = "";
                  hasToken = false;
                  isQuoted = false;
                }
                continue;
              }
              hasToken = true;
              if (ch === "'" || ch === '"') {
                quoteChar = ch;
                isQuoted = true;
                continue;
              }
              if (ch === "\\" && i + 1 < source.length) {
                current += source[++i];
                isQuoted = true;
                continue;
              }
              current += ch;
            }
            if (hasToken) {
              tokens2.push({ text: current, isQuoted });
            }
            return tokens2;
          }
          const tokens = [];
          const tokenRegex = /"([^"]*)"|'([^']*)'|“([^”]*?)”|‘([^’]*?)’|(\S+)/g;
          let match;
          while ((match = tokenRegex.exec(source)) !== null) {
            const val = match[1] ?? match[2] ?? match[3] ?? match[4] ?? match[5];
            const isQuoted = match[5] === void 0;
            tokens.push({ text: val, isQuoted });
          }
          return tokens;
        }
        function compileSpec(rawSpec = {}) {
          const normalized = {};
          for (const [keyPattern, rawDef] of Object.entries(rawSpec || {})) {
            const def = typeof rawDef === "function" ? { action: rawDef } : Array.isArray(rawDef) ? { default: [...rawDef] } : typeof rawDef === "object" && rawDef !== null ? Object.assign({}, rawDef) : { default: rawDef };
            const modMatch = keyPattern.match(/^([^=!:+]+)(?:([=!:+])([si]?)([@%]?)?)?$/);
            let canonicalName = keyPattern;
            let short = def.short;
            const aliases = Array.isArray(def.aliases) ? [...def.aliases] : [];
            if (modMatch) {
              const names = modMatch[1].split("|").map((s) => s.trim()).filter(Boolean);
              if (names.length > 0) {
                canonicalName = names[0];
                for (let j = 1; j < names.length; j++) {
                  const alias = names[j];
                  if (alias.length === 1 && !short) {
                    short = alias;
                  } else if (!aliases.includes(alias)) {
                    aliases.push(alias);
                  }
                }
              }
              const modifier = modMatch[2];
              const typeChar = modMatch[3];
              const container = modMatch[4];
              if (modifier === "=") {
                def.type = typeChar === "i" ? "number" : "string";
              } else if (modifier === ":") {
                def.type = typeChar === "i" ? "number" : "string";
                def.optionalArg = true;
              } else if (modifier === "+") {
                def.type = "counter";
                if (def.default === void 0) def.default = 0;
              } else if (modifier === "!") {
                def.type = "boolean";
                def.negatable = true;
              } else if (def.type === void 0) {
                def.type = "boolean";
              }
              if (container === "@") {
                def.accumulate = "array";
                if (def.default === void 0) def.default = [];
              } else if (container === "%") {
                def.accumulate = "hash";
                if (def.default === void 0) def.default = {};
              }
            }
            def.short = short;
            def.aliases = aliases;
            normalized[canonicalName] = def;
          }
          return normalized;
        }
        function getopt(input, spec = {}, options = {}) {
          const mode = options.mode ?? "posix";
          const isPosix = mode === "posix";
          const unknownMode = options.unknownFlags ?? (isPosix ? "error" : "operand");
          const tokens = Array.isArray(input) ? input.map((t) => typeof t === "string" ? { text: t, isQuoted: false } : t) : tokenize(input, options);
          const compiled = compileSpec(spec);
          const lookupExact = /* @__PURE__ */ new Map();
          const lookupLower = /* @__PURE__ */ new Map();
          for (const [key, def] of Object.entries(compiled)) {
            const entry = { key, def };
            if (isPosix) {
              if (key.length === 1) {
                lookupExact.set(`-${key}`, entry);
              } else {
                lookupExact.set(`--${key}`, entry);
                if (def.negatable) {
                  const negKey = `--no-${key}`;
                  if (!lookupExact.has(negKey)) {
                    lookupExact.set(negKey, { key, def, negated: true });
                  }
                }
              }
              if (def.short) {
                lookupExact.set(`-${def.short}`, entry);
              }
              if (Array.isArray(def.aliases)) {
                for (const alias of def.aliases) {
                  if (alias.length === 1) {
                    lookupExact.set(`-${alias}`, entry);
                  } else {
                    lookupExact.set(`--${alias}`, entry);
                    if (def.negatable) {
                      const negAlias = `--no-${alias}`;
                      if (!lookupExact.has(negAlias)) {
                        lookupExact.set(negAlias, { key, def, negated: true });
                      }
                    }
                  }
                }
              }
            } else {
              lookupLower.set(`--${key.toLowerCase()}`, entry);
              lookupLower.set(`-${key.toLowerCase()}`, entry);
              if (def.negatable && key.length > 1) {
                const negLower = `--no-${key.toLowerCase()}`;
                if (!lookupLower.has(negLower)) {
                  lookupLower.set(negLower, { key, def, negated: true });
                }
              }
              if (def.short) {
                lookupExact.set(`-${def.short}`, entry);
                lookupExact.set(`--${def.short}`, entry);
              }
              if (Array.isArray(def.aliases)) {
                for (const alias of def.aliases) {
                  lookupLower.set(`--${alias.toLowerCase()}`, entry);
                  lookupLower.set(`-${alias.toLowerCase()}`, entry);
                  if (alias.length === 1) {
                    lookupExact.set(`-${alias}`, entry);
                  } else if (def.negatable) {
                    const negAliasLower = `--no-${alias.toLowerCase()}`;
                    if (!lookupLower.has(negAliasLower)) {
                      lookupLower.set(negAliasLower, { key, def, negated: true });
                    }
                  }
                }
              }
            }
          }
          const flags = {};
          const operands = [];
          const errors = [];
          const presentSet = /* @__PURE__ */ new Set();
          let output = "";
          let endOfOptions = false;
          for (const [key, def] of Object.entries(compiled)) {
            if (def.default !== void 0) {
              flags[key] = cloneDefault(def.default);
            }
          }
          function applyMatchedOption(matched, flagLabel, inlineVal, takeNextToken) {
            const { key, def, negated } = matched;
            const optType = def.type || "boolean";
            presentSet.add(key);
            if (optType === "counter") {
              if (isPosix && inlineVal !== null) {
                errors.push(`Option ${flagLabel} does not take an argument`);
                return;
              }
              flags[key] = (flags[key] || 0) + 1;
              if (typeof def.action === "function") {
                const ret = def.action(flags[key], key, { key, flag: flagLabel, flags });
                if (typeof ret === "string") output += ret;
              }
              return;
            }
            if (optType === "boolean") {
              if (isPosix && inlineVal !== null) {
                errors.push(`Option ${flagLabel} does not take an argument`);
                return;
              }
              const nextBool = !negated;
              flags[key] = nextBool;
              if (typeof def.action === "function") {
                const ret = def.action(nextBool, key, { key, flag: flagLabel, flags });
                if (typeof ret === "string") output += ret;
              }
              return;
            }
            let val = inlineVal;
            if (val === null) {
              const nextVal = takeNextToken();
              if (nextVal !== void 0) {
                val = nextVal;
              } else if (def.optionalArg) {
                val = true;
              } else {
                errors.push(`Missing argument for option ${flagLabel}`);
                flags[key] = "";
                return;
              }
            }
            let parsedVal = val;
            if (val !== true) {
              if (optType === "number") {
                const num = Number(val);
                parsedVal = Number.isNaN(num) ? val : num;
              } else if (optType === "string") {
                parsedVal = String(val);
              }
            }
            if (Array.isArray(def.enum) && !def.enum.includes(parsedVal)) {
              errors.push(
                `Invalid value '${parsedVal}' for ${flagLabel}. Expected: ${def.enum.join(", ")}`
              );
            }
            if (def.accumulate === "array") {
              flags[key] = Array.isArray(flags[key]) ? flags[key] : [];
              flags[key].push(parsedVal);
            } else if (def.accumulate === "hash") {
              flags[key] = typeof flags[key] === "object" && flags[key] !== null ? flags[key] : {};
              const strVal = String(parsedVal);
              const hashEq = strVal.indexOf("=");
              if (hashEq !== -1) {
                const hKey = strVal.slice(0, hashEq).trim();
                const hVal = strVal.slice(hashEq + 1).trim();
                flags[key][hKey] = hVal;
              } else {
                flags[key][parsedVal] = true;
              }
            } else {
              flags[key] = parsedVal;
            }
            if (typeof def.action === "function") {
              const ret = def.action(flags[key], key, { key, flag: flagLabel, flags });
              if (typeof ret === "string") {
                output += ret;
              }
            }
          }
          for (let i = 0; i < tokens.length; i++) {
            let { text } = tokens[i];
            const { isQuoted } = tokens[i];
            if (isQuoted || endOfOptions) {
              operands.push(text);
              continue;
            }
            if (text === "--") {
              endOfOptions = true;
              continue;
            }
            if (isPosix) {
              if (text === "-" || !text.startsWith("-")) {
                operands.push(text);
                continue;
              }
              const takeNextPosixToken = () => {
                if (i + 1 < tokens.length && (!tokens[i + 1].text.startsWith("-") || tokens[i + 1].text === "-" || tokens[i + 1].isQuoted)) {
                  return tokens[++i].text;
                }
                return void 0;
              };
              if (text.startsWith("--")) {
                let flagName2 = text;
                let inlineVal2 = null;
                const eqIdx2 = text.indexOf("=");
                if (eqIdx2 !== -1) {
                  flagName2 = text.slice(0, eqIdx2);
                  inlineVal2 = text.slice(eqIdx2 + 1);
                }
                const matched2 = lookupExact.get(flagName2);
                if (!matched2) {
                  if (unknownMode === "operand") {
                    operands.push(text);
                  } else {
                    errors.push(`Unknown option: ${flagName2}`);
                  }
                  continue;
                }
                applyMatchedOption(matched2, flagName2, inlineVal2, takeNextPosixToken);
                continue;
              }
              const cluster = text.slice(1);
              for (let c = 0; c < cluster.length; c++) {
                const ch = cluster[c];
                const shortFlag = `-${ch}`;
                const matched2 = lookupExact.get(shortFlag);
                if (!matched2) {
                  if (c === 0 && unknownMode === "operand") {
                    operands.push(text);
                    break;
                  }
                  errors.push(`Unknown option: ${shortFlag}`);
                  continue;
                }
                const optType = matched2.def.type || "boolean";
                if (optType === "boolean" || optType === "counter") {
                  applyMatchedOption(matched2, shortFlag, null, takeNextPosixToken);
                  continue;
                }
                const rest = cluster.slice(c + 1);
                const inlineVal2 = rest.length > 0 ? rest.startsWith("=") ? rest.slice(1) : rest : null;
                applyMatchedOption(matched2, shortFlag, inlineVal2, takeNextPosixToken);
                break;
              }
              continue;
            }
            if (/^[—–]/.test(text)) {
              text = text.replace(/^[—–]{2}/, "--").replace(/^[—–]/, "-");
            }
            const cleanFlag = text === "-?" || text === "--?" ? text : text.replace(/(?<=\w)[.!?,;:"”'’)]+$/, "");
            if (!cleanFlag.startsWith("-")) {
              operands.push(text);
              continue;
            }
            let flagName = cleanFlag;
            let inlineVal = null;
            const eqIdx = cleanFlag.indexOf("=");
            if (eqIdx !== -1) {
              flagName = cleanFlag.slice(0, eqIdx);
              inlineVal = cleanFlag.slice(eqIdx + 1).replace(/^["“'’]|["”'’]$/g, "");
            }
            const matched = lookupExact.get(flagName) || lookupLower.get(flagName.toLowerCase());
            if (!matched) {
              if (unknownMode === "error") {
                errors.push(`Unknown option: ${flagName}`);
              } else {
                operands.push(text);
              }
              continue;
            }
            applyMatchedOption(matched, flagName, inlineVal, () => {
              if (i + 1 < tokens.length && (!tokens[i + 1].text.startsWith("-") || tokens[i + 1].isQuoted)) {
                return tokens[++i].text;
              }
              return void 0;
            });
          }
          return {
            flags,
            operands,
            target: operands.join(" ").trim(),
            errors,
            output,
            present: Array.from(presentSet),
            hasFlag: (name) => flags[name] !== void 0 && flags[name] !== false,
            isPresent: (name) => presentSet.has(name)
          };
        }
        function posix(input, spec = {}, options = {}) {
          return getopt(input, spec, Object.assign({}, options, { mode: "posix" }));
        }
        function relaxed(input, spec = {}, options = {}) {
          return getopt(input, spec, Object.assign({}, options, { mode: "relaxed" }));
        }
        var parse = getopt;
        var getoptLong = getopt;
        var ungetopt = {
          VERSION,
          compileSpec,
          tokenize,
          getopt,
          parse,
          getoptLong,
          posix,
          relaxed
        };
        var index_default = ungetopt;
        // Annotate the CommonJS export names for ESM import in node:
        0 && (module.exports = {
          VERSION,
          compileSpec,
          getopt,
          getoptLong,
          parse,
          posix,
          relaxed,
          tokenize
        });
        return module.exports;
    })();
    const api = factory(ungetopt);
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    } else {
        root.AIDGetopt = root.GetoptAID = api;
    }
})(typeof globalThis !== "undefined" ? globalThis : this, function(ungetopt) {
    "use strict";

    const VERSION = "1.2.0";
    const GIT_HASH = "150c7a1";
    const BUILD_TIME = "2026-12-13 06:40:51 UTC";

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

// ============================================================================
// PART 2: COMMAND DEFINITIONS & ROUTER CONFIGURATION
// ============================================================================

const app = (typeof globalThis !== "undefined" && (globalThis.AIDGetopt || globalThis.GetoptAID))
    ? (globalThis.AIDGetopt || globalThis.GetoptAID).cli()
    : new Router();

// Connect to AID-Modules if loaded, or provide built-in /aid-modules inspection
if (typeof globalThis !== "undefined" && globalThis.AID && typeof globalThis.AID.slashCommand === "function") {
    globalThis.AID.slashCommand(app);
} else {
    app.command("aid-modules", {
        aliases: ["aid-module"],
        description: "Display registered AI Dungeon modules and versions",
        options: { "verbose|v": false, "version": false, "help|h|?": false },
        action: (flags, operands) => {
            const cscp = typeof loadCSCP === "function" ? loadCSCP() : null;
            const pkt = cscp && typeof cscp.read === "function" ? cscp.read() : null;
            if (pkt && pkt.modules && Object.keys(pkt.modules).length > 0) {
                const modEntries = Object.values(pkt.modules);
                return [
                    "==================================================================",
                    `  📦 Active AI Dungeon Modules (${modEntries.length} loaded via CSCP)`,
                    "==================================================================",
                    ...modEntries.map(m => `• ${m.name || m.slotUid} v${m.version || "1.0.0"} [${m.slotUid}]${m.description ? " - " + m.description : ""}`),
                    "=================================================================="
                ].join("\n");
            }
            const mods = (typeof globalThis !== "undefined" && globalThis.AID_MODULES) ? globalThis.AID_MODULES : {};
            const modEntries = Object.entries(mods).filter(([k, v]) => v && typeof v === "object" && k !== "getopt-aid");
            return [
                "==================================================================",
                `  📦 Active AI Dungeon Modules (${modEntries.length} loaded)`,
                "==================================================================",
                ...modEntries.map(([k, m]) => `• ${m.name || k} v${m.version || "1.0.0"}${m.diag ? " - " + m.diag() : ""}`),
                "=================================================================="
            ].join("\n");
        }
    });
}

// Command 1: /roll - Dice Roller with modifiers, counts, and advantage
app.command("roll", {
    aliases: ["r", "dice"],
    description: "Roll polyhedral dice with modifiers and advantage",
    options: {
        "dice|d=i": 20,
        "count|c=i": 1,
        "mod|m=i": 0,
        "adv|a": false,
        "dis": false,
        "secret|s": false,
        "help|h|?": false
    },
    action: (flags, operands, target) => {
        if (flags.help) {
            return [
                "🎲 [ROLL HELP]",
                "Usage: /roll [-d sides] [-c count] [-m modifier] [-a (advantage)] [--dis (disadvantage)]",
                "Examples:",
                "  /roll -d 20 -m 3        (Roll 1d20+3)",
                "  /roll -c 3 -d 6         (Roll 3d6)",
                "  /roll -d 20 -a          (Roll with advantage)",
                "  /roll -d 100            (Roll percentile d100)"
            ].join("\n");
        }

        const sides = Math.max(2, flags.dice || 20);
        const count = Math.max(1, Math.min(20, flags.count || 1));
        const mod = flags.mod || 0;

        if (flags.adv || flags.dis) {
            // Advantage / Disadvantage (rolls twice on 1 die)
            const roll1 = Math.floor(Math.random() * sides) + 1;
            const roll2 = Math.floor(Math.random() * sides) + 1;
            const chosen = flags.adv ? Math.max(roll1, roll2) : Math.min(roll1, roll2);
            const total = chosen + mod;
            const modeName = flags.adv ? "Advantage" : "Disadvantage";
            const modStr = mod !== 0 ? (mod > 0 ? `+${mod}` : `${mod}`) : "";
            return `🎲 [DICE ROLL (${modeName})]\nRolled 2d${sides}: [${roll1}, ${roll2}] -> Kept ${chosen}${modStr} = **${total}**`;
        }

        const rolls = [];
        let sum = 0;
        for (let i = 0; i < count; i++) {
            const r = Math.floor(Math.random() * sides) + 1;
            rolls.push(r);
            sum += r;
        }
        const total = sum + mod;
        const rollList = rolls.length > 1 ? ` [${rolls.join(", ")}]` : ` [${rolls[0]}]`;
        const modStr = mod !== 0 ? (mod > 0 ? `+${mod}` : `${mod}`) : "";
        return `🎲 **[DICE ROLL]**\n\nRolled ${count}d${sides}${modStr}:${rollList} = **${total}**`;
    }
});

// Command 2: /inv - Interactive Inventory Manager
app.command("inv", {
    aliases: ["i", "inventory", "bag"],
    description: "Manage inventory items, equipment, and gold",
    options: {
        "add|a=s@": [],
        "drop|d=s@": [],
        "equip|e=s": null,
        "gold|g=i": 0,
        "list|l": false,
        "clear": false,
        "help|h|?": false
    },
    action: (flags, operands, target, context) => {
        const state = context.state ?? (typeof globalThis !== "undefined" ? globalThis.state : {}) ?? {};
        state.inventory ??= {
            items: ["Bedroll", "Flint & Steel", "Rations (3 days)"],
            equipped: "Iron Shortsword",
            gold: 25
        };
        const inv = state.inventory;

        if (flags.help) {
            return [
                "📦 [INVENTORY HELP]",
                "Usage: /inv [-l] [-a item] [-d item] [-e item] [-g gold]",
                "Examples:",
                "  /inv -l                             (List inventory)",
                '  /inv -a "Steel Dagger" -a "Potion"   (Add multiple items)',
                '  /inv -e "Steel Dagger"              (Equip an item)',
                '  /inv -d "Potion"                    (Drop an item)',
                "  /inv -g 50                          (Add 50 gold coins)",
                "  /inv -g -10                         (Spend 10 gold coins)"
            ].join("\n");
        }

        const logs = [];

        // Adjust gold
        if (flags.gold !== 0) {
            inv.gold = Math.max(0, inv.gold + flags.gold);
            logs.push(`💰 Gold updated: ${flags.gold > 0 ? `+${flags.gold}` : flags.gold} (Current: ${inv.gold} coins)`);
        }

        // Add items
        if (Array.isArray(flags.add) && flags.add.length > 0) {
            for (const item of flags.add) {
                inv.items.push(item);
                logs.push(`➕ Acquired: ${item}`);
            }
        }

        // Drop items
        if (Array.isArray(flags.drop) && flags.drop.length > 0) {
            for (const dropItem of flags.drop) {
                const idx = inv.items.findIndex(it => it.toLowerCase() === dropItem.toLowerCase());
                if (idx !== -1) {
                    const removed = inv.items.splice(idx, 1)[0];
                    logs.push(`➖ Dropped: ${removed}`);
                } else {
                    logs.push(`⚠️ Not in pack: "${dropItem}"`);
                }
            }
        }

        // Equip item
        if (flags.equip) {
            inv.equipped = flags.equip;
            logs.push(`🗡️ Equipped: ${flags.equip}`);
        }

        // Clear pack
        if (flags.clear) {
            inv.items = [];
            inv.equipped = null;
            logs.push("🗑️ Inventory cleared.");
        }

        // Render sheet
        const out = [];
        if (logs.length > 0) {
            out.push(logs.map(l => `> *${l}*`).join("\n\n"));
        }

        out.push("**📦 [INVENTORY]**");
        out.push(`- **Equipped:** ${inv.equipped || "(none)"}`);
        out.push(`- **Pack:** ${inv.items.length ? inv.items.join(", ") : "(empty)"}`);
        out.push(`- **Gold:** ${inv.gold} coins`);

        return out.join("\n\n");
    }
});

// Command 3: /stat - Character Status & Custom Attributes
app.command("stat", {
    aliases: ["s", "status", "char", "sheet"],
    description: "Manage character health, mana, tags, and metadata",
    options: {
        "hp=i": null,
        "mp=i": null,
        "tag|t=s@": [],
        "meta=s%": {},
        "view|v": false,
        "reset": false,
        "help|h|?": false
    },
    action: (flags, operands, target, context) => {
        const state = context.state ?? (typeof globalThis !== "undefined" ? globalThis.state : {}) ?? {};
        state.character ??= {
            hp: 100,
            maxHp: 100,
            mp: 50,
            maxMp: 50,
            tags: ["Adventurer", "Resourceful"],
            meta: { Class: "Wanderer", Level: "1" }
        };
        const char = state.character;

        if (flags.help) {
            return [
                "🛡️ [CHARACTER STATUS HELP]",
                "Usage: /stat [-v] [--hp N] [--mp N] [-t tag] [--meta key=val]",
                "Examples:",
                "  /stat -v                            (View character sheet)",
                "  /stat --hp 85 --mp 40               (Update HP and MP)",
                '  /stat -t "stealthy" -t "bilingual"  (Add trait tags)',
                "  /stat --meta Class=Ranger --meta Lvl=3 (Set metadata)"
            ].join("\n");
        }

        if (flags.reset) {
            char.hp = 100;
            char.mp = 50;
            char.tags = ["Adventurer"];
            char.meta = { Class: "Wanderer", Level: "1" };
            return "🔄 Character stats reset to default.";
        }

        if (flags.hp !== null) char.hp = Math.max(0, Math.min(char.maxHp, flags.hp));
        if (flags.mp !== null) char.mp = Math.max(0, Math.min(char.maxMp, flags.mp));

        if (Array.isArray(flags.tag) && flags.tag.length > 0) {
            for (const t of flags.tag) {
                if (!char.tags.includes(t)) char.tags.push(t);
            }
        }

        if (flags.meta && typeof flags.meta === "object") {
            for (const [k, v] of Object.entries(flags.meta)) {
                char.meta[k] = v;
            }
        }

        const metaParts = Object.entries(char.meta).map(([k, v]) => `${k}: ${v}`).join(" | ");
        return [
            "**🛡️ [CHARACTER STATUS]**",
            `- **Class/Meta:** ${metaParts || "Adventurer"}`,
            `- **Health:** ${char.hp}/${char.maxHp} HP  |  **Mana:** ${char.mp}/${char.maxMp} MP`,
            `- **Traits:** ${char.tags.join(", ") || "(none)"}`
        ].join("\n\n");
    }
});

// Command 4: /help - Master Adventure Command Directory & Help Generator
app.command("help", {
    aliases: ["h", "?"],
    description: "Display active adventure commands, loaded modules, and manuals",
    options: {
        "help|h|?": false
    },
    action: (flags, operands) => {
        const target = (operands[0] || "").toLowerCase().replace(/^\/+/, "");

        // Collect local modules and cross-slot modules from CSCP
        const localMods = (typeof globalThis !== "undefined" && globalThis.AID_MODULES) ? globalThis.AID_MODULES : {};
        const cscp = typeof loadCSCP === "function" ? loadCSCP() : null;
        const cscpPacket = cscp && typeof cscp.read === "function" ? cscp.read() : null;
        const remoteMods = (cscpPacket && cscpPacket.modules && typeof cscpPacket.modules === "object") ? cscpPacket.modules : {};

        // Merge local and remote modules, de-duplicating by normalized name
        const mergedMods = new Map();

        for (const [key, mod] of Object.entries(localMods)) {
            if (!mod || typeof mod !== "object" || key === "getopt-aid") continue;
            const normKey = (mod.name || key).toLowerCase().trim();
            mergedMods.set(normKey, {
                name: mod.name || key,
                version: mod.version || "1.0.0",
                prefix: mod.prefix || (key.startsWith("aid-") ? `/${key}` : null),
                summary: mod.helpSummary || mod.description || "Active AI Dungeon module",
                aliases: mod.aliases || [],
                commands: mod.commands || (mod.prefix ? [mod.prefix] : []),
                isLocal: true
            });
        }

        for (const [key, mod] of Object.entries(remoteMods)) {
            if (!mod || typeof mod !== "object" || key === "getopt-aid") continue;
            const normKey = (mod.name || key).toLowerCase().trim();
            const slotCmds = (cscpPacket && cscpPacket.slots && mod.slotUid && cscpPacket.slots[mod.slotUid]?.cmds) || [];
            const cmdList = Array.from(new Set([...(mod.commands || []), ...(mod.prefix ? [mod.prefix] : []), ...slotCmds]));
            if (!mergedMods.has(normKey)) {
                mergedMods.set(normKey, {
                    name: mod.name || key,
                    version: mod.version || "1.0.0",
                    prefix: mod.prefix || (key.startsWith("aid-") ? `/${key}` : null),
                    summary: mod.helpSummary || mod.description || "Active AI Dungeon module",
                    aliases: mod.aliases || [],
                    commands: cmdList,
                    isLocal: false
                });
            } else {
                const existing = mergedMods.get(normKey);
                for (const c of cmdList) {
                    if (!existing.commands.includes(c)) existing.commands.push(c);
                }
                if (Array.isArray(mod.aliases)) {
                    for (const a of mod.aliases) {
                        if (!existing.aliases.includes(a)) existing.aliases.push(a);
                    }
                }
            }
        }

        // If specific module or command help is requested (e.g. /help aid-getopt or /help roll)
        if (target) {
            if (target === "aid-getopt" || target === "aid-getopts") {
                return [
                    "==================================================================",
                    "  ⚙️ /aid-getopt - Router Diagnostics & Engine Self-Test",
                    "==================================================================",
                    "Usage: /aid-getopt [--diag|-d] [--test|-t] [--version|-v] [--help|-h]",
                    "Aliases: /aid-getopts",
                    "Options:",
                    "  --diag, -d     Run comprehensive system, memory, and state diagnostics",
                    "  --test, -t     Run in-engine automated self-diagnostic test suite",
                    "  --version, -v  Display engine build version, git commit, and runtime",
                    "  --help, -h     Display this manual",
                    "Tips:",
                    "  • Inspect context payload: /aid-getopt --diag -c",
                    "  • Inspect memory state:   /aid-getopt --diag -m",
                    "  • Verbose self-tests:     /aid-getopt --test -v",
                    "=================================================================="
                ].join("\n");
            }
            if (app.commands.has(target)) {
                const cmd = app.commands.get(target);
                return [
                    "==================================================================",
                    `  📖 /${cmd.name} Command Manual`,
                    "==================================================================",
                    `Description: ${cmd.description || "(no description)"}`,
                    cmd.aliases?.length ? `Aliases:     /${cmd.aliases.join(", /")}` : "",
                    "=================================================================="
                ].filter(Boolean).join("\n");
            }
            // Check cross-slot merged modules
            for (const [normKey, m] of mergedMods) {
                const targetMatches = normKey === target ||
                    (m.prefix && m.prefix.toLowerCase().replace(/^\/+/, "") === target) ||
                    (m.aliases && m.aliases.some(a => a.toLowerCase().replace(/^\/+/, "") === target)) ||
                    (m.commands && m.commands.some(c => c.toLowerCase().replace(/^\/+/, "") === target));
                if (targetMatches) {
                    const aliasStr = m.aliases?.length ? `Aliases:     ${m.aliases.join(", ")}\n` : "";
                    const cmdStr = m.commands?.length ? `Commands:    ${m.commands.join(", ")}\n` : "";
                    return [
                        "==================================================================",
                        `  📖 ${m.name} (v${m.version}) Module Reference`,
                        "==================================================================",
                        `Description: ${m.summary}`,
                        cmdStr,
                        aliasStr,
                        `Slot Source: ${m.isLocal ? "Local Slot" : "Cross-Slot Cascade (via CSCP)"}`,
                        "=================================================================="
                    ].filter(Boolean).join("\n");
                }
            }
        }

        // Build Master Adventure Command Directory
        const lines = [
            "==================================================================",
            "  🌟 ADVENTURE COMMAND DIRECTORY",
            "=================================================================="
        ];

        const storyModules = [];
        const infraModules = [];

        for (const [normKey, mod] of mergedMods) {
            const prefix = mod.prefix || (normKey.startsWith("aid-") ? `/${normKey}` : null);
            const summary = mod.summary || "Active AI Dungeon module";
            const item = { name: mod.name || normKey, version: mod.version || "1.0.0", prefix, summary, aliases: mod.aliases || [], isLocal: mod.isLocal };

            if (normKey === "aid-getopt" || normKey === "aid-modules" || normKey.startsWith("aid-")) {
                infraModules.push(item);
            } else {
                storyModules.push(item);
            }
        }

        if (storyModules.length > 0) {
            lines.push("📖 Story & Gameplay Systems:");
            for (const m of storyModules) {
                const pfxStr = m.prefix ? `${m.prefix}${m.aliases?.length ? ` (or ${m.aliases.join(", ")})` : ""}` : `[${m.name}]`;
                const slotTag = m.isLocal ? "" : " (cross-slot)";
                lines.push(`  ${pfxStr.padEnd(18)} - ${m.name} (v${m.version})${slotTag}`);
                lines.push(`                     ${m.summary}`);
            }
            lines.push("");
        }

        // 2. Demo / local sandbox commands (if any)
        const localCmds = [];
        const seenNames = new Set(["help", "aid-getopt", "aid-getopts", "aid-modules", "aid-module"]);
        for (const [_, def] of app.commands) {
            if (!def || seenNames.has(def.name)) continue;
            seenNames.add(def.name);
            localCmds.push(def);
        }

        if (localCmds.length > 0) {
            lines.push("🎲 Gameplay & Utility Commands:");
            for (const c of localCmds) {
                const aliasStr = c.aliases?.length ? ` (or /${c.aliases.join(", /")})` : "";
                lines.push(`  /${c.name}${aliasStr}`.padEnd(18) + ` - ${c.description || ""}`);
            }
            lines.push("");
        }

        // 3. Developer & Diagnostic Tools
        lines.push("🛠️ Developer & Diagnostics:");
        lines.push("  /aid-getopt        - Router diagnostics & engine self-tests (/aid-getopt --diag, --test)");
        if (mergedMods.has("aid-modules")) {
            lines.push("  /aid-modules       - View loaded system modules & versions (/aid-modules -v)");
        }
        lines.push("");
        lines.push("Tips:");
        lines.push("  • Type any system's command with 'help' (e.g. /ec help, /aid-getopt --help)");
        lines.push("  • All commands operate safely in Do, Say, or Story mode.");
        lines.push("  • Normal story prose passes through untouched down the script waterfall!");
        lines.push("==================================================================");

        return lines.join("\n");
    }
});

// Command 5: /aid-getopt - Low-Level Engine Diagnostics & Self-Tests
app.command("aid-getopt", {
    aliases: ["aid-getopts"],
    description: "Display AID-Getopt router status, run diagnostics, or execute self-tests",
    options: {
        "diag|d": false,
        "test|t": false,
        "version|v": false,
        "help|h|?": false,
        // Diag sub-flags
        "memory|m": false,
        "info|i": false,
        "state|s": false,
        "context|c": false,
        "all|a": false,
        // Test sub-flags
        "verbose": false
    },
    action: (flags, operands, target, context) => {
        const sub = (operands[0] || "").toLowerCase();

        // 1. Help
        if (flags.help || sub === "help") {
            return [
                "==================================================================",
                "  ⚙️ /aid-getopt Command Manual",
                "==================================================================",
                "Usage: /aid-getopt [options] [diag|test|version|help]",
                "Aliases: /aid-getopts",
                "Options:",
                "  --diag, -d     Run comprehensive runtime & state diagnostics",
                "  --test, -t     Run in-engine automated self-diagnostic test suite",
                "  --version, -v  Display engine build version, git commit, and runtime",
                "  --help, -h     Display this manual",
                "Diagnostics Options (use with --diag):",
                "  -c, --context  Inspect model context payload received",
                "  -m, --memory   Inspect state.memory structure",
                "  -s, --state    Inspect active state keys and types",
                "  -i, --info     Inspect info object and model settings",
                "  -a, --all      Full diagnostic dump of state and environment",
                "Self-Test Options (use with --test):",
                "  --verbose      Display detailed individual test descriptions",
                "=================================================================="
            ].join("\n");
        }

        const engine = (typeof globalThis !== "undefined" && (globalThis.AIDGetopt || globalThis.GetoptAID))
            ? (globalThis.AIDGetopt || globalThis.GetoptAID)
            : (typeof api !== "undefined" ? api : null);

        // 2. Self-Test
        if (flags.test || sub === "test" || sub === "selftest") {
            if (!engine || typeof engine.selfTest !== "function") {
                return "⚠️ AID-Getopt selfTest engine not loaded.";
            }
            const report = engine.selfTest({ verbose: flags.verbose || flags.v });
            return report.formatted;
        }

        // 3. Diagnostics
        if (flags.diag || sub === "diag" || sub === "diagnostics" || flags.context || flags.memory || flags.state || flags.all) {
            const diagStr = (engine && typeof engine.diag === "function")
                ? engine.diag()
                : "AID-Getopt v1.0.1";

            const cscp = typeof loadCSCP === "function" ? loadCSCP() : null;
            const cscpPacket = cscp && typeof cscp.read === "function" ? cscp.read() : null;

            const discoveredModules = [];
            if (typeof globalThis !== "undefined" && globalThis.AID_MODULES) {
                for (const [k, v] of Object.entries(globalThis.AID_MODULES)) {
                    if (v && typeof v === "object" && k !== "getopt-aid") {
                        discoveredModules.push(`${v.name || k} (local)`);
                    }
                }
            }
            if (cscpPacket && cscpPacket.slots) {
                for (const [sUid, slot] of Object.entries(cscpPacket.slots)) {
                    if (slot && Array.isArray(slot.modules)) {
                        for (const mName of slot.modules) {
                            const modObj = cscpPacket.modules && cscpPacket.modules[mName];
                            const label = modObj ? `${modObj.name || mName} [${sUid}]` : `${mName} [${sUid}]`;
                            if (!discoveredModules.some(d => d.includes(modObj?.name || mName))) {
                                discoveredModules.push(label);
                            }
                        }
                    }
                }
            }
            if (discoveredModules.length === 0) {
                discoveredModules.push("AID-Getopt Standalone");
            }

            const lines = [
                "==================================================================",
                "  ⚙️ AID-Getopt System Diagnostics",
                "==================================================================",
                `  Parser:     ${diagStr}`,
                `  Lifecycle:  Multi-Tab Cooperative (Auto-Cards compatible)`,
                `  CSCP Bus:   ${cscpPacket ? `v${cscpPacket.v}.0 (${cscpPacket.mode || "dedicated"})` : "Inactive (Single-Slot)"}`,
                `  Modules:    ${discoveredModules.join(", ")}`,
                `  State Key:  state.GetoptSandbox`
            ];

            if (cscpPacket) {
                lines.push("------------------------------------------------------------------");
                lines.push(`  🌐 Cross-Slot Cascade (CSCP v${cscpPacket.v}.0, Turn ${cscpPacket.t || "0:0"}):`);
                const order = (Array.isArray(cscpPacket.lastOrder) && cscpPacket.lastOrder.length)
                    ? cscpPacket.lastOrder
                    : (cscpPacket.order || []);
                const allSlots = [...new Set([...order, ...Object.keys(cscpPacket.slots || {})])];
                allSlots.forEach((uid, idx) => {
                    const s = cscpPacket.slots[uid];
                    if (!s) return;
                    const mList = (s.modules || []).join(", ") || s.name || uid;
                    const cmds = (s.cmds || []).length ? ` [${s.cmds.join(", ")}]` : "";
                    const yieldStr = (s.yielded || []).length ? ` (YIELDED: ${s.yielded.join(", ")})` : "";
                    lines.push(`  ${idx + 1}. ${uid}: ${mList}${cmds}${yieldStr}`);
                });
            }

            const st = (typeof state !== "undefined" ? state : context?.state);
            const inf = (typeof info !== "undefined" ? info : context?.info);

            const formatInspect = (label, val) => {
                if (val === undefined) return `  ${label}: (undefined)`;
                if (val === null) return `  ${label}: null`;
                if (typeof val === "string") return `  ${label}: "${val}" (${val.length} chars)`;
                if (typeof val !== "object") return `  ${label}: ${String(val)}`;
                try {
                    const json = JSON.stringify(val, null, 2);
                    return [
                        `  ${label}: (${Array.isArray(val) ? "Array[" + val.length + "]" : "Object"})`,
                        ...json.split("\n").map(l => "    " + l)
                    ].join("\n");
                } catch (_) {
                    return `  ${label}: [Object: ${Object.keys(val).join(", ")}]`;
                }
            };

            const showMemory = flags.memory || flags.all;
            const showInfo = flags.info || flags.all;
            const showState = flags.state || flags.all;
            const showContext = flags.context || flags.all;

            if (showMemory) {
                lines.push("------------------------------------------------------------------");
                lines.push("  🧠 state.memory Inspection:");
                if (!st) {
                    lines.push("  state: (undefined in current scope)");
                } else {
                    lines.push(formatInspect("state.memory", st.memory));
                }
            }

            if (showInfo) {
                lines.push("------------------------------------------------------------------");
                lines.push("  ℹ️ info Inspection (Settings & Model):");
                if (!inf) {
                    lines.push("  info: (undefined in current scope)");
                } else {
                    lines.push(formatInspect("info", inf));
                }
            }

            if (showState) {
                lines.push("------------------------------------------------------------------");
                lines.push("  📦 state Keys & Types:");
                if (!st) {
                    lines.push("  state: (undefined in current scope)");
                } else {
                    const keys = Object.keys(st);
                    lines.push(`  Keys (${keys.length}): ${keys.join(", ") || "(none)"}`);
                    for (const k of keys) {
                        if (k !== "GetoptSandbox") {
                            const val = st[k];
                            const t = Array.isArray(val) ? `Array[${val.length}]` : typeof val;
                            lines.push(`  • state.${k}: (${t})`);
                        }
                    }
                }
            }

            if (showContext) {
                lines.push("------------------------------------------------------------------");
                lines.push("  📜 Model Context Inspection:");
                const ctxLen = st?.GetoptSandbox?.lastContextLength || 0;
                const ctx = st?.GetoptSandbox?.lastContext;
                lines.push(`  Length: ${ctxLen} chars`);
                if (ctx) {
                    const preview = ctx.length > 400 ? ctx.slice(0, 400) + "..." : ctx;
                    lines.push("  Snippet:\n" + preview.split("\n").map(l => "    " + l).join("\n"));
                } else {
                    lines.push("  (No model context captured yet)");
                }
            }

            if (!showMemory && !showInfo && !showState && !showContext) {
                lines.push("------------------------------------------------------------------");
                lines.push("  Tip: Use '/aid-getopt --diag -c' to inspect context, or '-m' for memory");
            }

            lines.push("==================================================================");
            return lines.join("\n");
        }

        // 4. Version (or default overview if no flags)
        const infoObj = (engine && typeof engine.info === "function")
            ? engine.info()
            : { version: "1.0.0", gitHash: "unknown", buildTime: "unknown", environment: "AI Dungeon QuickJS" };

        return [
            "==================================================================",
            "  🎯 AID-Getopt Router & Parser Status",
            "==================================================================",
            `  Version:    v${infoObj.version}`,
            `  Git Commit: ${infoObj.gitHash}`,
            `  Build Time: ${infoObj.buildTime}`,
            `  Runtime:    ${infoObj.environment || "AI Dungeon QuickJS"}`,
            `  Registered: ${app.commands.size} commands configured`,
            "------------------------------------------------------------------",
            "  Commands:",
            "  • Run System Diagnostics: /aid-getopt --diag (or -c for context)",
            "  • Run Engine Self-Tests:  /aid-getopt --test",
            "  • View All Commands:      /help",
            "=================================================================="
        ].join("\n");
    }
});

// ============================================================================
// PART 3: AI DUNGEON LIFECYCLE HOOKS & SEQUENTIAL PIPELINE COOPERATION
// ============================================================================

/**
 * Master lifecycle entry point for the GetoptAID Sandbox.
 * Follows the standard AI Dungeon multi-tab contract (like Auto-Cards and Inner-Self).
 * 
 * @param {string} inHook - "input" | "context" | "output"
 * @param {string} inText - Current text string passed by AI Dungeon
 * @param {boolean} [inStop] - Current stop state (passed on context hook)
 * @returns {string|[string, boolean]} - Modified text, or [text, stop] on context
 */
function GetoptSandbox(inHook, inText, inStop) {
    const HOOK = inHook;
    const TEXT = (typeof inText === "string" ? inText : "");
    const STOP = (inStop === true);

    if (typeof state !== "undefined") {
        state.GetoptSandbox ??= {};
    }

    // Announce to Cross-Slot Coordination Protocol (CSCP) on each lifecycle hook
    try {
        const cscp = typeof loadCSCP === "function" ? loadCSCP() : null;
        if (cscp && typeof cscp.announce === "function") {
            const allCmds = Array.from(new Set(Array.from(app.commands.values()).map(c => `/${c.name}`)));
            cscp.announce({
                name: "aid-getopt",
                displayName: "AID-Getopt",
                version: "1.0.1",
                provides: ["aid-getopt"],
                prefix: "/aid-getopt",
                aliases: ["/aid-getopts"],
                commands: allCmds.length ? allCmds : ["/help", "/aid-getopt", "/aid-getopts"],
                description: "POSIX/GNU option parser & multi-script slash command router",
                helpSummary: "Router diagnostics and self-test suite (/aid-getopt --diag, /aid-getopt --test)"
            }, { phase: HOOK });
        }
    } catch (_) {}

    switch (HOOK) {
        case "input": {
            if (typeof state !== "undefined") {
                delete state._aid_system_command;
            }
            const result = app.dispatch(TEXT, {
                state: (typeof state !== "undefined" ? state : {}),
                info: (typeof info !== "undefined" ? info : {})
            });
            if (result.matched) {
                // Store command output for the output hook (story text).
                // In AI Dungeon, story text (Output) renders Markdown and preserves newlines,
                // whereas action text (Input) collapses newlines into spaces and strips Markdown.
                if (typeof state !== "undefined" && state.GetoptSandbox) {
                    state.GetoptSandbox.commandOutput = result.output || "\n";
                    state.GetoptSandbox.isCommandOutput = true;
                    state._aid_system_command = true;
                }
                return TEXT;
            }
            // Not our command: pass through untouched for downstream scripts or story engine
            if (typeof state !== "undefined" && state.GetoptSandbox) {
                state.GetoptSandbox.isCommandOutput = false;
            }
            return TEXT;
        }

        case "context": {
            if (typeof state !== "undefined" && state.GetoptSandbox) {
                state.GetoptSandbox.lastContextLength = TEXT.length;
                state.GetoptSandbox.lastContext = TEXT;
            }
            return [TEXT, STOP];
        }

        case "output": {
            if (typeof state !== "undefined" && state.GetoptSandbox && state.GetoptSandbox.commandOutput !== undefined) {
                const out = state.GetoptSandbox.commandOutput;
                delete state.GetoptSandbox.commandOutput;
                state.GetoptSandbox.isCommandOutput = true;
                state._aid_system_command = true;
                return out ? `${out.trim()}\n` : "\n";
            }
            if (typeof state !== "undefined" && state.GetoptSandbox) {
                state.GetoptSandbox.isCommandOutput = false;
            }
            if (typeof state !== "undefined") {
                delete state._aid_system_command;
            }
            return TEXT;
        }

        default:
            return TEXT;
    }
}

if (typeof globalThis !== "undefined") {
    globalThis.stop ??= false;
    globalThis.GetoptSandbox = GetoptSandbox;
}

// Standalone single-tab execution hook (when used directly in the Input Modifier tab)
const modifier = (text) => {
    text = GetoptSandbox("input", text);
    if (typeof state !== "undefined" && state.GetoptSandbox && state.GetoptSandbox.commandOutput !== undefined) {
        const out = state.GetoptSandbox.commandOutput;
        delete state.GetoptSandbox.commandOutput;
        state.GetoptSandbox.isCommandOutput = true;
        state._aid_system_command = true;
        return { text: out ? `${out.trim()}\n` : "\n" };
    }
    return { text };
};
modifier(typeof text !== "undefined" ? text : "");
