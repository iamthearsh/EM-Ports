#!/usr/bin/env node

/**
 * EM-Ports CLI
 * Beautiful port manager for developers
 */

const { execSync, spawn } = require('child_process');
const os = require('os');

// Colors for terminal
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    bgRed: '\x1b[41m',
    bgGreen: '\x1b[42m',
    bgBlue: '\x1b[44m'
};

const c = colors;

// Parse arguments
const args = process.argv.slice(2);
const command = args[0];

// Logo
function printLogo() {
    console.log(`
${c.cyan}╔═══════════════════════════════════════╗
║  ${c.bright}${c.magenta}⚡ EM-Ports${c.reset}${c.cyan} - Port Manager CLI    ║
╚═══════════════════════════════════════╝${c.reset}
`);
}

// Help
function printHelp() {
    printLogo();
    console.log(`${c.bright}Usage:${c.reset}
  em-ports                  List all ports in use
  em-ports list             List all ports in use
  em-ports find <port>      Find process using a specific port
  em-ports kill <port>      Kill process on a specific port
  em-ports watch            Watch ports in real-time
  em-ports --json           Output as JSON
  em-ports --help           Show this help

${c.bright}Examples:${c.reset}
  ${c.dim}em-ports${c.reset}                  Show all listening ports
  ${c.dim}em-ports find 3000${c.reset}        Find what's on port 3000
  ${c.dim}em-ports kill 8080${c.reset}        Kill process on port 8080
`);
}

// Get platform
const isWindows = os.platform() === 'win32';
const isMac = os.platform() === 'darwin';

// Get listening ports
function getListeningPorts() {
    const ports = [];

    try {
        let output;

        if (isWindows) {
            output = execSync('netstat -ano', { encoding: 'utf8' });
            const lines = output.split('\n').filter(l => l.includes('LISTENING'));

            lines.forEach(line => {
                const parts = line.trim().split(/\s+/);
                if (parts.length >= 5) {
                    const address = parts[1];
                    const port = address.split(':').pop();
                    const pid = parts[4];

                    if (port && !isNaN(port)) {
                        let processName = 'Unknown';
                        try {
                            const taskOutput = execSync(`tasklist /FI "PID eq ${pid}" /FO CSV /NH`, { encoding: 'utf8' });
                            const match = taskOutput.match(/"([^"]+)"/);
                            if (match) processName = match[1];
                        } catch (e) { }

                        ports.push({
                            port: parseInt(port),
                            pid: parseInt(pid),
                            process: processName,
                            protocol: 'TCP',
                            address: address
                        });
                    }
                }
            });
        } else {
            // Linux/Mac
            output = execSync('lsof -i -P -n | grep LISTEN', { encoding: 'utf8' });
            const lines = output.split('\n').filter(Boolean);

            lines.forEach(line => {
                const parts = line.split(/\s+/);
                if (parts.length >= 9) {
                    const processName = parts[0];
                    const pid = parts[1];
                    const address = parts[8];
                    const portMatch = address.match(/:(\d+)$/);

                    if (portMatch) {
                        ports.push({
                            port: parseInt(portMatch[1]),
                            pid: parseInt(pid),
                            process: processName,
                            protocol: 'TCP',
                            address: address
                        });
                    }
                }
            });
        }
    } catch (error) {
        // Silently handle - some commands might fail
    }

    // Remove duplicates by port
    const unique = [];
    const seen = new Set();
    ports.forEach(p => {
        if (!seen.has(p.port)) {
            seen.add(p.port);
            unique.push(p);
        }
    });

    return unique.sort((a, b) => a.port - b.port);
}

// List all ports
function listPorts(asJson = false) {
    const ports = getListeningPorts();

    if (asJson) {
        console.log(JSON.stringify(ports, null, 2));
        return;
    }

    printLogo();

    if (ports.length === 0) {
        console.log(`${c.yellow}No listening ports found.${c.reset}\n`);
        return;
    }

    console.log(`${c.bright}Found ${ports.length} listening port(s):${c.reset}\n`);

    // Table header
    console.log(`${c.dim}┌──────────┬──────────┬────────────────────────────┐${c.reset}`);
    console.log(`${c.dim}│${c.reset} ${c.bright}PORT${c.reset}     ${c.dim}│${c.reset} ${c.bright}PID${c.reset}      ${c.dim}│${c.reset} ${c.bright}PROCESS${c.reset}                    ${c.dim}│${c.reset}`);
    console.log(`${c.dim}├──────────┼──────────┼────────────────────────────┤${c.reset}`);

    ports.forEach(p => {
        const port = String(p.port).padEnd(8);
        const pid = String(p.pid).padEnd(8);
        const proc = (p.process || 'Unknown').substring(0, 26).padEnd(26);

        const portColor = p.port < 1024 ? c.yellow : c.green;
        console.log(`${c.dim}│${c.reset} ${portColor}${port}${c.reset} ${c.dim}│${c.reset} ${c.cyan}${pid}${c.reset} ${c.dim}│${c.reset} ${proc} ${c.dim}│${c.reset}`);
    });

    console.log(`${c.dim}└──────────┴──────────┴────────────────────────────┘${c.reset}\n`);
}

