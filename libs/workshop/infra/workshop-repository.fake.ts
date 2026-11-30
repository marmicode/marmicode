import { Injectable } from '@angular/core';
import { Public } from '@marmicode/shared/utils';
import { IsoDate, Session, Workshop } from '@marmicode/workshop/core';
import { WorkshopRepository } from './workshop-repository';

@Injectable()
export class WorkshopRepositoryFake implements Public<WorkshopRepository> {
  private _workshops: Workshop[] = [];

  configure({ workshops }: { workshops: Workshop[] }) {
    this._workshops = workshops;
  }

  findWorkshop(id: string): Workshop | undefined {
    return this._workshops.find((workshop) => workshop.id === id);
  }

  getWorkshops(): Workshop[] {
    return this._workshops;
  }
}

export function provideWorkshopRepositoryFake() {
  return [
    WorkshopRepositoryFake,
    { provide: WorkshopRepository, useExisting: WorkshopRepositoryFake },
  ];
}

export function createFakeWorkshop({
  id,
  ...overrides
}: Partial<Workshop> & Pick<Workshop, 'id'>): Workshop {
  return {
    id,
    title: `Workshop ${id}`,
    shortTitle: `Workshop ${id}`,
    location: 'online',
    language: 'en',
    type: 'full',
    duration: 2,
    description: '',
    subheading: '',
    pictureAltText: '',
    pictureUri: `/${id}.webp`,
    thumbnailUri: `/${id}-thumbnail.webp`,
    shareImageUri: `/${id}.og.jpg`,
    shareSubtitle: '',
    customSessionRequestUrl: 'https://example.com/custom-session',
    offer: { type: 'regular', price: 1000 },
    requiredSkills: [],
    benefits: [],
    agenda: { sections: [] },
    faqs: [],
    sessions: [],
    ...overrides,
  };
}

export function createFakeSession({
  startDate,
  ...overrides
}: Partial<Session> & { startDate: IsoDate }): Session {
  return {
    startDate,
    startTime: '09:30',
    endTime: '18:00',
    timezone: 'CET',
    url: `https://luma.com/${startDate}`,
    ...overrides,
  };
}
