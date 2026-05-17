import { useEffect, useState } from 'react';
import { Sidebar } from './components/Layout/Sidebar';
import { TabBar } from './components/Layout/TabBar';
import { ContentArea } from './components/Layout/ContentArea';
import { CommandPalette } from './components/Common/CommandPalette';
import { ConnectionDialog } from './features/connections/ConnectionDialog';
import { QuickConnect } from './features/connections/QuickConnect';
import { VaultLockScreen } from './features/vault/VaultLockScreen';
import { usePaletteStore, useVaultStore } from './store';
import './styles/app.css';

export default function App() {
  const paletteToggle = usePaletteStore((s) => s.toggle);
  const isVaultLocked = useVaultStore((s) => s.isLocked);
  const [showConnDialog, setShowConnDialog] = useState(false);
  const [showQuickConn, setShowQuickConn] = useState(false);
  const [editConnId, setEditConnId] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); paletteToggle(); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') { e.preventDefault(); setShowQuickConn(true); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [paletteToggle]);

  if (isVaultLocked) return <VaultLockScreen />;

  return (
    <div className="app-shell">
      <Sidebar
        onNewConnection={() => setShowConnDialog(true)}
        onQuickConnect={() => setShowQuickConn(true)}
        onEditConnection={(id) => { setEditConnId(id); setShowConnDialog(true); }}
      />
      <div className="app-main">
        <TabBar />
        <ContentArea />
      </div>
      <CommandPalette
        onNewConnection={() => setShowConnDialog(true)}
        onQuickConnect={() => setShowQuickConn(true)}
      />
      {showConnDialog && (
        <ConnectionDialog
          connectionId={editConnId}
          onClose={() => { setShowConnDialog(false); setEditConnId(null); }}
        />
      )}
      {showQuickConn && <QuickConnect onClose={() => setShowQuickConn(false)} />}
    </div>
  );
}
