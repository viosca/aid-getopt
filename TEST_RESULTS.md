# AID-Getopt — Test Results

Latest verified test run:

- **Version:** `v1.2.1` (`f8d6449`)
- **Timestamp:** `2026-12-13T06:40:51Z`

## Automated Unit & Sandbox Suites (`npm test`) — PASS (100%)
- **`test/test_aid_getopt.js`:**
  - ✔ Layer 1 core option parser (`ungeopt`), Perl `+` counters, typed specs, array/hash accumulators, mobile smart dashes/quotes, POSIX mode
  - ✔ Layer 2 multi-script command router, Say/Do quote unwrapping, 3rd-person & authoring wrappers, and `selfTest()`
- **`test/test_sandbox.js`:**
  - ✔ Single-tab (`sandbox-script.js`) and Modular Auto-Cards (`library-sandbox.js`) execution verified
- **`test/test_cscp_getopt.js`:**
  - ✔ `loadCSCP()` Variation-Selector DLL hydration and cross-slot `/help` & `--diag` discovery
