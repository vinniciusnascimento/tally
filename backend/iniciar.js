import { spawn } from 'node:child_process';

const REINICIAR = 75;

function iniciar() {
    const servidor = spawn(process.execPath, ['server.js'], {
        cwd: import.meta.dirname,
        stdio: 'inherit',
    });
    servidor.on('exit', codigo => {
        if (codigo === REINICIAR) iniciar();
        else process.exit(codigo ?? 1);
    });
}

iniciar();
