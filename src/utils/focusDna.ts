import { FocusSession, FocusGraphType, FocusDnaPalette, FocusDnaMetrics } from '../types';
import { formatLocalDate } from './streakAndHeatmap';

export interface DnaPaletteDef {
  id: FocusDnaPalette;
  name: string;
  badge: string;
  bg: string;
  bgGradient: [string, string];
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  text: string;
  mutedText: string;
  cardBg: string;
  border: string;
}

export const DNA_PALETTES: Record<FocusDnaPalette, DnaPaletteDef> = {
  obsidianGold: {
    id: 'obsidianGold',
    name: 'Obsidian & Gold',
    badge: 'Luxury Noir',
    bg: '#0A0B0E',
    bgGradient: ['#0A0B0E', '#161920'],
    primary: '#F59E0B',
    secondary: '#FBBF24',
    accent: '#FEF3C7',
    glow: 'rgba(245, 158, 11, 0.45)',
    text: '#F9FAFB',
    mutedText: '#9CA3AF',
    cardBg: 'rgba(22, 25, 32, 0.75)',
    border: 'rgba(245, 158, 11, 0.3)',
  },
  cyberSage: {
    id: 'cyberSage',
    name: 'Natural Sage & Moss',
    badge: 'App Signature',
    bg: '#0E1310',
    bgGradient: ['#0E1310', '#16221A'],
    primary: '#7D8471',
    secondary: '#10B981',
    accent: '#A7F3D0',
    glow: 'rgba(16, 185, 129, 0.4)',
    text: '#ECFDF5',
    mutedText: '#94A3B8',
    cardBg: 'rgba(22, 34, 26, 0.75)',
    border: 'rgba(125, 132, 113, 0.35)',
  },
  cosmicIndigo: {
    id: 'cosmicIndigo',
    name: 'Cosmic Nebula',
    badge: 'Bioluminescent',
    bg: '#090A18',
    bgGradient: ['#090A18', '#141632'],
    primary: '#06B6D4',
    secondary: '#8B5CF6',
    accent: '#EC4899',
    glow: 'rgba(6, 182, 212, 0.45)',
    text: '#F8FAFC',
    mutedText: '#94A3B8',
    cardBg: 'rgba(20, 22, 50, 0.75)',
    border: 'rgba(139, 92, 246, 0.35)',
  },
  solarSunset: {
    id: 'solarSunset',
    name: 'Solar Terracotta',
    badge: 'Warm Dawn',
    bg: '#120B08',
    bgGradient: ['#120B08', '#25130D'],
    primary: '#EA580C',
    secondary: '#F59E0B',
    accent: '#FDA4AF',
    glow: 'rgba(234, 88, 12, 0.45)',
    text: '#FFF1F2',
    mutedText: '#A8A29E',
    cardBg: 'rgba(37, 19, 13, 0.75)',
    border: 'rgba(234, 88, 12, 0.35)',
  },
  monochrome: {
    id: 'monochrome',
    name: 'Minimal Blueprint',
    badge: 'Architectural',
    bg: '#0F172A',
    bgGradient: ['#0F172A', '#1E293B'],
    primary: '#38BDF8',
    secondary: '#E2E8F0',
    accent: '#FFFFFF',
    glow: 'rgba(56, 189, 248, 0.35)',
    text: '#F8FAFC',
    mutedText: '#94A3B8',
    cardBg: 'rgba(30, 41, 59, 0.75)',
    border: 'rgba(56, 189, 248, 0.3)',
  },
};

/**
 * Calculate Focus DNA metrics from focus sessions
 */
