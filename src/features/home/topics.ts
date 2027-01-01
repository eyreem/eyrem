import type { PoseName } from '@/robot/poses';

type Topic = {
  name: string;
  /** What a screen reader adds to the name. Also written in the list of the home. */
  blurb: string;
  /** On the topic's own screen. */
  intro: string;
  /** What Eyrem does on that screen. */
  pose: PoseName;
};

export type TopicId = 'gmail' | 'messages' | 'notes' | 'tasks';

export const TOPICS: Record<TopicId, Topic> = {
  gmail: {
    name: 'Gmail',
    blurb: 'Read & draft email',
    intro: 'Read, catch up, and draft replies.',
    pose: 'waiting',
  },
  messages: {
    name: 'Messages',
    blurb: 'Catch up & reply',
    intro: 'The people waiting for your answer.',
    pose: 'waiting',
  },
  notes: {
    name: 'Notes',
    blurb: 'Save quick ideas',
    intro: 'A home for ideas worth keeping.',
    pose: 'notebook',
  },
  tasks: {
    name: 'Tasks',
    blurb: 'Plan what’s next',
    intro: 'A short list for everything on your mind.',
    pose: 'clipboard',
  },
};

export const TOPIC_IDS = Object.keys(TOPICS) as TopicId[];

export function isTopicId(value: unknown): value is TopicId {
  return typeof value === 'string' && Object.hasOwn(TOPICS, value);
}
