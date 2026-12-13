// ============================================================================
//
//                             USE THIS VERSION
//
//                      AID-Getopt Library (Ver. 1.2.1)
//
//   Build Generation: 2026-12-13 06:40:51 UTC
//   Git Commit:       150c7a1
//   Repository:       https://github.com/viosca/aid-getopt
//   License:          MIT (c) Randy Viosca (@Random_Variable)
//
//   Paste this whole file as your ENTIRE "Library" tab in AI Dungeon.
//
//   If publishing as a standalone script module on AI Dungeon:
//   1. In scenario Details -> Player presentation -> toggle "Mark as Script" ON.
//   2. In Scripts -> Library tab, paste this file.
//   3. Now other creators can add AID-Getopt to their scenario RUN ORDER!
//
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
