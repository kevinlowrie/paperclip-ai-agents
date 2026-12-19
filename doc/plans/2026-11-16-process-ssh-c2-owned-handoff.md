# C2: selected native SSH run to the existing HGL owner

Status: SPEC ONLY for Franklin review. No C2 tests or implementation in this
increment. Shipping49 and published PR42 remain frozen.

## Source pins and composition hold

Doc-only worktree: /srv/homelab/wt/spec-process-ssh-c2-owned-handoff-20261116
Branch: spec/process-ssh-c2-owned-handoff-20261116
Clean base: 2bef22830e8dee4671e41350d69c152a18c921da.
This checkout does NOT contain the applied shipping49 overlay. The later source
child must depend explicitly on the accepted shipping commit/patch.

Frozen shipping prerequisite: feat/process-ssh-target-20261116, same 2bef base.
packages/adapter-utils/src/ssh.ts SHA256:
8808012de9c53ea006598ce6052351dc2b7e3780d03b88fb32ab1d8b3fe2e333
server/src/adapters/process/execute.ts SHA256:
703aef7f9772e3b4da24f5bca2dad324aceda00de99626d9e3a638baf83ce3c6
Its 49 passing cases qualify custody/local/refusal mechanics, NOT positive C2.

Delivery dependency: PR42 ce8493d4c16f25d8d772a19be01d829e64e01f2c,
stacked on PR41 a0ab71a67bc623af0644d059dabb58cfb41a2a12.
services/homie-gang-leader/homie_gang_leader/managed_handoff.py SHA256:
bb33f268daaf862e9867d15f1a28cde140e7cf94598e9439b001ccfa2f5f1b24.
Both commits contain HGL; no source import is needed. Changes require a NEW child
of PR42 after review; published source/P1 cases and the existing guest stay frozen.

Historical private c73aad824c95af3e2f62dd5f7a92f0224e9fb5da corresponded to the
OLD installed image. The current imageID is
sha256:67150cf452e245db81109ff9140b582826332c992436eec68383d0ad7a0091bd.
Installed heartbeat JavaScript SHA256:
bf7df130952e70e69caa33de3d685405eb58bbfde0b19b28492a99b71781c693.
Installed process execute JavaScript SHA256:
c4b1170b02b7272cba475e90d95aa727246485c1853b2e4ad0274b7553bd7cb4.
These are runtime hashes, not proof of matching TypeScript source lineage.
HOLD merge/rollout composition until current installed sources are qualified,
preserving unseen private auth/heartbeat changes. No whole divergent server-main
or federation-stack merge. Only static-file metadata from the current receipt was
read; raw roster adapter environments were not inspected.

This is a PRIVATE C2 integration SPEC. Public generic shipping49 contains no
native auth, heartbeat or HGL profile. Later generic extraction, if appropriate,
must separately qualify participating source against its exact upstream base.
AGENTS and required source documents were checked; this document follows the
dated doc/plans convention.

## One required path and existing controls

Native admitted noncoding task/run + selected company-owned SSH lease
-> process adapter -> existing private_v1 SSH -> protected HGL inbox
-> same running CLI/leader.execute managed branch
-> launch_admitted_run(*, admitted_context, credential_refs, cancellation)
-> MetaClaw -> Crustly -> bridge -> LiteLLM MCP -> approved upstream.

No second capsule launcher, direct Paperclip MCP, local fallback, coding Task
coercion or transport-only success satisfies this path.

| Exact existing source | Evidence and boundary |
| --- | --- |
| server/src/services/environment-execution-target.ts:630-667 | Resolves company/environment/lease/cwd/spec. Process is unsupported. Later support must be process+SSH only after owner qualification, not blanket all-remote support. |
| packages/adapter-utils/src/command-managed-runtime.ts:60-107; server/src/services/native-runtime/native-ssh-command-runner.ts | execute returns a result; no owned stop/join. The native wrapper only changes output bounds. SSH has no provider duplex handle. |
| server/src/services/native-runtime/native-session-executor.ts:10332-10544; packages/paperclip-runner/src/control-plane/durable-prp-control-plane.ts:275 | Actual runnerd/PRP marker, nonce/PID and fingerprint contract. kill is explicitly not termination proof. RunnerProcessHandle completion is code/signal/output, not HGL cleanup. Do not fabricate runner identity or copy its launch scripts. |
| packages/paperclip-runner/runner/crates/runner-core/src/process_supervisor.rs:746-991 | Env-cleared local group ownership. Wrapping SSH proves local transport termination only, not remote daemon/capsule termination. |
| packages/adapter-utils/src/execution-target.ts:1950-1995,2524-2597 | Sandbox-only process-session bridge. stop():void removes session unconditionally; shutdownAck is explicitly untrusted. Lifting its guard does not supply an SSH owner. |
| delivery services/homie-gang-leader/homie_gang_leader/managed_handoff.py:655-869,909-983 | Real durable one-launch claim and sole _HANDLES registry calling Sagan ready/cancel/join. consume blocks during execute. No responsive per-run remote control exists. |
| delivery services/homie-gang-leader/homie_gang_leader/cli.py:52-68 | Managed mode only supports run. SIGTERM/SIGINT set a daemon-wide event; no stdin submit/status/exact-run cancel. Do not stop/restart the daemon for per-run cancellation. |
| server/src/services/environment-runtime.ts:1218 | SSH release currently only updates the row: exact native completion gap. |
| server/src/services/remote-execution-termination.ts:11-51; environments.ts:1618-1649 | Existing receipt binding, cleanup status, pending cleanup and release metadata. Receipt helper binds a provider assertion; it does not validate arbitrary remote JSON as stop evidence. |

