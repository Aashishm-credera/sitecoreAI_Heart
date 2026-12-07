import type { Page } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it } from 'vitest';
import { isEditingPartialDesign, isHiddenInPageEditing } from './partial-design';

const PARTIAL_DESIGN = '{FD2059FD-6043-4DFE-8C04-E2437CE87634}';
const PAGE_TEMPLATE = '{76036F5E-CBCE-46D1-AF0A-4143F9B557AA}';

const makePage = ({
  isEditing = false,
  isDesignLibrary = false,
  templateId = PAGE_TEMPLATE,
}: { isEditing?: boolean; isDesignLibrary?: boolean; templateId?: string } = {}): Page =>
  ({
    mode: { isEditing, isDesignLibrary, isPreview: false, isNormal: !isEditing },
    layout: { sitecore: { context: {}, route: { name: 'item', placeholders: {}, templateId } } },
  }) as unknown as Page;

describe('partial design helpers', () => {
  it('recognises a partial design open in Page Builder, whatever the id format', () => {
    expect(isEditingPartialDesign(makePage({ isEditing: true, templateId: PARTIAL_DESIGN }))).toBe(
      true
    );
    expect(
      isEditingPartialDesign(
        makePage({ isEditing: true, templateId: 'fd2059fd-6043-4dfe-8c04-e2437ce87634' })
      )
    ).toBe(true);
    expect(isEditingPartialDesign(makePage({ isEditing: true }))).toBe(false);
  });

  it('hides partial design chrome only while a page is being edited', () => {
    expect(isHiddenInPageEditing(makePage({ isEditing: true }))).toBe(true);
    expect(isHiddenInPageEditing(makePage({ isEditing: true, templateId: PARTIAL_DESIGN }))).toBe(
      false
    );
    expect(isHiddenInPageEditing(makePage({ isEditing: true, isDesignLibrary: true }))).toBe(false);
    expect(isHiddenInPageEditing(makePage())).toBe(false);
  });
});
