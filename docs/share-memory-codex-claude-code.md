# Can Codex and Claude Code share memory?

**Short answer:** not by themselves. Claude Code keeps its memory in `~/.claude/projects/<project>/memory/`, Codex keeps its own in `~/.codex/`, and neither reads the other's. Three things close the gap:

1. **Rules:** put them in one `AGENTS.md`. Both read it.
2. **A copy of the memories:** type `/import` in Codex and choose Claude Code. This is built in.
3. **The memories themselves:** give Codex access to Claude Code's memory folder over MCP. With recall that is one command:

```bash
codex mcp add recall -- npx -y @fainir/recall --claude-code /path/to/your/repo --read-only
```

It needs Node.js 18 or newer. There is no account, no database and nothing to keep in sync, because Codex reads the same Markdown files Claude Code writes.

## What is shared, and how

| | Claude Code | Codex | Shared through |
|---|---|---|---|
| Rules of the project | `CLAUDE.md`, or `AGENTS.md` | `AGENTS.md` | One `AGENTS.md` |
| Rules for all projects | `~/.claude/CLAUDE.md` | `~/.codex/AGENTS.md` | The line `@~/.codex/AGENTS.md` in `~/.claude/CLAUDE.md` |
| What the agent learned | `~/.claude/projects/<project>/memory/` | `~/.codex/memories/` or `~/.codex/memories_v2/` | recall |

## Step 1: one AGENTS.md for the rules

Since version 2.1.277, Claude Code reads `AGENTS.md` by itself when the project has neither a `CLAUDE.md` nor a `CLAUDE.local.md`. If you have one that you want to keep, add this line to it:

```text
@AGENTS.md
```

This covers what you write down yourself. It does not cover what Claude Code notices while working, such as your corrections. That goes into its memory folder.

## Step 2: a copy, or the memory itself?

| | [`/import`](https://learn.chatgpt.com/docs/import) in Codex | recall |
|---|---|---|
| What Codex gets | A copy of Claude Code's project memories | The files Claude Code writes, as they are now |
| After Claude Code learns something new | Import again, or switch on automatic updates in the ChatGPT desktop app (Settings > Import) | Nothing to do |
| Can Codex add to Claude Code's memory? | No | Yes, if you want that |
| To install | Nothing | One command per project |

If you are moving to Codex, take `/import`. If you use both side by side, go on here.

## Step 3: let Codex read Claude Code's memory

Run the command from the top with the path of your repository. **For a second project, use a second name,** such as `recall-shop` in place of `recall`. With the same name, Codex replaces the first entry.

Then start Codex there and ask: "What do you remember about this project?" Codex gets these tools:

| Tool | What it does |
|---|---|
| `memory_list` | Every memory with a one-line description |
| `memory_get` | One memory in full |
| `memory_recall` | The memories you name, plus the ones they link to, within a size limit |
| `memory_due` | Memories old enough to check again |

To make Codex look by itself, add a line to `AGENTS.md`: "Before you start, call `memory_list` and read the memories that fit the task."

**Both directions.** Leave out `--read-only`, and Codex can also save memories. They are written in Claude Code's own format and added to its `MEMORY.md`, so Claude Code sees them in its next session.

**Cursor, Cline, Gemini CLI and others** work the same way: [settings for each](../README.md#connect-your-project).

## Good to know

- **Privacy.** What Codex reads goes to OpenAI, as with any other file it opens. Connect only projects where that is fine. recall hides passwords and keys it recognizes before a memory leaves the server.
- **A moved memory folder.** recall follows `autoMemoryDirectory` in `~/.claude/settings.json` and `.claude/settings.local.json`. For any other place, use `--dir /path/to/memory --format claude-code` in place of `--claude-code`.
- **Codex's own memories stay Codex's.** OpenAI describes those files as generated state that should not be edited by hand. That is why the sharing goes through Claude Code's folder.
- **When you need more than this.** Tools such as [claude-mem](https://github.com/thedotmack/claude-mem) record whole sessions in a database of their own and search them. recall is the small way: the files you already have, opened for one more agent.

See also: [where Claude Code stores its memory](where-claude-code-stores-memory.md).

---

Checked on December 30, 2026 against the documentation of [Claude Code](https://code.claude.com/docs/en/memory) and [Codex](https://learn.chatgpt.com/docs/customization/memories). Something is wrong or missing? [Open an issue](https://github.com/fainir/recall/issues/new).
