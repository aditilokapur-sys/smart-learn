import { SubjectId, TopicDefinition } from '../../../shared/types.js';
import { MATH_TOPICS } from './mathTopics.js';
import { ENGLISH_TOPICS } from './englishTopics.js';
import { GK_TOPICS } from './gkTopics.js';
import { EVS_TOPICS } from './evsTopics.js';

export const ALL_TOPICS: TopicDefinition[] = [
  ...MATH_TOPICS,
  ...ENGLISH_TOPICS,
  ...GK_TOPICS,
  ...EVS_TOPICS,
];

export const SUBJECT_META: Record<
  SubjectId,
  { id: SubjectId; name: string; subtitle: string; color: string; accent: string; illustration: string }
> = {
  maths: {
    id: 'maths',
    name: 'Maths',
    subtitle: 'Numbers, counting, shapes & puzzles',
    color: '#D6ECFA',
    accent: '#2B6CB0',
    illustration: 'add_apples',
  },
  english: {
    id: 'english',
    name: 'English',
    subtitle: 'Letters A–Z, sounds, words & reading',
    color: '#FADADD',
    accent: '#B83280',
    illustration: 'abc_blocks',
  },
  gk: {
    id: 'gk',
    name: 'General Knowledge',
    subtitle: 'Animals, helpers, transport & safety',
    color: '#E6E0F8',
    accent: '#553C9A',
    illustration: 'doctor',
  },
  evs: {
    id: 'evs',
    name: 'Environmental Studies (EVS)',
    subtitle: 'Plants, nature, hygiene & Earth care',
    color: '#D7F5E9',
    accent: '#276749',
    illustration: 'plant_full',
  },
};

export function getTopicById(topicId: string): TopicDefinition | undefined {
  return ALL_TOPICS.find((t) => t.id === topicId);
}

export function getTopicsBySubject(subjectId: SubjectId): TopicDefinition[] {
  return ALL_TOPICS.filter((t) => t.subjectId === subjectId);
}
