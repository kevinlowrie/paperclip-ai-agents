# Historical MCP origin observation and wrapper provenance

Date: 2026-11-16. Historical observation only. Origin corruption was NOT REPRODUCED. The speculative foreign-origin denial contract was withdrawn; it does not drive a production change. Its executable artifact is preserved privately outside the test tree at /srv/homelab/runtime-builder/private/dme366-20261116/withdrawn-origin-observation.test.ts. Current repair is producer availability for taskless runs, documented separately. All work executed through SSH BillIron.

## Exact source and ownership

- Child: /srv/homelab/wt/pclip-mcp-origin-20261116
- Branch: green/mcp-origin-staging-20261116
- Production source HEAD/base: d217bbf5b0419527cf910d2726556ee7ee856ad6
- Parent: /srv/homelab/wt/pclip-native-mcp-provider-composed, fix/native-mcp-provider-composed
- Parent integration merge-base: master 2bef22830e8dee4671e41350d69c152a18c921da
- This increment adds tests/spec only. The parent is clean. No production implementation is changed.

## Two executable cases

File: packages/adapters/codex-local/src/server/mcp-origin.red.test.ts

1. Positive control: existing apiBaseUrl is an explicit producer-approved HTTPS origin. Already-resolved assigned and runtime-tools absolute URLs retain exact origins, paths and distinct synthetic run bearers through the real materializer and stageCodexHomeForSync. Staged configuration remains mode 0600.
2. RED: a foreign absolute endpoint against that same approved producer base must reject before its scoped bearer is written. On the exact unchanged candidate, the promise resolves and writes configuration instead.

The tests mock only unused host-root/credential-cache imports. Neither URL resolution nor materialization/staging is mocked. Fixtures use runtime.example and foreign.example with synthetic bearer strings; no real identity, token, provider, database, network or mint is involved.

Command, from child:
node node_modules/vitest/vitest.mjs run --config packages/adapters/codex-local/vitest.config.ts packages/adapters/codex-local/src/server/mcp-origin.red.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose --cache=false

Observed: Vitest 4.1.11; exit 1; 1 passed / 1 failed; 399 ms. The failure is rejects.toThrow: expected rejection, received resolved configPath/warnings. An earlier missing workspace-package import failure did not execute assertions and is not counted as RED.

The child uses the existing read-only dependency tree via an ignored node_modules symlink. No dependency installation or workspace-link repair was performed in the parent.

## GREEN compatibility gate

Independent QA Franklin approved these two tests. Production enforcement remains conditional on actual caller compatibility.

The real composed execute.ts passes controller paperclipBaseEnv.PAPERCLIP_API_URL to the materializer, whereas scoped producer URLs legitimately use a different HTTPS origin. Enforcing origin equality against the controller would break approved traffic. Do not add a second adapter-owned origin authority or infer one from callback environment/untrusted URLs.

Keep producer-approved URL authority explicit before staging. Preserve exact routes and agent/run bearer provenance. Do not rewrite to the callback bridge without a validated execution-target route. Keep local behavior compatible; reject unapproved origin/scheme/userinfo/query/fragment and never follow redirects or substitute board/model/host credentials.

The separate producer origin fix a267c8832d32a41e415f6509ab09e85402ab8a0d exists in the wrapper repository history. Its ancestry includes executive timer changes. Do not cherry-pick that broad ancestry into this child. Any necessary producer helper/callsite dependency needs its own narrow review.

## Wrapper provenance

Separate clean source worktree:
- /srv/homelab/wt/pclip-mcp-stdio-20261114
- fix/mcp-stdio-https-20261114
- HEAD e73563a1e5e90b89c5a3a271ef914ece4ef5a4df
- Git common directory: /srv/homelab/wt/pclip-reconciliation-delivery/.git
- origin/main at observation: fa91477b2304477e9704915a8895e79b289ef4d0
- merge-base with origin/main: 2bef22830e8dee4671e41350d69c152a18c921da

Source scripts and SHA256:
- scripts/codex-mcp-run-wrapper.mjs: 3ad901bbce795ec3d522595adf902c2a6dae0fe4f51273fbd4de45cff78aa578
- scripts/mcp-https-stdio-bridge.mjs: 6a75d635c345f97a7cd8138caf240b809c04c47d126a9188e82d748869ec4309

Last source-changing commits: wrapper 2a8607f759eaa840381681565701a52d6b614514; bridge a84d2f86626bdd4aa732ff7b3bace61a594ba803.

Installer evidence: /srv/homelab/runtime-builder/approved-mcp-canary-20261114.py lines 5-10 and 22-25 pins these hashes and copies scripts to /paperclip/instances/default/workspaces/mcp-required-proof/scripts. Read-only inspection of those installed application workspace files matched both hashes exactly. No sandbox process was started or inspected through its provider.

The configured command is /workspace/scripts/codex-mcp-run-wrapper.mjs after workspace synchronization. The wrapper converts only the managed MCP block into required stdio servers; Node's built-in https.request performs POST with strict CA validation to an exact HTTPS8443 origin/path allowlist. It is not an SDK-managed transport. It rejects redirects and converts failed HTTPS requests to a generic -32603 error, suppressing the underlying network/TLS error code.

Observed client metadata in the server's already-recorded initialize request: codex-mcp-client 0.164.0, protocolVersion 2025-06-18. Source handlers advertise 2025-03-26. This version difference alone does not establish a schema failure.

## Original failure versus current failure

Only existing log windows were read; each run log request was bounded to 32768 bytes. Application logs were bounded to 1200 lines / 262144 bytes. No raw credentials, request headers, response bodies or full logs are retained here.

- Original DME-366 run d43a5742-f126-4534-bebf-05c929337c66, 2026-11-15: both required gateways reported generic MCP HTTPS transport failed / JSON-RPC -32603. The wrapper suppresses underlying request error causes, so DNS/TCP/TLS cannot be distinguished retrospectively from that message.
- Latest observed terminal run 8f618678-2f62-4cf3-94ee-313bb66babd8, 2026-11-16 16:56:09-16:58:06 UTC: paperclip-connections fails with MCP HTTP 422 / JSON-RPC -32603.
- Application request metadata at 16:57:49 UTC: assigned gateway returned 200, then 202, then 200; runtime-tools initialize returned 422. No tools/call was initiated by this investigation.
- Installed managed configuration already uses the approved internal HTTPS8443 origin for /mcp/runtime-tools and the assigned /mcp/gateways route.
- Runtime-tools verifies its distinct capability token and validates persisted run context BEFORE responding to initialize. Its service rejects missing task binding with 422. That is a separate causative fixture candidate, not proof of the actual run's missing binding and not part of this origin increment.
- Assigned HTTP success does not prove connections authorization or discovery. The 422 is not evidence of expiry or TLS failure. An origin guard cannot be represented as repairing this current 422.

## Delivery mapping and stopping boundary

Retain DME-366 -> DME-365 support, with DME-330 runtime gates. QA mapping: homelab epic #185, readiness milestone 3 / #138 feeding onboarding milestone 1 / #131 / #179, denial acceptance #132 / #139, middle workflow lane #50 and grant/mint seam #31. This source RED does not establish E2E acceptance.

No live initialization/discovery, model/provider call, real token mint, restart, deployment, gateway registration, identity alteration or runtime configuration write was performed. Wrapper and other adapters are unchanged.
