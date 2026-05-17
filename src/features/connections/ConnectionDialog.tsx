import { useState } from 'react';
import { X } from 'lucide-react';
import { useConnectionStore } from '../../store';
import type { Connection } from '../../types';

interface Props {
  connectionId: string | null;
  onClose: () => void;
}

export function ConnectionDialog({ connectionId, onClose }: Props) {
  const { connections, addConnection, updateConnection, removeConnection } = useConnectionStore();
  const existing = connectionId ? connections.find((c) => c.id === connectionId) : null;

  const [form, setForm] = useState({
    name: existing?.name || '',
    hostname: existing?.hostname || '',
    port: existing?.port?.toString() || '22',
    username: existing?.username || 'root',
    authMethod: existing?.authMethod || 'password' as Connection['authMethod'],
    tags: existing?.tags?.join(', ') || '',
    notes: existing?.notes || '',
  });

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSave = () => {
    if (!form.name || !form.hostname) return;
    const conn: Connection = {
      id: existing?.id || crypto.randomUUID(),
      name: form.name,
      hostname: form.hostname,
      port: parseInt(form.port) || 22,
      username: form.username,
      authMethod: form.authMethod as Connection['authMethod'],
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()) : [],
      notes: form.notes,
      isFavorite: existing?.isFavorite || false,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (existing) { updateConnection(conn.id, conn); }
    else { addConnection(conn); }
    onClose();
  };

  const handleDelete = () => {
    if (connectionId) { removeConnection(connectionId); onClose(); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{existing ? 'Edit Connection' : 'New Connection'}</h2>
          <button onClick={onClose} style={{ color: 'var(--text-tertiary)' }}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Name</label>
            <input className="form-input" placeholder="My Server" value={form.name} onChange={(e) => update('name', e.target.value)} autoFocus />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Hostname / IP</label>
              <input className="form-input" placeholder="192.168.1.100" value={form.hostname} onChange={(e) => update('hostname', e.target.value)} />
            </div>
            <div className="form-group" style={{ maxWidth: 100 }}>
              <label className="form-label">Port</label>
              <input className="form-input" placeholder="22" value={form.port} onChange={(e) => update('port', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-input" placeholder="root" value={form.username} onChange={(e) => update('username', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Authentication</label>
            <select className="form-input form-select" value={form.authMethod} onChange={(e) => update('authMethod', e.target.value)}>
              <option value="password">Password</option>
              <option value="key">SSH Key</option>
              <option value="key_passphrase">SSH Key + Passphrase</option>
              <option value="agent">SSH Agent</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Tags (comma separated)</label>
            <input className="form-input" placeholder="production, web, aws" value={form.tags} onChange={(e) => update('tags', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-input" rows={3} placeholder="Optional notes..." value={form.notes} onChange={(e) => update('notes', e.target.value)} style={{ resize: 'vertical' }} />
          </div>
        </div>
        <div className="modal-footer">
          {existing && (
            <button className="btn btn-ghost" style={{ color: 'var(--status-error)', marginRight: 'auto' }} onClick={handleDelete}>
              Delete
            </button>
          )}
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>
            {existing ? 'Save Changes' : 'Add Connection'}
          </button>
        </div>
      </div>
    </div>
  );
}
