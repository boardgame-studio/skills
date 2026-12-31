// Says what winners did more often than others, and what nobody did. It plays the matches of reports
// again, with the build beside them, and counts what the events say about each player. It knows nothing
// about the game: a player is found by their ID in any field, and every other field is a choice.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

/** A field with more different values than this is a number or an ID, and not a choice. */
const MOST_VALUES = 80;

const USE = `Use: node factors.mjs <report>.json … [options]
  --only <text>    Only rows whose name contains this text, such as the type of an event
  --least <n>      Leave out what fewer players of a match did. The default is 10
  --save <file>    Also write all rows as JSON, to compare them later`;

if (!isMainThread) await play();
else await main();

/** Names a value of an event. An object, such as a card, is named by what is in it. */
function wordsOf(value) {
  if (value === true || value === null || value === undefined || value === false) return [];
  if (Array.isArray(value)) return value.flatMap(wordsOf);
  if (typeof value !== 'object') return [String(value)];
  const parts = Object.values(value).filter((part) => ['string', 'number'].includes(typeof part));
  return parts.length > 0 ? [parts.join(' ')] : [];
}

/** Counts what the events of a match say about a player. */
function countFor(player, players, events) {
  const counts = {};
  const add = (name) => (counts[name] = (counts[name] ?? 0) + 1);
  for (const { type, ...fields } of events) {
    const entries = Object.entries(fields);
    for (const [role, id] of entries) {
      if (id !== player) continue;
      // An event can have several players in it, such as who attacks and who is attacked.
      const name = ['player', 'playerId'].includes(role) ? type : `${type}.${role}`;
      add(name);
      for (const [field, value] of entries) {
        if (players.includes(value)) continue;
        if (value === true) add(`${name}.${field}`);
        for (const word of wordsOf(value)) add(`${name}.${field} ${word}`);
      }
    }
  }
  return counts;
}

/** Plays some matches of an experiment again, and sends what each player did. */
async function play() {
  const { build, runner, experiment, from, step } = workerData;
  const load = (file) => import(pathToFileURL(file).href);
  const { default: game } = await load(path.join(build, 'rules.js'));
  const { runBatch } = await load(runner);
  const { findBots } = await load(createRequire(runner).resolve('@boardgame-studio/sdk'));
  const bots = findBots(await load(path.join(build, 'bots.js')));
  let events = [];
  // A measure gets all events of a match.
  const watch = {
    id: 'watch',
    name: 'Watch',
    description: 'Keeps the events of a match.',
    measure(match) {
      events = match.events;
      return 0;
    },
  };
  for (let index = from; index < experiment.matches; index += step) {
    events = [];
    const batch = runBatch({ game, bots, metrics: [watch] }, experiment, { from: index, count: 1 });
    for await (const { result, seats, failure } of batch) {
      const ids = seats.map(({ playerId }) => playerId);
      parentPort.postMessage({
        index,
        failure,
        players: ids.map((id) => ({
          counts: countFor(id, ids, events),
          won: (result?.winners ?? []).includes(id),
        })),
      });
    }
  }
}

function findRunner(from) {
  const cli = createRequire(path.join(from, 'x.js')).resolve(
    '@boardgame-studio/studio-cli/package.json',
  );
  // It is a package of the program and not of the game.
  return createRequire(cli).resolve('@boardgame-studio/runtime-batch');
}

