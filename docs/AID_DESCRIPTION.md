---
title: "AID-Getopt [Dev Library]"
short_description: "[Dev Library] POSIX/GNU option parser (powered by ungetopt), smart typography normalizer, and slash command router for AI Dungeon script creators (v1.2.0)"
tags: ["utility", "script", "library", "parser", "cli", "router"]
version: "1.2.0"
---

# AID-Getopt 🎯 `[Dev Library]`
### POSIX/GNU Option Parser (powered by `ungetopt`) & Multi-Script Waterfall Router for AI Dungeon
**Created and maintained by Randy Viosca ([@Random_Variable](https://play.aidungeon.com/profile/Random_Variable))**

AID-Getopt brings Perl `Getopt::Long` expressiveness (Layer 1 powered by **`ungetopt`**, with short-flag clustering `-vh`, attached values `-Plite`, Perl-style `"mode|m=s"` specs, and `isPresent()`) together with an AI Dungeon waterfall router. It handles mobile typography normalization, character name collisions, and multi-script passthrough cleanly.

---

### Key Capabilities
* **Layer 1 Powered by `ungetopt`:** Full POSIX short-flag clustering (`-vh`), attached short option values (`-Plite`), Perl-style specs (`"mode|m=s"`), array/hash accumulators, action callbacks, and `isPresent()`.
* **Waterfall Command Passthrough:** Unrecognized commands are non-destructively passed through (`{ matched: false }`) so downstream scripts receive their player inputs. Utility slots avoid squatting on bare `/help`.
* **Mobile Smart Typography Normalization:** Automatically converts iOS/Android em-dashes (`—`) and en-dashes (`–`) to standard hyphens (`--`), and normalizes curly smart quotes (`“` `”`).
* **Dialogue Speech Unwrapping:** Handles slash commands typed inside dialogue speech (e.g. `Joe says, "/roll -d 20"` or `> You say, "/ec -p Molly."`).
* **Name Protection:** Avoids collisions between commands and character/item names (e.g. `/ec Info` vs `/ec --info`). Quoted titles (`/ec "Info" -org`) are strictly protected.
* **In-Game Diagnostics:** Type `/aid-getopt --diag` at any time for router and parser diagnostics.

---

### In-Game Commands
* `/aid-getopt --diag` — Displays router status, registered command handlers, and parser diagnostics.
* `/aid-getopt -h`, `--help` — Displays command help and usage syntax.

---

### Installation (Developer Library Reference)
> **Note for Players:** You **do NOT** need to add **AID-Getopt** to your AI Dungeon script run order when using **Entity Cards (NER)** or **Inner Entity (Minds)** — both already bundle `AID-Getopt v1.2.0` internally!

**AID-Getopt** is published on AI Dungeon as a **Developer Library & Reference** (`library-aid-getopt.js`) for script creators building their own custom slash commands:
1. Open your scenario on [AI Dungeon](https://play.aidungeon.com/).
2. In **Details ➔ Scripting**, enable scripts and click **Edit Scripts**.
3. Paste [`library-aid-getopt.js`](https://github.com/viosca/aid-getopt/blob/main/library-aid-getopt.js) into your **Shared Library** tab (above your custom command definitions).
4. Set **Input**, **Context**, and **Output** hooks to pass text through cleanly (or dispatch via `app.command(...)`).

---

### Documentation & Source Code
* **GitHub Repository:** [github.com/viosca/aid-getopt](https://github.com/viosca/aid-getopt)
* **AMS v1.2.0 Specification:** [SPECIFICATION.md](https://github.com/viosca/aid-modules/blob/main/SPECIFICATION.md)
* **CSCP v1.2.0 Specification:** [CSCP_SPECIFICATION.md](https://github.com/viosca/aid-modules/blob/main/CSCP_SPECIFICATION.md)
