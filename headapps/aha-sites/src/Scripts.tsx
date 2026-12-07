'use client';
import { JSX } from 'react';
import SitecoreEditingScripts from 'components/content-sdk/SitecoreEditingScripts';
import CdpPageView from 'components/content-sdk/CdpPageView';
import BYOCInit from './byoc';

const Scripts = (): JSX.Element => {
  return (
    <>
      <BYOCInit />
      <CdpPageView />
      <SitecoreEditingScripts />
    </>
  );
};

export default Scripts;
