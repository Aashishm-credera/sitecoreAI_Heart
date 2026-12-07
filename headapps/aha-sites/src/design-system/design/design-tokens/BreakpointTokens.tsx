import { breakpoints } from '@design-tokens/generated/tokens';

import { TokenCode, TokenGrid, TokenPage, TokenSection } from './TokenLayout';

export function BreakpointTokens() {
  return (
    <TokenPage
      title="Breakpoints"
      lead="One set of thresholds drives the runtime values, the generated @media queries in semantic.css, and Tailwind's md:/lg:/xl: prefixes."
    >
      <TokenSection
        title="Thresholds"
        description="Each breakpoint is a minimum width. Responsive tokens switch discretely when one is crossed; they do not interpolate between the values on either side."
      >
        <TokenGrid minWidth="10rem">
          {Object.entries(breakpoints).map(([name, value]) => (
            <article
              className="grid gap-(--aha-spacing-gap-sm) rounded-(--aha-radius-md) border border-(--aha-border-default-secondary) bg-(--aha-surface-default-primary) p-(--aha-spacing-inset-2xl)"
              key={name}
            >
              <strong className="text-heading-xs">{name}</strong>
              <TokenCode>{`≥ ${value}`}</TokenCode>
            </article>
          ))}
        </TokenGrid>
      </TokenSection>
    </TokenPage>
  );
}
