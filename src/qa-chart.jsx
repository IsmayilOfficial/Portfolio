import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const SUITE_DATA = [
  {
    name: 'Smoke',
    fullName: 'Smoke Suite',
    passRate: 98,
    bugDetection: 88,
    stack: 'Playwright + Pytest',
    cases: 42,
  },
  {
    name: 'Regression',
    fullName: 'Regression Suite',
    passRate: 94,
    bugDetection: 93,
    stack: 'Pytest + Playwright',
    cases: 164,
  },
  {
    name: 'API Tests',
    fullName: 'API Validation',
    passRate: 97,
    bugDetection: 91,
    stack: 'Postman + Pytest',
    cases: 86,
  },
  {
    name: 'UI E2E',
    fullName: 'UI End-to-End',
    passRate: 91,
    bugDetection: 95,
    stack: 'Playwright (Python)',
    cases: 74,
  },
  {
    name: 'Cross-Browser',
    fullName: 'Cross-Browser Matrix',
    passRate: 89,
    bugDetection: 86,
    stack: 'Chromium / Firefox / WebKit',
    cases: 60,
  },
  {
    name: 'SQL Checks',
    fullName: 'SQL Data Validation',
    passRate: 96,
    bugDetection: 92,
    stack: 'SQL + API Assertions',
    cases: 52,
  },
];

const SPRINT_DATA = [
  {
    name: 'Sprint 01',
    fullName: 'Sprint 01 Baseline',
    passRate: 84,
    bugDetection: 78,
    stack: 'Manual + Initial Pytest',
    cases: 95,
  },
  {
    name: 'Sprint 02',
    fullName: 'Sprint 02 API Coverage',
    passRate: 88,
    bugDetection: 84,
    stack: 'Postman + Pytest',
    cases: 120,
  },
  {
    name: 'Sprint 03',
    fullName: 'Sprint 03 E2E Core',
    passRate: 90,
    bugDetection: 87,
    stack: 'Playwright + Pytest',
    cases: 142,
  },
  {
    name: 'Sprint 04',
    fullName: 'Sprint 04 Regression',
    passRate: 93,
    bugDetection: 91,
    stack: 'Playwright + SQL',
    cases: 158,
  },
  {
    name: 'Sprint 05',
    fullName: 'Sprint 05 Hardening',
    passRate: 95,
    bugDetection: 93,
    stack: 'Full Automation Suite',
    cases: 175,
  },
  {
    name: 'Sprint 06',
    fullName: 'Sprint 06 Release Gate',
    passRate: 97,
    bugDetection: 94,
    stack: 'CI Regression + Smoke',
    cases: 190,
  },
];

function getThemeTokens() {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return isLight
    ? {
        grid: 'rgba(15, 23, 42, 0.08)',
        axis: '#475569',
        tooltipBg: '#FFFFFF',
        tooltipBorder: 'rgba(15, 23, 42, 0.16)',
        tooltipText: '#0F172A',
        tooltipMuted: '#475569',
        passBar: '#7C3AED',
        bugBar: '#0891B2',
        cursorFill: 'rgba(124, 58, 237, 0.06)',
      }
    : {
        grid: 'rgba(148, 163, 184, 0.12)',
        axis: '#94A3B8',
        tooltipBg: '#101627',
        tooltipBorder: 'rgba(148, 163, 184, 0.28)',
        tooltipText: '#F8FAFC',
        tooltipMuted: '#94A3B8',
        passBar: '#8B5CF6',
        bugBar: '#22D3EE',
        cursorFill: 'rgba(139, 92, 246, 0.09)',
      };
}

function CustomTooltip({ active, payload, tokens }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div
      style={{
        backgroundColor: tokens.tooltipBg,
        border: `1px solid ${tokens.tooltipBorder}`,
        borderRadius: '10px',
        padding: '0.75rem 0.95rem',
        boxShadow: '0 14px 30px -12px rgba(2, 6, 23, 0.45)',
        color: tokens.tooltipText,
        fontSize: '0.84rem',
        minWidth: '190px',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{row.fullName}</div>
      <div style={{ color: tokens.tooltipMuted, fontSize: '0.76rem', marginBottom: '0.5rem' }}>
        {row.stack} · {row.cases} checks
      </div>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginTop: '0.25rem',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '2px',
                backgroundColor: entry.color,
              }}
            />
            {entry.name}
          </span>
          <strong>{entry.value}%</strong>
        </div>
      ))}
    </div>
  );
}

