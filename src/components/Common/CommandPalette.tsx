import { useEffect, useRef, useState } from 'react';
import { Search, Terminal, Plus, Server, Zap, Settings, X } from 'lucide-react';
import { usePaletteStore, useConnectionStore, useTabStore } from '../../store';

interface Props {
  onNewConnection: () => void;
  onQuickConnect: () => void;
}

interface PaletteCommand {
  id: string;
  label: string;
  icon: React.ComponentType<{ size: number }>;
  shortcut?: string;
  action: () => void;
}

export function CommandPalette({ onNewConnection, onQuickConnect }: Props) {
  const { isOpen, close } = usePaletteStore();
  const { connections } = useConnectionStore();
  const { addTab } = useTabStore();
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: PaletteCommand[] = [
    { id: 'quick-connect', label: 'Quick Connect', icon: Zap, shortcut: '⌘N', action: () => { close(); onQuickConnect(); } },
    { id: 'new-connection', label: 'New Connection', icon: Plus, action: () => { close(); onNewConnection(); } },
    { id: 'new-terminal', label: 'New Local Shell', icon: Terminal, shortcut: '⌘T', action: () => { close(); addTab({ id: crypto.randomUUID(), title: 'Local Shell', type: 'terminal' }); } },
    { id: 'settings', label: 'Settings', icon: Settings, action: () => { close(); addTab({ id: 'settings', title: 'Settings', type: 'settings' }); } },
    ...connections.map((c) => ({
      id: `conn-${c.id}`,
      label: `Connect: ${c.name}`,
      icon: Server,
      action: () => { close(); addTab({ id: crypto.randomUUID(), title: c.name, type: 'terminal' as const, connectionId: c.id }); },
    })),
  ];

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => { setSelectedIdx(0); }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx((i) => Math.min(i + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && filtered[selectedIdx]) { filtered[selectedIdx].action(); }
    if (e.key === 'Escape') close();
  };

  if (!isOpen) return null;

  return (
    <div className="palette-overlay" onClick={close}>
      <div className="palette-container" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className="palette-input-wrapper">
          <Search size={16} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            className="palette-input"
            placeholder="Type a command or search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button onClick={close} style={{ color: 'var(--text-tertiary)' }}><X size={16} /></button>
        </div>
        <div className="palette-results">
          {filtered.map((cmd, i) => (
            <div
              key={cmd.id}
              className={`palette-item ${i === selectedIdx ? 'selected' : ''}`}
              onClick={cmd.action}
              onMouseEnter={() => setSelectedIdx(i)}
            >
              <cmd.icon size={16} />
              <span className="palette-item-label">{cmd.label}</span>
              {cmd.shortcut && <span className="palette-item-shortcut">{cmd.shortcut}</span>}
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
              No results found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
