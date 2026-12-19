# Process adapter SSH targets: custody and truthful completion

Status: revised frozen SPEC for independent review. A1/A2/A3/C1 and B2 characterization RED approved on the original freeze; B1 API/framing/default split approved; corrected fixture isolation awaits review. No production implementation accompanies this document.

## Intended behavior and source boundary

A process adapter must honor the core-selected execution target. It must never silently execute locally when a remote target was selected. A qualified SSH dispatch must keep supplied environment values and application stdin out of transport argv, command metadata and diagnostic logs. It must distinguish local SSH client exit, remote command completion, and verified remote work teardown.

This is a generic adapter/transport prerequisite. It adds no admission authority, credentials issuer, provider policy, task-specific launcher, or business task coercion. The existing native task and environment controllers remain the source of company/run/lease/target identity.

The public candidate is based on `2bef22830e8dee4671e41350d69c152a18c921da`. A private receipt records byte identity of every participating adapter/shared/SSH/controller source against the qualified integration pin. Additional participating files require the same comparison before use. Native authentication, heartbeat policy, customer runtime configuration and deployment changes are excluded from the public patch.

## Current executable seams

| Owner file | Existing behavior and concrete gap |
| --- | --- |
| `server/src/adapters/process/execute.ts:17` | Calls local `runChildProcess`; ignores selected target, cancellation and dispatch/stop callbacks. A supplied SSH target can therefore run the configured command on the controller. |
| `server/src/adapters/process/test.ts:20` | Resolves command and working directory locally. A local binary cannot qualify a selected remote target. |
| `packages/shared/src/environment-support.ts:67` | Process advertises only local support. Adding it to the existing managed set would also advertise sandbox support and is prohibited. |
| `server/src/services/environment-execution-target.ts:630` | SSH target resolver rejects process through the managed-adapter gate. It already resolves company-owned SSH config, canonical lease and remote cwd. Reuse it; task JSON must not supply transport settings. |
| `packages/adapter-utils/src/execution-target.ts:855` | Existing target execution helper routes SSH via `runChildProcess`. Its comments already distinguish transport failure from remote exit. It does not provide a remotely owned stop/join handle. |
| `packages/adapter-utils/src/ssh.ts:43,1192,1259` | Existing SSH runner/spawn builders serialize env values into command argv, source login profiles, and expose no remotely verified cancellation/join. Reuse their connection/auth/temp-file lifecycle, not their env-in-argv mechanism for private input. |
| `packages/adapter-utils/src/server-utils.ts:4695` | Supports stdin and remoteExecution, but tracks and terminates the local SSH child/group. Its local terminal-result cleanup is not remote teardown evidence. |
| `packages/adapter-utils/src/command-managed-runtime.ts:60` | `execute` returns a result; it has no owned command stop/join operation. Optional duplex control is provider-capability gated and absent from SSH. |
| `server/src/services/environment-runtime.ts:1218` | SSH lease release updates the row; it does not stop or verify remote work. It cannot certify cleanup. |

## Existing native ownership controls reviewed first

`server/src/services/native-runtime/native-ssh-command-runner.ts` delegates to the same SSH command runner; its output limit does not add lifecycle control.

`packages/paperclip-runner/runner/crates/runner-core/src/process_supervisor.rs` clears inherited environment, owns a child process group and provides `wait`/`terminate_group`. Those operations act on children of that runner process. When the child is SSH, they do not establish remote completion. The source itself warns that escaped/reparented descendants require a separate lifetime fence.

`server/src/services/native-runtime/native-session-executor.ts` has `createRemoteRunnerProcessLauncher`, runner-instance markers, nonce/PID validation, recovery fingerprints, PRP authentication, and durable runner state. Its signal attempt is explicitly not a termination receipt. Its command-line/identity/lifecycle contract is specific to the actual native runner; it is not a compatible arbitrary SSH command handle. Do not copy these scripts, fabricate runner state, or relabel an application as that runner.

`environment-execution-target.ts` exposes a provider runner and optional duplex control only for the appropriate sandbox/provider capability. There is no such live handle in the current canonical SSH target.

**Decision:** no new SSH process-group protocol, remote agent, capsule launcher or permissive owner callback is introduced by this SPEC. Raw SSH currently lacks the owned-control prerequisite. A selected raw SSH invocation that requires managed work ownership must fail before dispatch. Secure foreground transport qualification and owned work teardown are separate gates. Neither a helper-level success nor a lease row released by the current SSH driver qualifies managed execution.