function QAMetricsChart() {
  const [view, setView] = useState('suites');
  const [showPassRate, setShowPassRate] = useState(true);
  const [showBugDetection, setShowBugDetection] = useState(true);
  const [tokens, setTokens] = useState(getThemeTokens);
  const [selectedRow, setSelectedRow] = useState(null);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTokens(getThemeTokens());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const data = view === 'suites' ? SUITE_DATA : SPRINT_DATA;

  const summary = useMemo(() => {
    const avgPass = Math.round(data.reduce((acc, item) => acc + item.passRate, 0) / data.length);
    const avgBug = Math.round(data.reduce((acc, item) => acc + item.bugDetection, 0) / data.length);
    const totalCases = data.reduce((acc, item) => acc + item.cases, 0);
    return { avgPass, avgBug, totalCases };
  }, [data]);

  const toggleSeries = (series) => {
    if (series === 'pass') {
      if (showPassRate && !showBugDetection) return;
      setShowPassRate((prev) => !prev);
    } else {
      if (showBugDetection && !showPassRate) return;
      setShowBugDetection((prev) => !prev);
    }
  };

  return (
    <div className="qa-chart-panel">
      <div className="qa-chart-panel__top">
        <div>
          <h3 className="qa-chart-panel__title">
            QA &amp; Testing Benchmark: Automated Pass Rates &amp; Bug Detection
          </h3>
          <p className="qa-chart-panel__subtitle">
            Sample QA automation benchmark illustrating Playwright, Pytest, Postman, and SQL validation reporting.
          </p>
        </div>

        <div className="qa-chart-controls">
          <div className="filter-bar qa-chart-tabs" role="tablist" aria-label="Chart dataset view">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'suites'}
              className={`filter-tab ${view === 'suites' ? 'is-active' : ''}`}
              onClick={() => {
                setView('suites');
                setSelectedRow(null);
              }}
            >
              By Test Suite
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'sprints'}
              className={`filter-tab ${view === 'sprints' ? 'is-active' : ''}`}
              onClick={() => {
                setView('sprints');
                setSelectedRow(null);
              }}
            >
              Sprint Trend
            </button>
          </div>
        </div>
      </div>

      <div className="qa-chart-meta-row">
        <div className="qa-chart-kpis tabular-nums">
          <span>
            Avg Pass Rate: <strong>{summary.avgPass}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Avg Bug Detection: <strong>{summary.avgBug}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Checks Tracked: <strong>{summary.totalCases}</strong>
          </span>
        </div>

        <div className="qa-chart-series-toggles" role="group" aria-label="Toggle chart metrics">
          <button
            type="button"
            className={`qa-series-btn ${showPassRate ? 'is-active' : ''}`}
            aria-pressed={showPassRate}
            onClick={() => toggleSeries('pass')}
          >
            <span className="qa-series-swatch" style={{ backgroundColor: tokens.passBar }} aria-hidden="true" />
            Test Pass Rate
          </button>
          <button
            type="button"
            className={`qa-series-btn ${showBugDetection ? 'is-active' : ''}`}
            aria-pressed={showBugDetection}
            onClick={() => toggleSeries('bug')}
          >
            <span className="qa-series-swatch" style={{ backgroundColor: tokens.bugBar }} aria-hidden="true" />
            Bug Detection Efficiency
          </button>
        </div>
      </div>

      <div className="qa-chart-canvas-wrap">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={data}
            margin={{ top: 12, right: 12, left: -12, bottom: 4 }}
            barGap={6}
            onClick={(state) => {
              if (state && state.activePayload && state.activePayload[0]) {
                setSelectedRow(state.activePayload[0].payload);
              }
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={tokens.grid} vertical={false} />
            <XAxis
              dataKey="name"
              stroke={tokens.axis}
              tick={{ fill: tokens.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: tokens.grid }}
            />
            <YAxis
              domain={[60, 100]}
              unit="%"
              stroke={tokens.axis}
              tick={{ fill: tokens.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: tokens.cursorFill }}
              content={<CustomTooltip tokens={tokens} />}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '10px', color: tokens.axis }}
            />
            {showPassRate && (
              <Bar
                dataKey="passRate"
                name="Automated Pass Rate (%)"
                fill={tokens.passBar}
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
                isAnimationActive={!reducedMotion}
              />
            )}
            {showBugDetection && (
              <Bar
                dataKey="bugDetection"
                name="Bug Detection Efficiency (%)"
                fill={tokens.bugBar}
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
                isAnimationActive={!reducedMotion}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="qa-chart-footnote" aria-live="polite">
        {selectedRow
          ? `${selectedRow.fullName} (${selectedRow.stack}): ${selectedRow.passRate}% automated pass rate · ${selectedRow.bugDetection}% bug detection efficiency across ${selectedRow.cases} checks.`
          : 'Hover or click any bar group to inspect suite tooling, pass rate, and bug detection efficiency.'}
      </p>
    </div>
  );
}

const mountNode = document.getElementById('qa-recharts-root');
if (mountNode) {
  createRoot(mountNode).render(<QAMetricsChart />);
}
