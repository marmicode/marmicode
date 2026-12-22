export type ResourceTopic =
  | 'testing'
  | 'ai'
  | 'angular'
  | 'reactivity'
  | 'nx'
  | 'architecture'
  | 'practices';

/**
 * In display order: the topic filter and the tags on each row use it.
 */
export const RESOURCE_TOPICS: Array<{ value: ResourceTopic; label: string }> = [
  { value: 'testing', label: 'Testing' },
  { value: 'ai', label: 'AI' },
  { value: 'angular', label: 'Angular' },
  { value: 'reactivity', label: 'Reactivity' },
  { value: 'nx', label: 'Nx' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'practices', label: 'Team practices' },
];
