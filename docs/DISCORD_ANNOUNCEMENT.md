# Discord Announcement & Thread Update Kit: AID-Getopt

> **Note on Discord Markdown:** Discord uses a simplified Markdown engine. It does not support tables, HTML tags, or complex styling. The copy below uses Discord-safe formatting (headers, bold, bullet points `•`, backticks, code blocks, and blockquotes). Every post is verified to be under Discord's 2,000-character limit.

---

## Part 1: Thread Reply (Post This as a New Reply in Your Existing Thread)

*Character count: ~1,230 characters (Discord limit: 2,000)*

```markdown
🎯 **AID-Getopt Router v1.0.1 Update: Smarter Mobile Parsing & Waterfall Passthrough**

A new release is live for **AID-Getopt Router** (v1.0.1)!

AID-Getopt brings the expressive option parsing of Perl's `Getopt::Long` to AI Dungeon, engineered specifically for multi-script setups and mobile typing friction.

### 🌟 What's New in v1.0.1:
• **Waterfall Command Routing:** Unrecognized slash commands pass through non-destructively (`{ matched: false }`) so downstream scripts always receive their player inputs.
• **Mobile Smart Typography:** Automatically normalizes iOS and Android em-dashes (`—`) and en-dashes (`–`) into standard hyphens (`--`), and straightens curly smart quotes (`“ ”`).
• **Dialogue Speech Unwrapping:** Handles slash commands typed inside character dialogue or flame menus (e.g. `Joe says, "/roll -d 20"` or `> You say, "/ec -p Molly."`).
• **Strict Name Protection:** Character, faction, and place names (like "Info", "Preset", or "Mode") never collide with command flags. Quoted titles (`/ec "Info" -org`) are strictly protected.
• **In-Game Diagnostics:** Type `/aid-getopt --diag` to view active routers and registered CLI prefixes.

🔗 **GitHub Repository:**
https://github.com/viosca/aid-getopt
```

---

## Part 2: Suggested Edits for the Thread Original Post (OP)

When updating the top post of the thread:
1. Update version to **v1.0.1**.
2. Mention the **Layer 1 (Option Parser)** and **Layer 2 (Waterfall Router)** architecture.
3. Highlight mobile smart punctuation tolerance (em-dash / curly quotes).

---

## Part 3: Unified Ecosystem Announcement (Overarching Post)

*Character count: ~1,930 characters (Discord limit: 2,000)*

```markdown
🚀 **Major AI Dungeon Script Release: The Modular Scripting Ecosystem is Live!** 📦🎭📇

A massive unified release is now live across **Entity Cards**, **Inner Entity**, **AID-Getopt**, and **AID-Modules**!

Powered by the **Cross-Slot Coordination Protocol (CSCP)**, these scripts now communicate across AI Dungeon's script execution pipeline—enabling zero-collision, multi-slot adventures with dynamic capability negotiation.

### 🌟 What’s New?

📇 **Entity Cards (v2.8.0-EC)**
• **Abort Controls:** Cancel active generations cleanly with `/ec -a`, `/ec --abort`, or `/ec cancel`.
• **Smarter Continuation:** Prompt preservation and toast notices (`cleanPromptOnCardGen`, `progressDisplay`).
• **Rejection Diagnostics:** Clear feedback for duplicate names, short titles, and empty inputs.
• **100-Token Slider Calibrated:** Dense 5-type YAML schemas with 4-letter **MBTI** profiles.

🎭 **Inner Entity (v2.8.0-IE)**
• **Autonomous NPC Cognition:** NPCs reflect in real time with private goals, secrets, and `🎭` thought badges.
• **Cross-VM Thought Suppression:** Inhibits NPC thoughts while Entity-Cards generates cards, preventing corrupted lore!
• **Dynamic Capability Yielding:** Mix All-in-One and Standalone scripts with zero double-engine collisions.

🎯 **AID-Getopt Router (v1.0.1)**
• **Waterfall Router:** Non-interfering command passthrough across multi-script setups.
• **Mobile Smart Punctuation:** Normalizes iOS/Android em-dashes (`—`) and curly quotes (`“ ”`).
• **Dialogue Quoting:** Type commands naturally in Say mode (`> You say, "/ec -p Molly."`).

📦 **AID-Modules (v1.1.0)**
• Open standard for module registration, SemVer discovery, and unified `/help` aggregation.

🔗 **Documentation & Code:**
• **Entity Cards:** https://github.com/viosca/Entity-Cards
• **Inner Entity:** https://github.com/viosca/Inner-Entity
• **Creator Guide:** Check `DYNAMIC_SLOT_MANAGEMENT_GUIDE.md` in the repos!
```
