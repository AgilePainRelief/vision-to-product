#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { checkBacklog } from './backlog/check.ts';
import { DEFAULT_HOST, DEFAULT_PORT, startMapServer } from './map/server.ts';

const USAGE = `Usage: po-tools <command> [--dir <backlog folder>] [--port <number>]

Commands:
  check   Check every card in the backlog folder against the card format
  map     Serve the story map at http://${DEFAULT_HOST}:${DEFAULT_PORT}; drag a card to move it

Options:
  --dir   The backlog folder (default: docs/backlog)
  --port  The story map port (default: ${DEFAULT_PORT})`;

const { positionals, values } = parseArgs({
	allowPositionals: true,
	options: {
		dir: { type: 'string', default: 'docs/backlog' },
		port: { type: 'string', default: String(DEFAULT_PORT) },
		help: { type: 'boolean', short: 'h' }
	}
});

const [command] = positionals;
const backlogDir = values.dir;

if (values.help || !command) {
	console.log(USAGE);
} else if (command === 'check') {
	const { cardCount, problems } = checkBacklog(backlogDir);
	if (problems.length > 0) {
		console.error(`Backlog: ${problems.length} problem(s)\n${problems.join('\n')}`);
		process.exit(1);
	}
	console.log(`Backlog: ${cardCount} cards follow the rules.`);
} else if (command === 'map') {
	const port = Number(values.port);
	const server = startMapServer({ backlogDir, port, fixHint: 'Run po-tools check.' });
	server.on('listening', () =>
		console.log(`Story map: http://${DEFAULT_HOST}:${port} (Ctrl-C to stop)`)
	);
	server.on('error', (error) => {
		console.error(`Story map: ${error.message}`);
		process.exit(1);
	});
} else {
	console.error(`Unknown command "${command}"\n\n${USAGE}`);
	process.exit(1);
}