export function calculateFocusDna(
  sessions: FocusSession[]
): FocusDnaMetrics {
  // Only evaluate real authentic focus sessions
  const focusSessions = sessions.filter(
    (s) => s.mode === 'focus' && !s.id?.startsWith('dna_synth_') && !s.id?.startsWith('sample_')
  );

  // Extract unique active days
  const activeDaysSet = new Set<string>();
  const hourlyCount = new Array(24).fill(0);
  const dayOfWeekCount = new Array(7).fill(0);
  let morningCount = 0;
  let afternoonCount = 0;
  let eveningCount = 0;
  let nightCount = 0;
  let totalMinutes = 0;
  let deepWorkCount = 0;

  const taskFrequency: Record<string, number> = {};

  let earliestTime = Infinity;
  let latestTime = -Infinity;

  focusSessions.forEach((s) => {
    try {
      const date = new Date(s.completedAt);
      if (!isNaN(date.getTime())) {
        activeDaysSet.add(formatLocalDate(date));
        const t = date.getTime();
        if (t < earliestTime) earliestTime = t;
        if (t > latestTime) latestTime = t;

        const h = date.getHours();
        hourlyCount[h] += s.durationMinutes;

        const dow = date.getDay(); // 0 = Sun, 6 = Sat
        dayOfWeekCount[dow] += s.durationMinutes;

        if (h >= 5 && h < 12) morningCount += s.durationMinutes;
        else if (h >= 12 && h < 18) afternoonCount += s.durationMinutes;
        else if (h >= 18 && h < 23) eveningCount += s.durationMinutes;
        else nightCount += s.durationMinutes;

        totalMinutes += s.durationMinutes;
        if (s.durationMinutes >= 40) deepWorkCount++;

        if (s.taskName) {
          taskFrequency[s.taskName] = (taskFrequency[s.taskName] || 0) + 1;
        }
      }
    } catch {
      // ignore
    }
  });

  const totalActiveDays = activeDaysSet.size;
  const now = Date.now();
  const daysSinceFirst =
    earliestTime !== Infinity
      ? Math.max(1, Math.ceil((now - earliestTime) / (1000 * 60 * 60 * 24)))
      : 1;

  const isUnlocked = totalActiveDays >= 30 || (daysSinceFirst >= 30 && focusSessions.length > 0);
  const progressDays = Math.min(30, Math.max(totalActiveDays, 0));

  // Circadian distribution
  const totalCircadianMinutes = Math.max(1, morningCount + afternoonCount + eveningCount + nightCount);
  const circadian = {
    morning: morningCount / totalCircadianMinutes,
    afternoon: afternoonCount / totalCircadianMinutes,
    evening: eveningCount / totalCircadianMinutes,
    night: nightCount / totalCircadianMinutes,
  };

  // Hourly density normalized (0 to 1)
  const maxHour = Math.max(...hourlyCount, 1);
  const hourlyDensity = hourlyCount.map((c) => c / maxHour);

  // Day of week rhythm normalized (0 to 1)
  const maxDow = Math.max(...dayOfWeekCount, 1);
  const dayOfWeekRhythm = dayOfWeekCount.map((c) => c / maxDow);

  // Peak Hour
  let peakHour = 9;
  let peakVal = -1;
  hourlyCount.forEach((val, hour) => {
    if (val > peakVal) {
      peakVal = val;
      peakHour = hour;
    }
  });

  // Average session duration
  const totalSessions = focusSessions.length;
  const averageSessionDuration =
    totalSessions > 0 ? Math.round((totalMinutes / totalSessions) * 10) / 10 : 0;

  const deepWorkRatio = totalSessions > 0 ? deepWorkCount / totalSessions : 0;

  // Flow consistency: ratio of active days in range, scaled to 0-100%
  const flowConsistency =
    totalSessions > 0
      ? Math.min(
          100,
          Math.max(45, Math.round((totalActiveDays / Math.max(totalActiveDays, 30)) * 100))
        )
      : 0;

  // Archetype determination
  let archetypeTitle = 'The Quantum Poly-Focuser';
  let archetypeDescription =
    'Seamlessly adapts attention span and rhythm across diverse cognitive demands.';

  if (totalSessions === 0) {
    archetypeTitle = 'Genesis Genome';
    archetypeDescription =
      'Your 30-day focus genome is clean and pristine. Complete sessions to synthesize your unique fingerprint from scratch.';
  } else if (circadian.morning >= 0.42) {
    archetypeTitle = 'The Dawn Architect';
    archetypeDescription =
      'Channels pristine clarity at sunrise, engineering monumental progress before the world wakes.';
  } else if (circadian.night >= 0.3) {
    archetypeTitle = 'The Midnight Alchemist';
    archetypeDescription =
      'Synthesizes deep breakthroughs in nocturnal silence when external distractions dissolve.';
  } else if (circadian.afternoon >= 0.45) {
    archetypeTitle = 'The Solar Dynamo';
    archetypeDescription =
      'Rides the peak biological crest of the afternoon to power through high-intensity problem solving.';
  } else if (deepWorkRatio >= 0.5) {
    archetypeTitle = 'The Deep Diver';
    archetypeDescription =
      'Masters extended 45-60 minute cognitive immersions, penetrating complex technical depths effortlessly.';
  } else if (flowConsistency >= 85) {
    archetypeTitle = 'The Steady Metronome';
    archetypeDescription =
      'Unshakable day-in day-out consistency with ironclad discipline and predictable flow state triggers.';
  }

  // Generate deterministic Genome Hash
  const hashSeed = `${totalMinutes}_${totalSessions}_${peakHour}_${Math.round(circadian.morning * 100)}_${Math.round(circadian.night * 100)}`;
  let hashNum = 0;
  for (let i = 0; i < hashSeed.length; i++) {
    hashNum = (hashNum << 5) - hashNum + hashSeed.charCodeAt(i);
    hashNum |= 0;
  }
  const hexPart1 = Math.abs(hashNum).toString(16).padStart(4, '0').slice(0, 4).toUpperCase();
  const hexPart2 = Math.abs(hashNum * 31)
    .toString(16)
    .padStart(4, '0')
    .slice(0, 4)
    .toUpperCase();
  const genomeHash =
    totalSessions === 0
      ? '#GENESIS-0000-00D'
      : `#DNA-${hexPart1}-${hexPart2}-30D`;

  // Top tasks
  const topTasks = Object.entries(taskFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([t]) => t);

  // Date Range
  const startD = earliestTime !== Infinity ? new Date(earliestTime) : new Date();
  const endD = latestTime !== -Infinity ? new Date(latestTime) : new Date();

  return {
    totalActiveDays,
    daysSinceFirstSession: daysSinceFirst,
    isUnlocked,
    progressDays,
    totalFocusMinutes: totalMinutes,
    totalSessions,
    averageSessionDuration,
    peakHour,
    circadian,
    dayOfWeekRhythm,
    hourlyDensity,
    flowConsistency,
    deepWorkRatio,
    archetypeTitle,
    archetypeDescription,
    genomeHash,
    topTasks,
    dateRange: {
      start: startD.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      end: endD.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
    },
  };
}

