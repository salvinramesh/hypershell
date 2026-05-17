import { useState } from 'react';
import { Shield, Eye, EyeOff } from 'lucide-react';
import { useVaultStore } from '../../store';

export function VaultLockScreen() {
  const unlock = useVaultStore((s) => s.unlock);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 1) {
      setError('Please enter your master password');
      return;
    }
    // TODO: actual vault unlock via Tauri command
    unlock();
  };

  return (
    <div className="vault-screen">
      <form className="vault-card" onSubmit={handleUnlock}>
        <div className="vault-icon">
          <Shield size={28} color="#fff" />
        </div>
        <h1 className="vault-title">HyperShell</h1>
        <p className="vault-subtitle">Enter your master password to unlock the vault and access your connections.</p>
        <div className="vault-input-group">
          <input
            className="vault-input form-input"
            type={showPw ? 'text' : 'password'}
            placeholder="Master Password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            autoFocus
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}
          >
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {error && <p style={{ color: 'var(--status-error)', fontSize: 'var(--font-size-sm)' }}>{error}</p>}
        <button type="submit" className="vault-btn">Unlock Vault</button>
        <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)' }}>
          Your credentials are encrypted with AES-256-GCM
        </p>
      </form>
    </div>
  );
}