Decision: extend the EXISTING HGL owner/store/ready-cancel-join path, existing SSH
transport and native lease settlement. No compatible raw-SSH native handle is
available unchanged. Minimum added control is bounded submit/status/cancel into
that same owner plus a real lease completion/recovery barrier. No new daemon,
capsule launcher, process-group protocol, authority or HMAC framework.

## Trusted caller, exact private interface and custody

The native admission/target controller supplies current company/project/agent/
task/run/workspace, selected environment and lease, assignment/model-policy
digests, operation/generation, bounded delegation and absolute deadline.
The private runtime profile fixes executable/config, launcher pin, store roots,
route and CA references. Task JSON cannot select a module/profile/command/path,
SSH host/key/known-host policy or route.

Freeze CLI spelling: the existing HGL CLI gains handoff submit, handoff status,
handoff cancel alongside existing run. Use its trusted --config, with operation
input exclusively as bounded UTF-8 JSON on stdin. Calls go through existing
runSshCommand inputMode=private_v1 and deadlineEpochMs, never legacy shell/env
serialization. Commands/profile come from the trusted runtime controller, not a
task-provided callback. No input/credential values in argv/meta/logs/errors.
These verbs do custody and owner reconciliation only; leader.execute remains the
only caller of Sagan's launch_admitted_run.

C2 starts with preinstalled run-private refs. It does not invent an issuer or
copy credentials into task JSON. The independently expected producer-context
file MUST already exist. These verbs cannot create/overwrite/infer it from the
submitted frame. Missing/mismatched admission denies. A future qualified real
producer installs it after approval; no permissive authority callback stands in.

Keep the existing exact admitted_context and credential_refs Sagan boundary.
G=LiteLLM scoped gateway key; U=distinct Paperclip upstream bearer per alias;
M=distinct model lease. Keep role/alias/inode/run/generation/expiry/UID/mode checks.
No operator key, worker.key, ambient provider env/SSH agent, shared model config
or HOME/CODEX_HOME reassignment. Device-local aiRoute remains budget authority.
MCP always traverses LiteLLM; U and M cannot substitute for G.

## Bound custody ACK, owner ACK and responsive cancellation

Use one exact versioned transport envelope around the existing handoff frame.
Binding fields: company_id, project_id, agent_id, task_id, run_id, workspace_id,
environment_id, lease_id, provider_lease_id, operation_id, generation,
context_digest, payload_digest, deadline. operation_id is the existing
launch_claim.operation_id. No new ticket/key mint.

Trusted admission/lease ownership installs independently expected binding.
Persist its digest with the existing operation claim, outside Sagan's exact
admitted_context. Canonical payload digest includes ref metadata and full binding,
excluding only in-process cancellation objects. Status is not an arbitrary file
read: roots and paths are fixed/profile-derived.

submit validates exact expected admission/binding, private dirs/ref metadata and
lease scope; writes atomically into the existing inbox, with a durable custody
record before ACK. Store0700/files0600, exact UID, no links/path escape, duplicate
JSON keys, oversized or partially published input. Use existing private-store/
CAS/fsync operations; do not build another launch state machine. Same operation
and payload reconciles; changed payload conflicts. Custody ACK proves accepted
bytes, never launch or cleanup.

status only reads that bound operation and returns fixed sanitized fields. It
never launches, adopts a missing handle or re-enqueues after a lost response.
Reconnect through the SAME target and query SAME operation after uncertain ACK.
launch_attempted without owner/result remains unknown. No new operation ID,
successor, issuance or work replay is permitted to resolve that uncertainty.

cancel durably publishes monotonic exact-operation intent without waiting for the
execution flock or a blocking join. It cannot target an arbitrary PID, daemon,
foreign lease or generation. An observer inside the existing managed helper polls
the protected intent/deadline while ready/join blocks and sets the invocation's
existing cancellation event. The one owner path calls Sagan cancel(reason) and
bounded join(timeout). No second _HANDLES map, copied supervisor or independent
concurrent cancellation of the same handle.

