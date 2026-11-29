import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { SkillGapItem } from '../types/nexora';

interface RadarDatum {
  key: string;
  label: string;
  shortLabel: string;
  current: number; // 0..3
  standard: number; // 1..3
  gap: number;
  readinessPercent: number;
  skills: SkillGapItem[];
}

interface SkillRadarChartProps {
  gaps: SkillGapItem[];
  careerTitle: string;
}

const MAX_LEVEL = 3;

function shortenAxisLabel(label: string, maxLen = 18): string {
  if (label.length <= maxLen) return label;
  const words = label.split(/\s+/);
  if (words.length >= 2 && words[0].length <= maxLen - 4) {
    return `${words[0]} ${words[1].slice(0, Math.max(3, maxLen - words[0].length - 2))}.`;
  }
  return `${label.slice(0, maxLen - 1)}…`;
}

export function SkillRadarChart({ gaps, careerTitle }: SkillRadarChartProps) {
  const [viewMode, setViewMode] = useState<'domain' | 'skill'>('domain');
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [chartSize, setChartSize] = useState<number>(420);

  // Aggregate skills either by technical domain (category) or individually
  const data = useMemo<RadarDatum[]>(() => {
    if (viewMode === 'skill') {
      return [...gaps]
        .sort((a, b) => a.stageOrder - b.stageOrder || a.skillName.localeCompare(b.skillName))
        .map((g) => ({
          key: g.skillId,
          label: g.skillName,
          shortLabel: shortenAxisLabel(g.skillName, 16),
          current: g.currentLevel,
          standard: g.requiredLevel,
          gap: g.gap,
          readinessPercent:
            g.requiredLevel > 0
              ? Math.round((Math.min(g.currentLevel, g.requiredLevel) / g.requiredLevel) * 100)
              : 100,
          skills: [g],
        }));
    }

    const byDomain = new Map<string, SkillGapItem[]>();
    for (const item of gaps) {
      const domain = item.category || 'General';
      const list = byDomain.get(domain) ?? [];
      list.push(item);
      byDomain.set(domain, list);
    }

    const aggregated: RadarDatum[] = [];
    for (const [domain, items] of byDomain.entries()) {
      const avgCurrent =
        items.reduce((sum, s) => sum + s.currentLevel, 0) / Math.max(1, items.length);
      const avgStandard =
        items.reduce((sum, s) => sum + s.requiredLevel, 0) / Math.max(1, items.length);
      const achieved = items.reduce((sum, s) => sum + Math.min(s.currentLevel, s.requiredLevel), 0);
      const maxPts = items.reduce((sum, s) => sum + s.requiredLevel, 0);

      aggregated.push({
        key: domain,
        label: domain,
        shortLabel: shortenAxisLabel(domain, 18),
        current: Number(avgCurrent.toFixed(2)),
        standard: Number(avgStandard.toFixed(2)),
        gap: Number(Math.max(0, avgStandard - avgCurrent).toFixed(2)),
        readinessPercent: maxPts > 0 ? Math.round((achieved / maxPts) * 100) : 0,
        skills: items,
      });
    }

    return aggregated.sort((a, b) => {
      const stageA = Math.min(...a.skills.map((s) => s.stageOrder));
      const stageB = Math.min(...b.skills.map((s) => s.stageOrder));
      if (stageA !== stageB) return stageA - stageB;
      return a.label.localeCompare(b.label);
    });
  }, [gaps, viewMode]);

  // Keep active selection valid when switching modes or data updates
  useEffect(() => {
    if (data.length === 0) {
      setActiveKey(null);
      return;
    }
    if (!activeKey || !data.some((d) => d.key === activeKey)) {
      // Default focus to domain with largest gap so insight is immediate
      const highestGap = [...data].sort((a, b) => b.gap - a.gap)[0];
      setActiveKey(highestGap?.key ?? data[0].key);
    }
  }, [data, activeKey]);

  // Responsive SVG sizing via ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setChartSize(Math.max(300, Math.min(480, Math.floor(width))));
      }
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Render D3 Radar Chart
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || data.length < 3) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = chartSize;
    const height = chartSize;
    const margin = Math.max(66, Math.round(chartSize * 0.19));
    const radius = Math.max(70, Math.min(width, height) / 2 - margin);
    const angleSlice = (Math.PI * 2) / data.length;

    const rScale = d3.scaleLinear().domain([0, MAX_LEVEL]).range([0, radius]);

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    // Subtle radial gradient definition for user proficiency polygon
    const defs = svg.append('defs');
    const userGrad = defs
      .append('radialGradient')
      .attr('id', 'nexora-radar-user-fill')
      .attr('cx', '50%')
      .attr('cy', '50%')
      .attr('r', '50%');
    userGrad.append('stop').attr('offset', '0%').attr('stop-color', '#3B82F6').attr('stop-opacity', 0.42);
    userGrad.append('stop').attr('offset', '100%').attr('stop-color', '#06B6D4').attr('stop-opacity', 0.18);

    // 1. Concentric benchmark rings (Levels 1, 2, 3) rendered as crisp polygons
    const levels = [1, 2, 3];
    const gridGroup = g.append('g').attr('class', 'radar-grid');

    levels.forEach((level) => {
      const r = rScale(level);
      const ringPoints = data.map((_, i) => {
        const angle = i * angleSlice - Math.PI / 2;
        return [r * Math.cos(angle), r * Math.sin(angle)] as [number, number];
      });
      ringPoints.push(ringPoints[0]);

      gridGroup
        .append('path')
        .attr('d', d3.line()(ringPoints) || '')
        .attr('fill', level === 3 ? 'rgba(15, 23, 42, 0.45)' : 'none')
        .attr('stroke', level === 3 ? 'rgba(148, 163, 184, 0.28)' : 'rgba(148, 163, 184, 0.14)')
        .attr('stroke-width', 1);

      // Numeric level scale indicator along vertical top spoke
      gridGroup
        .append('text')
        .attr('x', 5)
        .attr('y', -r + 4)
        .attr('fill', '#64748B')
        .attr('font-size', '10px')
        .attr('font-family', 'JetBrains Mono, monospace')
        .text(`${level}.0`);
    });

    // 2. Radial axis spokes & labels
    const axisGroup = g.append('g').attr('class', 'radar-axes');

    data.forEach((d, i) => {
      const angle = i * angleSlice - Math.PI / 2;
      const xEnd = radius * Math.cos(angle);
      const yEnd = radius * Math.sin(angle);
      const isSelected = d.key === activeKey;

      axisGroup
        .append('line')
        .attr('x1', 0)
        .attr('y1', 0)
        .attr('x2', xEnd)
        .attr('y2', yEnd)
        .attr('stroke', isSelected ? 'rgba(56, 189, 248, 0.55)' : 'rgba(148, 163, 184, 0.16)')
        .attr('stroke-width', isSelected ? 1.5 : 1);

      const labelRadius = radius + 16;
      const lx = labelRadius * Math.cos(angle);
      const ly = labelRadius * Math.sin(angle);

      let textAnchor: 'start' | 'middle' | 'end' = 'middle';
      if (Math.cos(angle) > 0.18) textAnchor = 'start';
      else if (Math.cos(angle) < -0.18) textAnchor = 'end';

      let dy = '0.35em';
      if (Math.sin(angle) < -0.75) dy = '-0.2em';
      else if (Math.sin(angle) > 0.75) dy = '0.9em';

      axisGroup
        .append('text')
        .attr('x', lx)
        .attr('y', ly)
        .attr('dy', dy)
        .attr('text-anchor', textAnchor)
        .attr('fill', isSelected ? '#F8FAFC' : '#94A3B8')
        .attr('font-size', viewMode === 'skill' ? '10.5px' : '11.5px')
        .attr('font-weight', isSelected ? '600' : '500')
        .attr('font-family', 'DM Sans, sans-serif')
        .style('cursor', 'pointer')
        .text(d.shortLabel)
        .on('mouseenter', () => setActiveKey(d.key))
        .on('click', () => setActiveKey(d.key));
    });

    // 3. Radial path generator (angles start at 12 o'clock)
    const radialLine = d3
      .lineRadial<number>()
      .radius((val) => rScale(val))
      .angle((_, i) => i * angleSlice)
      .curve(d3.curveLinearClosed);

    // 4. Industry Standard (Required Target) Polygon
    const standardValues = data.map((d) => d.standard);
    g.append('path')
      .datum(standardValues)
      .attr('d', radialLine)
      .attr('fill', 'rgba(6, 182, 212, 0.08)')
      .attr('stroke', '#22D3EE')
      .attr('stroke-width', 1.75)
      .attr('stroke-dasharray', '5,4')
      .attr('stroke-linejoin', 'round');

    // 5. Current Student Proficiency Polygon
    const currentValues = data.map((d) => d.current);
    g.append('path')
      .datum(currentValues)
      .attr('d', radialLine)
      .attr('fill', 'url(#nexora-radar-user-fill)')
      .attr('stroke', '#3B82F6')
      .attr('stroke-width', 2.25)
      .attr('stroke-linejoin', 'round');

    // 6. Interactive Vertex Markers for both series
    const pointsGroup = g.append('g').attr('class', 'radar-points');

    data.forEach((d, i) => {
      const angle = i * angleSlice - Math.PI / 2;
      const sx = rScale(d.standard) * Math.cos(angle);
      const sy = rScale(d.standard) * Math.sin(angle);
      const cx = rScale(d.current) * Math.cos(angle);
      const cy = rScale(d.current) * Math.sin(angle);
      const isSelected = d.key === activeKey;

      // Industry Standard marker
      pointsGroup
        .append('circle')
        .attr('cx', sx)
        .attr('cy', sy)
        .attr('r', isSelected ? 4.5 : 3)
        .attr('fill', '#070B14')
        .attr('stroke', '#22D3EE')
        .attr('stroke-width', 1.75)
        .style('cursor', 'pointer')
        .on('mouseenter', () => setActiveKey(d.key))
        .on('click', () => setActiveKey(d.key));

      // Current Proficiency marker
      pointsGroup
        .append('circle')
        .attr('cx', cx)
        .attr('cy', cy)
        .attr('r', isSelected ? 5.5 : 3.75)
        .attr('fill', '#3B82F6')
        .attr('stroke', '#F8FAFC')
        .attr('stroke-width', isSelected ? 2 : 1.25)
        .style('cursor', 'pointer')
        .on('mouseenter', () => setActiveKey(d.key))
        .on('click', () => setActiveKey(d.key));

      // Generous invisible hit area along the spoke for effortless pointer interaction
      pointsGroup
        .append('circle')
        .attr('cx', cx)
        .attr('cy', cy)
        .attr('r', 14)
        .attr('fill', 'transparent')
        .style('cursor', 'pointer')
        .on('mouseenter', () => setActiveKey(d.key))
        .on('click', () => setActiveKey(d.key));
    });
  }, [data, activeKey, chartSize, viewMode]);

  const activeDatum = data.find((d) => d.key === activeKey) ?? data[0] ?? null;

  if (data.length < 3) {
    return null;
  }

  return (
    <section
      aria-label="Proficiency vs Industry Standard Radar Chart"
      className="rounded-xl border border-slate-800/90 bg-[#0D1322] overflow-hidden"
    >
      {/* Header with series legend & Domain/Skill view switcher */}
      <div className="p-5 sm:p-6 border-b border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-50">
            Technical Proficiency vs. Industry Standard
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {careerTitle} benchmark comparison across{' '}
            <span className="font-mono tabular-nums">{data.length}</span>{' '}
            {viewMode === 'domain' ? 'technical domains' : 'individual skills'} (scale 0.0 – 3.0)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Clean inline legend (no pill boxes) */}
          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span
                className="w-3.5 h-0.5 bg-blue-500 inline-block"
                aria-hidden="true"
              />
              <span>Your Proficiency</span>
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span
                className="w-3.5 h-0.5 border-t-2 border-dashed border-cyan-400 inline-block"
                aria-hidden="true"
              />
              <span>Industry Standard</span>
            </span>
          </div>

          {/* Interactive segmented mode toggle */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#070B14] border border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('domain')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'domain'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              By Domain
            </button>
            <button
              type="button"
              onClick={() => setViewMode('skill')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'skill'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              By Skill
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Column Radar Canvas + Interactive Domain Inspector */}
      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: D3 SVG Radar Chart */}
        <div
          ref={containerRef}
          className="lg:col-span-7 flex flex-col items-center justify-center min-h-[320px]"
        >
          <svg
            ref={svgRef}
            width={chartSize}
            height={chartSize}
            role="img"
            aria-label={`Radar chart comparing your current proficiency against industry standards for ${careerTitle}`}
            className="max-w-full h-auto select-none overflow-visible"
          />
        </div>

        {/* Right: Synchronized Domain / Skill Inspector & Keyboard Selector */}
        <div className="lg:col-span-5 space-y-5 lg:border-l lg:border-slate-800/80 lg:pl-6">
          {activeDatum && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-cyan-400 font-medium">
                  {viewMode === 'domain' ? 'Selected Domain' : 'Selected Skill'}
                </p>
                <h4 className="mt-1 font-display text-lg font-semibold text-slate-50">
                  {activeDatum.label}
                </h4>
                <p className="mt-1 text-xs text-slate-400">
                  <span className="font-mono tabular-nums">{activeDatum.skills.length}</span>{' '}
                  {activeDatum.skills.length === 1 ? 'skill' : 'skills'} · Domain readiness{' '}
                  <span className="font-mono text-slate-200 tabular-nums">
                    {activeDatum.readinessPercent}%
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-800/80">
                <div>
                  <p className="text-xs text-slate-400">Current</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-blue-400 tabular-nums">
                    {activeDatum.current.toFixed(1)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Standard</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-cyan-300 tabular-nums">
                    {activeDatum.standard.toFixed(1)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Gap</p>
                  <p
                    className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                      activeDatum.gap > 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {activeDatum.gap > 0 ? `-${activeDatum.gap.toFixed(1)}` : '0.0'}
                  </p>
                </div>
              </div>

              {/* Skills inside selected domain */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-400">
                  {viewMode === 'domain' ? 'Skills in this Domain' : 'Skill Benchmark Detail'}
                </p>
                <ul className="space-y-2">
                  {activeDatum.skills.map((sk) => (
                    <li
                      key={sk.skillId}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="text-slate-200 truncate">{sk.skillName}</span>
                      <span className="font-mono text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                        <span className="text-blue-400">{sk.currentLevel}</span> /{' '}
                        <span className="text-cyan-300">{sk.requiredLevel}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Keyboard-accessible domain list for quick switching */}
          <div className="pt-4 border-t border-slate-800/80">
            <p className="text-xs font-medium text-slate-400 mb-2">
              Inspect {viewMode === 'domain' ? 'Domain' : 'Skill'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1 max-h-48 overflow-y-auto pr-1">
              {data.map((item) => {
                const isSelected = item.key === activeKey;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveKey(item.key)}
                    onFocus={() => setActiveKey(item.key)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs text-left transition-colors ${
                      isSelected
                        ? 'bg-blue-500/15 text-slate-50 font-medium'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="font-mono tabular-nums shrink-0 text-[11px]">
                      {item.current.toFixed(1)}/{item.standard.toFixed(1)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
