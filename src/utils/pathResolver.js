import path from 'path';

export function pathResolver(STATE, requestedPath) {
    return path.resolve(STATE.cwd, requestedPath);
}