Before application-owner ACK the daemon durably binds operation, owner-instance
identity and existing launch-attempt reservation. ACK identity is not derived
from untrusted program output. Completion is read from the protected owner store
over pinned-host SSH and revalidated against exact owner/operation/generation/
company/run/lease plus Sagan joined result. stdout JSON, exit0, local PID death,
sandbox shutdownAck or providerLeaseId alone supplies no stop authority.
Untrusted same-UID workload access to this store invalidates the trust boundary;
namespace/mount/FD isolation must be independently qualified.

Any write/fsync/flock/ACK/owner/stop/join/recovery uncertainty keeps the original
operation, owner reference and generation with cleanup_complete=false. Preserve
all reviewed PR42 persistence/store-entry P1 cases. Exceptions never establish
no child or cleanup success. Reconciliation after restart cannot fabricate/adopt
an unavailable Sagan handle or replay a launch.

## Deadline and native completion barrier

One remaining-time budget derives from earliest task/delegation, lease and G/U/M
expiry. Existing READY_SECONDS=15, CLEANUP_SECONDS=15 and MIN_LEASE=30 remain
minimum constraints; real SSH/ready/cleanup fit inside earliest expiry. Reserve
cleanup time and publish stop intent before that deadline. Do not reset relative
timeouts on retry. Too little lease denies before dispatch.

Persist operation/owner binding on selected native lease before remote dispatch.
Cancellation/deadline/completion triggers owner stop+join/reconciliation, with
transport cleanup separately accounted. Re-read exact company/run/lease/provider/
operation and CAS same owner/attempt at settlement.

Only confirmed HGL joined cleanup permits existing SSH release to persist
cleanupStatus=success and remoteTerminationReceipt(..., state=stopped), then
terminalize that lease. This describes the OWNED RUN, not shared daemon/SSH host.
Do not cast process output into that receipt. providerLeaseId is a shared host
locator today, so exact lease/run/operation/generation/owner matching is essential.

Unknown cleanup persists pending_cleanup with failed cleanup, owner/binding
retained and no successor deletion or launch. Existing release, replacement and
restart recovery must all honor it. releaseRunLeases currently includes only
specific pending-cleanup intents; narrowly include the SSH intent and test its
actual retry path. Do not write a flag no sweep consumes. Reuse existing lease
attempt/CAS and termination metadata; do not impersonate sandbox/export/plugin
authority. Generic catch/finally release must not certify completion.

## First executable acceptance and frozen RED matrix

First positive after reviewed RED: isolated existing native DB fixture with a
noncoding issue/run and selected SSH lease; fixture-owned loopback sshd; actual
HGL CLI daemon with independent expected context and disposable G/U/M refs.
Invoke REAL process.execute through REAL target resolver/private_v1 and fixed
HGL CLI. Same daemon PID, exactly one leader.execute -> Sagan call, matching owner
receipt; selected lease cannot release until actual child/descendants join.
No repository/branch/patch/GitHub Task fields are required.

For mechanics, a bounded recording Sagan-compatible handle must truly spawn,
cancel/join/reap children; unconditional cleanup=true is forbidden. Label it a
control fixture, not the requested composed run. The separate composed case uses
Sagan's actual pinned launcher, MetaClaw and Crustly, with synthetic model,
LiteLLM G and upstream U verifiers and denied external egress. Missing launcher/
binary/isolation remains an explicit gate, never replaced with an echo program.