## Target selection and refusal contract

1. Read the core-selected `executionTarget`; use the existing target parsing/conversion helpers. A valid canonical target takes precedence. A present malformed/unsupported canonical target is an error, not permission to fall back to a legacy or local target.
2. Legacy remote transport is used only when canonical target is absent, after the same validation. Conflicting canonical/legacy destinations are rejected without dispatch.
3. Local/no-target behavior retains existing command, args, cwd, explicit-env precedence, run-token protection, exit status and timeout behavior.
4. A remote target supplies `remoteCwd` and target-owned connection/configuration. Never resolve its executable or directory by probing the controller. Reject malformed host/port/cwd and unsupported sandbox/plugin targets before spawning any command.
5. The currently selected raw SSH target has no verified owner handle. Return a specific bootstrap refusal (`process_ssh_owned_control_unavailable`, with `executionRecovery.kind=bootstrap` and `providerWorkStarted=false`) before running the configured command. Do not assert that pre-existing remote work was stopped. No run-private values are rendered in this result.
6. Until the ownership and native completion/lease gate below passes, do not advertise process as a managed SSH run capability or broaden the shared managed-adapter set. A unit calling the adapter directly with a target must still reach the explicit refusal and must never execute locally.
7. The future support change must be driver-specific: process+SSH only, local retained, sandbox/plugin unsupported. A target controller/probe must report the missing capability honestly rather than calling a local probe a remote pass.

## Secure input transport requirements

These are executable transport requirements to qualify using the existing SSH helper, not a second launch API. Implementation must be separately gated together with RED.

- Use the existing SSH connection/auth/known-host temp-file owner. The qualified private-input path requires explicit fixture/operator-bound credentials and strict host checking. It must not use ambient SSH agent/default-key/config/proxy selection as a credential fallback. Never log private key or known-host file contents.
- Send explicit env values and application stdin through private stdin transport, never interpolation into SSH argv, shell `-c` text, base64 argv, metadata, error messages or a reusable global file. Env names are validated as names; values containing quotes/newlines/dollar signs remain data. Invalid names, NULs and oversized frames fail before dispatch.
- Preserve application input byte order, empty input and EOF exactly. Bootstrap framing may not consume or duplicate application stdin. Keep existing no-input behavior for callers without stdin. A process adapter stdin option, if needed, is trusted adapter configuration rather than task JSON; it must be named in the reviewed RED before adding it.
- No remote login-profile sourcing on this path. The remote command receives a minimal execution environment plus its explicit admitted values. No controller model/provider key, cloud token, SSH agent, credential-cache selector, HOME/CODEX_HOME override or task-supplied routing gets projected from ambient process state. Parent HOME/CODEX_HOME are unchanged. A remote target's own trusted user identity is not copied from the controller.
- Use bounded payload, setup, execution and cleanup deadlines. One absolute attempt deadline covers setup/upload/dispatch; every wait uses its remaining budget. Application timeout and stop grace are recorded separately. A timeout/disconnect after possible dispatch is not a bootstrap refusal and must not be automatically retried.
- Authentication material and transient bootstrap files, if unavoidable, live in the attempt owner's private directories (0700/0600), no symlink following, with compare/identity checks before removal. Cleanup errors retain the owner reference and unknown state. Never remove an unowned path.
- Redact known supplied private values from adapter-produced metadata, transport diagnostics and result/log handling, including split chunks and thrown command diagnostics. Do not claim arbitrary hostile workload output is a secret isolation boundary. Configured command/args are a nonsecret contract; credentials belong in supplied env/private stdin, not args.
- Existing SSH users retain their current behavior unless they select the reviewed private-input path. This increment does not silently change login-shell semantics for every adapter or alter the Rust runner.

## B1 revision: exact opt-in at the existing SSH command boundary

The sole proposed B1 entry point is existing `runSshCommand` in `packages/adapter-utils/src/ssh.ts`. Its inline options become exported `RunSshCommandOptions` with the existing `env?: Record<string,string>`, `stdin?: string`, `timeoutMs?: number`, `maxBuffer?: number`, plus `inputMode?: "legacy" | "private_v1"` and `deadlineEpochMs?: number`. Omitted mode and explicit `"legacy"` retain existing behavior. An unrecognized runtime mode is rejected. No private-input selector is added to `buildSshSpawnTarget` in this increment; that default and its callers remain unchanged. No new executor/launcher API is introduced.

