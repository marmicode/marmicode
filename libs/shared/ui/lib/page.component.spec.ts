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
          name: 'Foo Bar',
          twitter: 'foobar',
        },
        description: 'Description',
        path: '/blog/burger',
        shareImageUri: 'https://images.ctfassets.net/burger.jpg',
        publishedAt: new Date(Date.UTC(2020, 0, 1)),
        title: 'Title',
      }),
    );

    await expect
      .poll(() => getMetaTags())
      .toEqual([
        { name: 'description', property: null, content: 'Description' },
        { name: '', property: 'og:type', content: 'article' },
        { name: '', property: 'og:title', content: 'Title | Marmicode' },
        { name: '', property: 'og:description', content: 'Description' },
        {
          name: '',
          property: 'og:url',
          content: 'https://marmicode.io/blog/burger',
        },
        { name: '', property: 'og:locale', content: 'en_US' },
        {
          name: '',
          property: 'og:image',
          content: 'https://images.ctfassets.net/burger.jpg',
        },
        { name: '', property: 'og:image:width', content: '1200' },
        { name: '', property: 'og:image:height', content: '630' },
        { name: '', property: 'og:image:alt', content: 'Title' },
        {
          name: 'twitter:card',
          property: null,
          content: 'summary_large_image',
        },
        {
          name: 'twitter:title',
          property: null,
          content: 'Title | Marmicode',
        },
        {
          name: 'twitter:description',
          property: null,
          content: 'Description',
        },
        {
          name: 'twitter:image',
          property: null,
          content: 'https://images.ctfassets.net/burger.jpg',
        },
        { name: 'twitter:image:alt', property: null, content: 'Title' },
        { name: 'twitter:creator', property: null, content: '@foobar' },
        { name: 'author', property: null, content: 'Foo Bar' },
        {
          name: '',
          property: 'article:published_time',
          content: '2020-01-01T00:00:00.000Z',
        },
        {
          name: '',
          property: 'article:author',
          content: 'https://twitter.com/foobar',
        },
      ] satisfies MetaDefinition[]);
  });

  it('sets og:type to website for non-article pages', async () => {
    const { setPageInfo, getMetaTag } = await renderComponent();

    setPageInfo({ title: 'Training' });

    await expect
      .poll(() => getMetaTag({ property: 'og:type' }))
      .toBe('website');
  });

  it('sets og:url to the canonical URL', async () => {
    const { setPageInfo, getMetaTag } = await renderComponent();

    setPageInfo({ path: '/workshops/pragmatic-angular-testing' });

    await expect
      .poll(() => getMetaTag({ property: 'og:url' }))
      .toBe('https://marmicode.io/workshops/pragmatic-angular-testing');
  });

  it('does not set og:url when there is no path', async () => {
    const { setPageInfo, getMetaTag } = await renderComponent();

    setPageInfo({ title: 'Oups!' });

    /* Positive counterpart: tags are set. */
    await expect
      .poll(() => getMetaTag({ property: 'og:title' }))
      .toBe('Oups! | Marmicode');
    expect(getMetaTag({ property: 'og:url' })).toBeUndefined();
  });

  it('defaults twitter:creator to @yjaaidi', async () => {
    const { setPageInfo, getMetaTag } = await renderComponent();

    setPageInfo({ title: 'Training' });

    await expect
      .poll(() => getMetaTag({ name: 'twitter:creator' }))
      .toBe('@yjaaidi');
  });

  it('sets og:locale to fr_FR for french pages with alternates', async () => {
    const { setPageInfo, getMetaTags } = await renderComponent();

    setPageInfo({
      language: 'fr',
      alternates: [
        { path: '/workshops/test-angular-pragmatique', language: 'fr' },
        { path: '/workshops/pragmatic-angular-testing', language: 'en' },
      ],
    });

    await expect
      .poll(() =>
        getMetaTags().filter((tag) => tag.property?.startsWith('og:locale')),
      )
      .toEqual([
        { name: '', property: 'og:locale', content: 'fr_FR' },
        { name: '', property: 'og:locale:alternate', content: 'en_US' },
      ]);
  });

  it('uses share image with its size, title as alt, for og & twitter', async () => {
    const { setPageInfo, getImageTags } = await renderComponent();

    setPageInfo({
      title: 'Pragmatic Angular Testing',
      pictureUri: '/pragmatic-angular-testing.webp',
      shareImageUri: '/pragmatic-angular-testing.en.og.jpg',
    });

    await expect
      .poll(() => getImageTags())
      .toEqual({
        'og:image': 'https://marmicode.io/pragmatic-angular-testing.en.og.jpg',
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': 'Pragmatic Angular Testing',
        'twitter:image':
          'https://marmicode.io/pragmatic-angular-testing.en.og.jpg',
        'twitter:image:alt': 'Pragmatic Angular Testing',
      });
  });

  it('falls back to picture, without size, when there is no share image', async () => {
    const { setPageInfo, getImageTags } = await renderComponent();

    setPageInfo({
      title: 'Charted Coding',
      pictureUri: '/charted-coding.webp',
    });

    await expect
      .poll(() => getImageTags())
      .toEqual({
        'og:image': 'https://marmicode.io/charted-coding.webp',
        'og:image:alt': 'Charted Coding',
        'twitter:image': 'https://marmicode.io/charted-coding.webp',
        'twitter:image:alt': 'Charted Coding',
      });
  });

  it('falls back to the default share card when there is no picture', async () => {
    const { setPageInfo, getImageTags } = await renderComponent();

    setPageInfo({ title: 'Library' });

    await expect
      .poll(() => getImageTags())
      .toEqual({
        'og:image': expect.stringMatching(
          /^https:\/\/marmicode\.io\/.*default-share-image\.og\.jpg$/,
        ),
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': 'Marmicode: Trust, baked in.',
        'twitter:image': expect.stringMatching(
          /^https:\/\/marmicode\.io\/.*default-share-image\.og\.jpg$/,
        ),
        'twitter:image:alt': 'Marmicode: Trust, baked in.',
      });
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

  const getMetaTags = () =>
    TestBed.inject(MetaFake)
      .getTags()
      .map((el) => ({
        name: el.name,
        content: el.content,
        property: el.getAttribute('property'),
      }));

  return {
    destroyOnceStable: async () => {
      await fixture.whenStable();
      fixture.destroy();
    },
    setPageInfo: (info: PageInfo | null) =>
      fixture.componentRef.setInput('info', info),
    getMetaTags,
    getMetaTag: ({ name, property }: { name?: string; property?: string }) =>
      getMetaTags().find((tag) =>
        name ? tag.name === name : tag.property === property,
      )?.content,
    /* Image tags by name or property. */
    getImageTags: () =>
      Object.fromEntries(
        getMetaTags()
          .map((tag) => [tag.property || tag.name, tag.content] as const)
          .filter(([key]) => /^(og|twitter):image/.test(key)),
      ),
    whenStable: () => fixture.whenStable(),
    htmlAdapterFake: TestBed.inject(HtmlAdapterFake),
    titleFake: TestBed.inject(TitleFake),
  };
}