/**
 * 1. BIOMETRIC FINGERPRINT RENDERER
 * Generates unique organic friction ridges and whorls mathematically modulated by 30-day focus data
 */
export function renderBiometricFingerprint(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  metrics: FocusDnaMetrics,
  palette: DnaPaletteDef
) {
  ctx.save();

  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.min(width, height) * 0.44;

  // Background subtle radial glow
  const glowGrad = ctx.createRadialGradient(
    centerX,
    centerY,
    10,
    centerX,
    centerY,
    maxRadius * 1.3
  );
  glowGrad.addColorStop(0, palette.glow);
  glowGrad.addColorStop(0.7, 'transparent');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, width, height);

  // Core whorl center offset based on peak hour and morning/night skew
  const angleOffset = (metrics.peakHour / 24) * Math.PI * 2;
  const coreSkewX = Math.cos(angleOffset) * (width * 0.04);
  const coreSkewY = Math.sin(angleOffset) * (height * 0.05);

  const coreX = centerX + coreSkewX;
  const coreY = centerY + coreSkewY;

  // Ridge count based on active days and sessions
  const numRidges = 36;
  const baseSpacing = maxRadius / numRidges;

  // Draw concentric biometric friction ridges
  for (let rIndex = 1; rIndex <= numRidges; rIndex++) {
    const baseR = rIndex * baseSpacing;
    const progress = rIndex / numRidges;

    // Harmonic wave parameters influenced by focus data
    const hourMod = metrics.hourlyDensity[rIndex % 24];
    const dowMod = metrics.dayOfWeekRhythm[rIndex % 7];
    const waveFreq = 3 + (rIndex % 4) + (metrics.circadian.night > 0.3 ? 1 : 0);
    const waveAmp = (baseSpacing * 0.35 + hourMod * 6) * (progress > 0.15 ? 1 : progress * 4);

    // Color gradient across the ridges from core to exterior
    const ridgeGrad = ctx.createLinearGradient(
      centerX - maxRadius,
      centerY - maxRadius,
      centerX + maxRadius,
      centerY + maxRadius
    );
    ridgeGrad.addColorStop(0, palette.primary);
    ridgeGrad.addColorStop(0.5, palette.secondary);
    ridgeGrad.addColorStop(1, palette.accent);

    ctx.beginPath();
    ctx.strokeStyle = ridgeGrad;
    ctx.lineWidth = 1.6 + (rIndex % 5 === 0 ? 0.8 : 0) + dowMod * 0.8;
    ctx.lineCap = 'round';

    // Minutiae breaks (fingerprint characteristic deltas & loops)
    const hasGap = (rIndex * 7 + 3) % 9 === 0 && rIndex > 8 && rIndex < numRidges - 4;
    const gapStartAngle = ((rIndex * 47) % 360) * (Math.PI / 180);
    const gapLength = 0.35 + (rIndex % 3) * 0.15;

    const pointsCount = 180;
    let isDrawing = false;

    for (let p = 0; p <= pointsCount; p++) {
      const theta = (p / pointsCount) * Math.PI * 2;

      // Handle gap
      if (hasGap) {
        const angleDiff = Math.abs((theta - gapStartAngle + Math.PI * 4) % (Math.PI * 2));
        if (angleDiff < gapLength) {
          if (isDrawing) {
            ctx.stroke();
            ctx.beginPath();
            isDrawing = false;
          }
          continue;
        }
      }

      // Biometric loop deformation: oval elongation plus harmonic wobble
      const ovalFactorY = 1.18 - (metrics.circadian.morning * 0.2);
      const warp = Math.sin(theta * waveFreq + rIndex * 0.4) * waveAmp;
      const swirl = Math.cos(theta * 2 + angleOffset) * (baseSpacing * 0.25);

      const r = baseR + warp + swirl;
      const x = coreX + Math.cos(theta) * r;
      const y = coreY + Math.sin(theta) * r * ovalFactorY;

      if (!isDrawing) {
        ctx.moveTo(x, y);
        isDrawing = true;
      } else {
        ctx.lineTo(x, y);
      }
    }

    if (isDrawing) {
      ctx.stroke();
    }
  }

  // Center Core Spiral / Deltoid point
  ctx.beginPath();
  ctx.arc(coreX, coreY, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = palette.accent;
  ctx.shadowColor = palette.secondary;
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Cardinal Biometric Calibration Ticks (Outer Ring)
  const tickRadius = maxRadius * 1.06;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;

  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    const isMajor = i % 12 === 0;
    const isMedium = i % 4 === 0;
    const len = isMajor ? 12 : isMedium ? 7 : 3.5;

    const x1 = centerX + Math.cos(angle) * tickRadius;
    const y1 = centerY + Math.sin(angle) * tickRadius;
    const x2 = centerX + Math.cos(angle) * (tickRadius + len);
    const y2 = centerY + Math.sin(angle) * (tickRadius + len);

    ctx.beginPath();
    ctx.strokeStyle = isMajor ? palette.primary : palette.border;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Cardinal Crosshairs
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(centerX - maxRadius * 1.1, centerY);
  ctx.lineTo(centerX + maxRadius * 1.1, centerY);
  ctx.moveTo(centerX, centerY - maxRadius * 1.1);
  ctx.lineTo(centerX, centerY + maxRadius * 1.1);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

/**
 * 2. DNA HELIX RENDERER
 * Generates double helical chromosomal lattice where 30 nucleotide rungs represent 30 focus days
 */
export function renderDnaHelix(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  metrics: FocusDnaMetrics,
  palette: DnaPaletteDef
) {
  ctx.save();

  const centerX = width / 2;
  const startY = height * 0.12;
  const endY = height * 0.88;
  const totalLength = endY - startY;
  const helixWidth = Math.min(width, height) * 0.34;

  // Background glow
  const bgGlow = ctx.createRadialGradient(centerX, height / 2, 20, centerX, height / 2, width * 0.4);
  bgGlow.addColorStop(0, palette.glow);
  bgGlow.addColorStop(0.8, 'transparent');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, width, height);

  const numRungs = 30; // 30 days of Focus DNA
  const rungsStep = totalLength / numRungs;
  const turns = 2.8;

  // Collect points for strands
  const strand1Points: Array<{ x: number; y: number; z: number }> = [];
  const strand2Points: Array<{ x: number; y: number; z: number }> = [];

  for (let i = 0; i <= numRungs; i++) {
    const y = startY + i * rungsStep;
    const phase = (i / numRungs) * Math.PI * 2 * turns;

    const xOffset = Math.sin(phase) * (helixWidth / 2);
    const z = Math.cos(phase); // for pseudo-3D depth

    strand1Points.push({ x: centerX + xOffset, y, z });
    strand2Points.push({ x: centerX - xOffset, y, z: -z });
  }

  // Draw Base-pair Rungs (connecting rungs for each day)
  for (let i = 0; i < numRungs; i++) {
    const p1 = strand1Points[i];
    const p2 = strand2Points[i];
    const dayProgress = i / numRungs;
    const hourIntensity = metrics.hourlyDensity[(i * 3) % 24];

    // Pseudo-3D opacity
    const avgZ = (p1.z + p2.z) / 2;
    const alpha = 0.4 + (avgZ + 1) * 0.3;

    const rungGrad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
    rungGrad.addColorStop(0, palette.primary);
    rungGrad.addColorStop(0.5, palette.accent);
    rungGrad.addColorStop(1, palette.secondary);

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.strokeStyle = rungGrad;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 2 + hourIntensity * 2;
    ctx.stroke();

    // Hydrogen bond node in the center of the rung
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;
    ctx.beginPath();
    ctx.arc(midX, midY, 2.5 + hourIntensity * 2, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    // Day marker indicator on the side
    if (i % 5 === 0) {
      ctx.fillStyle = palette.mutedText;
      ctx.font = '9px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`D${i + 1}`, p1.x < p2.x ? p1.x - 14 : p2.x - 14, midY + 3);
    }
  }

  ctx.globalAlpha = 1.0;

  // Draw Strand 1
  ctx.beginPath();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = palette.primary;
  ctx.shadowColor = palette.primary;
  ctx.shadowBlur = 8;
  strand1Points.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  // Draw Strand 2
  ctx.beginPath();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = palette.secondary;
  ctx.shadowColor = palette.secondary;
  ctx.shadowBlur = 8;
  strand2Points.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Node spheres along strands
  strand1Points.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();
  });

  strand2Points.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = palette.secondary;
    ctx.fill();
  });

  ctx.restore();
}

