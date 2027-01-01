# Security and privacy

What the app protects today, and how. What comes with Gmail is in the [plan](PLAN.md), section 5. The standard followed is OWASP MASVS.

## What leaves the phone

Only the chat, and only after the person agreed on the screen "Before we talk".

| What | Where it goes | How long it is kept there |
| --- | --- | --- |
| The conversation of the day, at most the last 40 messages and 12,000 characters | The server, then an AI at Cloudflare | The server keeps nothing of it. Cloudflare states that it does not keep requests after the answer, and does not train models with them |
| The date of the day | The same | The same |
| A new random number for each request | The server | In its database, to refuse the same request twice |
| The access code | The server | Only its hash |

Tasks, plans, notes and the history of changes never leave the phone. Cloudflare sees the internet address of the phone, as any server does.

## The access code

The server answers only the phone that has the code. It is 128 random bits, written as 32 letters and digits, so nobody can guess it.

- **On the phone** it is in the system's secure storage, through `expo-secure-store`: encrypted with a key that stays in the Android Keystore. It is never in the database, in the log or in the repository.
- **On the server** there is only its SHA-256 hash.
- **In the browser preview** it is in memory, and gone when the page is reloaded, because a browser has no safe place for it.
- **A lost phone**: `npm run new-code` in `server/` makes a new code. The old one stops working within seconds, and the app asks for the new one.

The app holds no other secret. The address of the server is public and opens nothing by itself.

## What is checked, and where

| Threat | Protection | Where |
| --- | --- | --- |
| A stranger uses the server | The code, before anything else, for every address | Server |
| Somebody with the code uses more than the free allowance | The most each answer can cost is added up, and stops at 10,000 units a day | Server |
| A request with another shape, or too large | Zod, and a limit of 64 KB | Server |
| A web page in a browser calls the server | Only the preview at `http://localhost:8081` may read its answers. It still needs the code | Server |
| The answer has another shape | Read with Zod. What does not fit is an answer that was lost | App |
| An answer that never ends, or a silent server | 30 seconds in all on the server, 20 seconds of silence on the phone | Both |
| The AI gives an order | It cannot: the app only shows its words. It has no way to act | App |
| The words of the chat in a log | The app and the server write the kind of an error, never its message | Both |
| SQL injection | Values are always given apart from the SQL | Both |
| Old conversations stay for ever | Erased after 30 days, each time the app starts | App |
| A backup copied from the cloud | Android's backup is off | App |

The chat itself is in the app's private folder, under the phone's own encryption, like the notes. The database gets a password of its own before Gmail arrives.

## Report a problem

Please open an issue that only asks for a private contact, without the details of the problem.
