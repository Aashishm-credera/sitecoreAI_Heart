import { addons } from 'storybook/manager-api';
import { ahaTheme } from './theme';

addons.setConfig({
  theme: ahaTheme,
  sidebar: {
    showRoots: true,
  },
});
