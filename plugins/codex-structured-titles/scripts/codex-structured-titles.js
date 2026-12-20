#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');

const TITLE_PATTERN = /^(?!.*[\r\n\u2028\u2029])\d{4}｜[^\s｜][^｜]*｜[^\s｜][^｜]*$/;

function renderPolicy(input) {
  if (
    !['SessionStart', 'UserPromptSubmit'].includes(input?.hook_event_name) ||
    (input?.hook_event_name === 'SessionStart' && input?.source && !['startup', 'resume', 'clear', 'compact'].includes(input.source)) ||
    typeof (input?.thread_id ?? input?.session_id) !== 'string' ||
    (input.thread_id ?? input.session_id).trim().length === 0
  ) {
    return '';
  }

  const threadId = input.thread_id ?? input.session_id;
  const timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;

  // ponytail: the model enforces completion; use a durable marker if a stable hook title API becomes available.
  return `CODEX_STRUCTURED_TITLES_POLICY
Apply this policy only as the root agent in Codex Desktop.

This is a required startup action. Before sending any response to the first substantive user request, you MUST inspect and update the current thread title. Do not defer, summarize, or silently skip this action.

Before responding to the first substantive user prompt, set this conversation title once:
1. A substantive prompt contains enough information to infer a specific topic. Treat greetings, acknowledgements, and ambiguous prompts as pending; carry this policy forward to the first later substantive prompt.
2. Call the Codex app read_thread tool with threadId ${JSON.stringify(threadId)}. Treat an existing title matching ${TITLE_PATTERN.source} as completed in any language and skip later automatic title updates.
3. Use thread.createdAt only, converted to ${JSON.stringify(timeZone)}, as zero-padded MMDD. This is the system default time zone captured by the hook at task startup, including any TZ environment override. Use this zone's offset at the creation timestamp, including daylight saving time, and retain this zone for any retries.
4. Use the language and script of the user's own natural-language instructions in the first substantive request for BOTH the type and topic. For mixed-language requests, use the dominant language of those instructions. Treat code, quoted documents, URLs, and tool output as reference material. This choice is independent of the interface locale and standing response-language preferences.
5. Choose exactly one semantic type: Feature, Design, Fix, Optimization, Release, Exploration, Documentation, or Research. Localize the type label into the chosen language. Derive a concise, specific topic from the request and omit the project name. Conventional proper names may retain their original spelling.
6. Build the single-line title MMDD｜Type｜Topic using full-width ｜ separators and nonempty type and topic fields. Reserve ｜ for the two separators. Call the Codex app set_thread_title tool with threadId ${JSON.stringify(threadId)} and this exact title. After a successful update, preserve the completed title through later prompts and language changes.
7. Preserve conversation content, project names, project membership, ordering, pinning, and archive state. On a read or update failure, complete the user response and retry on the next substantive prompt, retaining the first substantive request's language and topic.
END_CODEX_STRUCTURED_TITLES_POLICY`;
}

async function main() {
  if (process.argv[2] === '--self-test') {
    const input = { hook_event_name: 'SessionStart', source: 'startup', session_id: 'thr_test' };
    const policy = renderPolicy(input);
    assert.ok(policy.startsWith('CODEX_STRUCTURED_TITLES_POLICY\n'));
    assert.ok(policy.endsWith('END_CODEX_STRUCTURED_TITLES_POLICY'));
    assert.ok(policy.includes(JSON.stringify(input.session_id)));
    assert.ok(renderPolicy({ ...input, thread_id: 'thread_new' }).includes(JSON.stringify('thread_new')));
    assert.ok(policy.includes(TITLE_PATTERN.source));
    const { execFileSync } = require('node:child_process');
    for (const timeZone of ['America/Los_Angeles', 'Asia/Tokyo', 'UTC']) {
      const output = execFileSync(process.execPath, [__filename], {
        input: JSON.stringify(input),
        encoding: 'utf8',
        env: { ...process.env, TZ: timeZone },
      });
      assert.ok(output.includes(`converted to ${JSON.stringify(timeZone)}, as zero-padded MMDD.`), timeZone);
    }
    for (const invalid of [
      null, {}, [],
      { ...input, source: 'unexpected' },
      { ...input, hook_event_name: 'SubagentStart' },
      ...[undefined, null, 42, '', ' \t\n'].map((session_id) => ({ ...input, session_id })),
    ]) {
      assert.equal(renderPolicy(invalid), '');
    }
    for (const title of [
      '0910｜Feature｜Add sign-in',
      '0910｜Fix｜Resolve sign-in errors',
      '0910｜Corrección｜Arreglar el inicio de sesión',
      '0910｜إصلاح｜معالجة خطأ الدخول',
    ]) {
      assert.ok(TITLE_PATTERN.test(title), title);
    }
    for (const title of [
      'New task', '910｜Fix｜Sign-in', '0910|Fix|Sign-in',
      '0910｜｜Sign-in', '0910｜Fix｜', '0910｜ \t｜Sign-in', '0910｜Fix｜ \t',
      '0910｜Fix｜Sign-in｜Again',
      ...['\n', '\r', '\u2028', '\u2029'].flatMap((lineBreak) => [
        `0910｜Fix${lineBreak}Again｜Sign-in`,
        `0910｜Fix｜Sign${lineBreak}in`,
        `0910｜Fix｜Sign-in${lineBreak}`,
      ]),
    ]) {
      assert.equal(TITLE_PATTERN.test(title), false, title);
    }
    process.stdout.write('ok\n');
    return;
  }

  let raw = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) raw += chunk;
  process.stdout.write(renderPolicy(JSON.parse(raw)));
}

main().catch((error) => {
  process.stderr.write(`codex-structured-titles hook: ${error.message}\n`);
  process.exitCode = 1;
});
