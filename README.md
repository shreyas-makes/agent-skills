# Skills Repository

This repository is organized to make skill discovery fast, predictable, and low-friction.

The core convention is `domain-verb` (or `domain-topic`) naming:

- `design-ui`
- `design-polish`
- `copy-marketing`
- `ux-onboarding`
- `tool-browser`
- `meta-thinking`

That structure matters because it answers two questions immediately:

1. **What context am I in?** (`design`, `copy`, `ux`, `tool`, `meta`, `frontend`, `rails-inertia`, `product`, `research`)
2. **What kind of help do I need?** (`ui`, `polish`, `marketing`, `onboarding`, `browser`, `thinking`)

Instead of scanning a flat list of vaguely named skills, you can narrow down by domain first and then choose the exact action or specialization you need.

## Why it is organized this way

Most skill libraries become harder to use as they grow. The problem is not usually lack of skills - it is lack of structure.

This repository uses a domain-first naming system because it makes the collection:

- **Easier to browse** - related skills sit next to each other alphabetically and conceptually.
- **Easier to route** - an agent can infer the right family of skills from the task context before selecting a specific skill.
- **Easier to maintain** - new skills can be added without inventing a totally new naming scheme every time.
- **Easier to scale** - broad domains can grow into a complete toolkit without becoming chaotic.
- **Easier for humans** - the name itself explains both scope and intent.

For example:

- `design-*` skills focus on visual and interface quality.
- `ux-*` skills focus on usability, onboarding, clarity, and resilience.
- `copy-*` skills focus on writing outputs for different contexts.
- `tool-*` skills expose operational capabilities like browser or Obsidian workflows.
- `meta-*` skills help with agent behavior, setup, and decision support.
- `rails-inertia-*` skills group a complete implementation stack under one shared technical domain.

In short: the naming convention is meant to reduce lookup time and improve routing accuracy.

## Repository structure

Each top-level folder is a single skill.

- `*/SKILL.md` contains the skill definition and instructions.
- Some skills include supporting references, scripts, tests, or vendor assets when needed.
- Naming is intentionally consistent so skills are easy to locate from either the filesystem or a generated skills list.

## Skill groups

| Domain | Purpose | Skills |
| --- | --- | --- |
| Design | Interface creation, critique, refinement, systems, and style direction | `design-audit`, `design-bold`, `design-brutalist`, `design-color`, `design-critique`, `design-delight`, `design-distill`, `design-extract`, `design-layout`, `design-minimal`, `design-motion`, `design-normalize`, `design-polish`, `design-premium`, `design-quiet`, `design-responsive`, `design-systematic`, `design-type`, `design-ui` |
| UX | Usability, onboarding, clarity, and resilience | `ux-clarity`, `ux-onboarding`, `ux-resilience` |
| Copy | Writing for ads, essays, marketing, release notes, and zettel-to-essay conversion | `copy-ads`, `copy-essay`, `copy-marketing`, `copy-release-notes`, `write-zettel-to-essay` |
| Frontend | Advanced implementation, performance, Remotion, and agent UI tooling | `frontend-advanced`, `frontend-agent-toolbar`, `frontend-performance`, `frontend-remotion` |
| Product | Product framing and naming | `product-naming`, `product-vision` |
| Meta | Skill discovery, setup, and structured thinking support | `meta-design-setup`, `meta-find-skills`, `meta-thinking` |
| Tools | Operational integrations and automation surfaces | `tool-browser`, `tool-obsidian` |
| Research | Time-bounded external research workflows | `research-last30` |
| Rails + Inertia | Inertia Rails architecture, pages, forms, types, testing, and UI integration | `rails-inertia-alba`, `rails-inertia-architecture`, `rails-inertia-controllers`, `rails-inertia-forms`, `rails-inertia-pages`, `rails-inertia-setup`, `rails-inertia-shadcn`, `rails-inertia-testing`, `rails-inertia-typescript` |

## How to choose a skill quickly

Use this shortcut:

- **Start with the domain**: What kind of problem is this?
- **Then pick the verb/topic**: What outcome do I want?

Examples:

- Need a new interface? -> `design-ui`
- Need a final refinement pass? -> `design-polish`
- Need better onboarding? -> `ux-onboarding`
- Need page-level marketing copy? -> `copy-marketing`
- Need browser automation? -> `tool-browser`
- Need help thinking through a decision? -> `meta-thinking`

## Design principle

This repo optimizes for **findability over clever naming**.

Skill names are intentionally descriptive, sometimes plain, because the goal is not to sound novel - it is to make the right skill obvious in the moment it is needed.
