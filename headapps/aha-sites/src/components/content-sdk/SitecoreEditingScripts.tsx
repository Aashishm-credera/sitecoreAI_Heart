'use client';

import Script from 'next/script';
import { EditingScripts, useSitecore } from '@sitecore-content-sdk/nextjs';
import { getContentSdkPagesClientData } from '@sitecore-content-sdk/content/editing';

function serializeClientData(data: Record<string, Record<string, unknown>>): string {
  return Object.entries(data)
    .map(([id, value]) => {
      const safeId = id.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
      const json = JSON.stringify(value).replace(/</g, '\\u003c');
      return `<script id="${safeId}" type="application/json">${json}</script>`;
    })
    .join('');
}

/** Load Page Builder scripts after hydration, including when the canvas navigates on the client. */
export default function SitecoreEditingScripts() {
  const { page } = useSitecore();
  const { mode, layout } = page;

  if (mode.isNormal || mode.isPreview) return null;
  // Keep the SDK's separate Design Library protocol and script URL handling.
  if (mode.isDesignLibrary) return <EditingScripts />;

  const { clientData, clientScripts } = layout.sitecore.context;
  const data = { ...clientData, ...getContentSdkPagesClientData() };

  return (
    <>
      {/* These are inert data blocks, not executable React script elements. Inserting
          them together keeps updated route data available before the loader runs. */}
      <div
        hidden
        data-sitecore-editor-data
        dangerouslySetInnerHTML={{ __html: serializeClientData(data) }}
      />
      {clientScripts?.map((src) => (
        <Script key={src} src={src} strategy="afterInteractive" async={false} />
      ))}
    </>
  );
}
