const WORKSHOP_LIST_PATH = 'trainings';
const WORKSHOPS_PATH = 'workshops';
const WORKSHOP_DETAIL_RELATIVE_PATH = ':workshopId';

export const workshopRouterHelper = {
  WORKSHOP_DETAIL_RELATIVE_PATH,
  WORKSHOP_DETAIL_PATH: `${WORKSHOPS_PATH}/${WORKSHOP_DETAIL_RELATIVE_PATH}`,
  WORKSHOP_LIST_PATH,
  WORKSHOPS_PATH,

  detail(workshopId: string) {
    return ['/', this.WORKSHOPS_PATH, encodeURIComponent(workshopId)];
  },
  detailUrl(workshopId: string) {
    return `/${this.detail(workshopId).slice(1).join('/')}`;
  },
  list() {
    return ['/', this.WORKSHOP_LIST_PATH];
  },
  listUrl() {
    return `/${this.WORKSHOP_LIST_PATH}`;
  },
};