Private mode requires a finite integer `deadlineEpochMs`, later than invocation entry and at most 60,000 ms ahead. Effective local transport budget is the lesser of the remaining absolute deadline, positive `timeoutMs` (default 15,000 ms), and 15,000 ms. Auth/setup time consumes that same budget. Recheck the remaining deadline immediately before SSH spawn and never begin after expiry. This deadline bounds transport waiting; it does not certify remote work termination. There is no retry after possible dispatch. Redact private-input error diagnostics.

Private mode's fixed UTF-8 wire is `PAPERCLIP_SSH_PRIVATE_V1\n` followed by three canonical unsigned decimal byte lengths, each terminated by LF, for env JSON, command, and application stdin; then the three byte segments concatenated with no separators. Env JSON is `JSON.stringify(options.env ?? {})` in insertion order. Command is the existing `remoteCommand` UTF-8 bytes; application stdin is `options.stdin ?? ""` UTF-8 bytes. Header is at most 64 bytes; each decimal field is at most seven digits, no sign/leading zeros except zero itself. Reject incomplete segments, unexpected extra input and noncanonical headers; deliver application bytes only, then EOF exactly once. The bootstrap program carried in SSH argv is constant nonsecret source; it contains neither input values nor command body. A decoder may not eval env or input as shell source. This framing is private transport data, not another application DTO or protocol for process ownership.

Fixed bounds are 64 environment entries; at most 65,536 UTF-8 bytes of env JSON; at most 16,384 UTF-8 command bytes; at most 1,048,576 application stdin bytes; and at most 1,130,560 total header+payload bytes. Env names follow `^[A-Za-z_][A-Za-z0-9_]*$`; values must be strings without NUL. Command must be nonempty and contain no NUL. Application stdin may contain NUL and is compared as UTF-8 bytes. Reject all invalid mode/deadline/env/command/payload cases before SSH dispatch. Output stays bounded by `maxBuffer` (default 131,072 bytes); overflow/timeout/disconnect never implies remote cleanup.

The private-mode client must disable ambient SSH config/agent/default identity/proxy selection using a nonsecret fixed SSH policy; require supplied private key, supplied known-host data and strict checking. The remote bootstrap must establish its minimal environment without sourcing login profiles and may not forward an ambient SSH_AUTH_SOCK or operator key/cache selector. Parent HOME/CODEX_HOME are unchanged. Existing helper temp auth material remains owner-only and is cleaned through its original ownership path.

B1 RED passes `{ inputMode: "private_v1", deadlineEpochMs: ... }` as a named options variable into the actual existing function; the baseline runtime accepts the structural object and ignores the new fields, exposing the leak without missing exports or compile-error RED. Freeze exact expected stdin frame bytes and byte/EOF/canary assertions before implementation. Also call omitted mode and explicit legacy mode and require their existing argv/profile semantics to match. The RED must not require private semantics from a non-opt-in call.

The test harness never assigns, unsets or redirects HOME/CODEX_HOME, locally or through SSH server config. It uses only a fixture-owned loopback SSH server and generated test keys. The private-input transport observer captures ORIGINAL helper argv and exact stdin before any execution. If argv contains profile-sourcing instructions or any known supplied synthetic private canary, it records `wireReached=false`, emits only a constant diagnostic and exits without invoking system SSH. It never strips or rewrites the unsafe command to make baseline pass. On the baseline, B1 custody failures therefore prove actual argv/frame behavior with wire explicitly not reached. Omitted/explicit legacy controls observe their original argv/profile semantics without running those profile scripts against the operator filesystem.

Only a profile-free constant private bootstrap whose argv contains no synthetic input value may reach actual loopback system SSH. The observer records helper auth flags before applying its independent fixture-only config/agent/proxy guard, so test guards cannot satisfy private-mode flag assertions on behalf of production. Exact private input bytes and EOF pass unchanged after the gate; no substitute output/success is fabricated. Separately, B2 uses a direct fixture-owned system SSH command with explicit synthetic identity/known-host policy and a fixed fs/timer-only bounded probe; it sources no profiles and calls no provider. This is a real SSH lifecycle control, not a successful process-adapter dispatch or whole-work teardown claim. Baseline target-helper invocations remain behind the same unsafe-profile refusal observer and cannot accidentally execute profile-sourcing scripts.

These doubles implement transport observation/fixture isolation, not admission or stop authority. Fixture setup may add `PermitUserRC no` and `PermitUserEnvironment no` before its own listener starts, but no HOME/CODEX_HOME environment setting is permitted. Teardown verifies each owned probe completion and listener identity before deleting its private root; uncertain state is retained.

