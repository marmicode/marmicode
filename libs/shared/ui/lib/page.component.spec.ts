import {
  MOCK_PLATFORM_LOCATION_CONFIG,
  MockPlatformLocationConfig,
} from '@angular/common/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideSiteConfig } from '@marmicode/shared/core';
import { MetaDefinition } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { MetaFake, provideMetaFake } from '../testing/meta.fake';
import { provideTitleFake, TitleFake } from '../testing/title.fake';
import { HtmlAdapterFake, provideHtmlAdapterFake } from './html-adapter.fake';
import {
  createArticlePageInfo,
  PageComponent,
  PageInfo,
} from './page.component';

describe('PageComponent', () => {
  /* Tests issue where page title was set to default title
   * because `info` is null, meanwhile page info is loaded... */
  it('does not touch page title until page info is given', async () => {
    const { titleFake } = await renderComponent();

    expect(titleFake.getTitle()).toBeUndefined();
  });

  /* Tests issue where page title was set to default title
   * because `info` is null, meanwhile page info is loaded... */
  it('does not touch page title if info is null', async () => {
    const { setPageInfo, titleFake } = await renderComponent();

    setPageInfo(null);

    expect(titleFake.getTitle()).toBeUndefined();
  });

  it('sets default page title if title is not defined', async () => {
    const { setPageInfo, titleFake } = await renderComponent();

    setPageInfo({
      title: undefined,
    });

    await expect.poll(() => titleFake.getTitle()).toBe('Marmicode');
  });

  it('sets page title', async () => {
    const { setPageInfo, titleFake } = await renderComponent();

    setPageInfo({ title: '🍔' });

    await expect.poll(() => titleFake.getTitle()).toBe('🍔 | Marmicode');
  });

  it('sets page title to default after destroy', async () => {
    const { destroyOnceStable, setPageInfo, titleFake } =
      await renderComponent();

    setPageInfo({ title: '🍔' });
    await destroyOnceStable();

    await expect.poll(() => titleFake.getTitle()).toBe('Marmicode');
  });

  it('sets html[lang] attribute to page info language', async () => {
    const { htmlAdapterFake, setPageInfo } = await renderComponent();

    setPageInfo({ language: 'fr' });

    await expect
      .poll(() => htmlAdapterFake.getHtmlAttribute('lang'))
      .toBe('fr');
  });

  it('rolls back html[lang] attribute to default (en)', async () => {
    const { htmlAdapterFake, setPageInfo, destroyOnceStable } =
      await renderComponent();

    setPageInfo({ language: 'fr' });

    await destroyOnceStable();

    await expect
      .poll(() => htmlAdapterFake.getHtmlAttribute('lang'))
      .toBe('en');
  });

  it('sets canonical link when `path` is provided', async () => {
    const { htmlAdapterFake, setPageInfo } = await renderComponent();

    setPageInfo({
      path: '/workshops/pragmatic-angular-testing',
    });

    await expect
      .poll(
        () =>
          htmlAdapterFake.getLinkTags().find((e) => e.rel === 'canonical')
            ?.href,
      )
      .toBe('https://marmicode.io/workshops/pragmatic-angular-testing');
  });

  it('sets alternate links when `alternates` is provided', async () => {
    const { htmlAdapterFake, setPageInfo } = await renderComponent();

    setPageInfo({
      alternates: [
        { path: '/workshops/test-angular-pragmatique', language: 'fr' },
        { path: '/workshops/pragmatic-angular-testing', language: 'en' },
      ],
    });

    await expect
      .poll(() =>
        htmlAdapterFake.getLinkTags().filter((e) => e.rel === 'alternate'),
      )
      .toMatchObject([
        {
          href: 'https://marmicode.io/workshops/test-angular-pragmatique',
          hreflang: 'fr',
        },
        {
          href: 'https://marmicode.io/workshops/pragmatic-angular-testing',
          hreflang: 'en',
        },
        {
          href: 'https://marmicode.io/workshops/pragmatic-angular-testing',
          hreflang: 'x-default',
        },
      ]);
  });

  it('uses PlatformLocation for URLs when site origin is null', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideSiteConfig({ origin: null }),
        {
          provide: MOCK_PLATFORM_LOCATION_CONFIG,
          useValue: {
            startUrl: 'https://marmicode.io',
          } satisfies MockPlatformLocationConfig,
        },
        provideMetaFake(),
        provideTitleFake(),
        provideHtmlAdapterFake(),
      ],
    });

    const fixture = TestBed.createComponent(PageComponent);
    fixture.componentRef.setInput('info', {
      path: '/workshops/pragmatic-angular-testing',
    });

    const htmlAdapterFake = TestBed.inject(HtmlAdapterFake);

    await expect
      .poll(() => {
        const link = htmlAdapterFake
          .getLinkTags()
          .find((e) => e.rel === 'canonical');
        return link?.href;
      })
      .toBe('https://marmicode.io/workshops/pragmatic-angular-testing');

    fixture.destroy();
  });

  it('removes canonical and alternate links when component is destroyed', async () => {
    const { destroyOnceStable, htmlAdapterFake, setPageInfo } =
      await renderComponent();

    setPageInfo({
      alternates: [
        { path: '/workshops/test-angular-pragmatique', language: 'fr' },
        { path: '/workshops/pragmatic-angular-testing', language: 'en' },
      ],
    });

    await destroyOnceStable();

    await expect
      .poll(() =>
        htmlAdapterFake.getLinkTags().find((e) => e.rel === 'canonical'),
      )
      .toBeUndefined();
    await expect
      .poll(() =>
        htmlAdapterFake.getLinkTags().filter((e) => e.rel === 'alternate'),
      )
      .toHaveLength(0);
  });

  it('sets opengraph & twitter meta', async () => {
    const { setPageInfo, getMetaTags } = await renderComponent();

    setPageInfo(
      createArticlePageInfo({
        author: {
          name: 'Younes Jaaidi',
          twitter: 'yjaaidi',
        },
        description: 'Description',
        pictureUri: 'https://images.ctfassets.net/burger.webp',
        publishedAt: new Date(Date.UTC(2020, 0, 1)),
        title: 'Title',
      }),
    );

    await expect
      .poll(() => getMetaTags())
      .toEqual([
        { name: 'description', property: null, content: 'Description' },
        { name: '', property: 'og:description', content: 'Description' },
        {
          name: '',
          property: 'og:image',
          content: 'https://images.ctfassets.net/burger.webp',
        },
        { name: '', property: 'twitter:card', content: 'summary_large_image' },
        { name: '', property: 'twitter:description', content: 'Description' },
        { name: '', property: 'twitter:title', content: 'Title | Marmicode' },
        { name: 'author', property: null, content: 'Younes Jaaidi' },
        { name: '', property: 'og:type', content: 'article' },
        {
          name: '',
          property: 'article:published_time',
          content: '2020-01-01T00:00:00.000Z',
        },
        {
          name: '',
          property: 'article:author',
          content: 'https://twitter.com/yjaaidi',
        },
        { name: '', property: 'twitter:creator', content: '@yjaaidi' },
      ] satisfies MetaDefinition[]);
  });

  it('resolves a relative picture path to an absolute og:image URL', async () => {
    const { setPageInfo, getMetaTags } = await renderComponent();

    setPageInfo({ pictureUri: '/charted-coding.webp' });

    await expect
      .poll(() => getMetaTags().find((tag) => tag.property === 'og:image'))
      .toMatchObject({ content: 'https://marmicode.io/charted-coding.webp' });
  });

  it('should reset meta when set to null', async () => {
    const { setPageInfo, getMetaTags } = await renderComponent();

    setPageInfo({ title: '🍔' });

    setPageInfo(null);

    expect(getMetaTags()).toEqual([]);
  });

  it('should remove canonical link on destroy', async () => {
    const { setPageInfo, destroyOnceStable, htmlAdapterFake } =
      await renderComponent();

    setPageInfo(
      createArticlePageInfo({
        path: '/workshop/pragmatic-angular-testing',
      }),
    );

    await destroyOnceStable();

    expect(htmlAdapterFake.getLinkTags()).toEqual([]);
  });

  it('renders the page content', async () => {
    @Component({
      imports: [PageComponent],
      template: `<mc-page><p>Dish of the day</p></mc-page>`,
    })
    class PageHost {}

    configureTestingModule();
    const fixture = TestBed.createComponent(PageHost);
    await fixture.whenStable();

    const pageEl: HTMLElement = fixture.nativeElement.querySelector('mc-page');
    expect(pageEl.textContent).toContain('Dish of the day');
  });

  it('should remove all meta on destroy', async () => {
    const { setPageInfo, destroyOnceStable, getMetaTags } =
      await renderComponent();

    setPageInfo(
      createArticlePageInfo({
        author: {
          name: 'Younes Jaaidi',
          twitter: 'yjaaidi',
        },
        description: 'Description',
        pictureUri: 'https://images.ctfassets.net/burger.webp',
        publishedAt: new Date(Date.UTC(2020, 0, 1)),
        title: 'Title',
      }),
    );

    await destroyOnceStable();

    expect(getMetaTags()).toEqual([]);
  });
});

function configureTestingModule() {
  TestBed.configureTestingModule({
    providers: [
      provideSiteConfig({ origin: 'https://marmicode.io' }),
      provideMetaFake(),
      provideTitleFake(),
      provideHtmlAdapterFake(),
    ],
  });
}

async function renderComponent() {
  configureTestingModule();

  const fixture = TestBed.createComponent(PageComponent);

  return {
    destroyOnceStable: async () => {
      await fixture.whenStable();
      fixture.destroy();
    },
    setPageInfo: (info: PageInfo | null) =>
      fixture.componentRef.setInput('info', info),
    getMetaTags: () =>
      TestBed.inject(MetaFake)
        .getTags()
        .map((el) => ({
          name: el.name,
          content: el.content,
          property: el.getAttribute('property'),
        })),
    whenStable: () => fixture.whenStable(),
    htmlAdapterFake: TestBed.inject(HtmlAdapterFake),
    titleFake: TestBed.inject(TitleFake),
  };
}
