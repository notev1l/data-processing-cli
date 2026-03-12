import readline from 'readline';
import { argParser } from './utils/argParser.js';
import { moveUp, changeDir, listFiles } from "./navigation.js";
import { csvToJson } from './commands/csvToJson.js';
import { count } from './commands/count.js';

export function repl(STATE) {

    let command;
    let args;

    const COMMANDS = {
        '.exit': () => rl.close(),
        up: () => moveUp(STATE),
        cd: () => changeDir(STATE, args),
        ls: () => listFiles(STATE),
        'csv-to-json': () => csvToJson(STATE, args),
        'json-to-csv': () => jsonToCsv(STATE, args),
        count: () => count(STATE, args),
        hash: () => hash(STATE, args),
        'hash-compare': () => hashCompare(STATE, args),
        encrypt: () => encrypt(STATE, args),
        decrypt: () => decrypt(STATE, args),
        'log-stats': () => logStats(STATE, args),
    }

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: '> ',
    })

    console.log('Welcome to Data Processing CLI!');
    console.log(`You are currently in ${STATE.cwd}`);
    rl.prompt();


    rl.on('line', async (input) => {
        const arg = argParser(input);
        if (arg) {
            [command, args] = arg;
            await COMMANDS[command]();
        }    
        rl.prompt();
    });

    rl.on('close', () => {
        console.log('Thank you for using Data Processing CLI!');
        process.exit()
    })
}