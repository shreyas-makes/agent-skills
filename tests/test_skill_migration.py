from __future__ import annotations

import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]

LEGACY_DIRS = {
    "ad-creative",
    "adapt",
    "agent-browser",
    "agentation",
    "alba-inertia",
    "animate",
    "arrange",
    "audit",
    "bolder",
    "clarify",
    "colorize",
    "copywriting",
    "critique",
    "delight",
    "design-taste-frontend",
    "distill",
    "essay",
    "extract",
    "find-skills",
    "frontend-design",
    "harden",
    "high-end-visual-design",
    "industrial-brutalist-ui",
    "inertia-rails-architecture",
    "inertia-rails-controllers",
    "inertia-rails-forms",
    "inertia-rails-pages",
    "inertia-rails-setup",
    "inertia-rails-testing",
    "inertia-rails-typescript",
    "last30days",
    "minimalist-ui",
    "normalize",
    "obsidian-cli",
    "onboard",
    "optimize",
    "overdrive",
    "polish",
    "product-name",
    "quieter",
    "release-notes",
    "remotion-best-practices",
    "shadcn-inertia",
    "teach-impeccable",
    "thinking-partner",
    "typeset",
    "ui-audit",
}

LEGACY_PATTERNS = {
    r"name:\s*(frontend-design|teach-impeccable|ui-audit|copywriting|ad-creative|essay|find-skills|agent-browser|agentation|obsidian-cli|last30days|product-name|release-notes|thinking-partner|remotion-best-practices|design-taste-frontend|high-end-visual-design|minimalist-ui|industrial-brutalist-ui)\b",
    r"name:\s*(inertia-rails-(architecture|controllers|forms|pages|setup|testing|typescript)|shadcn-inertia|alba-inertia)\b",
    r"(^|[\s(\[\"'])/(frontend-design|teach-impeccable|ui-audit|last30days|shadcn-inertia|alba-inertia)\b",
    r"(^|[\s(\[\"'])/(adapt|animate|arrange|audit|bolder|clarify|colorize|copywriting|critique|delight|distill|extract|harden|normalize|onboard|optimize|overdrive|polish|quieter|typeset)\b",
    r"`(frontend-design|teach-impeccable|ui-audit|copywriting|ad-creative|essay|find-skills|agent-browser|agentation|obsidian-cli|last30days|product-name|release-notes|thinking-partner|remotion-best-practices|design-taste-frontend|high-end-visual-design|minimalist-ui|industrial-brutalist-ui)`",
    r"`(inertia-rails-(architecture|controllers|forms|pages|setup|testing|typescript)|shadcn-inertia|alba-inertia)`",
}

TEXT_SUFFIXES = {
    ".md",
    ".json",
    ".yaml",
    ".yml",
    ".py",
    ".sh",
    ".txt",
}

EXCLUDED_PATH_PARTS = {
    "tests",
    "docs",
    "plans",
    "fixtures",
    "vendor",
    "node_modules",
    ".git",
}


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


class SkillMigrationTests(unittest.TestCase):
    def test_no_legacy_top_level_directories_remain(self) -> None:
        current = {path.name for path in ROOT.iterdir() if path.is_dir()}
        self.assertFalse(sorted(current & LEGACY_DIRS))

    def test_top_level_skill_frontmatter_matches_directory_name(self) -> None:
        for skill_file in ROOT.glob("*/SKILL.md"):
            text = read_text(skill_file)
            match = re.search(r"^name:\s*(.+)$", text, re.MULTILINE)
            self.assertIsNotNone(match, skill_file.as_posix())
            self.assertEqual(
                skill_file.parent.name, match.group(1).strip(), skill_file.as_posix()
            )

    def test_no_stale_legacy_skill_references_in_text_files(self) -> None:
        checked = []
        for path in ROOT.rglob("*"):
            if not path.is_file() or path.suffix not in TEXT_SUFFIXES:
                continue
            if path.name == "SKILL-original.md":
                continue
            if any(part in EXCLUDED_PATH_PARTS for part in path.parts):
                continue
            text = read_text(path)
            checked.append(path)
            for pattern in LEGACY_PATTERNS:
                self.assertIsNone(
                    re.search(pattern, text),
                    f"legacy skill reference in {path.as_posix()} matching {pattern}",
                )
        self.assertTrue(checked)


if __name__ == "__main__":
    unittest.main()
