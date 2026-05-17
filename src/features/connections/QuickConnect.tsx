import { useState } from 'react';
import { X, Zap } from 'lucide-react';
import { useTabStore, useConnectionStore } from '../../store';
import type { Connection } from '../../types';

interface Props { onClose: () => void; }

export function QuickConnect({ onClose }: Props) {
  const { addTab } = useTabStore();
  const { addConnection } = useConnectionStore();
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    // Parse: user@host:port or host or user@host
    const trimmed = input.trim();
    if (!trimmed) { setError('Enter a connection string'); return; }

    let username = 'root', hostname = '', port = 22;
    let rest = trimmed;
    if (rest.includes('@')) {
      const parts = rest.split('@');
      username = parts[0];
      rest = parts[1];
    }
    if (rest.includes(':')) {
      const parts = rest.split(':');
      hostname = parts[0];
      port = parseInt(parts[1]) || 22;
    } else {
      hostname = rest;
    }

    if (!hostname) { setError('Invalid connection string'); return; }

    const conn: Connection = {
      id: crypto.randomUUID(),
      name: `${username}@${hostname}`,
      hostname, port, username,
      authMethod: 'password',
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addConnection(conn);
    addTab({ id: crypto.randomUUID(), title: conn.name, type: 'terminal', connectionId: conn.id });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal-content quick-connect-card" onClick={(e) => e.stopPropagation()} onSubmit={handleConnect}>
        <div className="modal-header">
          <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={18} style={{ color: 'var(--accent-primary)' }} /> Quick Connect
          </h2>
          <button type="button" onClick={onClose} style={{ color: 'var(--text-tertiary)' }}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Connection String</label>
            <input
              className="form-input"
              placeholder="user@hostname:port"
              value={input}
              onChange={(e) => { setInput(e.target.value); setError(''); }}
              autoFocus
              style={{ fontSize: 'var(--font-size-md)', fontFamily: 'var(--font-mono)' }}
            />
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)', marginTop: 4 }}>
              Examples: root@192.168.1.1, ubuntu@myserver.com:2222
            </span>
          </div>
          {error && <p style={{ color: 'var(--status-error)', fontSize: 'var(--font-size-sm)' }}>{error}</p>}
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary"><Zap size={14} /> Connect</button>
        </div>
      </form>
    </div>
  );
}
