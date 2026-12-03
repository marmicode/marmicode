export type ResourceTopic =
  | 'testing'
  | 'angular'
  | 'signals'
  | 'rxjs'
  | 'architecture'
  | 'practices';

/**
 * In display order: the topic filter and the tags on each row use it.
 */
export const RESOURCE_TOPICS: Array<{ value: ResourceTopic; label: string }> = [
  { value: 'testing', label: 'Testing' },
  { value: 'angular', label: 'Angular' },
  { value: 'signals', label: 'Signals' },
  { value: 'rxjs', label: 'RxJS' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'practices', label: 'Team practices' },
];
