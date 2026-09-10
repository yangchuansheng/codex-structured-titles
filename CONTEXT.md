# codex-structured-titles

This project defines a consistent vocabulary for Codex task titles in the sidebar.

## Language

**Task**:
A Codex conversation in which a user works toward a goal.

**Structured title**:
A task name consisting of its creation date, task type, and topic, formatted as `MMDD｜Type｜Topic`.

**Substantive request**:
A user request with enough information to identify a specific topic. Greetings, acknowledgements, and ambiguous messages leave the title pending.

**Creation date**:
The month and day of the task's creation time in the system time zone captured by the hook at startup. An explicit `TZ` environment variable overrides the system default. The zone's offset at the creation time applies, including daylight saving time.

**Task type**:
A single category describing the task's main purpose: Feature, Design, Fix, Optimization, Release, Exploration, Documentation, or Research. Its label uses the corresponding term in the title language.

**Topic**:
A concise, specific description derived from the task's actual content.

**Title language**:
The language and script of the user's main instructions in the first substantive request. Both the type and topic use this language; mixed-language requests follow the dominant language of those instructions.

**Completed title**:
A task name that already follows the three-part structure. Later messages and language changes preserve this name.