| Case | Required RED to GREEN observable behavior |
| --- | --- |
| C2-01 selected execution | Current real adapter refuses/no delivery; fixed path reaches remote inbox and owner, no local sentinel, exact lease releases after join. |
| C2-02 late arrival | Waiting HGL same PID later receives matching approved context+refs and invokes once; no restart/implicit grant. |
| C2-03 scope | Wrong company/project/agent/task/run/workspace/environment/lease/provider lease/policy digest denies before launch. |
| C2-04 task distrust | Task-selected profile/module/path/host/allow flag cannot control dispatch; local compatibility retained. |
| C2-05 credentials | Role/alias/inode reuse, stale expiry, links/path/owner/mode or route/CA mismatch denies; no ambient fallback/secret publication. |
| C2-06 custody faults | Concurrent identical submit, partial write/rename/fsync, lost custody ACK reconcile one operation/inbox launch. |
| C2-07 uncertain owner ACK | Drop response after reservation and after actual child: same owner or unknown, launch count1, no successor. |
| C2-08 forged output | Plausible ACK/cleanup JSON or secret canary in child output gives no lease/owner authority or secret log. |
| C2-09 cancel-ready | Intent responsive while ready blocks; real child cancelled/joined before lease cleanup; daemon remains running. |
| C2-10 cancel-join | Blocking join cannot block intent; one owner cancels and reaps actual descendants. |
| C2-11 deadlines | Earliest expiry/insufficient budget/delayed SSH or ACK: no timeout reset, bounded stop, unknown cleanup holds. |
| C2-12 wrapper loss | Kill only local SSH/control wrapper with work active: no stop receipt/release/successor; reconnect same operation. |
| C2-13 owner/store faults | Lost cancel ACK, cancel/join failure, held flock, write/fsync/recovery error retain false cleanup, owner and original generation. |
| C2-14 races | Cancel/completion/replacement; stale observer/receipt cannot stop/remove/settle successor or foreign lease. |
| C2-15 recovery | Controller restart and daemon owner loss distinguished; real sweep queries same operation, absent handle pending, no relaunch. |
| C2-16 native settlement | Actual releaseRunLease/releaseRunLeases/retry: verified bound proof passes; stale/foreign/output-only receipt and generic-finally release denied. |
| C2-17 noncoding boundary | Native fixture issue/run reaches HGL without GitHub coding coercion; real after-auth intake/outputs remain unqualified. |
| C2-18 composed chain | Actual launcher -> MetaClaw -> Crustly -> LiteLLM MCP, distinct G/U/M; required MCP failure before fake model, no direct fallback. |
| C2-19 preserved controls | Original49 and PR42 legacy/P1 cases unchanged; strict SSH/private_v1/private store and HOME/CODEX_HOME controls remain. |
| C2-20 test ownership | Fixture-only listener/keys/children, independent bounds, lineage startticks/closed ports; unknown cleanup retains root and fails qualification. |

Missing required tools/fixtures are infrastructure ERROR, never skip or semantic
RED. Fresh real login/issuers do not block synthetic source cases. Freeze tests/
source hashes, expanded commands, semantic failures/controls and owned teardown;
Franklin must independently accept RED before production GREEN.

## Ownership and bounded patch

Peirce server: existing process/execute.ts and context types; existing environment-
execution-target.ts, environment-runtime.ts, environments.ts only if exact-run
CAS requires it; driver-specific shared environment support. At most ONE focused
server/src/adapters/process/managed-ssh.ts helper for fixed SSH custody/control/
reconciliation. It is not a launcher/authority framework. Reuse private_v1 and
remote-execution-termination helpers. No provider/PRP/heartbeat/auth changes that
impersonate native admission. Exact private source child awaits current-runtime
lineage; generic2bef is the source-fixture reference, not deployment authority.

Peirce NEW delivery child of ce849: existing CLI/managed_handoff and focused tests;
leader.py only if existing call needs a binding check. Keep sole Sagan call/P1
ownership. No published PR42, guest, overlay or existing dirty source changes.
Sagan exclusively owns capsule/bridge/frontend. Current launcher is NOT
IMPLEMENTED: launch.py is absent. Sagan confirmed the frozen boundary SPEC at
/srv/homelab/wt/spec-crustly-litellm-bridge-20261116/docs/plans/2026-11-16-crustly-litellm-mcp-bridge-spec.md,
SHA256 e2f61c965d4fb868269ab2f4c61655b9d3864ca44dd8113103b61fef9be522a8,
on delivery assembly a0ab. Its handle contract is ready(timeout)->bool,
cancel(reason=None), join(timeout)->{status,cleanup_complete,generation,run_id,
error_code}; cancellation is threading.Event. Preserve this exact contract.
No actual callee completion/cancel/join/daemon-child receipt exists yet.
Obtain implementation pin before C2-18; control fixtures cannot close that gate.
Main owns current source lineage, admission/real credential producers and later
reviewed assembly/deployment. Separate docs worktree contains no code/tests now.

## Remaining programmatic production gates

Verified/enabled Google-linked Kevin account with TOTP enrollment is not fresh
authentication or explicit DME delegation. After initial qualified auth, queued
runs must programmatically validate bounded revocable DME delegation plus current
native task/lease; no interactive Google/TOTP prompt per task. Consumer summary
grants and tenant strings do not prove native DME company mapping. No identity
alias/create, email-only activation or permissive authority fixture.

Actual native noncoding intake/approval/output delivery, UID/project-to-DME
binding, qualified G/M issue/renew/revoke, per-alias U eligibility, registry/tool
scope, private DNS/TLS/owned forward lifetime, same-UID isolation and actual
launcher/MetaClaw/Crustly/MCP compatibility remain live qualification gates.
No real auth/grants/mints/provider/model calls, restart, merge/push/deploy or new
issuer/FreeIPA work is part of this SPEC increment.
