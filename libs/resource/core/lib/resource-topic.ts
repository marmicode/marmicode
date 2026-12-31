export type ResourceTopic =
  | 'ai'
  | 'angular'
  | 'architecture'
  | 'nx'
  | 'practices'
  | 'reactivity'
  | 'testing';

/**
 * By alphabetical order of labels: the topic filter and the tags on each row use this order.
 */
export const RESOURCE_TOPICS: Array<{
  value: ResourceTopic;
  label: string;
  /**
   * Other words that the library's search finds this topic with. They are never displayed.
   */
  keywords?: string[];
}> = [
  { value: 'ai', label: 'AI' },
  { value: 'angular', label: 'Angular' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'nx', label: 'Nx' },
  { value: 'reactivity', label: 'Reactivity', keywords: ['RxJS', 'Signals'] },
  { value: 'practices', label: 'Team practices' },
  { value: 'testing', label: 'Testing' },
];

export function isResourceTopic(value: unknown): value is ResourceTopic {
  return RESOURCE_TOPICS.some((topic) => topic.value === value);
}
