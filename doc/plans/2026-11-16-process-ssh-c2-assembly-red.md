# C2 native selected-target assembly RED supplement

Source-only supplement to the independently reviewed C2 caller contract. Base:
public transport PR6 commit 1099f627739816e6faa6fc4b8abdf052f6445cbc.
The frozen cc0 caller32 and shipping24/25 remain unchanged. This document and
tests propose the missing assembly contract; none of these fields is claimed
to exist in production today.

## Existing executable seam

heartbeat.ts already passes realizationResult.executionTarget to adapter.execute.
environmentRunOrchestrator.realizeForRun calls resolveEnvironmentExecutionTarget,
but the latter returns null for process+SSH. parseAdapterExecutionTarget also
does not preserve a managed handoff. Extend these existing seams, not a new
top-level AdapterExecutionContext field, launcher, authority callback or private
heartbeat/auth branch. Tests invoke the real orchestrator, factory, parser and
process execute with no source mocks or manually injected context carrier.

## Trusted profile and authority

For an explicitly managed selected lease, the fixed controller-private location
is resolvePaperclipInstanceRootForAdapter()/managed-handoffs/<run UUID>/profile.json.
The selected persisted lease metadata.managedProcessHandoff retains the frozen
homie.managed-control.v1 binding/ownership marker. It is an opt-in marker, never
authorization. No adapter config, task/context JSON, config env or caller-supplied
path may select the profile or grant authority. A protected profile is an output
of a trusted admitted-run producer; this slice consumes it, it does not implement
Firebase auth, initial approval, delegation or G/M issuance.

Freeze the minimal profile:
{schema:"homie.managed-ssh-profile.v1", binding:<existing complete C2 binding>,
 config_ref:<remote absolute HGL config>, binding_ref:<remote absolute producer binding>,
 request_ref:<controller private file descriptor>,
 control_argv:<fixed trusted absolute executable + constant module arguments>,
 control_env:<explicit trusted noncredential runtime values only>}.
request_ref = {path,sha256,size_bytes,expected_uid,expected_mode:0600}.
The <=64KiB homie.managed-control.v1 submit JSON contains the existing full
binding and frame; its G/U/M fields contain remote private references, never
credential values. No arbitrary extensions. Target carries this validated
profile as executionTarget.managedHandoff, preserving it through the existing
target parser. This name is deliberately scoped to the selected target.

Before returning a carrier, re-read the persisted selected lease, run, task,
agent, workspace and environment. Match company/project/workspace/agent/task/
run/environment/lease/provider-lease binding, active unexpired lease, active
environment/workspace, current native running run, current issue checkout and
assignee, and runnable agent. Detached input metadata cannot replace a newer
persisted binding or resurrect a pending-cleanup lease. Existing responsible
native user must exist in authUsers and hold active membership in this exact
company; missing native user/role cannot fall through legacy agent defaults.
Use the existing authorizationService public decision boundary for issue:mutate
with that persisted responsible user, current issue and agent/run. Require its
strict enforcement; shadow compatibility never authorizes this credential
handoff. No new Authority/Decision abstraction or allow=True fixture.

Private profile/request and every controller-owned parent below the instance
root are owner-only, no symlinks/hardlinks; require current owner, regular files,
exact sizes/digests, containment, and binding/deadline agreement. Revalidate
request custody immediately before dispatch. Capsule/task workspace cannot
write this root. Changes during open/read fail closed; do not serialize private
input or exceptions into logs, argv, metadata or task JSON.

Controller request_ref is a local descriptor. config_ref, binding_ref and all
G/U/M/business refs inside its frame are in the remote HGL namespace. The
controller must not open/resolve those remote files locally, create their
expected authority from the submitted frame, or project host credentials into
the remote environment. A namespace characterization case uses remote paths
absent on the controller; the loopback positive remains synthetic, not proof of
remote isolation. A raw process+SSH selection without this trusted composition
must explicitly refuse before local command fallback. Native/custody rejection
is surfaced through the existing transport_resolution_failed orchestrator code;
unrelated IO/setup exceptions are not accepted as authorization denials.

## Positive dispatch and startup evidence

The real orchestrator result is passed as-is to process execute using existing
context fields. Fixed trusted argv/config/env come from the private profile;
untrusted adapter command/module/path/env cannot override it. Dispatch uses
existing private_v1 SSH stdin and existing HGL control submit/status/cancel,
then the sole launch_admitted_run(admitted_context,credential_refs,cancellation).
HGL -> MetaClaw -> Crustly -> MCP through LiteLLM remains the requested path.
The bounded source fixture launcher is an explicit stand-in, not business or
callee qualification. No direct Paperclip MCP or coding-job substitution.

New startup probe reconciles actual CLI/control outcome with a fixed deadline
and retains PID/start ticks. Poll only actual control/status or terminal exit,
never count /proc existence or a 150ms timer as readiness. On current source
Config.load rejects the C2 profile; deeper positive dispatch is NOT_REACHED.
No timeout extension or profile acceptance monkeypatch masks that failure.
On GREEN, the assembly positive must publish approved context late to the same
daemon, observe exactly one actual synthetic business launch/output, same daemon
identity, and bound owner cleanup before success. Unknown cleanup retains exact
owner/refs/generation/selected lease; wrapper exit is not remote stop.
The frozen real-child lease-safety RED cases remain mandatory.

## Review boundary

Only this SPEC and tests are written now; independent Franklin RED gate precedes
caller GREEN. This is downstream synthetic composition using preinstalled
disposable scoped refs. Canonical operator fresh auth, explicit bounded DME
delegation/current task admission, production profile publication, real G/M lease
issuer/renewal, trusted owned network/DNS/CA/forward lifetime and actual callee
remain production gates. Source image 35cf12cb... is unqualified here; Main owns
current installed lineage. No deployment or live DME/model/auth/provider calls.
