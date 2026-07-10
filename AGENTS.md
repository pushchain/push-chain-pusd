# Agent context

Working on or integrating PUSD / PUSD+? Start here:

- [llms.txt](https://pusd.push.org/llms.txt): agent entry point for the whole protocol
- [Skill: push-pusd](https://pusd.push.org/agents/skill/push-pusd/SKILL.md): the full, self-contained integration guide (addresses, both write paths, events, errors, ABI fragments, gotchas)

The sources for both live in [`app/public/`](app/public/) and are deployed verbatim to pusd.push.org.

## Ground truth order

When documents disagree: Solidity in [`contracts/src/`](contracts/src/) → tests in [`contracts/test/`](contracts/test/) → the Skill. Live proxy and reserve-token addresses come from [`contracts/deployed.txt`](contracts/deployed.txt) (newest deployment first).

## Keeping agent docs honest

Run `node app/scripts/check-agent-docs-drift.mjs` ([source](app/scripts/check-agent-docs-drift.mjs)) before pushing — it pins the Skill, llms.txt, and README to `deployed.txt`, the committed ABI, the reserve set, and the fee caps. (Also exposed as the `check:agent-docs` script in `app/package.json`; use npm, not yarn, in `app/`.) The repo has no CI yet; wire this script into a workflow when one is added.
