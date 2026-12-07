import {
  LayoutServicePageState,
  SitecoreProviderReactContext,
  noopLoadImportMap,
  type Page,
} from '@sitecore-content-sdk/nextjs';
import type { Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import { CardList, type CardListCardUIProps } from '@/design-system/organisms/CardList';

const titles = [
  'Know your numbers',
  'Move more every day',
  'Eat a heart-healthy diet',
  'Manage stress',
  'Get enough sleep',
];

const body = 'Lorem ipsum dolor sit amet consectetur. Scelerisque ipsum risus.';

const photo = (
  // eslint-disable-next-line @next/next/no-img-element -- stories render outside Next.js
  <img src="/story-assets/adaptive-color/friends-laughing.jpg" alt="Friends laughing" />
);

const sweater = (
  // eslint-disable-next-line @next/next/no-img-element -- stories render outside Next.js
  <img src="/story-assets/adaptive-color/green-sweater.jpg" alt="" width={1600} height={895} />
);

const cards = (count: number, extra: Partial<CardListCardUIProps> = {}): CardListCardUIProps[] =>
  titles.slice(0, count).map((title, index) => ({
    id: `card-${index + 1}`,
    TitleField: { value: title },
    DescriptionField: { value: body },
    ...extra,
  }));

// The Content SDK field components read the page mode from the Sitecore context.
const publishedPage: Page = {
  layout: { sitecore: { context: {}, route: null } },
  locale: 'en',
  mode: {
    name: LayoutServicePageState.Normal,
    designLibrary: { isVariantGeneration: false },
    isNormal: true,
    isPreview: false,
    isEditing: false,
    isDesignLibrary: false,
  },
};

const withSitecore: Decorator = (Story) => (
  <SitecoreProviderReactContext.Provider
    value={{ page: publishedPage, componentMap: new Map(), loadImportMap: noopLoadImportMap }}
  >
    <Story />
  </SitecoreProviderReactContext.Provider>
);

/**
 * The Figma list frames: 1600px wide at most, inside the page grid margin. White cards sit on the
 * secondary background (`parameters.canvas: 'subtle'`), which fills the whole canvas.
 */
const pageWidth: Decorator = (Story, { parameters }) => (
  <div className={parameters.canvas === 'subtle' ? 'min-h-dvh bg-ahav2-surface-canvas-subtle' : ''}>
    <div className="mx-auto max-w-[1600px] px-(--ahav2-grid-margin) py-ahav2-stack-4xl">
      <Story />
    </div>
  </div>
);

const meta = {
  title: 'Organisms/Card List',
  component: CardList,
  decorators: [pageWidth, withSitecore],
  args: {
    variant: 'Default',
    cardDesign: 'Default',
    HeadingField: { value: 'Small steps for a healthier heart' },
    DescriptionField: { value: `<p>${body}</p>` },
    LinkField: { value: { href: '/healthy-living', text: 'View all healthy living tips' } },
    Cards: cards(3, { link: { href: '/healthy-living' }, image: photo }),
  },
  argTypes: {
    variant: { control: false },
    cardDesign: { control: false },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "The Card List rendering's Headless Variants: every card in the list takes the variant's design. Cards per row follow the Figma list layouts at each breakpoint. The Card Fill Color style on the list (`card-gray-fill` or `card-white-fill`) colours every informational card in it.",
      },
    },
  },
} satisfies Meta<typeof CardList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Default: Simple cards, 3 per row from L, 1 per row below. */
export const Default: Story = {};

export const DefaultTwoCards: Story = {
  args: { Cards: cards(2, { link: { href: '/healthy-living' }, image: photo }) },
};

/** Default without links: informational cards on Card Fill Color White. */
export const DefaultInformationalWhite: Story = {
  args: {
    className: 'card-white-fill',
    HeadingField: null,
    DescriptionField: null,
    LinkField: null,
    Cards: cards(3, { image: photo }),
  },
  parameters: { canvas: 'subtle' },
};

/**
 * Numbered Card List: an ordered list that numbers its cards in content order. The numbers are
 * text, so screen readers read each one with its step.
 */
export const NumberedCardList: Story = {
  args: {
    variant: 'NumberedCardList',
    cardDesign: 'NumberedCard',
    Cards: cards(5),
  },
};

export const NumberedCardListTwoCards: Story = {
  args: { ...NumberedCardList.args, Cards: cards(2), LinkField: null },
};

export const NumberedCardListWhite: Story = {
  args: { ...NumberedCardList.args, className: 'card-white-fill' },
  parameters: { canvas: 'subtle' },
};

export const IconCardList: Story = {
  args: {
    variant: 'IconCardList',
    cardDesign: 'IconCard',
    Cards: cards(5, { icon: 'pictoral/hand-heart' }),
  },
};

/** Hero Card List: 3:4 photo cards, 3 per row from L. */
export const HeroCardList: Story = {
  args: {
    variant: 'HeroCardList',
    cardDesign: 'HeroCard',
    // The colour Figma's Adaptive Color sampled from this photo.
    Cards: cards(3, {
      link: { href: '/healthy-living' },
      image: sweater,
      tint: 'rgb(73 92 70)',
    }),
  },
};

/** Hero Card List: 4 or more cards go 4 per row from L. */
export const HeroCardListFourCards: Story = {
  args: {
    ...HeroCardList.args,
    Cards: cards(4, {
      link: { href: '/healthy-living' },
      image: sweater,
      tint: 'rgb(73 92 70)',
    }),
  },
};
