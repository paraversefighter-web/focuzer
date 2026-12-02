import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Dna,
  Fingerprint,
  Compass,
  Mountain,
  Download,
  Share2,
  Copy,
  Check,
  Sparkles,
  Flame,
  Clock,
  Palette,
  ShieldCheck,
  Maximize2,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import {
  FocusSession,
  FocusGraphType,
  FocusDnaPalette,
  FocusDnaMetrics,
} from '../types';
import {
  calculateFocusDna,
  DNA_PALETTES,
  renderBiometricFingerprint,
  renderDnaHelix,
  renderChronoMandala,
  renderTopographicContours,
  exportDnaCardToCanvas,
} from '../utils/focusDna';
import { ThemeConfig } from '../utils/theme';
import { playChime, playSoftClick } from '../utils/audio';

interface FocusDnaModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: FocusSession[];
  theme: ThemeConfig;
  onResetDnaData?: () => void;
}

export const FocusDnaModal: React.FC<FocusDnaModalProps> = ({
  isOpen,
  onClose,
  sessions,
  theme,
  onResetDnaData,
}) => {
  const [graphType, setGraphType] = useState<FocusGraphType>('fingerprint');
  const [paletteId, setPaletteId] = useState<FocusDnaPalette>('cyberSage');
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Compute metrics purely from real sessions
  const metrics: FocusDnaMetrics = calculateFocusDna(sessions);

  // Render on live preview canvas
  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const displayWidth = canvas.clientWidth || 440;
    const displayHeight = canvas.clientHeight || 440;

    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, displayWidth, displayHeight);

    const palette = DNA_PALETTES[paletteId];

    // Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, displayHeight);
    bgGrad.addColorStop(0, palette.bgGradient[0]);
    bgGrad.addColorStop(1, palette.bgGradient[1]);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, displayWidth, displayHeight);

    if (graphType === 'fingerprint') {
      renderBiometricFingerprint(ctx, displayWidth, displayHeight, metrics, palette);
    } else if (graphType === 'helix') {
      renderDnaHelix(ctx, displayWidth, displayHeight, metrics, palette);
    } else if (graphType === 'mandala') {
      renderChronoMandala(ctx, displayWidth, displayHeight, metrics, palette);
    } else {
      renderTopographicContours(ctx, displayWidth, displayHeight, metrics, palette);
    }
  }, [isOpen, graphType, paletteId, metrics]);

  if (!isOpen) return null;

  const currentPalette = DNA_PALETTES[paletteId];

  const handleDownloadImage = () => {
    try {
      setIsExporting(true);
      playChime(0.6);

      const exportCanvas = exportDnaCardToCanvas(metrics, graphType, paletteId);
      const dataUrl = exportCanvas.toDataURL('image/png');

      const link = document.createElement('a');
      link.download = `focus-dna-${metrics.genomeHash.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();

      setFeedbackMsg('High-resolution Focus DNA card downloaded!');
      setTimeout(() => setFeedbackMsg(null), 3500);
    } catch (err) {
      console.error('Failed to export image', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyImage = async () => {
    try {
      playSoftClick(0.2);
      const exportCanvas = exportDnaCardToCanvas(metrics, graphType, paletteId);

      exportCanvas.toBlob(async (blob) => {
        if (!blob) return;

        if (navigator.clipboard && (window as any).ClipboardItem) {
          try {
            await navigator.clipboard.write([
              new (window as any).ClipboardItem({ 'image/png': blob }),
            ]);
            setIsCopied(true);
            setFeedbackMsg('Focus DNA copied to clipboard as PNG! Ready to paste.');
            setTimeout(() => {
              setIsCopied(false);
              setFeedbackMsg(null);
            }, 3500);
            return;
          } catch (clipErr) {
            console.info('Direct blob copy not permitted, falling back to download', clipErr);
          }
        }

        // Fallback: Trigger download if clipboard image copy unsupported
        handleDownloadImage();
      }, 'image/png');
    } catch (err) {
      console.error('Failed to copy image', err);
    }
  };

  const handleShare = async () => {
    try {
      playSoftClick(0.2);
      const exportCanvas = exportDnaCardToCanvas(metrics, graphType, paletteId);

      exportCanvas.toBlob(async (blob) => {
        if (blob && navigator.share) {
          try {
            const file = new File(
              [blob],
              `focus-dna-${metrics.genomeHash.toLowerCase()}.png`,
              { type: 'image/png' }
            );

            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              await navigator.share({
                title: `My Focus DNA: ${metrics.archetypeTitle}`,
                text: `Synthesized my unique 30-day Focus DNA on Study Focus Timer! Archetype: ${metrics.archetypeTitle} (${metrics.genomeHash})`,
                files: [file],
              });
              return;
            } else {
              await navigator.share({
                title: `My Focus DNA: ${metrics.archetypeTitle}`,
                text: `Synthesized my unique 30-day Focus DNA (${metrics.genomeHash})! Total focus: ${(metrics.totalFocusMinutes / 60).toFixed(1)} hrs with ${metrics.flowConsistency}% consistency.`,
                url: window.location.href,
              });
              return;
            }
          } catch (shareErr) {
            // Cancelled or unsupported
          }
        }

        // Fallback
        handleDownloadImage();
      });
    } catch (err) {
      console.error('Share error', err);
    }
  };

  const handleConfirmReset = () => {
    playSoftClick(0.2);
    if (onResetDnaData) {
      onResetDnaData();
    }
    setShowResetConfirm(false);
    setFeedbackMsg('Focus DNA & sessions reset to Day 0! Your sequence will grow authentically from scratch as you complete focus sessions.');
    setTimeout(() => setFeedbackMsg(null), 4500);
  };

  return (
    <div
      id="focus-dna-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        id="focus-dna-modal-panel"
        className={`w-full max-w-2xl rounded-3xl p-5 sm:p-6 shadow-2xl border transition-all ${theme.bg} ${theme.text} ${theme.border} max-h-[92vh] flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-inherit mb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 shadow-xs">
              <Fingerprint className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold tracking-tight">Focus DNA</h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                  30-Day Synthesis
                </span>
              </div>
              <p className={`text-xs ${theme.muted}`}>
                Unique biometric fingerprint generated from your focus habits — completely unique to you
              </p>
            </div>
          </div>
          <button
            id="focus-dna-close-btn"
            onClick={onClose}
            className={`p-2 rounded-full hover:opacity-70 transition-all cursor-pointer ${theme.surfaceHover}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* Status / 30-Day Progression Banner */}
          <div
            className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs ${
              metrics.isUnlocked
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-amber-500/10 border-amber-500/30'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-bold">
                {metrics.isUnlocked ? (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-700 dark:text-emerald-300">
                      Focus DNA Sequenced ({metrics.totalActiveDays} Active Days)
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                    <span className="text-amber-700 dark:text-amber-300">
                      Sequencing in Progress: Day {metrics.progressDays} / 30
                    </span>
                  </>
                )}
                <span className="font-mono text-[10px] px-2 py-0.2 rounded-md bg-black/10 dark:bg-white/10">
                  {metrics.genomeHash}
                </span>
              </div>
              <p className={`text-[11px] ${theme.muted}`}>
                {metrics.isUnlocked
                  ? 'Your 30-day focus genome is fully crystallized from your authentic study sessions.'
                  : metrics.totalActiveDays === 0
                  ? 'Your genome is clean at Day 0. Complete timer sessions to synthesize your unique fingerprint from scratch.'
                  : `Synthesized from ${metrics.totalSessions} sessions across ${metrics.totalActiveDays} active days.`}
              </p>
            </div>

            {/* Actions: Authentic Data badge + Reset Button */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div
                className="px-2.5 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold flex items-center gap-1.5"
                title="Focus DNA is calculated solely from your completed study timer sessions"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Real Sessions Only</span>
              </div>

              {/* Reset Data Button to start from scratch */}
              {onResetDnaData && (
                <button
                  type="button"
                  id="focus-dna-reset-btn"
                  onClick={() => {
                    playSoftClick(0.1);
                    setShowResetConfirm(true);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1"
                  title="Reset Focus DNA and study sessions to start from scratch"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset DNA</span>
                </button>
              )}
            </div>
          </div>

          {/* Reset Confirmation Prompt */}
          {showResetConfirm && (
            <div
              id="focus-dna-reset-confirm-box"
              className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in"
            >
              <div className="flex items-start sm:items-center gap-2.5 text-rose-800 dark:text-rose-200">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5 sm:mt-0" />
                <div>
                  <span className="font-bold">Reset Focus DNA data to scratch?</span>
                  <p className="text-[11px] opacity-80 mt-0.5">
                    This will clear session history and return your 30-day genome to Day 0 so you can build your biometric pattern from scratch.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  id="focus-dna-reset-cancel-btn"
                  onClick={() => setShowResetConfirm(false)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${theme.surface} ${theme.border} hover:opacity-80 transition-all`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="focus-dna-confirm-reset-btn"
                  onClick={handleConfirmReset}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Yes, Reset to Scratch</span>
                </button>
              </div>
            </div>
          )}

          {/* Feedback message toast if active */}
          {feedbackMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between animate-in fade-in">
              <span>{feedbackMsg}</span>
              <Check className="w-4 h-4" />
            </div>
          )}

          {/* Controls: Graph Type Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-semibold uppercase tracking-wider ${theme.muted}`}>
                Graph Type
              </span>
              <span className="text-[11px] opacity-70">
                {graphType === 'fingerprint' && 'Biometric Friction Ridges'}
                {graphType === 'helix' && 'Chromosomal Base-Pairs'}
                {graphType === 'mandala' && '24-Hour Circadian Radar'}
                {graphType === 'contour' && 'Cognitive Elevation Contours'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                {
                  id: 'fingerprint' as FocusGraphType,
                  label: 'Fingerprint',
                  sub: 'Biometric Whorls',
                  icon: Fingerprint,
                },
                {
                  id: 'helix' as FocusGraphType,
                  label: 'DNA Helix',
                  sub: 'Dual-Strand Rungs',
                  icon: Dna,
                },
                {
                  id: 'mandala' as FocusGraphType,
                  label: 'Chrono-Mandala',
                  sub: '24h Polar Radar',
                  icon: Compass,
                },
                {
                  id: 'contour' as FocusGraphType,
                  label: 'Contour Map',
                  sub: 'Elevation Isolines',
                  icon: Mountain,
                },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = graphType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playSoftClick(0.1);
                      setGraphType(item.id);
                    }}
                    className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 text-amber-600 dark:text-amber-300 shadow-xs'
                        : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text} hover:border-inherit`
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Icon className="w-4 h-4" />
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold">{item.label}</div>
                      <div className="text-[10px] opacity-70">{item.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Palette Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className={`text-xs font-semibold uppercase tracking-wider ${theme.muted}`}>
                Color Palette
              </span>
              <span className="text-[11px] font-medium opacity-70">{currentPalette.name}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(Object.keys(DNA_PALETTES) as FocusDnaPalette[]).map((palKey) => {
                const pal = DNA_PALETTES[palKey];
                const isSelected = paletteId === palKey;
                return (
                  <button
                    key={palKey}
                    type="button"
                    onClick={() => {
                      playSoftClick(0.1);
                      setPaletteId(palKey);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/10 text-current shadow-xs'
                        : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/20 shadow-xs shrink-0"
                      style={{ backgroundColor: pal.primary }}
                    />
                    <span>{pal.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Generative Canvas Showcase Box */}
          <div
            id="focus-dna-preview-container"
            className="rounded-3xl p-4 sm:p-6 border relative overflow-hidden flex flex-col items-center justify-center shadow-inner"
            style={{
              background: `linear-gradient(145deg, ${currentPalette.bgGradient[0]}, ${currentPalette.bgGradient[1]})`,
              borderColor: currentPalette.border,
            }}
          >
            {/* Corner tech ticks */}
            <div
              className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 opacity-60"
              style={{ borderColor: currentPalette.primary }}
            />
            <div
              className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 opacity-60"
              style={{ borderColor: currentPalette.primary }}
            />
            <div
              className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 opacity-60"
              style={{ borderColor: currentPalette.primary }}
            />
            <div
              className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 opacity-60"
              style={{ borderColor: currentPalette.primary }}
            />

            {/* Top Bar on Preview */}
            <div className="w-full flex items-center justify-between text-xs mb-3 px-2">
              <div className="flex items-center gap-2">
                <span
                  className="font-mono text-[11px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md border"
                  style={{
                    color: currentPalette.primary,
                    borderColor: currentPalette.border,
                    background: currentPalette.cardBg,
                  }}
                >
                  {metrics.genomeHash}
                </span>
                <span className="text-[11px] opacity-75" style={{ color: currentPalette.mutedText }}>
                  {metrics.dateRange.start} – {metrics.dateRange.end}
                </span>
              </div>

              <span
                className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full"
                style={{
                  background: currentPalette.glow,
                  color: currentPalette.accent,
                }}
              >
                {metrics.totalActiveDays === 0
                  ? 'Day 0 of 30'
                  : `${metrics.progressDays} / 30 Days`}
              </span>
            </div>

            {/* Pristine Scratch Genome Guide */}
            {metrics.totalActiveDays === 0 && (
              <div
                className="w-full mb-2 py-1.5 px-3 rounded-xl border text-[11px] font-medium text-center flex items-center justify-center gap-2 animate-in fade-in"
                style={{
                  background: currentPalette.cardBg,
                  borderColor: currentPalette.border,
                  color: currentPalette.primary,
                }}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Pristine Genome: Day 0 of 30. Complete timer sessions to synthesize your unique DNA from scratch!</span>
              </div>
            )}

            {/* Canvas Element */}
            <div className="relative w-full max-w-[380px] aspect-square flex items-center justify-center my-2">
              <canvas
                ref={canvasRef}
                className="w-full h-full object-contain rounded-2xl"
                style={{
                  filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.4))',
                }}
              />
            </div>

            {/* Archetype Descriptor Card */}
            <div
              className="w-full mt-3 p-3.5 rounded-2xl border text-center space-y-1.5"
              style={{
                background: currentPalette.cardBg,
                borderColor: currentPalette.border,
                color: currentPalette.text,
              }}
            >
              <div
                className="text-[10px] font-mono font-bold uppercase tracking-widest"
                style={{ color: currentPalette.primary }}
              >
                Focus Archetype
              </div>
              <h3
                className="text-base sm:text-lg font-bold font-mono tracking-tight"
                style={{ color: currentPalette.accent }}
              >
                {metrics.archetypeTitle.toUpperCase()}
              </h3>
              <p
                className="text-xs italic max-w-md mx-auto leading-relaxed"
                style={{ color: currentPalette.mutedText }}
              >
                &ldquo;{metrics.archetypeDescription}&rdquo;
              </p>

              {/* 4 Quick Stat Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-left">
                <div className="p-2 rounded-xl bg-black/20 dark:bg-white/5 border border-white/10">
                  <div className="text-[9px] font-mono opacity-70 uppercase">Total Focus</div>
                  <div className="text-xs font-bold font-mono">
                    {(metrics.totalFocusMinutes / 60).toFixed(1)} hrs
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-black/20 dark:bg-white/5 border border-white/10">
                  <div className="text-[9px] font-mono opacity-70 uppercase">Peak Hour</div>
                  <div className="text-xs font-bold font-mono">
                    {String(metrics.peakHour).padStart(2, '0')}:00
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-black/20 dark:bg-white/5 border border-white/10">
                  <div className="text-[9px] font-mono opacity-70 uppercase">Consistency</div>
                  <div className="text-xs font-bold font-mono">{metrics.flowConsistency}%</div>
                </div>
                <div className="p-2 rounded-xl bg-black/20 dark:bg-white/5 border border-white/10">
                  <div className="text-[9px] font-mono opacity-70 uppercase">Avg Depth</div>
                  <div className="text-xs font-bold font-mono">
                    {metrics.averageSessionDuration} mins
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions (Shareable as an Image) */}
        <div className="pt-3.5 border-t border-inherit mt-3 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5 text-xs opacity-75">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">High-resolution 1080x1350 card export</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Copy image */}
            <button
              type="button"
              id="focus-dna-copy-btn"
              onClick={handleCopyImage}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${theme.surface} ${theme.surfaceHover} ${theme.border} hover:${theme.text}`}
              title="Copy card image to clipboard"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Image</span>
                </>
              )}
            </button>

            {/* Native Share */}
            <button
              type="button"
              id="focus-dna-share-btn"
              onClick={handleShare}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${theme.surface} ${theme.surfaceHover} ${theme.border} hover:${theme.text}`}
              title="Share card via Web Share"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            {/* Download PNG Image */}
            <button
              type="button"
              id="focus-dna-download-png-btn"
              onClick={handleDownloadImage}
              disabled={isExporting}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white dark:bg-amber-500 dark:text-neutral-900 text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? 'Generating...' : 'Download PNG'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