// Find specific port
function findPort(port) {
    const ports = getListeningPorts();
    const found = ports.find(p => p.port === parseInt(port));

    printLogo();

    if (found) {
        console.log(`${c.green}✓ Port ${port} is in use:${c.reset}\n`);
        console.log(`  ${c.bright}Port:${c.reset}    ${c.cyan}${found.port}${c.reset}`);
        console.log(`  ${c.bright}PID:${c.reset}     ${c.cyan}${found.pid}${c.reset}`);
        console.log(`  ${c.bright}Process:${c.reset} ${found.process}`);
        console.log(`  ${c.bright}Address:${c.reset} ${found.address}\n`);

        console.log(`${c.dim}To kill this process: ${c.reset}${c.yellow}em-ports kill ${port}${c.reset}\n`);
    } else {
        console.log(`${c.green}✓ Port ${port} is free!${c.reset}\n`);
    }
}

// Kill process on port
function killPort(port) {
    const ports = getListeningPorts();
    const found = ports.find(p => p.port === parseInt(port));

    printLogo();

    if (!found) {
        console.log(`${c.yellow}⚠ No process found on port ${port}${c.reset}\n`);
        return;
    }

    console.log(`${c.yellow}Killing process on port ${port}...${c.reset}`);
    console.log(`  Process: ${found.process} (PID: ${found.pid})\n`);

    try {
        if (isWindows) {
            execSync(`taskkill /PID ${found.pid} /F`, { encoding: 'utf8' });
        } else {
            execSync(`kill -9 ${found.pid}`, { encoding: 'utf8' });
        }
        console.log(`${c.green}✓ Successfully killed process on port ${port}${c.reset}\n`);
    } catch (error) {
        console.log(`${c.red}✗ Failed to kill process. Try running with sudo/admin.${c.reset}\n`);
    }
}

// Watch mode
function watchPorts() {
    printLogo();
    console.log(`${c.bright}Watching ports... (Press Ctrl+C to exit)${c.reset}\n`);

    let lastPorts = [];

    const update = () => {
        const ports = getListeningPorts();

        // Clear previous output
        if (lastPorts.length > 0) {
            process.stdout.write('\x1B[' + (lastPorts.length + 3) + 'A');
        }

        // Show ports
        console.log(`${c.dim}Last updated: ${new Date().toLocaleTimeString()}${c.reset}`);
        console.log(`${c.bright}Active ports: ${ports.length}${c.reset}\n`);

        if (ports.length === 0) {
            console.log(`${c.yellow}No listening ports${c.reset}`);
        } else {
            ports.slice(0, 15).forEach(p => {
                const portStr = String(p.port).padEnd(6);
                const procStr = (p.process || 'Unknown').substring(0, 20).padEnd(20);
                console.log(`  ${c.cyan}:${portStr}${c.reset} ${procStr} ${c.dim}(PID: ${p.pid})${c.reset}`);
            });

            if (ports.length > 15) {
                console.log(`  ${c.dim}... and ${ports.length - 15} more${c.reset}`);
            }
        }

        lastPorts = ports;
    };

    update();
    setInterval(update, 2000);
}

// Main
function main() {
    if (args.includes('--help') || args.includes('-h')) {
        printHelp();
        return;
    }

    if (args.includes('--json')) {
        listPorts(true);
        return;
    }

    switch (command) {
        case 'list':
        case 'ls':
        case undefined:
            listPorts();
            break;

        case 'find':
        case 'check':
            if (!args[1]) {
                console.log(`${c.red}Error: Please specify a port number${c.reset}`);
                console.log(`Usage: em-ports find <port>`);
                return;
            }
            findPort(args[1]);
            break;

        case 'kill':
        case 'stop':
            if (!args[1]) {
                console.log(`${c.red}Error: Please specify a port number${c.reset}`);
                console.log(`Usage: em-ports kill <port>`);
                return;
            }
            killPort(args[1]);
            break;

        case 'watch':
        case 'monitor':
            watchPorts();
            break;

        default:
            // Check if it's a port number
            if (!isNaN(command)) {
                findPort(command);
            } else {
                console.log(`${c.red}Unknown command: ${command}${c.reset}`);
                printHelp();
            }
    }
}

main();
