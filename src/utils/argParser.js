export function argParser(commandLine) {
    const command = ['.exit', 'up', 'cd', 'ls', 'csv-to-json', 'json-to-csv', 'count', 'hash', 'hash-compare', 'encrypt', 'decrypt', 'log-stats']
        .find(e => commandLine.split(' ')[0] === e);
        
    const args = commandLine.split(' ').slice(1);

    if (!command) {
        console.log('Command not found...');
        return;
    }

    return [command, args];
}