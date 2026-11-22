---
title: "AID-Getopt Router"
short_description: "Lightweight POSIX/GNU option parser, smart typography normalizer, and multi-script slash command router for AI Dungeon (v1.0.1)"
tags: ["utility", "script", "library", "parser", "cli", "router"]
version: "1.0.1"
---

# AID-Getopt Router 🎯
### POSIX/GNU Option Parser & Multi-Script Waterfall Router for AI Dungeon
**Created and maintained by Randy Viosca ([@Random_Variable](https://play.aidungeon.com/profile/Random_Variable))**

AID-Getopt brings the power and expressive ergonomics of Perl's `Getopt::Long` to AI Dungeon scripting. It is designed from the ground up to solve the real-world friction of mobile keyboards, character name collisions, and AI Dungeon's sequential multi-script execution pipeline.

---

### Key Capabilities
* **Waterfall Command Passthrough:** Unrecognized commands are non-destructively passed through (`{ matched: false }`) so downstream scripts receive their player inputs.
* **Mobile Smart Typography Normalization:** Automatically converts iOS/Android em-dashes (`—`) and en-dashes (`–`) to standard hyphens (`--`), and normalizes curly smart quotes (`“` `”`).
* **Dialogue Speech Unwrapping:** Handles slash commands typed inside dialogue speech (e.g. `Joe says, "/roll -d 20"` or `> You say, "/ec -p Molly."`).
* **Name Protection:** Avoids collisions between commands and character/item names (e.g. `/ec Info` vs `/ec --info`). Quoted titles (`/ec "Info" -org`) are strictly protected.
* **POSIX Short & GNU Long Flags:** Supports Perl-style option specifications (`-v`, `--version`, `-P standard`, `--preset=lite`).
* **In-Game Diagnostics:** Type `/aid-getopt --diag` at any time for router and parser diagnostics.

---

### In-Game Commands
* `/aid-getopt --diag` — Displays router status, registered command handlers, and parser diagnostics.
* `/aid-getopt -h`, `--help` — Displays command help and usage syntax.

---

### Installation
Place **AID-Getopt** in an upstream slot (e.g. **Slot 2**, directly below AID-Modules) or bundle it with your script:
1. Open your scenario on [AI Dungeon](https://play.aidungeon.com/).
2. In **Details ➔ Scripting**, enable scripts and click **Edit Scripts**.
3. Paste `library-aid-getopt.js` into the **Shared Library** tab.
4. Set **Input**, **Context**, and **Output** hooks to pass text through cleanly.

---

### Documentation & Source Code
* **GitHub Repository:** [github.com/viosca/aid-getopt](https://github.com/viosca/aid-getopt)
* **AMS v1.1.0 Specification:** [SPECIFICATION.md](https://github.com/viosca/aid-modules/blob/main/SPECIFICATION.md)
