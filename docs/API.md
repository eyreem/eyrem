# The server

Two addresses, for one phone. It keeps no word of the conversations. The shapes are written once, in [src/contract](../src/contract/chat.ts), and both the app and the server use them.

Every request needs the access token, which the app calls the code, even to an address that does not exist:

```
Authorization: Bearer <32 letters and digits>
```

A browser lets a page read these answers only when the server agrees. It agrees for `http://localhost:8081`, the preview of the app. A phone does not ask.

## `GET /health`

Answers `{ "ok": true }`. The app uses it to check a token without spending anything.

## `POST /chat`

```json
{
  "id": "0b0f6f0e-2f0c-4d3e-9a51-0c5a7f4a9d10",
  "day": "2027-01-04",
  "time": "14:20",
  "messages": [
    { "role": "user", "text": "sbah lkhir" },
    { "role": "assistant", "text": "Sbah nnour!" },
    { "role": "user", "text": "chno hiya API?" }
  ]
}
```

- `id` is new for each request. The same one sent twice is answered once.
- `day` is today where the phone is. The server is in another time zone.
- `time` is the hour there. Only a phone that can act sends it: the AI then gets its tools. Without it, Eyrem only talks.
- `messages` is the whole conversation, because the AI has no memory. It ends with the person, or with what the phone just did. At most 40 messages and 12,000 characters together.

The answer is the AI's own, sent untouched while it is being written, as `text/event-stream`. Each line that starts with `data: {` holds a few letters:

```
data: {"choices":[{"delta":{"content":" b7al serveur"},"finish_reason":null}], ...}
```

The app reads it with [answer.ts](../src/contract/answer.ts), which also says how it ended:

| End | Meaning |
| --- | --- |
| `done` | The answer is whole |
| `cut` | It reached the longest length, 600 tokens, about 1,500 letters |
| none | It was lost: the AI broke, took more than 30 seconds, or the network failed |

Closing the connection stops the AI.

## When Eyrem acts

The server changes nothing. It gives the AI a list of tools, in [tools.ts](../server/src/tools.ts): `list_tasks`, `add_task`, `change_task`, `finish_task`, `remove_task` and `add_note`. The AI answers with a request in place of words, and `asks()` in [answer.ts](../src/contract/answer.ts) gives it once it is whole:

```json
{ "id": "chatcmpl-tool-bcfe693b25d80abb", "tool": "add_task", "input": "{\"title\": \"n3eyet l Omar\"}" }
```

`input` is what the AI wrote, so the phone must check it before it does anything. Then the phone asks again, with a new `id`, and the same conversation plus what it did:

```json
{
  "role": "assistant",
  "text": "",
  "actions": [
    {
      "id": "chatcmpl-tool-bcfe693b25d80abb",
      "tool": "add_task",
      "input": "{\"title\": \"n3eyet l Omar\"}",
      "result": "{\"added\": {\"title\": \"n3eyet l Omar\"}}"
    }
  ]
}
```

The AI reads `result`, and says it in words or asks for something more. What was done stays in the conversation for the rest of the day. Without it, the AI believes that saying "added" is enough: it did so three times out of three.

Now and then the AI writes a request as plain words, and nothing was asked. Reading such an answer fails, like an answer that was lost.

## When there is no answer

The body is `{ "error": "..." }`.

| Error | Status | Meaning |
| --- | --- | --- |
| `invalid` | 400 | The request does not have the shape above, or is over 64 KB |
| `unauthorized` | 401 | The token is missing or wrong |
| `repeated` | 409 | This `id` was already used |
| `used_up` | 429 | This answer does not fit in the free units left today, 10,000 in all. They start again at 00:00 UTC |
| `unavailable` | 503 | The AI or the database does not answer. It can be tried again, with a new `id` |

A request counts for the day as soon as it is accepted, even when the AI then fails. It counts for the most it can cost, from its length and the longest answer: from about 25 units for a short conversation to 90 for the longest, tools included. The real cost is known only at the end of the answer, and reading it there takes more work than the free plan gives.

## What is kept

- In the database: the `id` of each request, its day and the units it counted for.
- In the log: whether the answer started or why it did not, how long the AI took to start, and the kind of error. Never a word, the token, or the full message of an error, which could repeat the conversation. Cloudflare's own log of addresses and headers is off.
