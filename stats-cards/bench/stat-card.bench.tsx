import {Thumbnail} from '@remotion/player';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, test} from 'vitest';
import {StatCard} from '../src/StatCard';

// Same composition settings as src/Root.tsx.
const FPS = 20;
const DURATION = 60;
const WIDTH = 880;
const HEIGHT = 356;

const baseProps = {
  value: 189,
  suffix: 'T',
  label: 'Tokens / month',
  sub: 'routed across the network',
  accent: '#6366F1',
  accent2: '#7B82F8',
  variant: 2,
};

// Renders one frame of the card to HTML: the same React work Remotion does
// in the headless browser for every frame of the GIF, without the browser.
const renderFrame = (theme: 'dark' | 'light', frame: number) =>
  renderToStaticMarkup(
    <Thumbnail
      component={StatCard}
      compositionWidth={WIDTH}
      compositionHeight={HEIGHT}
      durationInFrames={DURATION}
      fps={FPS}
      frameToDisplay={frame}
      inputProps={{...baseProps, theme}}
    />
  );

const renderAllFrames = (theme: 'dark' | 'light') => {
  for (let frame = 0; frame < DURATION; frame++) {
    renderFrame(theme, frame);
  }
};

describe('StatCard', () => {
  test('render frames', async ({bench}) => {
    expect(renderFrame('dark', DURATION - 1)).toContain('189');

    await bench.compare(
      bench('single frame (dark)', () => {
        renderFrame('dark', 30);
      }),
      bench('all 60 frames (dark)', () => {
        renderAllFrames('dark');
      }),
      bench('all 60 frames (light)', () => {
        renderAllFrames('light');
      })
    );
  });
});
