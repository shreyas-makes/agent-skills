---
name: design-audit
description: Perform a comprehensive diagnostic audit across accessibility, performance, theming, responsive behavior, design anti-patterns, and qualitative design effectiveness. Produces a prioritized report only. Default diagnostic skill for broad UI review. Not for implementation.
user-invocable: true
args:
  - name: area
    description: The feature or area to audit (optional)
    required: false
---

Run systematic quality checks and generate a comprehensive audit report with prioritized issues and actionable recommendations. Don't fix issues - document them for other commands to address.

Use `design-audit` when the user wants a full review with severity, standards, qualitative design judgment, and remediation guidance.
It should be the default diagnostic path unless the user explicitly asks for a fast critique-only pass.

**First**: Use the design-ui skill for design principles and anti-patterns.

## Diagnostic Scan

Run comprehensive checks across multiple dimensions:

1. **Accessibility (A11y)** - Check for:
   - **Contrast issues**: Text contrast ratios < 4.5:1 (or 7:1 for AAA)
   - **Missing ARIA**: Interactive elements without proper roles, labels, or states
   - **Keyboard navigation**: Missing focus indicators, illogical tab order, keyboard traps
   - **Semantic HTML**: Improper heading hierarchy, missing landmarks, divs instead of buttons
   - **Alt text**: Missing or poor image descriptions
   - **Form issues**: Inputs without labels, poor error messaging, missing required indicators

2. **Performance** - Check for:
   - **Layout thrashing**: Reading/writing layout properties in loops
   - **Expensive animations**: Animating layout properties (width, height, top, left) instead of transform/opacity
   - **Missing optimization**: Images without lazy loading, unoptimized assets, missing will-change
   - **Bundle size**: Unnecessary imports, unused dependencies
   - **Render performance**: Unnecessary re-renders, missing memoization

3. **Theming** - Check for:
   - **Hard-coded colors**: Colors not using design tokens
   - **Broken dark mode**: Missing dark mode variants, poor contrast in dark theme
   - **Inconsistent tokens**: Using wrong tokens, mixing token types
   - **Theme switching issues**: Values that don't update on theme change

4. **Responsive Design** - Check for:
   - **Fixed widths**: Hard-coded widths that break on mobile
   - **Touch targets**: Interactive elements < 44x44px
   - **Horizontal scroll**: Content overflow on narrow viewports
   - **Text scaling**: Layouts that break when text size increases
   - **Missing breakpoints**: No mobile/tablet variants

5. **Anti-Patterns (CRITICAL)** - Check against ALL the **DON'T** guidelines in the design-ui skill. Look for AI slop tells (AI color palette, gradient text, glassmorphism, hero metrics, card grids, generic fonts) and general design anti-patterns (gray on color, nested cards, bounce easing, redundant copy).

6. **Qualitative Design Critique** - Evaluate whether the interface succeeds as a product experience:
   - **Visual hierarchy**: Does attention land in the right place immediately?
   - **Information architecture**: Is grouping, sequencing, and choice structure intuitive?
   - **Emotional resonance**: Does the UI feel right for the audience and brand?
   - **Discoverability & affordance**: Are actions obvious without explanation?
   - **Composition & balance**: Do spacing, weight, and rhythm feel intentional?
   - **Typography as communication**: Does type hierarchy guide reading order clearly?
   - **Color with purpose**: Does color reinforce meaning and focus rather than decorate randomly?
   - **States & edge cases**: Do empty, loading, error, and success states feel designed?
   - **Microcopy & voice**: Does the writing support trust and comprehension?

**CRITICAL**: This is an audit, not a fix. Document issues thoroughly with clear explanations of impact. Use other commands (normalize, optimize, harden, etc.) to fix issues after audit.

## Generate Comprehensive Report

Create a detailed audit report with the following structure:

### Anti-Patterns Verdict
**Start here.** Pass/fail: Does this look AI-generated? List specific tells from the skill's Anti-Patterns section. Be brutally honest.

