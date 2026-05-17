import { X, Plus, Terminal, FolderTree, Settings, Shield } from 'lucide-react';
import { useTabStore } from '../../store';

const ICON_MAP: Record<string, React.ComponentType<{ size: number }>> = {
  terminal: Terminal,
  sftp: FolderTree,
  settings: Settings,
  admin: Shield,
};

export function TabBar() {
  const { tabs, activeTabId, setActive, removeTab, addTab } = useTabStore();

  const handleNewTab = () => {
    addTab({ id: crypto.randomUUID(), title: 'Local Shell', type: 'terminal' });
  };

  if (tabs.length === 0) return null;

  return (
    <div className="tab-bar">
      <div className="tab-bar-tabs">
        {tabs.map((tab) => {
          const Icon = ICON_MAP[tab.type] || Terminal;
          return (
            <div
              key={tab.id}
              className={`tab-item ${activeTabId === tab.id ? 'active' : ''}`}
              onClick={() => setActive(tab.id)}
              onAuxClick={(e) => { if (e.button === 1) removeTab(tab.id); }}
            >
              <Icon size={14} />
              <span className="tab-title">{tab.title}</span>
              <button
                className="tab-close"
                onClick={(e) => { e.stopPropagation(); removeTab(tab.id); }}
              >
                <X size={10} />
              </button>
            </div>
          );
        })}
      </div>
      <button className="tab-add-btn" onClick={handleNewTab} title="New tab">
        <Plus size={16} />
      </button>
    </div>
  );
}
