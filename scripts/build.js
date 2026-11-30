#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const ROUTER_PATH = path.join(ROOT_DIR, "src", "router.js");
const DIST_SRC_PATH = path.join(ROOT_DIR, "src", "aid-getopt.js");
const OUTPUT_LIB_PATH = path.join(ROOT_DIR, "library-aid-getopt.js");
const SANDBOX_SCRIPT_PATH = path.join(ROOT_DIR, "examples", "sandbox-script.js");
const PKG_PATH = path.join(ROOT_DIR, "package.json");

function getGitHash(dir) {
    try {
        return execSync("git rev-parse --short HEAD", { cwd: dir, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    } catch (_) {
        return "unknown";
    }
}

function getTimestamp() {
    return new Date().toISOString().replace("T", " ").replace(/\..+/, "") + " UTC";
}

function resolveUngetoptCjsPath() {
    try {
        const pkgJsonPath = require.resolve("ungetopt/package.json", { paths: [ROOT_DIR] });
        return path.join(path.dirname(pkgJsonPath), "dist", "index.cjs");
    } catch (_) {
        return path.join(ROOT_DIR, "node_modules", "ungetopt", "dist", "index.cjs");
    }
}

function assembleBundledEngine(routerSrc, ungetoptCjs) {
    const umdHeaderRegex = /\(function\(root, factory\) \{[\s\S]*?\}\)\(typeof globalThis !== "undefined" \? globalThis : this, function\(ungetopt\) \{/;
    if (!umdHeaderRegex.test(routerSrc)) {
        throw new Error("Could not locate UMD wrapper header in src/router.js");
    }

    const indentedCore = ungetoptCjs
        .trimEnd()
        .split(/\r?\n/)
        .map((line) => (line ? "        " + line : ""))
        .join("\n");

    const bundledHeader = [
        "(function(root, factory) {",
        "    const ungetopt = (function() {",
        "        const module = { exports: {} };",
        "        const exports = module.exports;",
        indentedCore,
        "        return module.exports;",
        "    })();",
        "    const api = factory(ungetopt);",
        "    if (typeof module === \"object\" && module.exports) {",
        "        module.exports = api;",
        "    } else {",
        "        root.AIDGetopt = root.GetoptAID = api;",
        "    }",
        "})(typeof globalThis !== \"undefined\" ? globalThis : this, function(ungetopt) {"
    ].join("\n");

    return routerSrc.replace(umdHeaderRegex, () => bundledHeader);
}

function main() {
    console.log("==================================================================");
    console.log("  BUILDING AID-Getopt Distribution Artifacts");
    console.log("==================================================================");

    if (!fs.existsSync(ROUTER_PATH)) {
        console.error(`Error: Router source file not found at ${ROUTER_PATH}`);
        process.exit(1);
    }

    const ungetoptCjsPath = resolveUngetoptCjsPath();
    if (!fs.existsSync(ungetoptCjsPath)) {
        console.error(`Error: ungetopt CJS bundle not found at ${ungetoptCjsPath}. Run 'npm install' first.`);
        process.exit(1);
    }

    const pkg = JSON.parse(fs.readFileSync(PKG_PATH, "utf8"));
    const version = pkg.version || "1.2.0";
    const gitHash = getGitHash(ROOT_DIR);
    const timestamp = getTimestamp();

    console.log(`   Version:    ${version}`);
    console.log(`   Git Commit: ${gitHash}`);
    console.log(`   Build Time: ${timestamp}`);
    console.log(`   Core:       ${path.relative(ROOT_DIR, ungetoptCjsPath)}`);

    const rawRouter = fs.readFileSync(ROUTER_PATH, "utf8");
    const ungetoptCjs = fs.readFileSync(ungetoptCjsPath, "utf8");
    const bundledSrc = assembleBundledEngine(rawRouter, ungetoptCjs);

    // 1. Write self-contained src/aid-getopt.js (dev placeholders preserved)
    try {
        new vm.Script(bundledSrc);
        fs.writeFileSync(DIST_SRC_PATH, bundledSrc, "utf8");
        console.log("   ✔ Wrote self-contained src/aid-getopt.js");
    } catch (err) {
        console.error("   ✖ Syntax validation FAILED for src/aid-getopt.js:", err);
        process.exit(1);
    }

    // 2. Replace dev placeholders with actual build metadata for distribution bundles
    const stamped = bundledSrc
        .replace(/const GIT_HASH = "[^"]*";/, `const GIT_HASH = "${gitHash}";`)
        .replace(/const BUILD_TIME = "[^"]*";/, `const BUILD_TIME = "${timestamp}";`);

    // Create official AID Library header banner
    const banner = `// ============================================================================
//
//                             USE THIS VERSION
//
//                      AID-Getopt Library (Ver. ${version})
//
//   Build Generation: ${timestamp}
//   Git Commit:       ${gitHash}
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

`;

    const finalLibraryCode = banner + stamped;

    try {
        new vm.Script(finalLibraryCode);
        console.log("   ✔ Syntax validation passed for library-aid-getopt.js");
    } catch (err) {
        console.error("   ✖ Syntax validation FAILED for library-aid-getopt.js:", err);
        process.exit(1);
    }

    fs.writeFileSync(OUTPUT_LIB_PATH, finalLibraryCode, "utf8");
    const libLines = finalLibraryCode.split("\n").length;
    const libKb = (Buffer.byteLength(finalLibraryCode, "utf8") / 1024).toFixed(1);
    console.log(`   ✔ Wrote library-aid-getopt.js (${libLines.toLocaleString()} lines, ${libKb} KB)`);

    // 3. Update examples/sandbox-script.js embedded engine if it exists
    if (fs.existsSync(SANDBOX_SCRIPT_PATH)) {
        let sandboxCode = fs.readFileSync(SANDBOX_SCRIPT_PATH, "utf8");
        const part1Regex = /(\/\/ =+\r?\n\/\/ PART 1: EMBEDDED (?:AID-Getopt|GetoptAID) ENGINE[\s\S]*?\r?\n\/\/ =+\r?\n)[\s\S]*?(\r?\n\/\/ =+\r?\n\/\/ PART 2: COMMAND DEFINITIONS)/;

        if (part1Regex.test(sandboxCode)) {
            // Use function replacement to avoid $-substitution hazards in bundled code
            sandboxCode = sandboxCode.replace(part1Regex, (_, p1, p2) => `${p1}${stamped}${p2}`);
            try {
                new vm.Script(sandboxCode);
                fs.writeFileSync(SANDBOX_SCRIPT_PATH, sandboxCode, "utf8");
                console.log("   ✔ Synchronized stamped engine into examples/sandbox-script.js");
            } catch (err) {
                console.error("   ⚠️ Could not sync sandbox-script.js syntax:", err);
            }
        }

        // Generate examples/library-sandbox.js (for Shared Library tab)
        const trailingHookRegex = /\r?\n\/\/ Standalone single-tab execution hook[\s\S]*$/;
        let libSandboxCode = sandboxCode.replace(trailingHookRegex, "\n");

        const sandboxBanner = `// ============================================================================
//
//                      AID-Getopt Sandbox Library
//
//   Build Generation: ${timestamp}
//   Git Commit:       ${gitHash}
//   Repository:       https://github.com/viosca/aid-getopt
//   License:          MIT (c) Randy Viosca (@Random_Variable)
//
//   INSTRUCTIONS FOR AI DUNGEON:
//   1. In scenario Scripts -> "Library" tab, paste this entire file.
//   2. In "Input" tab:
//        const modifier = (text) => {
//          text = GetoptSandbox("input", text);
//          return { text };
//        };
//        modifier(text);
//   3. In "Context" tab:
//        const modifier = (text) => {
//          [text, stop] = GetoptSandbox("context", text, stop);
//          return { text, stop };
//        };
//        modifier(text);
//   4. In "Output" tab (optional):
//        const modifier = (text) => {
//          text = GetoptSandbox("output", text);
//          return { text };
//        };
//        modifier(text);
//
//   Eliminates 100% of LLM churn on commands via Auto-Cards cooperative lifecycle!
//
// ============================================================================

`;
        libSandboxCode = libSandboxCode.replace(/^\/\*\*[\s\S]*?\*\/\r?\n\r?\n/, () => sandboxBanner);

        try {
            new vm.Script(libSandboxCode);
            const SANDBOX_LIB_PATH = path.join(ROOT_DIR, "examples", "library-sandbox.js");
            fs.writeFileSync(SANDBOX_LIB_PATH, libSandboxCode, "utf8");
            const sLines = libSandboxCode.split("\n").length;
            const sKb = (Buffer.byteLength(libSandboxCode, "utf8") / 1024).toFixed(1);
            console.log(`   ✔ Wrote examples/library-sandbox.js (${sLines.toLocaleString()} lines, ${sKb} KB)`);
        } catch (err) {
            console.error("   ⚠️ Could not validate library-sandbox.js syntax:", err);
        }
    }

    console.log("==================================================================");
    console.log("  🎉 BUILD COMPLETE!");
    console.log("==================================================================");
}

main();
