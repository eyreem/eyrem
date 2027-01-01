import type { PoseName } from '@/robot/poses';

type Topic = {
  name: string;
  /** What a screen reader adds to the name. Also written in the list, and under the title. */
  blurb: string;
  /** What Eyrem does on the topic's own screen. */
  pose: PoseName;
};

export type TopicId = 'gmail' | 'messages' | 'notes' | 'tasks';

export const TOPICS: Record<TopicId, Topic> = {
  gmail: {
    name: 'Gmail',
    blurb: 'Read & draft email',
    pose: 'waiting',
  },
  messages: {
    name: 'Messages',
    blurb: 'Catch up & reply',
    pose: 'waiting',
  },
  notes: {
    name: 'Notes',
    blurb: 'Save quick ideas',
    pose: 'notebook',
  },
  tasks: {
    name: 'Tasks',
    blurb: 'Plan what’s next',
    pose: 'clipboard',
  },
};

export const TOPIC_IDS = Object.keys(TOPICS) as TopicId[];

export function isTopicId(value: unknown): value is TopicId {
  return typeof value === 'string' && Object.hasOwn(TOPICS, value);
}
