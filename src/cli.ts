#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { checkBacklog } from './backlog/check.ts';
import { diskFileStore } from './backlog/diskFileStore.ts';
import { DEFAULT_BACKLOG_DIR } from './backlog/folderNames.ts';
import { checkVision, visionDirOf } from './vision/board.ts';
import { LOCAL_MAP_HOST, LOCAL_MAP_PORT } from './links.ts';
import { startMapServer } from './map/server.ts';

const USAGE = `Usage: vision-to-product <command> [--dir <backlog folder>] [--port <number>]

Commands:
  check   Check every card against the card format, and the vision files against the vision format
  map     Serve the product vision and story map at http://${LOCAL_MAP_HOST}:${LOCAL_MAP_PORT}; drag a card to move it

Options:
  --dir   The backlog folder (default: ${DEFAULT_BACKLOG_DIR})
  --port  The story map port (default: ${LOCAL_MAP_PORT})`;

const { positionals, values } = parseArgs({
	allowPositionals: true,
	options: {
		dir: { type: 'string', default: DEFAULT_BACKLOG_DIR },
		port: { type: 'string', default: String(LOCAL_MAP_PORT) },
		help: { type: 'boolean', short: 'h' }
	}
});

const [command] = positionals;
const backlogDir = values.dir;

if (values.help || !command) {
	console.log(USAGE);
} else if (command === 'check') {
	const visionDir = visionDirOf(backlogDir);
	const hasBacklog = diskFileStore.exists(backlogDir);
	if (!hasBacklog && !diskFileStore.exists(visionDir)) {
		console.error(
			`Found no ${backlogDir} or ${visionDir} folder. Run this command in your project folder, or name the backlog folder with --dir.`
		);
		process.exit(1);
	}
	const backlog = checkBacklog(backlogDir, diskFileStore);
	const vision = checkVision(visionDir, diskFileStore);
	if (backlog.problems.length > 0) {
		console.error(`Backlog: ${backlog.problems.length} problem(s)\n${backlog.problems.join('\n')}`);
	} else if (hasBacklog) {
		console.log(`Backlog: ${backlog.cardCount} cards follow the rules.`);
	} else {
		console.log('Backlog: none yet.');
	}
	if (vision.problems.length > 0) {
		console.error(`Vision: ${vision.problems.length} problem(s)\n${vision.problems.join('\n')}`);
	} else {
		if (vision.hasBoard) console.log('Vision board: follows the rules.');
		if (vision.boxCount > 0) console.log(`Product boxes (${vision.boxCount}): follow the rules.`);
	}
	if (backlog.problems.length > 0 || vision.problems.length > 0) process.exit(1);
} else if (command === 'map') {
	const port = Number(values.port);
	const server = startMapServer({ backlogDir, port, fixHint: 'Run vision-to-product check.' });
	server.on('listening', () =>
		console.log(`Story map: http://${LOCAL_MAP_HOST}:${port} (Ctrl-C to stop)`)
	);
	server.on('error', (error) => {
		console.error(`Story map: ${error.message}`);
		process.exit(1);
	});
} else {
	console.error(`Unknown command "${command}"\n\n${USAGE}`);
	process.exit(1);
}
