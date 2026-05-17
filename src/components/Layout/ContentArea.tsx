import { useTabStore } from '../../store';
import { SplitPaneTerminal } from '../../features/terminal/SplitPaneTerminal';
import { SftpPanel } from '../../features/sftp/SftpPanel';
import { SettingsPanel } from '../../features/settings/SettingsPanel';
import { WelcomeScreen } from './WelcomeScreen';

export function ContentArea() {
  const { tabs, activeTabId } = useTabStore();
  const activeTab = tabs.find((t) => t.id === activeTabId);

  if (!activeTab) return <WelcomeScreen />;

  return (
    <div className="content-area">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          style={{ display: tab.id === activeTabId ? 'flex' : 'none', flex: 1, overflow: 'hidden' }}
        >
          {tab.type === 'terminal' && <SplitPaneTerminal tabId={tab.id} connectionId={tab.connectionId} />}
          {tab.type === 'sftp' && <SftpPanel />}
          {tab.type === 'settings' && <SettingsPanel />}
          {tab.type === 'admin' && <AdminPlaceholder />}
        </div>
      ))}
    </div>
  );
}

function AdminPlaceholder() {
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
      <p>Admin dashboard — coming in Phase 2</p>
    </div>
  );
}
