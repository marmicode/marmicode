const TRAINING_LIST_PATH = 'trainings';

export const trainingRouterHelper = {
  TRAINING_LIST_PATH,

  list() {
    return ['/', this.TRAINING_LIST_PATH];
  },
  listUrl() {
    return `/${this.TRAINING_LIST_PATH}`;
  },
};
