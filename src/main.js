import path from 'path';
import os from 'os';
import { repl } from './repl.js';

function main() {

    let STATE = {
        ROOT: os.homedir(),
        cwd: path.resolve(''),
    }

    repl(STATE);
}
main();