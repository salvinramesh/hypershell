import { Zap } from 'lucide-react';

export function WelcomeScreen() {
  return (
    <div className="welcome-screen">
      <div className="welcome-logo">
        <Zap size={36} color="#fff" />
      </div>
      <h1 className="welcome-title">HyperShell</h1>
      <p className="welcome-subtitle">
        Secure SSH & SFTP management for teams.<br />
        Connect to your servers, manage files, and collaborate — all in one place.
      </p>
      <div className="welcome-shortcuts">
        <div className="shortcut-item">
          <div className="shortcut-keys"><kbd className="kbd">Ctrl</kbd><kbd className="kbd">K</kbd></div>
          <span>Command Palette</span>
        </div>
        <div className="shortcut-item">
          <div className="shortcut-keys"><kbd className="kbd">Ctrl</kbd><kbd className="kbd">N</kbd></div>
          <span>Quick Connect</span>
        </div>
        <div className="shortcut-item">
          <div className="shortcut-keys"><kbd className="kbd">Ctrl</kbd><kbd className="kbd">T</kbd></div>
          <span>New Tab</span>
        </div>
        <div className="shortcut-item">
          <div className="shortcut-keys"><kbd className="kbd">Ctrl</kbd><kbd className="kbd">W</kbd></div>
          <span>Close Tab</span>
        </div>
      </div>
    </div>
  );
}