## Minimum missing owned-control contract (gate, not a new API)

Before process+SSH may be enabled for managed runs, an actual existing owner must be able to do all of the following for the selected company/run/lease/attempt, not a callback returning `true`:

- Reserve and retain one command attempt before irreversible dispatch; expose a stable owner reference that survives local transport loss. Lost start ACK reconciles that attempt rather than issuing it again.
- Deliver private input, return the actual selected remote command's exit/result, and distinguish transport closure from command completion. A normal foreground exit is evidence about that command only, not a detached daemon or its downstream capsule.
- Stop the exact owned command on cancellation, await a bounded verified stop/join, and retain unknown ownership on timeout, reconnect failure, failed persistence or mismatched identity. Never target an arbitrary PID/group or infer success from local transport death.
- Carry unknown cleanup through the actual completion and lease controller: no terminal clean result, no released-clean lease, no provider-stopped callback, no automatic successor/re-dispatch while ownership is unknown. A helper-only `cleanup=false` result does not meet this condition.
- Preserve independent application ownership. Stopping a transport wrapper cannot prove a persistent application run or its child capsule stopped. That application's own run/cancel/receipt protocol must separately establish completion.

No compatible raw-SSH handle was found in the inspected pins. Therefore positive managed cancellation/teardown and capability enablement are held. The next ownership proposal must first identify a concrete compatible native handle or a narrowly reviewed change to an existing owner/controller. It must include the real completion/lease consumer; no detached helper, fake authority, new generic launcher framework or new SSH group protocol satisfies this gate. If this changes participating files, update the identity receipt and obtain a SPEC delta review before RED/GREEN.

## Callback ordering after an ownership path qualifies

Register the abort observer before awaiting `onCancellationReady`, await that callback once, and recheck cancellation before setup and immediately before dispatch. Pre-abort or cancellation during setup produces no configured-command launch. `onDispatch` marks the single irreversible dispatch boundary; `onSpawn` records the actual owned entity and never mislabels a local SSH PID as a remote process. Callback rejection remains an owned cleanup obligation. Natural nonzero command exit is still a completed command; transport status 255, missing exit data and stop timeouts remain indeterminate. Call `onProviderStopped` only when the relevant final invocation has been verified stopped. Never manufacture `executionRecovery.providerStopped=true` from an exception.

## RED matrix and test ownership

Peirce owns new tests only in the generic worktree. Frozen assertions require Franklin review before production edits. Tests exercise the real `process.execute` and existing target resolver/controller public boundaries; no cross-repository internal imports, authority stand-ins, real account credentials or provider/model calls.

| Group | Required executable evidence | Expected baseline |
| --- | --- | --- |
| A1 actual adapter target | Pass a selected SSH target to real process.execute; configured command writes a local sentinel if mistakenly run locally. Require no local sentinel and explicit owned-control refusal until a compatible owner exists. | Fails semantically: local command runs and result does not refuse. |
| A2 validation | Malformed/unsupported target, conflicting legacy target, wrong cwd and cancellation before dispatch cause zero configured-command launches. Preserve canonical precedence and no local fallback. | New target/cancellation behavior fails; local controls remain passing. |
| A3 real resolver | Call the existing environment target resolver for process with a synthetic company-owned environment/lease using its established test store. Current unsupported result is explicit. Capability cannot claim runnable SSH while owned control is absent; sandbox remains unsupported. | Passing unsupported controls; future enabled assertions held behind the owner gate. |
| B1 private input | Exercise existing SSH helpers with synthetic private env and stdin over a fixture-owned loopback SSH server. Inspect only fixture processes, metadata, logs, results and transient file modes. Quotes/newlines, empty input/EOF, size bounds, bad env names, known-host denial, expired deadline and wrong cwd are covered. | Existing env-in-argv and profile/ambient projection fail new custody assertions. No real secret values are used. |
| B2 real SSH lifecycle | Use actual loopback SSH command with an independently bounded fixture-owned child and observable completion. Exercise natural exit, nonzero exit, local transport cancel, disconnect/lost ACK and missing remote stop evidence. Remote observer establishes whether work remains; local SSH death never becomes remote stop evidence. | Control proves current helpers cannot qualify remote cleanup. Required unknown/refusal tests fail if result/controller claims success. |
| C1 local controls | Real local command/args/cwd, existing env/runtime-token precedence, successful and nonzero exits, configured timeout/grace, logs/meta and missing command. Parent HOME/CODEX_HOME unchanged. | Pass before and after. |
| C2 owner/controller gate | Once a concrete compatible owner is reviewed, run real process adapter -> selected SSH target -> that owner -> actual completion/lease boundary. Kill control/ACK/persistence at dispatch, stop and completion boundaries. Unknown cleanup keeps original owner/lease and rejects a successor. | Not available in current raw-SSH contract. Must not be replaced by fake stop-success callbacks or counted as passed. |

