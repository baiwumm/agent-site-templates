import { useState } from 'react';
import { TicketFaqAccordion } from './components/TicketFaqAccordion';
import { StageCornerChrome } from './components/StageCornerChrome';
import { content } from './content';
import { unlockPaperAudio } from './lib/paperAudio';
import { standaloneAccordionSource } from './lib/exportTsx';
import type { ExpansionMode, SpringPreset } from './types/faq';

export default function App() {
  const [expansionMode, setExpansionMode] = useState<ExpansionMode>('multi');
  const [preset, setPreset] = useState<SpringPreset>('silk');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [resetToken, setResetToken] = useState(0);

  const handleSoundChange = (enabled: boolean) => {
    if (enabled) unlockPaperAudio();
    setSoundEnabled(enabled);
  };

  const handleReset = () => {
    setExpansionMode('multi');
    setPreset('silk');
    setResetToken((token) => token + 1);
  };

  return (
    <>
      <main
        className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-[#20261f] px-3 pb-28 pt-8 sm:px-8 sm:pb-24 sm:pt-10"
        style={{
          backgroundImage: 'radial-gradient(rgba(243, 238, 226, 0.065) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      >
        <TicketFaqAccordion
          items={content.faq.items}
          copy={content.faq.copy}
          expansionMode={expansionMode}
          preset={preset}
          soundEnabled={soundEnabled}
          resetToken={resetToken}
        />
      </main>

      <StageCornerChrome
        chromeCopy={content.chrome}
        controlsCopy={content.controls}
        codeCopy={content.code}
        expansionMode={expansionMode}
        preset={preset}
        soundEnabled={soundEnabled}
        onSoundEnabledChange={handleSoundChange}
        onExpansionModeChange={setExpansionMode}
        onPresetChange={setPreset}
        onReset={handleReset}
        codeSource={standaloneAccordionSource}
      />
    </>
  );
}
