export function argParser(commandLine) {
    const command = ['.exit', 'up', 'cd', 'ls', 'csv-to-json', 'json-to-csv', 'count', 'hash', 'hash-compare', 'encrypt', 'decrypt', 'log-stats']
        .find(e => commandLine.split(' ')[0] === e);
        
    
    const possibleArgs = new Set(['--input', '--output', '--algorithm', '--save', '--hash', '--password']);
    const args = commandLine.split(' ').slice(1);

    let parsedArgs = {};

    if (!command) {
        console.log('Command not found...');
        return;
    }

    if (command === 'cd') {
        parsedArgs.path = args[0];
    } else {
        for (const [index, item] of args.entries()) {
            if (possibleArgs.has(item)) {
                parsedArgs[item.slice(2)] = args[index+1];
            }
        }
    }

    return [command, parsedArgs];
}