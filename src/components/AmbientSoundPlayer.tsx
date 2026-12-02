import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Headphones,
  CloudRain,
  Waves,
  Sparkles,
  Sliders,
  RotateCcw,
  Music,
  Radio,
} from 'lucide-react';
import { AmbientLayerId, AmbientLayers } from '../types';
import { ThemeConfig } from '../utils/theme';

interface AmbientSoundPlayerProps {
  ambientLayers: AmbientLayers;
  masterVolume: number;
  onUpdateLayerVolume: (layer: AmbientLayerId, volume: number) => void;
  onUpdateAllLayers: (layers: AmbientLayers) => void;
  onChangeMasterVolume: (volume: number) => void;
  theme: ThemeConfig;
  isRunning: boolean;
}

interface LayerMetadata {
  id: AmbientLayerId;
  label: string;
  desc: string;
  icon: React.ReactNode;
}

const LAYERS: LayerMetadata[] = [
  {
    id: 'rain',
    label: 'Rain',
    desc: 'Soft continuous rain on glass',
    icon: <CloudRain className="w-4 h-4 text-sky-500" />,
  },
  {
    id: 'lofi',
    label: 'Lo-Fi Chill',
    desc: 'Warm vinyl crackle & mellow chords',
    icon: <Headphones className="w-4 h-4 text-amber-500" />,
  },
  {
    id: 'whiteNoise',
    label: 'White Noise',
    desc: 'Smooth focus masking static',
    icon: <Sparkles className="w-4 h-4 text-violet-400" />,
  },
  {
    id: 'waves',
    label: 'Ocean Waves',
    desc: 'Rhythmic tidal ebb and flow',
    icon: <Waves className="w-4 h-4 text-teal-500" />,
  },
  {
    id: 'binaural',
    label: 'Alpha Wave (14Hz)',
    desc: 'Binaural flow-state tone',
    icon: <Radio className="w-4 h-4 text-emerald-500" />,
  },
];

const PRESETS: {
  label: string;
  layers: Partial<AmbientLayers>;
}[] = [
  {
    label: 'Rain + Lo-Fi',
    layers: { rain: 0.5, lofi: 0.65, whiteNoise: 0, waves: 0, binaural: 0 },
  },
  {
    label: 'Lo-Fi + Noise',
    layers: { rain: 0, lofi: 0.6, whiteNoise: 0.4, waves: 0, binaural: 0 },
  },
  {
    label: 'All Three (Rain + Lo-Fi + Noise)',
    layers: { rain: 0.45, lofi: 0.55, whiteNoise: 0.35, waves: 0, binaural: 0 },
  },
  {
    label: 'Ocean Calm',
    layers: { rain: 0.2, lofi: 0, whiteNoise: 0, waves: 0.65, binaural: 0.3 },
  },
];

