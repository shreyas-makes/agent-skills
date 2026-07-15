---
shaping: true
---

Using `shaping` here, starting from **S (your proposed solution)** and extracting requirements from it.

## Requirements (R)

| ID | Requirement | Status |
|---|---|---|
| R0 | Open app and start designing immediately with no login/sign-up | Core goal |
| R1 | Build quick UI visuals on an interactive ASCII surface using UI primitives (button, input, card, modal, nav, text, connectors, flow shapes) | Must-have |
| R2 | Directly edit component labels/content so the diagram captures intent, not just boxes | Must-have |
| R3 | Export the current design as clean ASCII in Markdown format optimized for LLM ingestion | Core goal |
| R4 | One-click copy export to clipboard | Must-have |
| R5 | One-click download export as `.md` file | Must-have |
| R6 | ASCII output is deterministic and readable (stable structure, minimal noise/churn between exports) | Must-have |
| R7 | Cloud-backed drafts should work for anonymous users (no sign-in required to start or continue a draft on same device/session) | Must-have |
| R8 | Sign-in should be required only when user chooses to share/collaborate | Core goal |
| R9 | Keep the interaction fast enough for “quick prototyping” (low-friction add/move/edit/export loop) | Must-have |

## A: Cloud-Backed Anonymous Canvas with Share-Time Auth

| Part | Mechanism | Flag |
|---|---|:---:|
| A1 | Single-page React app with immediate editor entry (no auth gate) |  |
| A2 | Primitive palette with drag/place on one interactive ASCII surface |  |
| A3 | Inline editing + selected-label side input (no geometry properties panel) |  |
| A4 | Layout model (x/y/w/h + z-index) stored in client state and synced to backend draft doc |  |
| A5 | Deterministic ASCII renderer (`A5-A` selected): normalize nodes -> stable sort `(z,y,x,id)` -> paint char grid -> paint labels -> trim/serialize |  |
| A6 | Markdown serializer wrapping ASCII output into clean exportable `.md` sections |  |
| A7 | Export actions: copy to clipboard + download `.md` |  |
| A8 | Anonymous draft identity (guest token/device session) enables cloud persistence before sign-in |  |
| A9 | Share action triggers auth wall; on success, guest draft is claimed by account and share link/collab permissions are enabled |  |

## Detail A: Concrete Mechanisms

| Part | Mechanism | Flag |
|---|---|:---:|
| A1 | Editor app shell (public entry) |  |
| A1.1 | Root route (`home#index`) renders Inertia page with no auth gate |  |
| A1.2 | Inertia page hosts palette, selected-label editor, one interactive ASCII surface, and export actions in one loop |  |
| A2 | Primitive composition on the ASCII surface |  |
| A2.1 | Primitive catalog with defaults (`button`, `input`, `card`, `modal`, `nav`, `text`, `line`, `arrow`, `dashed-line`, `dashed-arrow`, `double-arrow`, `bidirectional-connector`, `junction`, `decision`, `io`, `document`, `storage`, `swimlane-separator`, `note`, `bullet-list`) |  |
| A2.2 | Add/place interaction creates node with deterministic `id` and initial `x/y/z` |  |
| A2.3 | Move/resize/layer controls update canonical node geometry (`x/y/w/h/z`) |  |
| A3 | Intent-preserving inline editing |  |
| A3.1 | Node label/content edited inline or in a side panel bound to selected node |  |
| A3.2 | Property edits are normalized immediately (bounds + min sizes) |  |
| A4 | Canonical layout state + persistence boundary |  |
| A4.1 | Frontend holds canonical `nodes[]` in deterministic order-independent state |  |
| A4.2 | Backend `drafts` record stores canonical JSON payload + version metadata |  |
| A4.3 | Save/load endpoints round-trip canonical JSON with optimistic concurrency |  |
| A5 | Deterministic ASCII renderer (`A5-A` selected) |  |
| A5.1 | Normalize nodes (clamp bounds, enforce min size, sanitize invalid values) |  |
| A5.2 | Stable sort by `(z, y, x, id)` before paint |  |
| A5.3 | Paint borders into char grid then paint labels with clipping rules |  |
| A5.4 | Trim trailing spaces/blank lines and return stable ASCII string |  |
| A6 | Markdown serializer for LLM-friendly output |  |
| A6.1 | Wrap ASCII in fixed Markdown template and fenced block |  |
| A6.2 | Keep deterministic section order + headings to reduce output churn |  |
| A7 | Export affordances |  |
| A7.1 | Copy action writes Markdown export to clipboard and confirms success |  |
| A7.2 | Download action emits `.md` file from same export string |  |
| A8 | Anonymous cloud drafts |  |
| A8.1 | Signed guest token cookie issued on first draft interaction |  |
| A8.2 | Draft ownership links to guest token until claim/auth event |  |
| A9 | Share-time authentication + claiming |  |
| A9.1 | Share/collab action redirects unauthenticated guest to auth flow |  |
| A9.2 | Post-auth claim transfers guest draft ownership to user account |  |
| A9.3 | Claimed draft can produce share link and collaborator permissions |  |

