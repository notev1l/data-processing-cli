import path from 'path';
import { repl } from './repl.js';

function main() {
    const ROOT = path.resolve('');

    let STATE = {
        ROOT,
        cwd: ROOT,
    }

    repl(STATE);
}
main();