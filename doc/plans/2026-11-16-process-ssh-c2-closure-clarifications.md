# C2 closure clarifications for paired SPEC review

This additive note preserves original6a8 and amendment6ea byte-for-byte.
It qualifies their production-state language and completes output limits.
No source/tests/runtime changes or RED approval.

## Identity qualification

External Firebase/Google-to-native principal binding is UNQUALIFIED, not proven
absent. A native account with provider_id=google, account_id=the verified Google
subject and qualified issuer may already map user_id to a real authUsers.id.
If exact and unique, reuse that existing principal; do not create a replacement.

BetterAuth1.7.2 Google subject is profile.sub and issuer
https://accounts.google.com. Legacy local:oauth:google migration provenance must
be qualified separately; email is never an identity fallback. Saved provider_ids
alone do not disclose/qualify the Google subject or establish that linkage.
No lookup/auth/signup/link/grant is performed here.

Franklin addendum fc1283f5cd5e98e8f2eb2d4430b0444dcf399b8965a97426c4c181032890de5c
records the distinction. Main's proposed read-only lookup is not an executed
result. Existing native account and explicit bounded DME authorization must each
be qualified; neither is inferred absent or present. Fresh canonical auth remains
a real run-admission gate. Synthetic C2 RED remains independent of it.

## Exact output limits, supplementing C2-21/output schema

The frozen schema/role/path rules in6ea remain. An artifact is at most
33554432bytes (32MiB); cumulative output artifact bytes at most67108864 (64MiB).
The <=65536byte manifest and <=16 artifacts bounds still apply. Validate sizes
before bounded streaming hash/read, and verify stable inode/owner after read.
No whole unbounded output allocation, link-following or file substitution.
Output validation follows actual owned-child join, before successful result or
native lease release; concurrent output mutation stays unknown/invalid.

relative_path is nonempty POSIX relative path <=240UTF8bytes, no absolute path,
backslash, empty/dot/dotdot segment or control character. Distinct artifacts may
not alias an inode. Exact kind/media mapping:
research_report=text/markdown; video_script=text/plain;
video_storyboard=application/json; video_asset=video/mp4.
Rejected output never becomes business completion or a substitute fixture video.
Those are this increment's limits; larger/different artifacts need a reviewed
contract update, not a task override. Exercise boundary/overlimit/path/link/
content-digest failures in source RED, including actual binary input/output case.

## Paired agreement and remaining gates

Sagan explicitly agreed the boundary direction: same callable kwargs/core
context/credential refs, versioned business_command, fixed mounts, bounded hashed
input/manifest and constant nonsecret prompt. Same single handle owner,
serialized control verbs and cancellation observable during ready/join.
This does not claim implemented thread safety, native approval policy, real
binary payload execution, network isolation or actual launcher receipts.
Original detailed schemas/concurrency requirements in6ea remain proposed
executable RED obligations for independent Franklin approval. Missing actual
callee is an infrastructure/composition gate, never semantic RED or fake GREEN.