async function readMatches(file) {
  const report = JSON.parse(readFileSync(file, 'utf8'));
  const build = path.resolve(path.dirname(file), '..', 'build');
  if (!existsSync(path.join(build, 'rules.js'))) throw new Error(`There is no build in ${build}.`);
  const runner = findRunner(path.resolve(path.dirname(file)));
  const threads = Math.min(availableParallelism(), report.experiment.matches);
  const matches = [];
  await Promise.all(
    Array.from(
      { length: threads },
      (_, from) =>
        new Promise((resolve, reject) => {
          const data = { build, runner, experiment: report.experiment, from, step: threads };
          new Worker(fileURLToPath(import.meta.url), { workerData: data })
            .on('message', (match) => matches.push(match))
            .on('error', reject)
            .on('exit', resolve);
        }),
    ),
  );
  // Another build would play other matches, and the numbers would be about something else.
  for (const { index, players } of matches) {
    const winners = players.flatMap(({ won }, seat) => (won ? [seat] : []));
    const old = report.matches.find((match) => match.index === index);
    if (old && JSON.stringify(old.winners) !== JSON.stringify(winners)) {
      throw new Error(`Match ${index} of ${file} went another way. Was its build changed?`);
    }
  }
  // The start of a game may give each player a word, such as the place in the order.
  for (const { metric, id = metric } of report.metrics.filter(
    ({ kind, per }) => kind === 'word' && per === 'player',
  )) {
    const key = id.replace(/^game\./, '');
    for (const match of matches) {
      const words = report.matches.find(({ index }) => index === match.index)?.metrics[key] ?? [];
      match.players.forEach(({ counts }, seat) => {
        if (words[seat] != null) counts[`${key} ${words[seat]}`] = 1;
      });
    }
  }
  return matches;
}

async function main() {
  const args = process.argv.slice(2);
  const option = (name) => {
    const at = args.indexOf(name);
    return at < 0 ? undefined : args.splice(at, 2)[1];
  };
  const [only, least, save] = [option('--only'), Number(option('--least') ?? 10), option('--save')];
  if (args.length === 0) {
    console.error(USE);
    process.exit(1);
  }
  const all = [];
  // One after the other: each already uses all processor cores.
  for (const file of args) all.push(...(await readMatches(file)));

  const rows = new Map();
  for (const { players } of all) {
    // With more winners, or fewer players, winning is easier.
    const chance = players.filter(({ won }) => won).length / players.length;
    for (const { counts, won } of players) {
      for (const [name, count] of Object.entries(counts)) {
        const row = rows.get(name) ?? { name, did: 0, times: 0, wins: 0, hoped: 0, spread: 0 };
        row.did += 1;
        row.times += count;
        row.wins += won ? 1 : 0;
        row.hoped += chance;
        row.spread += chance * (1 - chance);
        rows.set(name, row);
      }
    }
  }
  const seats = all.reduce((sum, { players }) => sum + players.length, 0);
  const list = [...rows.values()].map(({ name, did, times, wins, hoped, spread }) => ({
    name,
    share: did / seats,
    times: times / all.length,
    did,
    // 1 is what luck gives. 1.5 is half as many wins again.
    lift: wins / hoped,
    // How many times the usual luck this is. From about 3 on, it is hardly luck.
    sure: spread > 0 ? (wins - hoped) / Math.sqrt(spread) : 0,
  }));
  if (save)
    writeFileSync(save, `${JSON.stringify({ matches: all.length, rows: list }, null, 1)}\n`);

  console.log(`${all.length} matches, ${seats} players`);
  console.log('Wins: 1.00 is what luck gives. Sure: from about 3 on, it is hardly luck.\n');
  const groups = new Map();
  for (const row of list) {
    if (only && !row.name.includes(only)) continue;
    const [group] = row.name.split(' ');
    const key = row.name.includes(' ') ? group : 'All events';
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  if (list.every(({ sure }) => sure === 0)) {
    console.log('Nobody wins more than others here, such as when all win or lose together.\n');
  }
  for (const [group, own] of groups) {
    if (own.length > MOST_VALUES && !only) {
      console.log(`== ${group}: ${own.length} different values, shown with --only ${group}\n`);
      continue;
    }
    console.log(`== ${group}`);
    console.log('   wins   sure  players  a match');
    for (const row of own.sort((a, b) => b.lift - a.lift)) {
      const isRare = row.did < least;
      console.log(
        [
          row.lift.toFixed(2).padStart(7),
          row.sure.toFixed(1).padStart(6),
          `${(row.share * 100).toFixed(0)}%`.padStart(8),
          row.times.toFixed(2).padStart(8),
          ` ${row.name.replace(`${group} `, '')}${isRare ? '  (too rare to say)' : ''}`,
        ].join(''),
      );
    }
    console.log('');
  }
}