## Detail A: Breadboard

### Places

| # | Place | Description |
|---|---|---|
| P1 | Editor Page | Main design workspace with palette, selected-label editor, single interactive ASCII surface, and export |
| P2 | Sign-In / Sign-Up | Authentication place reached only when share/collab requires account identity |
| P3 | Backend | Draft persistence, guest-token identity, claim, and share-link/collab boundaries |

### UI Affordances

| # | Place | Component | Affordance | Control | Wires Out | Returns To |
|---|---|---|---|---|---|---|
| U1 | P1 | primitive-palette | primitive item (extended primitive set) | click/drag | → N1 | — |
| U2 | P1 | ascii-surface | interactive ASCII surface (place/select/drag/resize) | drop/click/drag | → N2 | — |
| U3 | P1 | selection-overlay | node move/resize/layer handles | drag/click | → N3 | — |
| U4 | P1 | selected-label-panel | selected node label input | input/change | → N4 | — |
| U5 | P1 | ascii-surface-preview | rendered ASCII content under interaction layer | render | — | — |
| U6 | P1 | export-controls | copy Markdown button | click | → N9 | — |
| U7 | P1 | export-controls | download `.md` button | click | → N10 | — |
| U8 | P1 | draft-status | save now/retry indicator | click | → N11 | ← N12 |
| U9 | P1 | share-controls | share/collaborate button | click | → N15 | — |
| U10 | P2 | auth-form | auth submit | click | → N16 | — |

### Code Affordances

| # | Place | Component | Affordance | Control | Wires Out | Returns To |
|---|---|---|---|---|---|---|
| N1 | P1 | editor-state | `createNodeFromPrimitive()` | call | → N5 | → U2 |
| N2 | P1 | editor-state | `placeOrSelectNode()` | call | → N5 | → U2, U4 |
| N3 | P1 | editor-state | `updateNodeGeometry()` | call | → N5 | → U2 |
| N4 | P1 | editor-state | `updateNodeContent()` | call | → N5 | → U2, U4 |
| N5 | P1 | editor-state | canonical `nodes[]` reducer | write | → S1, → N6, → N11 | → U2 |
| N6 | P1 | ascii-renderer | `normalizeNodes()` | call | → N7 | — |
| N7 | P1 | ascii-renderer | `renderAscii(nodes, options)` | call | → S2, → N8 | → U5 |
| N8 | P1 | markdown-export | `renderMarkdown(ascii, metadata)` | call | → S3 | → N9, N10 |
| N9 | P1 | export-copy | `copyMarkdownToClipboard()` | call | → S4 | → U6 |
| N10 | P1 | export-download | `downloadMarkdownFile()` | call | — | → U7 |
| N11 | P1 | draft-sync | `enqueueAutosave()` (debounced) | call | → N12 | → U8 |
| N12 | P3 | drafts-api | `upsertDraft(payload, version)` | call | → N13, → S6 | → U8 |
| N13 | P3 | guest-identity | `ensureGuestToken()` | call | → S5 | → N12 |
| N14 | P3 | drafts-api | `loadDraft(draftId)` | call | → S6 | → N5 |
| N15 | P1 | share-guard | `startShareFlow()` | call | → P2, → N17 | → U9 |
| N16 | P2 | auth-handler | `authenticate()` | call | → N17 | → U10 |
| N17 | P3 | claims-service | `claimDraftToUser()` | call | → N18, → S6 | → U9 |
| N18 | P3 | share-service | `createShareLinkAndPermissions()` | call | → S7 | → U9 |

### Data Stores

| # | Place | Store | Description |
|---|---|---|---|
| S1 | P1 | `nodes` | Canonical layout array (`id/kind/x/y/w/h/z/label`) |
| S2 | P1 | `asciiPreview` | Latest deterministic ASCII string from A5 renderer |
| S3 | P1 | `markdownExport` | Markdown export string derived from current ASCII |
| S4 | P1 | `Clipboard` | Browser clipboard state for copy action |
| S5 | P3 | `guestToken` | Signed guest identity token used before auth |
| S6 | P3 | `Drafts` | Persistent draft records with versioning for optimistic concurrency |
| S7 | P3 | `ShareLinksPermissions` | Share links and collaborator ACL metadata |

### Wiring Diagram (Optional Visualization)

