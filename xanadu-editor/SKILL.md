---
name: xanadu-editor
description: "Launch the local Xanadu-style essay finishing editor for rough Markdown drafts in the Obsidian vault. Use when the user asks to open, run, trigger, or edit a draft with the Xanadu editor, local finishing app, source-bridge editor, or essay revision editor."
---

# Xanadu Editor

Use this skill to start the local editing app at `/Users/shreyas/Desktop/Projects/xanadu-editor`.

The app owns editing and saving. The agent only resolves the draft path, launches the app, and reports the local URL.

## Workflow

1. Resolve the requested draft to a `.md` file inside `/Users/shreyas/Desktop/Shreyas Files`.
2. Run the app from its own folder:

```bash
cd "/Users/shreyas/Desktop/Projects/xanadu-editor"
npm run edit -- --vault "/Users/shreyas/Desktop/Shreyas Files" "path/to/draft.md"
```

3. Keep the terminal session running while the user edits.
4. Report the printed `http://localhost:...` URL.
5. Do not edit the source note directly from the agent.

## Path Rules

- Prefer paths relative to the vault root, such as `Essays/Draft.md`.
- Absolute draft paths are also valid if they are inside the vault.
- Always pass `--vault "/Users/shreyas/Desktop/Shreyas Files"`.
- Do not launch the app for files outside the vault.
- Do not overwrite the rough draft unless the user explicitly chooses that in the app.

## App Behavior

- Loads the rough draft into an editable center pane.
- Builds source bridges from Enzyme and local vault search.
- Lets the user save a final Markdown file back into the vault.
- Defaults the output filename to `<original title> - final.md`.

## If The App Is Missing

If `/Users/shreyas/Desktop/Projects/xanadu-editor/package.json` is missing, tell the user the local Xanadu app has not been created yet.
