import { useEffect, useRef } from 'react';
import { Terminal } from '@xterm/xterm';
import { WebglAddon } from '@xterm/addon-webgl';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { SearchAddon } from '@xterm/addon-search';
import { Unicode11Addon } from '@xterm/addon-unicode11';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import '@xterm/xterm/css/xterm.css';

interface Props {
  tabId: string;
  connectionId?: string;
}

const THEME = {
  background: '#0d0e14',
  foreground: '#c8cad8',
  cursor: '#6366f1',
  cursorAccent: '#0d0e14',
  selectionBackground: 'rgba(99, 102, 241, 0.3)',
  selectionForeground: '#ffffff',
  black: '#1a1b26',
  red: '#f7768e',
  green: '#9ece6a',
  yellow: '#e0af68',
  blue: '#7aa2f7',
  magenta: '#bb9af7',
  cyan: '#7dcfff',
  white: '#c8cad8',
  brightBlack: '#5c6078',
  brightRed: '#ff9e9e',
  brightGreen: '#b8e66a',
  brightYellow: '#f5d898',
  brightBlue: '#9ec4ff',
  brightMagenta: '#d4b4ff',
  brightCyan: '#a8e4ff',
  brightWhite: '#e8e9ed',
};

const terminalInstances = new Map<string, { term: Terminal; fitAddon: FitAddon; cleanup?: () => void }>();

export function TerminalView({ tabId, connectionId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let instance = terminalInstances.get(tabId);

    if (!instance) {
      const term = new Terminal({
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontSize: 14,
        lineHeight: 1.4,
        theme: THEME,
        cursorBlink: true,
        cursorStyle: 'block',
        scrollback: 10000,
        allowProposedApi: true,
        macOptionIsMeta: true,
        allowTransparency: true,
      });

      const fitAddon = new FitAddon();
      term.loadAddon(fitAddon);
      term.loadAddon(new WebLinksAddon());
      term.loadAddon(new SearchAddon());
      term.loadAddon(new Unicode11Addon());
      term.unicode.activeVersion = '11';

      instance = { term, fitAddon };
      terminalInstances.set(tabId, instance);

      term.open(container);

      try {
        const webgl = new WebglAddon();
        webgl.onContextLoss(() => { webgl.dispose(); });
        term.loadAddon(webgl);
      } catch (e) {
        console.warn('WebGL addon failed, using canvas renderer', e);
      }

      fitAddon.fit();

      if (connectionId) {
        // SSH terminal — show connecting message
        term.writeln('\x1b[38;2;99;102;241m╭─────────────────────────────────────╮\x1b[0m');
        term.writeln('\x1b[38;2;99;102;241m│\x1b[0m  \x1b[1mHyperShell\x1b[0m SSH Terminal            \x1b[38;2;99;102;241m│\x1b[0m');
        term.writeln('\x1b[38;2;99;102;241m╰─────────────────────────────────────╯\x1b[0m');
        term.writeln('');
        term.writeln('\x1b[33m⚠ SSH connections will be available when russh is wired.\x1b[0m');
        term.writeln('');
        // Fallback to local PTY for now
        setupPty(term, fitAddon, tabId, instance);
      } else {
        // Local shell — spawn real PTY
        setupPty(term, fitAddon, tabId, instance);
      }
    } else {
      // Re-attach existing terminal
      if (container.children.length === 0) {
        instance.term.open(container);
        try {
          const webgl = new WebglAddon();
          webgl.onContextLoss(() => { webgl.dispose(); });
          instance.term.loadAddon(webgl);
        } catch {}
      }
      instance.fitAddon.fit();
    }

    const observer = new ResizeObserver(() => {
      const inst = terminalInstances.get(tabId);
      if (inst) {
        try { inst.fitAddon.fit(); } catch {}
      }
    });
    observer.observe(container);

    return () => { observer.disconnect(); };
  }, [tabId, connectionId]);

  return <div ref={containerRef} className="terminal-container" />;
}

async function setupPty(
  term: Terminal,
  fitAddon: FitAddon,
  tabId: string,
  instance: { term: Terminal; fitAddon: FitAddon; cleanup?: () => void }
) {
  // Listen for PTY output
  const unlistenOutput = await listen<{ tabId: string; data: string }>('pty-output', (event) => {
    if (event.payload.tabId === tabId) {
      term.write(event.payload.data);
    }
  });

  // Listen for PTY exit
  const unlistenExit = await listen<{ tabId: string; code: number | null }>('pty-exit', (event) => {
    if (event.payload.tabId === tabId) {
      term.writeln('');
      term.writeln('\x1b[90m[Process exited]\x1b[0m');
    }
  });

  instance.cleanup = () => {
    unlistenOutput();
    unlistenExit();
    invoke('close_pty', { tabId }).catch(() => {});
  };

  // Forward terminal input to PTY
  term.onData((data) => {
    invoke('write_pty', { tabId, data }).catch(console.error);
  });

  // Spawn PTY
  try {
    const { rows, cols } = fitAddon.proposeDimensions() || { rows: 24, cols: 80 };
    await invoke('spawn_pty', { tabId, rows, cols });
  } catch (err) {
    term.writeln(`\x1b[31mFailed to spawn shell: ${err}\x1b[0m`);
    console.error('PTY spawn failed:', err);
  }
}