export const AmbientSoundPlayer: React.FC<AmbientSoundPlayerProps> = ({
  ambientLayers,
  masterVolume,
  onUpdateLayerVolume,
  onUpdateAllLayers,
  onChangeMasterVolume,
  theme,
  isRunning,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // Active layers summary
  const activeLayers = (Object.keys(ambientLayers) as AmbientLayerId[]).filter(
    (key) => (ambientLayers[key] || 0) > 0
  );
  const activeCount = activeLayers.length;

  let activeTitle = 'Ambient Mixer';
  if (activeCount === 1) {
    const l = LAYERS.find((item) => item.id === activeLayers[0]);
    activeTitle = l ? l.label : '1 Layer';
  } else if (activeCount === 2) {
    const l1 = LAYERS.find((item) => item.id === activeLayers[0])?.label;
    const l2 = LAYERS.find((item) => item.id === activeLayers[1])?.label;
    activeTitle = `${l1} + ${l2}`;
  } else if (activeCount > 2) {
    activeTitle = `${activeCount} Sounds Mixed`;
  }

  const handleMuteAll = () => {
    onUpdateAllLayers({
      rain: 0,
      lofi: 0,
      whiteNoise: 0,
      waves: 0,
      binaural: 0,
    });
  };

  const applyPreset = (presetLayers: Partial<AmbientLayers>) => {
    onUpdateAllLayers({
      rain: 0,
      lofi: 0,
      whiteNoise: 0,
      waves: 0,
      binaural: 0,
      ...presetLayers,
    });
  };

  return (
    <div id="ambient-sound-container" className="relative">
      {/* Trigger Button */}
      <button
        id="ambient-sound-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all duration-200 cursor-pointer ${
          activeCount > 0
            ? `${theme.surface} ${theme.border} ${theme.text} ring-1 ring-current/25 shadow-xs`
            : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
        }`}
        title="Ambient soundscape mixer (Rain, Lo-Fi, White Noise)"
      >
        {activeCount === 0 ? (
          <Sliders className="w-3.5 h-3.5 opacity-60" />
        ) : (
          <span className="flex items-center gap-1">
            <span className="flex h-2 w-2 relative">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isRunning ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  isRunning ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
            </span>
          </span>
        )}
        <span className="truncate max-w-[170px]">
          {activeCount === 0 ? 'Ambient Mixer' : activeTitle}
        </span>
      </button>

      {/* Popover Mixer Panel */}
      {isOpen && (
        <>
          {/* Backdrop dismiss */}
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />

          <div
            id="ambient-sound-menu"
            className={`absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 w-80 sm:w-88 p-4 rounded-3xl border shadow-2xl z-40 backdrop-blur-md transition-all ${theme.bg} ${theme.border}`}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-inherit">
              <div>
                <span className={`text-xs font-bold uppercase tracking-wider ${theme.text}`}>
                  Ambient Sound Mixer
                </span>
                <p className={`text-[10px] ${theme.muted}`}>
                  Blend multiple sound layers together
                </p>
              </div>

              {activeCount > 0 && (
                <button
                  id="ambient-mute-all-btn"
                  onClick={handleMuteAll}
                  className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border cursor-pointer ${theme.border} ${theme.muted} hover:${theme.text}`}
                >
                  <VolumeX className="w-3 h-3" />
                  <span>Mute all</span>
                </button>
              )}
            </div>

            {/* Quick Mood Presets */}
            <div className="mb-4">
              <span className={`text-[10px] font-semibold uppercase tracking-wider block mb-1.5 ${theme.subtle}`}>
                Quick Presets
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => applyPreset(p.layers)}
                    className={`text-[11px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${theme.surface} ${theme.surfaceHover} ${theme.border} ${theme.text}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sound Layers with Individual Sliders */}
            <div className="space-y-2.5 mb-4">
              {LAYERS.map((layer) => {
                const vol = ambientLayers[layer.id] || 0;
                const isActive = vol > 0;

                return (
                  <div
                    key={layer.id}
                    id={`ambient-layer-${layer.id}`}
                    className={`p-2.5 rounded-2xl border transition-all ${
                      isActive
                        ? `${theme.surface} ${theme.border} ring-1 ring-current/15`
                        : `${theme.surface}/40 border-transparent hover:${theme.surface}`
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-lg bg-black/5 dark:bg-white/5">
                          {layer.icon}
                        </div>
                        <div>
                          <span className={`text-xs font-semibold ${theme.text}`}>
                            {layer.label}
                          </span>
                          <span className={`hidden sm:inline text-[10px] ml-1.5 ${theme.subtle}`}>
                            {layer.desc}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className={`text-[11px] font-mono-numbers ${theme.muted} w-8 text-right`}>
                          {Math.round(vol * 100)}%
                        </span>
                        {isActive && (
                          <button
                            onClick={() => onUpdateLayerVolume(layer.id, 0)}
                            className={`p-1 rounded-md text-[10px] ${theme.subtle} hover:${theme.text} cursor-pointer`}
                            title="Turn off layer"
                          >
                            <VolumeX className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Individual Volume Slider */}
                    <div className="flex items-center gap-2">
                      <input
                        id={`ambient-slider-${layer.id}`}
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={vol}
                        onChange={(e) =>
                          onUpdateLayerVolume(layer.id, parseFloat(e.target.value))
                        }
                        className="w-full h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-[#7D8471] dark:accent-[#9AC2A9]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Master Volume Section */}
            <div className="pt-3 border-t border-inherit">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className={`font-semibold ${theme.text}`}>Master Ambient Volume</span>
                <span className={`font-mono-numbers font-medium ${theme.text}`}>
                  {Math.round(masterVolume * 100)}%
                </span>
              </div>
              <input
                id="ambient-master-volume-slider"
                type="range"
                min="0.05"
                max="1"
                step="0.05"
                value={masterVolume}
                onChange={(e) => onChangeMasterVolume(parseFloat(e.target.value))}
                className="w-full h-2 bg-neutral-300 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-[#7D8471] dark:accent-[#9AC2A9]"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};
