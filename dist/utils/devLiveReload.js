"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachDevLiveReload = attachDevLiveReload;
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
function readCssVersion(publicDir) {
    try {
        const stat = node_fs_1.default.statSync(node_path_1.default.join(publicDir, 'css', 'style.css'));
        if (stat.isFile() && Number.isFinite(stat.mtimeMs) && stat.mtimeMs > 0) {
            return String(Math.floor(stat.mtimeMs));
        }
    }
    catch {
        // Ignore transient missing CSS file while Tailwind is rebuilding
    }
    return '1';
}
function collectSubdirectories(rootDir) {
    const dirs = [];
    if (!node_fs_1.default.existsSync(rootDir)) {
        return dirs;
    }
    const stack = [rootDir];
    while (stack.length > 0) {
        const current = stack.pop();
        if (!current)
            continue;
        dirs.push(current);
        let entries = [];
        try {
            entries = node_fs_1.default.readdirSync(current, { withFileTypes: true });
        }
        catch {
            continue;
        }
        for (const entry of entries) {
            if (entry.isDirectory() && !entry.name.startsWith('.')) {
                stack.push(node_path_1.default.join(current, entry.name));
            }
        }
    }
    return dirs;
}
/**
 * Zero-dependency Server-Sent Events (SSE) live-reload endpoint (`/__dev/reload`)
 * used exclusively during local development (`NODE_ENV !== 'production'` and
 * `ENABLE_LIVE_RELOAD=1`). Watches EJS templates, compiled CSS, and client JS,
 * and cleans up all open sockets immediately on shutdown so `tsx watch` restarts
 * without delay.
 */
function attachDevLiveReload(app, options) {
    const bootId = node_crypto_1.default.randomUUID();
    const clients = new Set();
    const watchers = [];
    let debounceTimer = null;
    let pendingKind = null;
    let pendingFile = '';
    const broadcast = (payload) => {
        const frame = `data: ${JSON.stringify(payload)}\n\n`;
        for (const client of clients) {
            if (client.writableEnded || client.destroyed) {
                clients.delete(client);
                continue;
            }
            try {
                client.write(frame);
            }
            catch {
                clients.delete(client);
            }
        }
    };
    const scheduleNotify = (kind, fileLabel) => {
        // A full page reload supersedes a CSS-only swap if both happen within the debounce window
        if (pendingKind !== 'reload') {
            pendingKind = kind;
        }
        pendingFile = fileLabel;
        if (debounceTimer) {
            clearTimeout(debounceTimer);
        }
        debounceTimer = setTimeout(() => {
            const eventKind = pendingKind;
            const changedFile = pendingFile;
            debounceTimer = null;
            pendingKind = null;
            pendingFile = '';
            if (!eventKind)
                return;
            broadcast({
                type: eventKind,
                bootId,
                cssVersion: readCssVersion(options.publicDir),
                file: changedFile,
            });
        }, 100);
        debounceTimer.unref();
    };
    const watchDirectoryTree = (dirPath, onChange) => {
        if (!node_fs_1.default.existsSync(dirPath))
            return;
        const attachWatcher = (targetDir, recursive) => {
            try {
                const watcher = node_fs_1.default.watch(targetDir, { recursive, persistent: false }, (_eventType, rawName) => {
                    const name = typeof rawName === 'string' ? rawName : '';
                    if (!name || name.startsWith('.') || name.endsWith('~') || name.endsWith('.tmp')) {
                        return;
                    }
                    onChange(name);
                });
                watcher.on('error', () => {
                    // Ignore transient editor rename/unlink races
                });
                watchers.push(watcher);
                return true;
            }
            catch {
                return false;
            }
        };
        if (attachWatcher(dirPath, true)) {
            return;
        }
        for (const subDir of collectSubdirectories(dirPath)) {
            attachWatcher(subDir, false);
        }
    };
    watchDirectoryTree(options.viewsDir, (name) => {
        if (name.endsWith('.ejs')) {
            scheduleNotify('reload', `views/${name}`);
        }
    });
    watchDirectoryTree(node_path_1.default.join(options.publicDir, 'css'), (name) => {
        if (name.endsWith('.css')) {
            scheduleNotify('css', `public/css/${name}`);
        }
    });
    watchDirectoryTree(node_path_1.default.join(options.publicDir, 'js'), (name) => {
        if (name.endsWith('.js')) {
            scheduleNotify('reload', `public/js/${name}`);
        }
    });
    const keepaliveTimer = setInterval(() => {
        for (const client of clients) {
            if (client.writableEnded || client.destroyed) {
                clients.delete(client);
                continue;
            }
            try {
                client.write(': keepalive\n\n');
            }
            catch {
                clients.delete(client);
            }
        }
    }, 25_000);
    keepaliveTimer.unref();
    app.get('/__dev/reload', (req, res) => {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders();
        clients.add(res);
        res.write(`data: ${JSON.stringify({
            type: 'hello',
            bootId,
            cssVersion: readCssVersion(options.publicDir),
        })}\n\n`);
        req.on('close', () => {
            clients.delete(res);
        });
    });
    return {
        close: () => {
            if (debounceTimer) {
                clearTimeout(debounceTimer);
                debounceTimer = null;
            }
            clearInterval(keepaliveTimer);
            for (const watcher of watchers) {
                try {
                    watcher.close();
                }
                catch {
                    // Ignore close errors
                }
            }
            watchers.length = 0;
            for (const client of clients) {
                try {
                    client.end();
                }
                catch {
                    // Ignore already-closed sockets
                }
            }
            clients.clear();
        },
    };
}
//# sourceMappingURL=devLiveReload.js.map