import type { ArgTypes, Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  Card,
  HeroCard,
  IconCard,
  NumberedCard,
  type CardProps,
  type HeroCardProps,
} from '@/design-system/molecules/Card';

const copy = {
  title: 'Take a health assessment',
  description: 'Lorem ipsum dolor sit amet consectetur. Scelerisque ipsum risus.',
};

const link = { href: '/health-assessment' };

/**
 * The card's Focal Point X and Y fields, 0–100 % of the photo. The renderings turn them into the
 * photo's `object-position`, so the crop keeps that point in frame.
 */
interface FocalPointArgs {
  focalPointX: number;
  focalPointY: number;
}

const centred: FocalPointArgs = { focalPointX: 50, focalPointY: 50 };

const focalPointArgTypes: ArgTypes<FocalPointArgs> = {
  focalPointX: {
    control: { type: 'range', min: 0, max: 100, step: 1 },
    description: 'Focal Point X: 0–100 % of the photo width. Empty in Sitecore means 50.',
  },
  focalPointY: {
    control: { type: 'range', min: 0, max: 100, step: 1 },
    description: 'Focal Point Y: 0–100 % of the photo height. Empty in Sitecore means 50.',
  },
};

const cropAround = ({ focalPointX, focalPointY }: FocalPointArgs) => ({
  objectPosition: `${focalPointX}% ${focalPointY}%`,
});

const friendsLaughing = (focus: FocalPointArgs = centred) => (
  // eslint-disable-next-line @next/next/no-img-element -- stories render outside Next.js
  <img
    src="/story-assets/adaptive-color/friends-laughing.jpg"
    alt="Friends laughing"
    style={cropAround(focus)}
  />
);

const greenSweater = (focus: FocalPointArgs = centred) => (
  // eslint-disable-next-line @next/next/no-img-element -- stories render outside Next.js
  <img
    src="/story-assets/adaptive-color/green-sweater.jpg"
    alt=""
    width={1600}
    height={895}
    style={cropAround(focus)}
  />
);

/** Informational cards in White sit on a subtle canvas so their edge shows. */
const onSubtleCanvas: Decorator = (Story) => (
  <div className="bg-ahav2-surface-canvas-subtle p-6">
    <Story />
  </div>
);

