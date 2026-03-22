from __future__ import annotations

import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
COPY_ESSAY_DIR = ROOT / "copy-essay"
CLIPPINGS_PATH = "/Users/shreyas/Desktop/Shreyas Personal/Clippings"
COLLECTION_BOOTSTRAP = (
    f'qmd collection add "{CLIPPINGS_PATH}" --name clippings --mask "**/*.md"'
)
EMBED_COMMAND = "qmd embed -c clippings"


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


class CopyEssayQmdWorkflowTests(unittest.TestCase):
    def test_skill_orchestrator_declares_qmd_clippings_workflow(self) -> None:
        text = read_text(COPY_ESSAY_DIR / "SKILL.md")
        self.assertIn(CLIPPINGS_PATH, text)
        self.assertIn(COLLECTION_BOOTSTRAP, text)
        self.assertIn(EMBED_COMMAND, text)
        self.assertIn('qmd query "<essay topic or subtopic>" -c clippings --files -n 8', text)
        self.assertIn('qmd search "<essay topic or phrase>" -c clippings --files -n 8', text)
        self.assertNotIn("research-last30", text)
        self.assertNotIn("last30days", text)

    def test_qmd_enabled_steps_are_self_sufficient(self) -> None:
        for rel_path in ("steps/outline.md", "steps/draft.md"):
            text = read_text(COPY_ESSAY_DIR / rel_path)
            self.assertIn("qmd query", text, rel_path)
            self.assertIn(COLLECTION_BOOTSTRAP, text, rel_path)
            self.assertIn(EMBED_COMMAND, text, rel_path)


if __name__ == "__main__":
    unittest.main()
