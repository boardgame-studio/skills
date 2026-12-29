// Shows reports of `bgs simulate` as short text, one after the other, so that they can be compared.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const given = process.argv.slice(2);
if (given.length === 0) {
  console.error('Use: node summary.mjs <report>.json … or node summary.mjs <folder of reports>');
  process.exit(1);
}
const files = given.flatMap((place) =>
  statSync(place).isDirectory()
    ? readdirSync(place)
        .filter((name) => name.endsWith('.json'))
        .sort()
        .map((name) => path.join(place, name))
    : [place],
);

const percent = (rate) => `${Math.round(rate * 100)}%`;
const number = (value) => String(Math.round(value * 100) / 100);
const rate = (row) =>
  `${percent(row.rate)} (${percent(row.low)} to ${percent(row.high)}, ${row.played} played)`;
const spread = (row) =>
  `average ${number(row.mean)}, middle ${number(row.median)}, 90% from ${number(row.p5)} to ${number(row.p95)}`;

for (const file of files) {
  const { experiment, botNames, metrics, summary, matches } = JSON.parse(
    readFileSync(file, 'utf8'),
  );
  const nameOf = (id) => metrics.find((metric) => metric.id === id)?.name ?? id;
  const bestOf = (id) => metrics.find((metric) => metric.id === id)?.best;
  const lines = [
    `== ${path.basename(file)}`,
    `${summary.matches} matches of ${botNames.join(', ')}. Seed ${experiment.seed}`,
    `Endings: ${Object.entries(summary.endings)
      .map(([name, count]) => `${name} ${count}`)
      .join(', ')}`,
  ];
  summary.seats.forEach((row, seat) => lines.push(`Seat ${seat + 1} wins ${rate(row)}`));
  if (new Set(botNames).size > 1) {
    summary.bots.forEach((row, bot) => lines.push(`Bot ${botNames[bot]} wins ${rate(row)}`));
  }
  for (const { metric, all } of summary.distributions) {
    const best = bestOf(metric);
    lines.push(`${nameOf(metric)}: ${spread(all)}${best ? `. Best is the ${best}` : ''}`);
  }
  for (const { metric, rows } of summary.words) {
    for (const { word, share, wins } of rows) {
      lines.push(
        `${nameOf(metric)}, ${word}: ${percent(share)}${wins ? `, of these win ${rate(wins)}` : ''}`,
      );
    }
  }
  for (const { type, share, winnersShare, othersShare } of summary.actions) {
    lines.push(
      `Action ${type}: ${percent(share)} of all, ${percent(winnersShare ?? 0)} for winners, ${percent(othersShare ?? 0)} for others`,
    );
  }
  for (const { type, count } of summary.events) {
    lines.push(`Event ${type}: ${number(count / summary.matches)} for each match`);
  }
  for (const problem of summary.problems) lines.push(`Problem: ${JSON.stringify(problem)}`);
  for (const match of matches.filter(({ failure }) => failure != null).slice(0, 5)) {
    lines.push(`Failed: ${JSON.stringify({ seed: match.seed, failure: match.failure })}`);
  }
  console.log(`${lines.join('\n')}\n`);
}