const meta = {
  title: 'Molecules/Card',
  component: Card,
  subcomponents: { IconCard, NumberedCard, HeroCard },
  // The link lives on each linked story: Icon Card ignores it, and its presence hides colorway.
  args: { ...copy, image: friendsLaughing() },
  argTypes: {
    image: { control: false },
    // Figma's clickable cards have no colorway: a linked card keeps its gradient, so the control
    // only shows on informational cards.
    colorway: {
      control: 'inline-radio',
      options: ['gray', 'white'],
      description: 'Card Fill Color. Informational cards only; a linked card keeps its gradient.',
      if: { arg: 'link', truthy: false },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[453px] max-w-full bg-ahav2-surface-canvas-default p-6">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "The Card rendering's Headless Variants, one component each: **Default** (`Card`), **Icon Card** (`IconCard`) and **Hero Card** (`HeroCard`), plus **Numbered Card** (`NumberedCard`), which only the Numbered Card List uses because the list counts its cards. Default, Icon and Numbered cards take their surface from the Card Fill Color style (`card-gray-fill` or `card-white-fill`) when they are not a link.",
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;
type IconCardStory = StoryObj<typeof IconCard>;
type FocalPointCardStory = StoryObj<CardProps & FocalPointArgs>;
type HeroCardStory = StoryObj<HeroCardProps & FocalPointArgs>;
type NumberedCardStory = StoryObj<typeof NumberedCard>;

/** Default: with a link the whole card is one control, named by its title. */
export const Default: FocalPointCardStory = {
  args: { link, ...centred },
  argTypes: focalPointArgTypes,
  render: ({ focalPointX, focalPointY, ...args }) => (
    <Card {...args} image={friendsLaughing({ focalPointX, focalPointY })} />
  ),
};

/** Default: an External Link destination shows the external link marker. */
export const DefaultExternalLink: Story = {
  args: { link: { href: 'https://cpr.heart.org', target: '_blank' }, isExternal: true },
};

/** Default: without a link the card is informational, on Card Fill Color Gray. */
export const DefaultInformationalGray: Story = {
  args: { colorway: 'gray' },
};

/** Default: informational, on Card Fill Color White. */
export const DefaultInformationalWhite: Story = {
  args: { colorway: 'white' },
  decorators: [onSubtleCanvas],
};

export const DefaultWithoutImage: Story = {
  args: { image: undefined, link: { href: 'https://cpr.heart.org' }, isExternal: true },
};

/** Default: text wraps and never truncates. */
export const DefaultLongText: Story = {
  args: {
    link,
    title: 'Understanding blood pressure readings and what your numbers mean for your heart',
    description:
      'Lorem ipsum dolor sit amet consectetur. Rhoncus pharetra ut orci venenatis ullamcorper nec dui. Venenatis non enim tincidunt dignissim feugiat volutpat viverra velit duis.',
  },
};

/** Icon Card: a decorative pictorial icon above the text. Never a link. */
export const IconCardGray: IconCardStory = {
  args: { ...copy, title: 'Know your numbers', icon: 'pictoral/hand-heart', colorway: 'gray' },
  render: (args) => <IconCard {...args} />,
};

export const IconCardWhite: IconCardStory = {
  ...IconCardGray,
  args: { ...IconCardGray.args, colorway: 'white' },
  decorators: [onSubtleCanvas],
};

export const IconCardWithoutIcon: IconCardStory = {
  ...IconCardGray,
  args: { ...IconCardGray.args, icon: null },
};

/** Numbered Card: a step in a sequence. The Numbered Card List supplies the number. */
export const NumberedCardGray: NumberedCardStory = {
  args: { ...copy, title: 'Know your numbers', number: 1, colorway: 'gray' },
  render: (args) => <NumberedCard {...args} />,
};

export const NumberedCardWhite: NumberedCardStory = {
  ...NumberedCardGray,
  args: { ...NumberedCardGray.args, colorway: 'white' },
  decorators: [onSubtleCanvas],
};

/**
 * Hero Card: a photo card that is one link, the photo darkening towards its Adaptive Color.
 * Containers reshape it through `--card-aspect-ratio` and `--card-max-width`.
 */
export const HeroCardDefault: HeroCardStory = {
  name: 'Hero Card',
  args: {
    ...copy,
    link,
    // The colour Figma's Adaptive Color sampled from this photo.
    tint: 'rgb(73 92 70)',
    ...centred,
  },
  argTypes: focalPointArgTypes,
  render: ({ focalPointX, focalPointY, ...args }) => (
    <HeroCard {...args} image={greenSweater({ focalPointX, focalPointY })} />
  ),
  decorators: [
    (Story) => (
      <div className="w-[269px]">
        <Story />
      </div>
    ),
  ],
};

export const HeroCardLandscape: HeroCardStory = {
  ...HeroCardDefault,
  decorators: [
    (Story) => (
      <div className="[--card-aspect-ratio:320/232]">
        <Story />
      </div>
    ),
  ],
};

/**
 * Hero Card: the focal point moves the crop. Centred, the card's crop of this wide photo is on the
 * middle friend; at 25 % across it keeps the friend in the blue beanie in frame instead.
 */
export const HeroCardFocalPoint: HeroCardStory = {
  argTypes: focalPointArgTypes,
  decorators: HeroCardDefault.decorators,
  args: { ...copy, link, focalPointX: 25, focalPointY: 50 },
  render: ({ focalPointX, focalPointY, ...args }) => (
    <HeroCard {...args} image={friendsLaughing({ focalPointX, focalPointY })} />
  ),
};
