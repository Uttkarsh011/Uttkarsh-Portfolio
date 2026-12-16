import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const BAR_SHADES = ['#B7F34A', '#9ED93B', '#84BF2E', '#6DA623', '#578C1A'];

function LanguageTooltip({ active, payload }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-border-accent)] bg-[var(--color-bg-card)] px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-[var(--color-text-primary)]">{item.language}</p>
      <p className="font-mono text-[var(--color-accent)]">
        {item.count} {item.count === 1 ? 'repository' : 'repositories'}
      </p>
    </div>
  );
}

/**
 * Lazy-loaded Recharts horizontal bar visualization of public GitHub repository languages.
 */
export default function GithubLanguageChart({ languages }) {
  const topLanguages = Array.isArray(languages) ? languages.slice(0, 6) : [];
  if (topLanguages.length === 0) return null;

  const height = Math.max(180, topLanguages.length * 42);

  return (
    <div style={{ width: '100%', height }} aria-label="Public GitHub repository languages chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={topLanguages}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
        >
          <XAxis
            type="number"
            allowDecimals={false}
            stroke="#9CA69A"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="language"
            width={108}
            stroke="#F5F7F2"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<LanguageTooltip />} cursor={{ fill: 'rgba(183, 243, 74, 0.06)' }} />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={20}>
            {topLanguages.map((entry, idx) => (
              <Cell key={entry.language} fill={BAR_SHADES[idx % BAR_SHADES.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
