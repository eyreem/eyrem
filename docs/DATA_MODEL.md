# Data model

Everything is in one SQLite file on the phone, `eyrem.db`, and Android's backup is off. Only the chat is ever sent, as [SECURITY.md](SECURITY.md) says. The file is protected by the phone's own encryption and by the app's private folder. It has no password of its own.

The tables are created in [migrations.ts](../src/db/migrations.ts). This page says why they look like that.

## Tables

**`tasks`**: one line for each task.

| Column | Meaning |
| --- | --- |
| `id` | 128 random bits. Two phones could never choose the same one, so sharing stays possible later |
| `title` | 1 to 200 characters |
| `due_date` | A day on the calendar, `2027-01-04`, or nothing. It has no hour and no time zone, so it does not move when the phone travels |
| `due_time` | The hour to ring, `09:05`, or nothing. Only with a day. It is read on the clock of the phone, so 9:05 stays 9:05 in another country |
| `plan_id` | The plan it belongs to, or nothing |
| `part` | The name of its part in the plan, 1 to 60 characters, or nothing. Only with a plan |
| `created_at`, `completed_at`, `deleted_at` | Moments, in UTC. A task is done when `completed_at` is set, and removed when `deleted_at` is set. There is no separate state, so nothing can disagree |

**`plans`**: one line for each plan, with its `id`, its `title` of 1 to 60 characters, `created_at` and `deleted_at`.

- How far a plan is gets counted from its tasks each time. It is not saved, so it cannot be wrong. A plan is finished when all its tasks are, and open again when one is added.
- A part is only a name that tasks share. It has no table, so it appears with its first task and is gone with its last one.
- Removing a plan does not touch its tasks. They still hold its `id`, and the app reads them as tasks without a plan. So Undo finds them all in their place.

**`notes`**: one line for each note.

| Column | Meaning |
| --- | --- |
| `id` | As for a task |
| `text` | All the words, 1 to 20,000 characters. The title is the first line. It is not saved apart, so the two cannot disagree |
| `pinned` | 1 when it hangs at the top, 0 otherwise |
| `created_at`, `updated_at`, `deleted_at` | Moments, in UTC. `updated_at` is the last time the words changed. Hanging a note does not count, so it keeps its place in the list |

**`activity`**: one line for each change, in order.

| Column | Meaning |
| --- | --- |
| `at`, `action`, `item_id` | When, what (`task.added`, `task.changed`, `task.done`, `task.reopened`, `task.removed`, `plan.added`, `plan.renamed`, `plan.removed`, `note.added`, `note.changed`, `note.pinned`, `note.unpinned`, `note.removed`), and on which item |
| `before_json` | The item as it was. Empty when it was just added. This is what Undo puts back |
| `undone_at` | Set while the change is undone |

**`messages`**: one line for each message of the chat.

| Column | Meaning |
| --- | --- |
| `id` | A number that grows, so it also gives the order |
| `day` | The day of the conversation, where the phone is. An answer has the day of its question, even when it arrives after midnight |
| `at` | The moment it was saved, in UTC |
| `role` | `user` for the person, `assistant` for Eyrem |
| `text` | The words |
| `ended` | How an answer ended: `done`, `cut` at the longest length, or `stopped` by the person. Nothing for the person's own messages |

- A conversation has no table: it is all the messages of a day. The AI reads only the ones of today.
- A message of the person is saved before it is sent, and an answer once it has ended. So a conversation that ends with the person is one that waits for its answer: there is no other mark for it.
- Words that were lost on the way are not saved. They stay on the page until the next question.
- A message is not a change, so it is not in `activity` and has no Undo.

The history on the Activity screen is the table `activity`, read again after each change. The name of an item is the one it has now: it is not saved in the line.

The database itself refuses an empty title or note, one that is too long, a day or an hour that does not exist, an hour without a day, a part without a plan, a plan that does not exist, an empty message, and an answer without an end, even if the app forgets to check.

## Rules

- **Saved together.** A change and its line in `activity` are one transaction. If the phone stops in the middle, neither is saved.
- **One at a time.** All the code goes through `inTransaction` in [database.ts](../src/db/database.ts), which makes each work wait for the one before.
- **Undo** works on the last change of an item, then on the one before, and so on. If the same item changed again since, it is refused. The line stays, marked as undone.
- **Redo** takes back the last Undo, until the next change. The item as it was before Undo is only kept in memory for that, so it is gone when the app closes.
- **Writing a note** saves it many times, but it is one line in `activity` from the moment the note is opened. So Undo goes back to before the writing, and not one pause back. Hanging the note ends that change, and the next words start another one.
- **Erasing.** A change is kept 30 days, then its line is erased, because it holds old words that the person believes are gone. The item stays. A removed task is also kept 30 days, then erased for good with all its lines. A removed note too. A removed plan too: its tasks stay, and the name of their part is erased with it. A day of chat is kept 30 days too. This is done each time the app starts.
- **Migrations** only go forward. One that was published is never edited: a change is a new step at the end. An app older than its database refuses to open it, so it cannot damage it.

## Reminders

There is no table for them. A reminder is the day and the hour of an open task, and its notification carries the `id` of the task. [notifications.ts](../src/features/tasks/notifications.ts) compares the tasks with the notifications waiting in the phone, and corrects the phone:

- after each change of a task,
- when the app starts, and each time the person comes back to it. This repairs what a crash or another time zone left behind.

The phone keeps the 50 nearest ones. The others are added on a later opening.

## Not there yet

The author of a change, which comes when the chat can act, and the tables for Gmail. The [plan](PLAN.md) describes them.
