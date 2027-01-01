const DAY = { type: 'string', description: 'The day, YYYY-MM-DD' };
const HOUR = { type: 'string', description: 'The hour, HH:MM on 24 hours. Only with a day' };
const TITLE = { type: 'string', description: 'Short, without the day and the hour' };
const ID = { type: 'string', description: 'The id that list_tasks gave' };

const tool = (
  name: string,
  description: string,
  properties: Record<string, { type: string; description: string }>,
  required: string[] = [],
) => ({
  type: 'function' as const,
  function: {
    name,
    description,
    parameters: { type: 'object', properties, required, additionalProperties: false },
  },
});

/**
 * What the AI can ask the phone to do. The server only passes the question on: the phone checks it,
 * does it or not, and answers.
 */
export const TOOLS = [
  tool('list_tasks', 'All the open tasks, under their day, with their ids', {}),
  tool(
    'add_task',
    'Adds a new task. With a day and an hour, the phone rings',
    { title: TITLE, date: DAY, time: HOUR },
    ['title'],
  ),
  tool(
    'change_task',
    'Moves or renames a task that exists. Give only what changes',
    { id: ID, title: TITLE, date: DAY, time: HOUR },
    ['id'],
  ),
  tool('finish_task', 'Marks a task as done', { id: ID }, ['id']),
  tool('remove_task', 'Removes a task that is not needed any more', { id: ID }, ['id']),
  tool(
    'add_note',
    'Keeps a text that is not something to do: a code, an address, an idea',
    { text: { type: 'string', description: 'The text to keep' } },
    ['text'],
  ),
];
