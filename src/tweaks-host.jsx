/* Tweaks wiring (renders the TweaksPanel and exposes window.useTweaks) */

const TWEAK_DEFAULTS_PANEL = {
  "directed": true,
  "weighted": true,
  "theme": "light",
  "speed": 1
};

function TweaksHost() {
  const [t, setT] = window.useTweaks(TWEAK_DEFAULTS_PANEL);
  return (
    <window.TweaksPanel title="Tweaks">
      <window.TweakSection label="Graph">
        <window.TweakRadio
          label="Edges"
          value={t.directed ? 'directed' : 'undirected'}
          options={[
            { value: 'directed', label: 'Directed' },
            { value: 'undirected', label: 'Undirected' },
          ]}
          onChange={(v) => setT('directed', v === 'directed')}
        />
        <window.TweakToggle
          label="Show weights"
          value={!!t.weighted}
          onChange={(v) => setT('weighted', v)}
        />
      </window.TweakSection>
      <window.TweakSection label="Appearance">
        <window.TweakRadio
          label="Theme"
          value={t.theme || 'light'}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
          onChange={(v) => setT('theme', v)}
        />
      </window.TweakSection>
      <window.TweakSection label="Playback">
        <window.TweakRadio
          label="Speed"
          value={String(t.speed)}
          options={[
            { value: '0.5', label: '0.5×' },
            { value: '1',   label: '1×' },
            { value: '2',   label: '2×' },
            { value: '4',   label: '4×' },
          ]}
          onChange={(v) => setT('speed', parseFloat(v))}
        />
      </window.TweakSection>
    </window.TweaksPanel>
  );
}

// Mount tweaks panel into its own root so it lives outside the React app tree
const tweaksRoot = document.createElement('div');
tweaksRoot.id = '__tweaks_root';
document.body.appendChild(tweaksRoot);
ReactDOM.createRoot(tweaksRoot).render(<TweaksHost />);
