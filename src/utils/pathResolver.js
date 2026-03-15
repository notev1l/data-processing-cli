import path from 'path';

export function pathResolver(STATE, requestedPath) {
    try {
        if (!requestedPath) {
            throw new Error;
        }
        return path.resolve(STATE.cwd, requestedPath);
    } catch (error) {}
}