/**
 * 3. CHRONO-MANDALA (CIRCADIAN RADAR) RENDERER
 * 24-Hour radial polar coordinate mandala displaying chronotype rhythms and harmonic focus petals
 */
export function renderChronoMandala(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  metrics: FocusDnaMetrics,
  palette: DnaPaletteDef
) {
  ctx.save();

  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.min(width, height) * 0.42;

  // Background glow
  const glow = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, maxRadius * 1.2);
  glow.addColorStop(0, palette.glow);
  glow.addColorStop(0.7, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Concentric orbital rings (0.25, 0.5, 0.75, 1.0)
  [0.25, 0.5, 0.75, 1.0].forEach((ratio) => {
    ctx.beginPath();
    ctx.arc(centerX, centerY, maxRadius * ratio, 0, Math.PI * 2);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // 24 Hour radial axes with focus density amplitudes
  const hourPoints: Array<{ x: number; y: number; r: number; hour: number }> = [];

  for (let h = 0; h < 24; h++) {
    const angle = (h / 24) * Math.PI * 2 - Math.PI / 2;
    const density = metrics.hourlyDensity[h];
    const r = maxRadius * (0.22 + density * 0.78);

    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;
    hourPoints.push({ x, y, r, hour: h });

    // Radial guide line
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + Math.cos(angle) * (maxRadius * 1.05),
      centerY + Math.sin(angle) * (maxRadius * 1.05)
    );
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = h % 6 === 0 ? 1.5 : 0.6;
    ctx.stroke();

    // Hour label at key cardinal hours (0, 6, 12, 18)
    if (h % 6 === 0) {
      const labelX = centerX + Math.cos(angle) * (maxRadius * 1.14);
      const labelY = centerY + Math.sin(angle) * (maxRadius * 1.14);
      ctx.fillStyle = palette.mutedText;
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = h === 0 ? '00:00' : h === 6 ? '06:00' : h === 12 ? '12:00' : '18:00';
      ctx.fillText(label, labelX, labelY);
    }
  }

  // Draw 24-Hour Focus Polygon Web
  ctx.beginPath();
  hourPoints.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();

  // Polygon gradient fill
  const polyGrad = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, maxRadius);
  polyGrad.addColorStop(0, palette.secondary);
  polyGrad.addColorStop(0.7, palette.primary);
  polyGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = polyGrad;
  ctx.globalAlpha = 0.35;
  ctx.fill();
  ctx.globalAlpha = 1.0;

  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = palette.primary;
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Harmonic Petals / Curvilinear Loops (7 Days of the Week)
  for (let d = 0; d < 7; d++) {
    const angle1 = (d / 7) * Math.PI * 2;
    const angle2 = ((d + 1) / 7) * Math.PI * 2;
    const dowPower = metrics.dayOfWeekRhythm[d];
    const petalRadius = maxRadius * (0.35 + dowPower * 0.55);

    const cpRadius = petalRadius * 1.4;
    const cpAngle = (angle1 + angle2) / 2;

    const x1 = centerX + Math.cos(angle1) * (maxRadius * 0.2);
    const y1 = centerY + Math.sin(angle1) * (maxRadius * 0.2);
    const x2 = centerX + Math.cos(angle2) * (maxRadius * 0.2);
    const y2 = centerY + Math.sin(angle2) * (maxRadius * 0.2);
    const cpx = centerX + Math.cos(cpAngle) * cpRadius;
    const cpy = centerY + Math.sin(cpAngle) * cpRadius;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cpx, cpy, x2, y2);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.65;
    ctx.stroke();
    ctx.globalAlpha = 1.0;
  }

  // Peak Hour Solar Flare Starburst
  const peakAngle = (metrics.peakHour / 24) * Math.PI * 2 - Math.PI / 2;
  const peakR = maxRadius * (0.22 + metrics.hourlyDensity[metrics.peakHour] * 0.78);
  const peakX = centerX + Math.cos(peakAngle) * peakR;
  const peakY = centerY + Math.sin(peakAngle) * peakR;

  // Starburst
  ctx.beginPath();
  ctx.arc(peakX, peakY, 6, 0, Math.PI * 2);
  ctx.fillStyle = palette.accent;
  ctx.shadowColor = palette.accent;
  ctx.shadowBlur = 16;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Star ring
  ctx.beginPath();
  ctx.arc(peakX, peakY, 12, 0, Math.PI * 2);
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

