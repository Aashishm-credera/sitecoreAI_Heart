import { expectTypeOf, it } from 'vitest';
import {
  EmergencyBanner,
  type EmergencyBannerAction,
  type EmergencyBannerProps,
} from '@/design-system/organisms/EmergencyBanner';

it('exports a stable strict contract', () => {
  expectTypeOf<EmergencyBannerProps['message']>().toEqualTypeOf<string | null>();
  expectTypeOf(EmergencyBanner).parameter(0).toEqualTypeOf<EmergencyBannerProps>();
  const link: EmergencyBannerAction = { kind: 'link', href: '/safety' };
  const dialog: EmergencyBannerAction = { kind: 'dialog', onOpenDialog: () => {} };
  expectTypeOf(link.href).toEqualTypeOf<string | null>();
  expectTypeOf(dialog.onOpenDialog).toEqualTypeOf<() => void>();
  // @ts-expect-error A link requires a destination.
  const missingHref: EmergencyBannerAction = { kind: 'link' };
  // @ts-expect-error Dialog behavior must be provided by a client integration.
  const missingHandler: EmergencyBannerAction = { kind: 'dialog' };
  // @ts-expect-error Navigation and dialog actions are mutually exclusive.
  const mixed: EmergencyBannerAction = { kind: 'link', href: '/', onOpenDialog: () => {} };
  // @ts-expect-error Only supported actions are accepted.
  const invalid: EmergencyBannerAction = { kind: 'popup' };
  // @ts-expect-error Message is required.
  const missingMessage: EmergencyBannerProps = { action: link };
  // @ts-expect-error Site enablement is required.
  const missingEnabled: EmergencyBannerProps = { message: 'Safety', icon: null, action: link };
  // @ts-expect-error Required icon must be explicitly supplied (null means unconfigured).
  const missingIcon: EmergencyBannerProps = { enabled: true, message: 'Safety', action: link };
  const incorrectPopup: EmergencyBannerAction = {
    kind: 'dialog',
    onOpenDialog: () => {},
    // @ts-expect-error A modal trigger must announce a dialog, not a menu.
    ariaHasPopup: 'menu',
  };
  // @ts-expect-error A navigation link does not launch a popup.
  const linkPopup: EmergencyBannerAction = { kind: 'link', href: '/', ariaHasPopup: 'dialog' };
  void [missingEnabled, missingIcon, incorrectPopup, linkPopup];
  void [missingHref, missingHandler, mixed, invalid, missingMessage];
});
