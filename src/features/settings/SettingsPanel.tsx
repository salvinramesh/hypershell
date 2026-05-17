import { useState } from 'react';
import { Moon, Sun, Monitor, Keyboard, Shield, Terminal, Globe } from 'lucide-react';
import { useThemeStore } from '../../store';

type Section = 'general' | 'terminal' | 'ssh' | 'security' | 'shortcuts';

const SECTIONS = [
  { id: 'general' as Section, label: 'General', icon: Monitor },
  { id: 'terminal' as Section, label: 'Terminal', icon: Terminal },
  { id: 'ssh' as Section, label: 'SSH Defaults', icon: Globe },
  { id: 'security' as Section, label: 'Security', icon: Shield },
  { id: 'shortcuts' as Section, label: 'Shortcuts', icon: Keyboard },
];

export function SettingsPanel() {
  const [section, setSection] = useState<Section>('general');
  const { theme, toggle: toggleTheme } = useThemeStore();

  return (
    <div className="settings-panel">
      <div className="settings-sidebar">
        <h2 className="settings-title">Settings</h2>
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            className={`settings-nav-item ${section === s.id ? 'active' : ''}`}
            onClick={() => setSection(s.id)}
          >
            <s.icon size={16} />
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      <div className="settings-content">
        {section === 'general' && <GeneralSettings theme={theme} onToggleTheme={toggleTheme} />}
        {section === 'terminal' && <TerminalSettings />}
        {section === 'ssh' && <SshSettings />}
        {section === 'security' && <SecuritySettings />}
        {section === 'shortcuts' && <ShortcutSettings />}
      </div>
    </div>
  );
}

function GeneralSettings({ theme, onToggleTheme }: { theme: string; onToggleTheme: () => void }) {
  return (
    <div className="settings-section animate-fade-in">
      <h3 className="settings-section-title">Appearance</h3>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Theme</span>
          <span className="settings-row-desc">Choose light or dark mode</span>
        </div>
        <div className="settings-row-control">
          <button className={`theme-toggle-btn ${theme === 'dark' ? 'active' : ''}`} onClick={onToggleTheme}>
            {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
            <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>
        </div>
      </div>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Language</span>
          <span className="settings-row-desc">Interface language</span>
        </div>
        <select className="form-input form-select" style={{ width: 160 }} defaultValue="en">
          <option value="en">English</option>
        </select>
      </div>
      <h3 className="settings-section-title" style={{ marginTop: 24 }}>Notifications</h3>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Connection alerts</span>
          <span className="settings-row-desc">Notify on disconnect or errors</span>
        </div>
        <label className="toggle-switch"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label>
      </div>
    </div>
  );
}

function TerminalSettings() {
  return (
    <div className="settings-section animate-fade-in">
      <h3 className="settings-section-title">Font</h3>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Font Family</span>
          <span className="settings-row-desc">Terminal font face</span>
        </div>
        <select className="form-input form-select" style={{ width: 200 }} defaultValue="JetBrains Mono">
          <option>JetBrains Mono</option>
          <option>Fira Code</option>
          <option>Cascadia Code</option>
          <option>Source Code Pro</option>
          <option>Hack</option>
          <option>Menlo</option>
        </select>
      </div>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Font Size</span>
          <span className="settings-row-desc">Terminal text size in pixels</span>
        </div>
        <input type="number" className="form-input" style={{ width: 80 }} defaultValue={14} min={8} max={32} />
      </div>
      <h3 className="settings-section-title" style={{ marginTop: 24 }}>Cursor</h3>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Cursor Style</span>
        </div>
        <select className="form-input form-select" style={{ width: 140 }} defaultValue="block">
          <option value="block">Block</option>
          <option value="underline">Underline</option>
          <option value="bar">Bar</option>
        </select>
      </div>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Cursor Blink</span>
        </div>
        <label className="toggle-switch"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label>
      </div>
      <h3 className="settings-section-title" style={{ marginTop: 24 }}>Behavior</h3>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Scrollback Lines</span>
          <span className="settings-row-desc">Number of lines to keep in history</span>
        </div>
        <input type="number" className="form-input" style={{ width: 100 }} defaultValue={10000} min={100} max={100000} step={1000} />
      </div>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">GPU Acceleration</span>
          <span className="settings-row-desc">Use WebGL for terminal rendering</span>
        </div>
        <label className="toggle-switch"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label>
      </div>
    </div>
  );
}

function SshSettings() {
  return (
    <div className="settings-section animate-fade-in">
      <h3 className="settings-section-title">Connection Defaults</h3>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Default Port</span>
        </div>
        <input type="number" className="form-input" style={{ width: 80 }} defaultValue={22} />
      </div>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Default Username</span>
        </div>
        <input className="form-input" style={{ width: 160 }} defaultValue="root" />
      </div>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Auto Reconnect</span>
          <span className="settings-row-desc">Automatically reconnect on disconnect</span>
        </div>
        <label className="toggle-switch"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label>
      </div>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Keepalive Interval</span>
          <span className="settings-row-desc">Seconds between keepalive pings</span>
        </div>
        <input type="number" className="form-input" style={{ width: 80 }} defaultValue={30} min={0} max={300} />
      </div>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Connection Timeout</span>
          <span className="settings-row-desc">Seconds before timeout</span>
        </div>
        <input type="number" className="form-input" style={{ width: 80 }} defaultValue={10} min={1} max={60} />
      </div>
    </div>
  );
}

function SecuritySettings() {
  return (
    <div className="settings-section animate-fade-in">
      <h3 className="settings-section-title">Vault</h3>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Auto-lock Timeout</span>
          <span className="settings-row-desc">Lock vault after inactivity (minutes)</span>
        </div>
        <input type="number" className="form-input" style={{ width: 80 }} defaultValue={15} min={1} max={120} />
      </div>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Change Master Password</span>
        </div>
        <button className="btn btn-secondary btn-sm">Change Password</button>
      </div>
      <h3 className="settings-section-title" style={{ marginTop: 24 }}>SSH Keys</h3>
      <div className="settings-row">
        <div className="settings-row-info">
          <span className="settings-row-label">Verify Host Fingerprints</span>
          <span className="settings-row-desc">Trust on first use (TOFU) model</span>
        </div>
        <label className="toggle-switch"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label>
      </div>
    </div>
  );
}

function ShortcutSettings() {
  const shortcuts = [
    { action: 'Command Palette', keys: 'Ctrl + K' },
    { action: 'Quick Connect', keys: 'Ctrl + N' },
    { action: 'New Tab', keys: 'Ctrl + T' },
    { action: 'Close Tab', keys: 'Ctrl + W' },
    { action: 'Next Tab', keys: 'Ctrl + Tab' },
    { action: 'Previous Tab', keys: 'Ctrl + Shift + Tab' },
    { action: 'Toggle Sidebar', keys: 'Ctrl + B' },
    { action: 'Split Horizontal', keys: 'Ctrl + Shift + H' },
    { action: 'Split Vertical', keys: 'Ctrl + Shift + V' },
    { action: 'Toggle Full Screen', keys: 'F11' },
  ];

  return (
    <div className="settings-section animate-fade-in">
      <h3 className="settings-section-title">Keyboard Shortcuts</h3>
      {shortcuts.map((s) => (
        <div key={s.action} className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">{s.action}</span>
          </div>
          <div className="shortcut-keys">
            {s.keys.split(' + ').map((k) => <kbd key={k} className="kbd">{k}</kbd>)}
          </div>
        </div>
      ))}
    </div>
  );
}