```mermaid
flowchart TB
    subgraph P1["P1: Canvas Page"]
        U1["U1: primitive item"]
        U2["U2: interactive ASCII surface"]
        U3["U3: selection handles"]
        U4["U4: selected label input"]
        U5["U5: ASCII content render"]
        U6["U6: copy button"]
        U7["U7: download button"]
        U8["U8: draft status"]
        U9["U9: share button"]

        N1["N1: createNodeFromPrimitive()"]
        N2["N2: placeOrSelectNode()"]
        N3["N3: updateNodeGeometry()"]
        N4["N4: updateNodeContent()"]
        N5["N5: nodes reducer"]
        N6["N6: normalizeNodes()"]
        N7["N7: renderAscii()"]
        N8["N8: renderMarkdown()"]
        N9["N9: copyMarkdownToClipboard()"]
        N10["N10: downloadMarkdownFile()"]
        N11["N11: enqueueAutosave()"]
        N15["N15: startShareFlow()"]

        S1["S1: nodes"]
        S2["S2: asciiPreview"]
        S3["S3: markdownExport"]
        S4["S4: Clipboard"]
    end

    subgraph P2["P2: Sign-In / Sign-Up"]
        U10["U10: auth submit"]
        N16["N16: authenticate()"]
    end

    subgraph P3["P3: Backend"]
        N12["N12: upsertDraft()"]
        N13["N13: ensureGuestToken()"]
        N14["N14: loadDraft()"]
        N17["N17: claimDraftToUser()"]
        N18["N18: createShareLinkAndPermissions()"]

        S5["S5: guestToken"]
        S6["S6: Drafts"]
        S7["S7: ShareLinksPermissions"]
    end

    U1 --> N1
    U2 --> N2
    U3 --> N3
    U4 --> N4
    U6 --> N9
    U7 --> N10
    U8 --> N11
    U9 --> N15
    U10 --> N16

    N1 --> N5
    N2 --> N5
    N3 --> N5
    N4 --> N5
    N5 --> S1
    N5 --> N6
    N5 --> N11
    N6 --> N7
    N7 --> S2
    N7 --> N8
    N8 --> S3
    N8 -.-> N9
    N8 -.-> N10
    N9 --> S4
    N11 --> N12
    N12 --> N13
    N12 --> S6
    N13 --> S5
    N14 -.-> N5
    N15 --> P2
    N15 --> N17
    N16 --> N17
    N17 --> N18
    N17 --> S6
    N18 --> S7

    N7 -.-> U5
    N12 -.-> U8
    N17 -.-> U9
    N18 -.-> U9
```

## Fit Check (R × A)

| Req | Requirement | Status | A |
|---|---|---|---|
| R0 | Open app and start designing immediately with no login/sign-up | Core goal | ✅ |
| R1 | Build quick UI visuals on an interactive ASCII surface using UI primitives (button, input, card, modal, nav, text, connectors, flow shapes) | Must-have | ✅ |
| R2 | Directly edit component labels/content so the diagram captures intent, not just boxes | Must-have | ✅ |
| R3 | Export the current design as clean ASCII in Markdown format optimized for LLM ingestion | Core goal | ✅ |
| R4 | One-click copy export to clipboard | Must-have | ✅ |
| R5 | One-click download export as `.md` file | Must-have | ✅ |
| R6 | ASCII output is deterministic and readable (stable structure, minimal noise/churn between exports) | Must-have | ✅ |
| R7 | Cloud-backed drafts should work for anonymous users (no sign-in required to start or continue a draft on same device/session) | Must-have | ✅ |
| R8 | Sign-in should be required only when user chooses to share/collaborate | Core goal | ✅ |
| R9 | Keep the interaction fast enough for “quick prototyping” (low-friction add/move/edit/export loop) | Must-have | ✅ |

## Fit Check (A × R, Rotated)

Legend: `✅` direct coverage, `◐` partial/indirect coverage, `❌` not covered.

| A \ R | R0 | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 |
|---|---|---|---|---|---|---|---|---|---|---|
| A1 | ✅ | ◐ | ◐ | ❌ | ❌ | ❌ | ❌ | ◐ | ◐ | ✅ |
| A2 | ❌ | ✅ | ◐ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ◐ |
| A3 | ❌ | ◐ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| A4 | ❌ | ◐ | ◐ | ◐ | ❌ | ❌ | ◐ | ✅ | ❌ | ◐ |
| A5 | ❌ | ◐ | ◐ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| A6 | ❌ | ❌ | ❌ | ✅ | ◐ | ◐ | ◐ | ❌ | ❌ | ◐ |
| A7 | ❌ | ❌ | ❌ | ◐ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| A8 | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ◐ | ✅ |
| A9 | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ◐ |

**Notes:**
- A now satisfies R3/R6/R9 with selected `A5-A` renderer mechanism from `spike-a5-renderer.md`.
- R9 assumes preview throttling and bounded export dimensions from the A5 spike are implemented in the build.
- Secondary risk: guest-to-account claiming flow must avoid draft loss or accidental ownership conflicts.

## A5 Spike Link

- See `spike-a5-renderer.md` for the A5 investigation, alternatives fit check, and concrete implementation path in this starter kit.

## Slicing Output

- Slices document: `slices.md`
- Slice set: `V1..V5` mapped from Breadboard A