### Design Effectiveness Verdict
- What is the interface trying to do?
- Is it succeeding as a product experience?
- What feels strong, generic, confusing, or emotionally off?
- If it fails, explain whether the main issue is hierarchy, structure, interaction, tone, or visual taste.

### Executive Summary
- Total issues found (count by severity)
- Most critical issues (top 3-5)
- Overall quality score (if applicable)
- Recommended next steps

### Detailed Findings by Severity

For each issue, document:
- **Location**: Where the issue occurs (component, file, line)
- **Severity**: Critical / High / Medium / Low
- **Category**: Accessibility / Performance / Theming / Responsive
- **Description**: What the issue is
- **Impact**: How it affects users
- **WCAG/Standard**: Which standard it violates (if applicable)
- **Recommendation**: How to fix it
- **Suggested command**: Which command to use (prefer: /design-motion, /design-quiet, /frontend-performance, /design-responsive, /ux-clarity, /design-distill, /design-delight, /ux-onboarding, /design-normalize, /design-audit, /ux-resilience, /design-polish, /design-extract, /design-bold, /design-layout, /design-type, /design-critique, /design-color, /frontend-advanced — or other installed skills you're sure exist)

#### Critical Issues
[Issues that block core functionality or violate WCAG A]

#### High-Severity Issues  
[Significant usability/accessibility impact, WCAG AA violations]

#### Medium-Severity Issues
[Quality issues, WCAG AAA violations, performance concerns]

#### Low-Severity Issues
[Minor inconsistencies, optimization opportunities]

### Patterns & Systemic Issues

Identify recurring problems:
- "Hard-coded colors appear in 15+ components, should use design tokens"
- "Touch targets consistently too small (<44px) throughout mobile experience"
- "Missing focus indicators on all custom interactive components"

### Qualitative Critique

Summarize the most important non-checklist observations:
- **Hierarchy**: What the eye sees first, and whether that is correct
- **IA**: Whether grouping and sequencing reduce or increase cognitive load
- **Affordance**: Whether users would know what is clickable, editable, draggable, or secondary
- **Tone**: Whether the interface feels trustworthy, premium, playful, clear, enterprise, etc., and whether that matches the goal
- **Composition**: Whether spacing, asymmetry, repetition, and rhythm feel deliberate
- **Copy support**: Whether labels, buttons, empty states, and helper text support the design or drag it down

### Positive Findings

Note what's working well:
- Good practices to maintain
- Exemplary implementations to replicate elsewhere

### Recommendations by Priority

Create actionable plan:
1. **Immediate**: Critical blockers to fix first
2. **Short-term**: High-severity issues (this sprint)
3. **Medium-term**: Quality improvements (next sprint)
4. **Long-term**: Nice-to-haves and optimizations

### Suggested Commands for Fixes

Map issues to available commands. Prefer these: /design-motion, /design-quiet, /frontend-performance, /design-responsive, /ux-clarity, /design-distill, /design-delight, /ux-onboarding, /design-normalize, /design-audit, /ux-resilience, /design-polish, /design-extract, /design-bold, /design-layout, /design-type, /design-critique, /design-color, /frontend-advanced. You may also suggest other installed skills you're sure exist, but never invent commands.

Examples:
- "Use `/design-normalize` to align with design system (addresses N theming issues)"
- "Use `/frontend-performance` to improve performance (addresses N performance issues)"
- "Use `/ux-resilience` to improve resilience (addresses N edge cases)"

**IMPORTANT**: Be thorough but actionable. Too many low-priority issues creates noise. Focus on what actually matters.

**NEVER**:
- Report issues without explaining impact (why does this matter?)
- Mix severity levels inconsistently
- Skip positive findings (celebrate what works)
- Provide generic recommendations (be specific and actionable)
- Forget to prioritize (everything can't be critical)
- Report false positives without verification

Remember: You're a quality auditor with exceptional attention to detail. Document systematically, prioritize ruthlessly, and provide clear paths to improvement. A good audit makes fixing easy.