The positive scoped remote adapter dispatch + owned cancellation tests are a required completion criterion for the requested full support, not waived by the refusal patch or helper tests. This SPEC freezes their blocker explicitly. Fresh real-user login and genuine credential issuers are not prerequisites for any of these synthetic source tests.

Planned new files: `server/src/__tests__/process-adapter-ssh-target.test.ts`, `packages/adapter-utils/src/ssh-private-input.test.ts`, and narrowly owned fixtures under `server/src/__tests__/fixtures/process-ssh-target/`. Reuse `startSshEnvLabFixture`, `buildSshEnvLabFixtureConfig`, `readSshEnvLabFixtureStatus`, and `stopSshEnvLabFixture`. Do not reuse `environment-live-ssh.test.ts` account/env fallback or its unsupported-fixture silent return. The required fixture must fail with an explicit infrastructure verdict if ssh/sshd/keygen are unavailable; a skip is not qualification.

Fixture roots are explicit private short temporary directories. Start only a unique fixture-owned listener with synthetic key/known-host material. Bound every child independently, check ownership before stop/remove, retain state on uncertain cleanup, and record teardown. Never attach to a live operator tunnel or runtime. No test may set HOME/CODEX_HOME or select a real SSH identity.

## Anticipated production file bounds after gates

- `server/src/adapters/process/{execute.ts,test.ts}` for selected-target handling, safe refusal, actual target command/probe selection and callback order.
- `packages/adapter-utils/src/{ssh.ts,execution-target.ts,server-utils.ts}` only where the reviewed secure-input/custody path requires it. Reuse existing public exports. Do not change all SSH callers by default.
- `packages/shared/src/environment-support.ts` and `server/src/services/environment-execution-target.ts` only after the owned-control gate permits process+SSH; never blanket-add process to the all-remote set.
- `server/src/services/environment-runtime.ts` is the existing SSH lease owner. Any required ownership/pending cleanup change needs an explicit reviewed SPEC delta and actual lease-path tests; releasing its row alone is not teardown.
- `packages/adapter-utils/src/types.ts` or `command-managed-runtime.ts` only if a reviewed concrete owner requires a minimal existing-boundary type change. Do not add a free-standing authority/decision/launcher interface.

No native auth, heartbeat policy, runner/provider protocol, capsule bundle, app daemon, credentials issuer or deployment file is authorized by this SPEC.

## Planned validation commands and freeze receipts

Run from the isolated worktree, on the authorized build host only. These commands are plans, not reported executions. Before RED, resolve dependencies offline without workspace links to a different source tree; assert module resolution points into this worktree. Preserve lockfiles and avoid package-manager scripts that start services.

```sh
node node_modules/vitest/vitest.mjs run server/src/__tests__/process-adapter-ssh-target.test.ts packages/adapter-utils/src/ssh-private-input.test.ts
node node_modules/vitest/vitest.mjs run packages/shared/src/environment-support.test.ts server/src/__tests__/environment-execution-target.test.ts server/src/__tests__/environment-execution-target-capabilities.test.ts packages/adapter-utils/src/ssh-fixture.test.ts
node node_modules/typescript/bin/tsc --noEmit -p packages/adapter-utils/tsconfig.json
node node_modules/typescript/bin/tsc --noEmit -p packages/shared/tsconfig.json
```

The real-loopback suite uses explicit owned fixture paths supplied by its test harness, not ambient account selection. Run it once separately and preserve its teardown receipt. Freeze baseline/control/source/test hashes and exact expanded commands before Franklin's independent RED. Import/dependency/fixture setup errors do not count as semantic RED. GREEN must retain the same assertions, list unresolved capability gates and avoid claiming native dispatch/HGL/app delivery from generic helper coverage. Full-server tests/builds are not implied by scoped test success; record baseline limits separately.

## Review decision requested

Approve or reject the target/refusal and secure-input RED contract; confirm that managed process+SSH capability remains disabled until a concrete owned command plus actual completion/lease path is reviewed. A refusal-only improvement is source safety progress, not the completed requested remote execution support. No production implementation starts before SPEC approval and frozen independent RED.
