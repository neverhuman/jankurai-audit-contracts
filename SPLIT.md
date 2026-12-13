# jankurai-contracts

Status: initial split-family extraction
Owner: Jankurai maintainers
Last reviewed: 2026-06-12
Applies to: jankurai-contracts

## Role

Schemas, artifact contracts, compatibility fixtures, and generated type source.

## Repositories

- Authoritative hosted Jeryu repo: `root/jankurai-contracts`
- Historical GitHub mirror: `neverhuman/jankurai-contracts`
- Release tag pattern: `jankurai-contracts-v1.7.0-split.0`
- Source extraction commit: `cea83b0cbe204be276a2f0299cd760f6812ea2b0`

## Split Rules

- Hosted Jeryu main is authoritative. GitHub mirrors are read-only.
- Release builds depend on immutable tags.
- Local development uses the hub `scripts/fuse.sh` output under `.fusion/`.
- Committed manifests must not depend on sibling checkout paths.
- Generated outputs are regenerated from their source contracts or build commands.

## Required Local Check

```bash
bash scripts/ci-local.sh required
```
