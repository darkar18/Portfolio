#!/usr/bin/env python3
"""Sync public GitHub repo statistics into data/github-stats.json.

Reads every unique `repo` listed in data/works.json and fetches current
stars, forks, language, and last push date from the GitHub REST API.
Uses GITHUB_TOKEN when available (e.g., inside GitHub Actions).
"""
from __future__ import annotations

import json
import os
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKS_PATH = ROOT / "data" / "works.json"
STATS_PATH = ROOT / "data" / "github-stats.json"


def gh_get(url: str) -> dict:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "darkar18-portfolio-sync",
    }
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    works = json.loads(WORKS_PATH.read_text(encoding="utf-8"))
    handle = works.get("profile", {}).get("handle", "darkar18")
    repos = sorted({w["repo"] for w in works.get("works", []) if w.get("repo")})

    user_data = gh_get(f"https://api.github.com/users/{handle}")
    repo_stats: dict[str, dict] = {}
    for slug in repos:
        try:
            r = gh_get(f"https://api.github.com/repos/{slug}")
            repo_stats[slug] = {
                "stars": r.get("stargazers_count", 0),
                "forks": r.get("forks_count", 0),
                "pushedAt": r.get("pushed_at"),
                "language": r.get("language"),
            }
        except Exception as exc:
            print(f"Warning: failed to fetch {slug}: {exc}")

    payload = {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "user": {
            "publicRepos": user_data.get("public_repos", 0),
            "followers": user_data.get("followers", 0),
        },
        "repos": repo_stats,
    }
    STATS_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Updated {STATS_PATH} with {len(repo_stats)} repositories.")


if __name__ == "__main__":
    main()
