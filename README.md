# codex-structured-titles

Keep your Codex sidebar easy to scan with consistent task titles. codex-structured-titles names new Codex Desktop tasks as `MMDD｜Type｜Topic`, with the type and topic in the language of your request.

<!-- README-I18N:START -->

**English** | [简体中文](docs/i18n/README.zh-CN.md)

<!-- README-I18N:END -->

| User request | Example title |
| --- | --- |
| Add email sign-in | `0910｜Feature｜Add email sign-in` |
| Fix sign-in errors | `0910｜Fix｜Resolve sign-in errors` |

These examples assume the task was created on September 10 in your system's time zone.

## Quick start

**Requirements:** Codex Desktop with plugin hook support, Node.js available as `node` on PATH, and a POSIX shell on macOS or Linux.

Install from GitHub:

```bash
codex plugin marketplace add yangchuansheng/codex-structured-titles --ref main
codex plugin add codex-structured-titles@yangchuansheng
```

<details>
<summary>Install from a local checkout</summary>

Run from the repository root:

```bash
codex plugin marketplace add .
codex plugin add codex-structured-titles@yangchuansheng
```

</details>

Then:

1. Open `/hooks` in Codex and **review and trust** the codex-structured-titles startup hook.
2. Create a **new task** and describe the work, such as "Add email sign-in."
3. Check the sidebar for a structured title after your request is processed.

Naming runs automatically. A greeting such as "Hello" leaves the title pending until you make a specific request. Review updated hook definitions when Codex prompts you.

## Title rules

| Part | Rule |
| --- | --- |
| `MMDD` | The task's creation date in the system time zone captured at task startup, with leading zeros. |
| `Type` | One of eight categories, translated into the request's language. |
| `Topic` | A short description of the work, with the project name omitted. |

The categories are **Feature, Design, Fix, Optimization, Release, Exploration, Documentation, and Research**. Both the type and topic follow the language and script of your first substantive request. For mixed-language requests, your main instructions determine the language; code, quoted documents, and tool output serve as reference material.

The hook reads the system's default time zone through Node.js. An explicit `TZ` environment variable overrides that default. Date conversion uses the zone's offset at the task's creation time, including daylight saving time. Retries retain the time zone captured at startup.

Once naming succeeds, later messages, language changes, and system time zone changes preserve the title. Existing three-part titles count as completed in any language. Manually assigned titles in other formats remain eligible for automatic naming. Failed reads or updates are retried on the next substantive request, using the original request's language and topic.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Title stays unchanged | Trust the hook in `/hooks`, start a new task, and make a specific request. Existing structured titles are already considered complete. |
| Hook reports that `node` is unavailable | Make Node.js available on the PATH used by the Codex hook process. |
| Previous `auto-title` plugin is installed | Install and trust `codex-structured-titles`, then run `codex plugin remove auto-title@longnv-tools` before creating a new task. |
| Duplicate naming attempts | Remove the old `auto-title.js` registration from `~/.codex/hooks.json` or `~/.codex/config.toml`, preserving other hooks. Codex combines hooks from multiple sources. |

The plugin targets root tasks in Codex Desktop. It uses the Desktop `read_thread` and `set_thread_title` tools; when either is unavailable, the policy instructs the agent to skip naming silently.

## Development

The [startup hook](plugins/codex-structured-titles/hooks/hooks.json) runs a small [Node.js script](plugins/codex-structured-titles/scripts/codex-structured-titles.js) using only the standard library. The script supplies a naming policy to the current Desktop model, which reads and updates the title. Naming once and restricting execution to the root task depend on the model following that policy.

Run the self-test from the repository root:

```bash
node plugins/codex-structured-titles/scripts/codex-structured-titles.js --self-test
```

Successful runs print `ok`. The checks cover event filtering, invalid session identifiers, multilingual title recognition, title structure, and policy output across time zones. Verify actual model behavior in a new Desktop task with a trusted hook.

For bug reports, include your Codex version, operating system, and steps to reproduce. For code changes, run the self-test and describe the behavior you verified.

References: [Glossary](CONTEXT.md) · [Codex Hooks](https://learn.chatgpt.com/docs/hooks) · [Build plugins](https://learn.chatgpt.com/docs/build-plugins).
