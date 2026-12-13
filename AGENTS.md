# jankurai-contracts Agent Instructions

Read `SPLIT.md` first. This repository is one member of the Jankurai split family.

- Authority: `root/jankurai-contracts` on hosted Jeryu. GitHub is a read-only mirror.
- Primary remote: `https://git.neverhuman.org/git/root/jankurai-contracts.git`.
- Do not add committed cross-repo `path = "../..."` dependencies. Use the hub fusion workspace for local path patches.
- Do not hand-edit generated artifacts listed in `agent/generated-zones.toml`.
- Do not edit `CHANGELOG.md` in a change: release notes are generated at release time from commit subjects and `Todo:` trailers.
- Run `bash scripts/ci-local.sh required` before handing off changes.
