import path from 'path';
import os from 'os';
import { repl } from './repl.js';

function main() {

    const STATE = {
        ROOT: os.homedir(),
        cwd: path.resolve(''),
    }

    repl(STATE);
}
main();