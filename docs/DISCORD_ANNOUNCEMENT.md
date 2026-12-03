# Discord Announcement & Thread Update Kit: AID-Getopt

> **Note on Discord Markdown:** Discord uses a simplified Markdown engine. It does not support tables, HTML tags, or complex styling. The copy below uses Discord-safe formatting (headers, bold, bullet points `•`, backticks, code blocks, and blockquotes). Every post is verified to be under Discord's 2,000-character limit.

---

## Part 1: Thread Reply (Post This as a New Reply in Your Existing Thread)

```markdown
🎯 **AID-Getopt v1.2.0 Update: Embedded Developer Library (`ungetopt` Core & CSCP v1.2)**

> 🛠️ **Developer Library Notice:** AID-Getopt is a **developer code library** for script authors—it is **not** a playable scenario/adventure, and players do **not** need to load it into Script Manager! **Entity Cards (`v3.0.0`)** and **Inner Entity (`v3.0.0`)** already bundle AID-Getopt `v1.2.0` internally.

A new `v1.2.0` release is live for script creators building slash commands in AI Dungeon!

### 🌟 What's New in v1.2.0:
• **Powered by `ungetopt` (Layer 1):** Full POSIX short-flag clustering (`-vh`), attached option values (`-Plite`), Perl `Getopt::Long` specs (`"mode|m=s"`, `@`, `%`), callbacks, and `isPresent()`.
• **Embedded Library Workflow:** Designed to be pasted into a script's **Shared Library** (`library-aid-getopt.js`) or imported via git submodule (`src/aid-getopt.js`) rather than occupying a player's Script Manager slot. The AI Dungeon script page (`AID-Getopt [Dev Library]`) is now unlisted strictly as a creator reference.
• **Zero-Collision Waterfall Etiquette (AMS / CSCP v1.2):** Non-destructive passthrough (`{ matched: false }`) for downstream scripts and no bare `/help` squatting.
• **Mobile & Dialogue Ergonomics:** Normalizes iOS/Android smart dashes (`—`, `–` -> `--`) and curly quotes (`“ ”`), unwraps `Do`/`Say` speech (`> You say, "/mycmd -v"`), and protects quoted/bare character names from flag collisions.

🔗 **GitHub Repository (Docs & Source):**
https://github.com/viosca/aid-getopt
```

---

## Part 2: Improved Original Post (OP) for the Thread

```markdown
🎯 **[DEV LIBRARY] AID-Getopt v1.2.0 — POSIX/GNU CLI Parser & Command Router for AI Dungeon Script Creators**

> ⚠️ **For Script Creators Only (Not a Playable Adventure!):** AID-Getopt is an **embedded JavaScript library** for building slash commands in your own AI Dungeon scripts—not something to "play" like a scenario or attach as a player runtime slot. *(Players using **Entity Cards** or **Inner Entity** already have it built in!)*

Bringing the expressive ergonomics of Perl's `Getopt::Long` and Unix CLI flags to AI Dungeon script development—engineered for mobile keyboards, character name protection, and AI Dungeon's sequential multi-script execution pipeline.

🌟 **Key Capabilities for Script Authors:**
• **Two Decoupled Layers:**
  - **Layer 1 (`AIDGetopt.getopt`, powered by `ungetopt`):** Standalone POSIX short (`-vh`, `-Plite`) & GNU long (`--mode`) option parser with Perl-style specs (`"mode|m=s"`, `tags=s@`), callbacks, and `isPresent()`.
  - **Layer 2 (`AIDGetopt.cli`):** Multi-script command router with aliases, auto-generated `--help`, and non-destructive waterfall passthrough (`{ matched: false }`).
• **Mobile Smart Typography:** Automatically normalizes iOS/Android em-dashes (`—`), en-dashes (`–`), and curly quotes (`“ ”`).
• **Dialogue Speech Unwrapping:** Handles commands typed inside `Do`/`Say` wrappers (e.g. `> You say, "/roll -d 20"`).
• **Strict Name & Namespace Isolation:** Quoted/bare entity names never collide with flags, and utility slots avoid bare `/help` squatting (AMS v1.2 compliant).

🛠️ **How Creators Use It:**
• Paste `library-aid-getopt.js` into your scenario's **Shared Library** tab, or add `https://github.com/viosca/aid-getopt` as a git submodule (`src/aid-getopt.js`) in your build pipeline.

📖 **GitHub & Specs:**
• Repository: https://github.com/viosca/aid-getopt
• AMS & CSCP v1.2 Specs: https://github.com/viosca/aid-modules
```

---

## Part 3: Unified Ecosystem Announcement (Overarching Post)

```markdown
🚀 **AI Dungeon Modular Ecosystem v3.0.0 + CSCP v1.2 Is Live!** 📦📇🎭

Major updates are now live across **AID-Modules (`v1.2.0`)**, **Entity Cards (`v3.0.0`)**, and **Inner Entity (`v3.0.0`)**!

### ⚡ Simpler Setup — No `AID-Getopt` Slot Needed!
`aid-getopt` (`v1.2.0`) is now bundled inside **Entity Cards** and **Inner Entity** (`AID-Getopt` on AID is now dev-library only). You can run either script **Solo (1 slot)**, or stack all three cleanly in Script Manager:
• **Slot 1:** `AID-Modules` (`v1.2.0`) — *only needed when stacking multiple scripts*
• **Slots 2 & 3 (either order):** `Entity Cards` (`v3.0.0`) + `Inner Entity (Minds)` (`v3.0.0`)

### 🌟 What's New?
📦 **AID-Modules (`v1.2.0`):** CSCP v1.2 Turn Arbitration across isolated VMs, `System Modules [ON]` (`SysConfig`), and `[Disabled]` slot reconciliation.
📇 **Entity Cards (`v3.0.0`):** Clean `SysConfig` (`Auto-Cards [OFF|ON]`, `Entity Cards [OFF|ON]`) & `SysTask` card tabs, persistent settings, `6B` auto-respawn if deleted, and **Manual Mode** (`/ec --manual`, `/ec --scan`, `/ec --next`)!
🎭 **Inner Entity (`v3.0.0`):** Pure Modular Minds engine (`Inner Entity [ON|OFF]` in `SysConfig`), `6B` NPC list auto-respawn, duplicate/lore collision guards, and bundled `aid-getopt` `v1.2.0`.

🔗 **Repositories:**
• https://github.com/viosca/aid-modules
• https://github.com/viosca/Entity-Cards
• https://github.com/viosca/Inner-Entity
```
