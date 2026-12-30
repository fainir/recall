# Where does Claude Code store its memory?

**Short answer:** in plain Markdown files on your computer, one folder per project:

```text
~/.claude/projects/<project>/memory/
├── MEMORY.md             index, one line per memory, read at the start of every session
├── feedback_testing.md   one memory
└── ...
```

`<project>` is the path of the git repository, with everything except letters and digits turned into `-`. The memory of `/Users/you/code/acme-api` is in `~/.claude/projects/-Users-you-code-acme-api/memory/`.

To list it for the project you are in (macOS and Linux):

```bash
root=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
ls ~/.claude/projects/"$(printf %s "$root" | sed 's/[^a-zA-Z0-9]/-/g')"/memory
```

It works from a subfolder and from a worktree too, because all of them share one memory. Inside Claude Code, `/memory` opens the same files.

## All the places, in one table

Claude Code has two kinds of memory: files you write, and notes it writes itself ("auto memory").

| What | Where | Who writes it |
|---|---|---|
| Auto memory of a project | `~/.claude/projects/<project>/memory/` | Claude |
| Your rules for all projects | `~/.claude/CLAUDE.md` | You |
| The rules of a project | `CLAUDE.md` or `.claude/CLAUDE.md` in the project, or [`AGENTS.md`](https://code.claude.com/docs/en/memory#agents-md) if there is no `CLAUDE.md` and no `CLAUDE.local.md` | You and your team |
| Your own rules for one project | `CLAUDE.local.md` in the project | You |
| Rules of a company | macOS `/Library/Application Support/ClaudeCode/CLAUDE.md`, Linux `/etc/claude-code/CLAUDE.md`, Windows `C:\Program Files\ClaudeCode\CLAUDE.md` | IT |
| Memory of a subagent, if it has one | `~/.claude/agent-memory/<agent>/`, or `.claude/agent-memory/<agent>/` in the project | That subagent |

## Questions people have about it

**Can I read and edit the files?**
Yes. They are Markdown with a few lines of frontmatter. Fix a wrong memory in your editor, or delete the file and its line in `MEMORY.md`.

**How much of it does Claude read?**
The first 200 lines or 25 KB of `MEMORY.md`, whichever comes first, at the start of a session. The other files are opened when Claude needs them.

**Does Claude Code delete it after a while?**
No. Old session transcripts are cleaned up, the memory folder is left out of that.

**Is it synced to my other computer?**
No. It stays on the machine where it was written. Copy the folder to take it along, or put it into a synced folder with `autoMemoryDirectory`.

**How do I move it?**
Set `autoMemoryDirectory` in `~/.claude/settings.json`. The path has to be absolute or start with `~/`:

```json
{ "autoMemoryDirectory": "~/notes/claude-memory" }
```

With this in your user settings, every project uses that one folder. `CLAUDE_CONFIG_DIR` moves everything that is normally under `~/.claude`.

**Why is the folder empty or missing?**
Claude does not save something in every session. It writes when it learns something worth keeping: a correction, a preference, a decision. If nothing ever appears, open `/memory` and see whether auto memory is on. `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` turns it off, and so does `"autoMemoryEnabled": false` in the settings.

**My project path is very long and the folder name looks cut.**
Names over 200 characters are cut and get a short code at the end. `claudeCodeMemoryDir()` in [recall](../README.md#where-does-claude-code-store-its-memory) works out the exact name.

## Use the same memory in Codex, Cursor or your own agent

Only Claude Code reads this folder by itself. [recall](../README.md) is a free MCP server that opens it for other agents: [how to share memory between Codex and Claude Code](share-memory-codex-claude-code.md).

---

Checked on December 30, 2026 against the official [memory documentation](https://code.claude.com/docs/en/memory) and Claude Code 2.1.358. Something is wrong or missing? [Open an issue](https://github.com/fainir/recall/issues/new).
