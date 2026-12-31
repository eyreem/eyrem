import type { IconName } from '@/design/Icon';

type Topic = {
  name: string;
  /** On the card. */
  blurb: string;
  /** On the topic's own screen. */
  intro: string;
  icon: IconName;
  tone: 'gold' | 'accent';
};

export type TopicId = 'gmail' | 'messages' | 'notes' | 'tasks';

export const TOPICS: Record<TopicId, Topic> = {
  gmail: {
    name: 'Gmail',
    blurb: 'Read & draft email',
    intro: 'Read, catch up, and draft replies.',
    icon: 'mail',
    tone: 'gold',
  },
  messages: {
    name: 'Messages',
    blurb: 'Catch up & reply',
    intro: 'The people waiting for your answer.',
    icon: 'chat',
    tone: 'accent',
  },
  notes: {
    name: 'Notes',
    blurb: 'Save quick ideas',
    intro: 'A home for ideas worth keeping.',
    icon: 'note',
    tone: 'gold',
  },
  tasks: {
    name: 'Tasks',
    blurb: 'Plan what’s next',
    intro: 'A short list for everything on your mind.',
    icon: 'task',
    tone: 'accent',
  },
};

export const TOPIC_IDS = Object.keys(TOPICS) as TopicId[];

export function isTopicId(value: unknown): value is TopicId {
  return typeof value === 'string' && Object.hasOwn(TOPICS, value);
}