/**
 * 4. TOPOGRAPHIC ELEVATION CONTOURS RENDERER
 * Generates concentric isoline elevation contours representing cognitive endurance terrain
 */
export function renderTopographicContours(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  metrics: FocusDnaMetrics,
  palette: DnaPaletteDef
) {
  ctx.save();

  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.min(width, height) * 0.42;

  // Background glow
  const glow = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, maxRadius * 1.3);
  glow.addColorStop(0, palette.glow);
  glow.addColorStop(0.7, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const contourLevels = 26;
  const baseSpacing = maxRadius / contourLevels;

  for (let c = 1; c <= contourLevels; c++) {
    const baseR = c * baseSpacing;
    const progress = c / contourLevels;

    // Harmonic wave parameters influenced by 30-day focus data
    const hourFactor = metrics.hourlyDensity[c % 24];
    const dowFactor = metrics.dayOfWeekRhythm[c % 7];

    ctx.beginPath();
    const isIndexContour = c % 5 === 0;
    ctx.lineWidth = isIndexContour ? 2.0 : 1.0;
    ctx.strokeStyle = isIndexContour ? palette.primary : palette.border;

    const steps = 140;
    for (let s = 0; s <= steps; s++) {
      const angle = (s / steps) * Math.PI * 2;

      // Topographic warping functions
      const wave1 = Math.sin(angle * 3 + c * 0.3) * (baseSpacing * 0.4 + hourFactor * 5);
      const wave2 = Math.cos(angle * 5 - c * 0.2) * (baseSpacing * 0.25 + dowFactor * 4);
      const elevationPeak = Math.exp(-Math.pow(angle - (metrics.peakHour / 24) * Math.PI * 2, 2) * 2) * 14;

      const r = baseR + wave1 + wave2 + elevationPeak;
      const x = centerX + Math.cos(angle) * r;
      const y = centerY + Math.sin(angle) * r * 1.1;

      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Elevation label on index contours
    if (isIndexContour && c > 8) {
      const labelAngle = Math.PI * 0.25;
      const labelR = baseR * 1.05;
      const lx = centerX + Math.cos(labelAngle) * labelR;
      const ly = centerY + Math.sin(labelAngle) * labelR * 1.1;

      ctx.fillStyle = palette.mutedText;
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${c * 100}m`, lx, ly);
    }
  }

  // Peak Summit marker
  ctx.beginPath();
  ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
  ctx.fillStyle = palette.accent;
  ctx.fill();

  ctx.restore();
}

/**
 * High-Resolution Composite Card Exporter
 * Renders the full shareable aesthetic card (1080 x 1350) ready for export, download, and social sharing
 */
export function exportDnaCardToCanvas(
  metrics: FocusDnaMetrics,
  graphType: FocusGraphType,
  paletteId: FocusDnaPalette,
  cardWidth = 1080,
  cardHeight = 1350
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = cardWidth;
  canvas.height = cardHeight;
  const ctx = canvas.getContext('2d')!;
  const palette = DNA_PALETTES[paletteId];

  // 1. Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, cardHeight);
  bgGrad.addColorStop(0, palette.bgGradient[0]);
  bgGrad.addColorStop(1, palette.bgGradient[1]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, cardWidth, cardHeight);

  // 2. Subtle perimeter framing border
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, cardWidth - 72, cardHeight - 72);

  // Corner tech ticks
  const cornerLen = 24;
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 3;
  // Top-left
  ctx.beginPath();
  ctx.moveTo(36, 36 + cornerLen);
  ctx.lineTo(36, 36);
  ctx.lineTo(36 + cornerLen, 36);
  ctx.stroke();
  // Top-right
  ctx.beginPath();
  ctx.moveTo(cardWidth - 36 - cornerLen, 36);
  ctx.lineTo(cardWidth - 36, 36);
  ctx.lineTo(cardWidth - 36, 36 + cornerLen);
  ctx.stroke();
  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(36, cardHeight - 36 - cornerLen);
  ctx.lineTo(36, cardHeight - 36);
  ctx.lineTo(36 + cornerLen, cardHeight - 36);
  ctx.stroke();
  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(cardWidth - 36 - cornerLen, cardHeight - 36);
  ctx.lineTo(cardWidth - 36, cardHeight - 36);
  ctx.lineTo(cardWidth - 36, cardHeight - 36 - cornerLen);
  ctx.stroke();

  // 3. Card Header
  ctx.fillStyle = palette.primary;
  ctx.font = 'bold 16px "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('STUDY FOCUS • 30-DAY FOCUS DNA', 64, 84);

  ctx.fillStyle = palette.text;
  ctx.font = 'bold 36px "Space Mono", monospace, sans-serif';
  ctx.fillText(metrics.genomeHash, 64, 128);

  ctx.fillStyle = palette.mutedText;
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${metrics.dateRange.start} – ${metrics.dateRange.end}`, cardWidth - 64, 84);
  ctx.fillText('30 Days Sequenced', cardWidth - 64, 114);

  // Divider Line
  ctx.beginPath();
  ctx.moveTo(64, 154);
  ctx.lineTo(cardWidth - 64, 154);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  // 4. Center Generative Artwork
  const artBoxWidth = cardWidth - 128;
  const artBoxHeight = 700;
  const artCenterX = cardWidth / 2;
  const artCenterY = 530;

  ctx.save();
  ctx.translate(artCenterX - artBoxWidth / 2, artCenterY - artBoxHeight / 2);

  if (graphType === 'fingerprint') {
    renderBiometricFingerprint(ctx, artBoxWidth, artBoxHeight, metrics, palette);
  } else if (graphType === 'helix') {
    renderDnaHelix(ctx, artBoxWidth, artBoxHeight, metrics, palette);
  } else if (graphType === 'mandala') {
    renderChronoMandala(ctx, artBoxWidth, artBoxHeight, metrics, palette);
  } else {
    renderTopographicContours(ctx, artBoxWidth, artBoxHeight, metrics, palette);
  }
  ctx.restore();

  // 5. Archetype & Subtitle Section
  const footerTop = 930;

  // Archetype Badge
  ctx.fillStyle = palette.primary;
  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('COGNITIVE ARCHETYPE', cardWidth / 2, footerTop);

  // Archetype Title
  ctx.fillStyle = palette.accent;
  ctx.font = 'bold 42px "Space Mono", monospace, sans-serif';
  ctx.fillText(metrics.archetypeTitle.toUpperCase(), cardWidth / 2, footerTop + 46);

  // Archetype Description
  ctx.fillStyle = palette.mutedText;
  ctx.font = '18px sans-serif';
  ctx.fillText(`“${metrics.archetypeDescription}”`, cardWidth / 2, footerTop + 80);

  // 6. 4 Metric Statistics Tiles
  const tileY = footerTop + 120;
  const tileWidth = (cardWidth - 128 - 48) / 4;
  const tileHeight = 100;

  const totalHours = (metrics.totalFocusMinutes / 60).toFixed(1);
  const peakTimeStr = `${String(metrics.peakHour).padStart(2, '0')}:00`;

  const stats = [
    { label: 'TOTAL FOCUS', val: `${totalHours} hrs`, sub: `${metrics.totalSessions} sessions` },
    { label: 'PEAK WINDOW', val: peakTimeStr, sub: `${Math.round(metrics.circadian.morning * 100)}% Morning` },
    { label: 'FLOW CONSISTENCY', val: `${metrics.flowConsistency}%`, sub: `${metrics.totalActiveDays} Active Days` },
    { label: 'AVG SESSION', val: `${metrics.averageSessionDuration}m`, sub: `${Math.round(metrics.deepWorkRatio * 100)}% Deep Work` },
  ];

  stats.forEach((s, idx) => {
    const tx = 64 + idx * (tileWidth + 16);

    // Box background
    ctx.fillStyle = palette.cardBg;
    ctx.fillRect(tx, tileY, tileWidth, tileHeight);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(tx, tileY, tileWidth, tileHeight);

    // Box text
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.mutedText;
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.fillText(s.label, tx + 14, tileY + 24);

    ctx.fillStyle = palette.text;
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.fillText(s.val, tx + 14, tileY + 56);

    ctx.fillStyle = palette.primary;
    ctx.font = '12px sans-serif';
    ctx.fillText(s.sub, tx + 14, tileY + 82);
  });

  // 7. Footer Watermark
  ctx.fillStyle = palette.mutedText;
  ctx.font = '13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Generated uniquely from real study sessions with Study Focus Timer', cardWidth / 2, cardHeight - 60);

  return canvas;
}
