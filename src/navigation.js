import path from "path";
import fsPromises from 'fs/promises';

export function moveUp(STATE) {
    if (STATE.ROOT !== STATE.cwd) {
        STATE.cwd = path.join(STATE.cwd, '..');
        console.log(`Directory was changed to: ${STATE.cwd}`);
        return STATE.cwd;
    }
    console.log(`Already in the root directory: ${STATE.cwd}`);
}

export async function changeDir(STATE, newPath) {
    const resolvedPath =  path.resolve(path.join(STATE.cwd, ...newPath));
    
    try {
        if (!newPath.length) {
            throw new Error("provide path to the directory");
        }
        if (await fsPromises.access(resolvedPath)) {
            throw new Error("directory not found");
        }
        if ((await fsPromises.stat(resolvedPath)).isFile()) {
            throw new Error("cannot change directory to 'file'");
        }
        console.log(`Directory was changed to: ${resolvedPath}`);
        STATE.cwd = resolvedPath;
        return;
    } catch (err) {
        if (err.code === 'ENOENT') {
            console.error(`FS operation failed: no such directory`);
        } else {
            console.error(`FS operation failed: ${err.message}`);
        }
    }
}

export async function listFiles(STATE) {
    let list = await fsPromises.readdir(STATE.cwd);
    
    const longest = list.reduce((max, item) => {
        return max > item.length ? max : item.length;
    }, 0)

    list = (await Promise.all(
        list.map(async (item) => ({
            name: item,
            type: (await fsPromises.stat(path.resolve(STATE.cwd, item))).isFile() ? 'file' : 'folder',
        })) 
    ))
        .sort((a, b) => {
            if (a.type !== b.type) return b.type.localeCompare(a.type);
            return a.name.localeCompare(b.name);
        });

    for (const item of list) {
        const spaces = ' '.repeat(longest + 3 - item.name.length);
        console.log(`${item.name}${spaces}[${item.type}]`);
    }
}