import { AhaLogo } from '../AhaLogo';
import {
  getLogoAsset,
  getLogoDefinition,
  isLogoSize,
  isLogoVariant,
  resolveLogoName,
} from '../registry';
import type { LogoName, LogoSize, LogoVariant } from '../types';

export type LogoPlaygroundProps = {
  name: LogoName;
  size: LogoSize;
  variant: LogoVariant;
  decorative: boolean;
  label?: string;
};

export function LogoPlayground({ name, size, variant, decorative, label }: LogoPlaygroundProps) {
  const safeName = resolveLogoName(name) ?? 'aha/wordmark';
  const safeSize = isLogoSize(size) ? size : 'md';
  const safeVariant = isLogoVariant(variant) ? variant : 'default';
  const definition = getLogoDefinition(safeName);
  const { variant: renderedVariant } = getLogoAsset(definition, safeSize, safeVariant);
  const accessibleLabel = label?.trim() || definition.label;
  const alt = decorative ? '' : accessibleLabel;
  const usage = `<AhaLogo name=${JSON.stringify(safeName)} size=${JSON.stringify(safeSize)} variant=${JSON.stringify(renderedVariant)} alt=${JSON.stringify(alt)} />`;

  return (
    <main className="mx-auto grid max-w-3xl gap-(--aha-spacing-gap-xl) p-(--aha-spacing-inset-xl) text-(--aha-text-default-primary)">
      <header className="grid gap-(--aha-spacing-gap-xs)">
        <h1 className="text-heading-sm font-semibold">Logo playground</h1>
        <p className="text-body-sm text-(--aha-text-default-tertiary)">
          Approved logos retain their brand palette. Use Storybook&apos;s Light or Dark background
          control to check contrast.
        </p>
      </header>

      <pre
        tabIndex={0}
        className="overflow-x-auto rounded-(--aha-radius-md) bg-(--aha-surface-default-tertiary) p-(--aha-spacing-inset-lg) text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <code>{usage}</code>
      </pre>
      <section
        aria-label="Logo preview"
        className="grid min-h-64 place-items-center rounded-(--aha-radius-lg) border border-(--aha-border-default-primary) p-(--aha-spacing-inset-4xl)"
      >
        <AhaLogo name={safeName} size={safeSize} variant={safeVariant} alt={alt} />
      </section>
    </main>
  );
}
