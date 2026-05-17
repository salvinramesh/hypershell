import { Server, FolderTree, Terminal, Settings, Shield, Code2, Moon, Sun, PanelLeftClose, PanelLeft, Plus, Search, Star, Pencil, Zap } from 'lucide-react';
import { useSidebarStore, useConnectionStore, useThemeStore, useTabStore } from '../../store';
import type { Tab } from '../../store';

interface SidebarProps {
  onNewConnection: () => void;
  onQuickConnect: () => void;
  onEditConnection: (id: string) => void;
}

const NAV_ITEMS = [
  { id: 'connections', label: 'Connections', icon: Server },
  { id: 'sftp', label: 'File Manager', icon: FolderTree },
  { id: 'snippets', label: 'Snippets', icon: Code2 },
  { id: 'terminal', label: 'Local Shell', icon: Terminal },
  { id: 'admin', label: 'Admin', icon: Shield },
];

export function Sidebar({ onNewConnection, onQuickConnect, onEditConnection }: SidebarProps) {
  const { collapsed, toggle, activeSection, setSection } = useSidebarStore();
  const { connections, searchQuery, setSearchQuery, toggleFavorite } = useConnectionStore();
  const { theme, toggle: toggleTheme } = useThemeStore();
  const { addTab } = useTabStore();

  const filtered = connections.filter((c) =>
    !searchQuery || c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.hostname.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favorites = filtered.filter((c) => c.isFavorite);
  const others = filtered.filter((c) => !c.isFavorite);

  const openTerminal = (connId: string, connName: string) => {
    const tab: Tab = { id: crypto.randomUUID(), title: connName, type: 'terminal', connectionId: connId };
    addTab(tab);
  };

  const openLocalShell = () => {
    const tab: Tab = { id: crypto.randomUUID(), title: 'Local Shell', type: 'terminal' };
    addTab(tab);
  };

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Zap size={14} color="#fff" />
          </div>
          {!collapsed && <span>HyperShell</span>}
        </div>
        {!collapsed && (
          <button className="sidebar-collapse-btn" onClick={toggle} title="Collapse sidebar">
            <PanelLeftClose size={16} />
          </button>
        )}
        {collapsed && (
          <button className="sidebar-collapse-btn" onClick={toggle} title="Expand sidebar" style={{ margin: 0 }}>
            <PanelLeft size={16} />
          </button>
        )}
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`sidebar-nav-item ${activeSection === item.id ? 'active' : ''}`}
            onClick={() => {
              setSection(item.id);
              if (item.id === 'terminal') openLocalShell();
              if (item.id === 'sftp') {
                addTab({ id: `sftp-${crypto.randomUUID()}`, title: 'File Manager', type: 'sftp' });
              }
              if (item.id === 'settings') {
                addTab({ id: 'settings', title: 'Settings', type: 'settings' });
              }
            }}
            title={collapsed ? item.label : undefined}
          >
            <item.icon size={18} />
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {!collapsed && activeSection === 'connections' && (
        <>
          <div className="search-box">
            <Search size={14} className="search-icon" />
            <input
              placeholder="Search connections..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="sidebar-section">
            {favorites.length > 0 && (
              <>
                <div className="sidebar-section-header">
                  <span className="sidebar-section-title">Favorites</span>
                </div>
                {favorites.map((conn) => (
                  <div key={conn.id} className="conn-item" onDoubleClick={() => openTerminal(conn.id, conn.name)}>
                    <div className="conn-item-status" />
                    <div className="conn-item-info">
                      <div className="conn-item-name">{conn.name}</div>
                      <div className="conn-item-host">{conn.username}@{conn.hostname}:{conn.port}</div>
                    </div>
                    <div className="conn-item-actions">
                      <button className={`conn-action-btn conn-fav active`} onClick={(e) => { e.stopPropagation(); toggleFavorite(conn.id); }}>
                        <Star size={12} fill="currentColor" />
                      </button>
                      <button className="conn-action-btn" onClick={(e) => { e.stopPropagation(); onEditConnection(conn.id); }}>
                        <Pencil size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}

            <div className="sidebar-section-header">
              <span className="sidebar-section-title">All Servers</span>
              <button className="sidebar-section-btn" onClick={onNewConnection} title="Add connection">
                <Plus size={14} />
              </button>
            </div>

            {others.map((conn) => (
              <div key={conn.id} className="conn-item" onDoubleClick={() => openTerminal(conn.id, conn.name)}>
                <div className="conn-item-status" />
                <div className="conn-item-info">
                  <div className="conn-item-name">{conn.name}</div>
                  <div className="conn-item-host">{conn.username}@{conn.hostname}:{conn.port}</div>
                </div>
                <div className="conn-item-actions">
                  <button className={`conn-action-btn conn-fav`} onClick={(e) => { e.stopPropagation(); toggleFavorite(conn.id); }}>
                    <Star size={12} />
                  </button>
                  <button className="conn-action-btn" onClick={(e) => { e.stopPropagation(); onEditConnection(conn.id); }}>
                    <Pencil size={12} />
                  </button>
                </div>
              </div>
            ))}

            {connections.length === 0 && (
              <div style={{ padding: '24px 12px', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)', marginBottom: 12 }}>
                  No connections yet
                </p>
                <button className="btn btn-primary btn-sm" onClick={onNewConnection}>
                  <Plus size={14} /> Add Connection
                </button>
              </div>
            )}
          </div>
        </>
      )}

      <div className="sidebar-footer">
        <button className="sidebar-footer-btn" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        {!collapsed && (
          <button className="sidebar-footer-btn" onClick={() => addTab({ id: 'settings', title: 'Settings', type: 'settings' })} title="Settings">
            <Settings size={16} />
          </button>
        )}
        <button className="sidebar-footer-btn" onClick={onQuickConnect} title="Quick connect (Ctrl+N)" style={{ marginLeft: 'auto' }}>
          <Zap size={16} />
        </button>
      </div>
    </aside>
  );
}
