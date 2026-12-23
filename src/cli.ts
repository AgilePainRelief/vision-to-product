#!/usr/bin/env node
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { checkBacklog } from './cards/check.ts';
import { countOf } from './cards/cardTypes.ts';
import { errorText } from './errorText.ts';
import { diskFileStore } from './files/diskFileStore.ts';
import {
	BACKLOG_DIR_NAME,
	DIAGRAMS_DIR_NAME,
	ENGINEERING_DIR_NAME,
	PRODUCT_DIR,
	VISION_DIR_NAME
} from './files/folderNames.ts';
import { SETTINGS_FILE } from './settings/settings.ts';
import { checkVision } from './vision/board.ts';
import { MAP_SERVER_HOST, MAP_SERVER_PORT } from './links.ts';
import { defaultRecentProductsFile } from './map/recentProducts.ts';
import { startMapServer } from './map/server.ts';

const USAGE = `Usage: vision-to-product <command> [--dir <product folder>] [--port <number>]

Commands:
  check   Check the cards, the settings and the vision files against their formats
  map     Serve the product vision, story map, engineering map and diagrams at http://${MAP_SERVER_HOST}:${MAP_SERVER_PORT}; drag a card to move it

Options:
  --dir   The product folder, which holds ${BACKLOG_DIR_NAME}, ${ENGINEERING_DIR_NAME}, ${VISION_DIR_NAME}, ${DIAGRAMS_DIR_NAME} and ${SETTINGS_FILE} (default: ${PRODUCT_DIR})
  --port  The story map port (default: ${MAP_SERVER_PORT})`;

function commandLine() {
	try {
		return parseArgs({
			allowPositionals: true,
			options: {
				dir: { type: 'string', default: PRODUCT_DIR },
				port: { type: 'string', default: String(MAP_SERVER_PORT) },
				help: { type: 'boolean', short: 'h' }
			}
		});
	} catch (error) {
		const [problem = ''] = errorText(error).split('. ');
		console.error(`${problem.replace(/\.$/, '')}.\n\n${USAGE}`);
		process.exit(1);
	}
}

const { positionals, values } = commandLine();

const [command] = positionals;
const OLD_PRODUCT_DIR = 'docs';
const OLD_BACKLOG_DIR = `${OLD_PRODUCT_DIR}/${BACKLOG_DIR_NAME}`;
const productDir = values.dir;
const backlogDir = join(productDir, BACKLOG_DIR_NAME);
const visionDir = join(productDir, VISION_DIR_NAME);
const engineeringDir = join(productDir, ENGINEERING_DIR_NAME);
const diagramsDir = join(productDir, DIAGRAMS_DIR_NAME);

if (values.help || !command) {
	console.log(USAGE);
} else if (command === 'check') {
	const hasBacklog = diskFileStore.exists(backlogDir);
	const hasEngineering = diskFileStore.exists(engineeringDir);
	const hasOtherFiles = [visionDir, diagramsDir].some((dir) => diskFileStore.exists(dir));
	if (!hasBacklog && !hasEngineering && !hasOtherFiles) {
		const oldLayout = diskFileStore.exists(OLD_BACKLOG_DIR)
			? ` Move ${OLD_PRODUCT_DIR}/${BACKLOG_DIR_NAME}, ${OLD_PRODUCT_DIR}/${VISION_DIR_NAME} and ${OLD_PRODUCT_DIR}/rejected into ${PRODUCT_DIR}/.`
			: '';
		console.error(
			`Found no ${BACKLOG_DIR_NAME} or ${VISION_DIR_NAME} folder in ${resolve(productDir)}. Run this command in your project folder, or name the product folder with --dir.${oldLayout}`
		);
		process.exit(1);
	}
	const backlog = checkBacklog(backlogDir, diskFileStore);
	const vision = checkVision(visionDir, diskFileStore);
	if (backlog.problems.length > 0) {
		console.error(
			`Backlog: ${countOf(backlog.problems.length, 'problem')}\n${backlog.problems.join('\n')}`
		);
	} else {
		console.log(
			hasBacklog ? `Backlog: ${backlog.cardCount} cards follow the rules.` : 'Backlog: none yet.'
		);
		if (hasEngineering) {
			console.log(`Engineering: ${backlog.engineeringCardCount} cards follow the rules.`);
		}
	}
	if (vision.problems.length > 0) {
		console.error(
			`Vision: ${countOf(vision.problems.length, 'problem')}\n${vision.problems.join('\n')}`
		);
	} else {
		if (vision.hasBoard) console.log('Vision board: follows the rules.');
		if (vision.boxCount > 0) console.log(`Product boxes (${vision.boxCount}): follow the rules.`);
	}
	if (backlog.problems.length > 0 || vision.problems.length > 0) process.exit(1);
} else if (command === 'map') {
	const port = Number(values.port);
	const server = startMapServer({
		backlogDir,
		port,
		fixHint: 'Run vision-to-product check.',
		recentProductsFile: defaultRecentProductsFile()
	});
	server.on('listening', () => {
		console.log(`Story map: http://${MAP_SERVER_HOST}:${port} (Ctrl-C to stop)`);
	});
	server.on('error', (error) => {
		console.error(`Story map: ${error.message}`);
		process.exit(1);
	});
} else {
	console.error(`Unknown command "${command}"\n\n${USAGE}`);
	process.exit(1);
}
