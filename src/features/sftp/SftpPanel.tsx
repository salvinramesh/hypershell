import { useState } from 'react';
import {
  Folder, File, Upload, RefreshCw, Plus, Eye, EyeOff,
  ArrowLeft, Home, Search, FileText, Image, Archive, ChevronRight
} from 'lucide-react';
import type { RemoteFile } from '../../types';

// Demo data for UI
const DEMO_FILES: RemoteFile[] = [
  { name: '..', path: '/home', isDir: true, size: 0, permissions: 'drwxr-xr-x', owner: 'root', group: 'root', modified: '2025-01-15 10:30', isHidden: false, isSymlink: false },
  { name: '.ssh', path: '/home/user/.ssh', isDir: true, size: 4096, permissions: 'drwx------', owner: 'user', group: 'user', modified: '2025-03-20 14:22', isHidden: true, isSymlink: false },
  { name: '.bashrc', path: '/home/user/.bashrc', isDir: false, size: 3771, permissions: '-rw-r--r--', owner: 'user', group: 'user', modified: '2025-01-10 09:15', isHidden: true, isSymlink: false },
  { name: 'Documents', path: '/home/user/Documents', isDir: true, size: 4096, permissions: 'drwxr-xr-x', owner: 'user', group: 'user', modified: '2025-05-12 16:45', isHidden: false, isSymlink: false },
  { name: 'projects', path: '/home/user/projects', isDir: true, size: 4096, permissions: 'drwxr-xr-x', owner: 'user', group: 'user', modified: '2025-05-17 08:30', isHidden: false, isSymlink: false },
  { name: 'deploy.sh', path: '/home/user/deploy.sh', isDir: false, size: 2048, permissions: '-rwxr-xr-x', owner: 'user', group: 'user', modified: '2025-05-15 11:20', isHidden: false, isSymlink: false },
  { name: 'config.yml', path: '/home/user/config.yml', isDir: false, size: 1523, permissions: '-rw-r--r--', owner: 'user', group: 'user', modified: '2025-04-28 13:00', isHidden: false, isSymlink: false },
  { name: 'backup.tar.gz', path: '/home/user/backup.tar.gz', isDir: false, size: 52428800, permissions: '-rw-r--r--', owner: 'user', group: 'user', modified: '2025-05-10 22:15', isHidden: false, isSymlink: false },
  { name: 'app.log', path: '/home/user/app.log', isDir: false, size: 1048576, permissions: '-rw-r--r--', owner: 'user', group: 'user', modified: '2025-05-17 12:00', isHidden: false, isSymlink: false },
  { name: 'screenshot.png', path: '/home/user/screenshot.png', isDir: false, size: 245760, permissions: '-rw-r--r--', owner: 'user', group: 'user', modified: '2025-05-16 09:40', isHidden: false, isSymlink: false },
];

function formatSize(bytes: number): string {
  if (bytes === 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

function getFileIcon(file: RemoteFile) {
  if (file.isDir) return <Folder size={16} style={{ color: 'var(--status-warning)' }} />;
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(ext || '')) return <Image size={16} style={{ color: 'var(--accent-secondary)' }} />;
  if (['tar', 'gz', 'zip', 'rar', '7z', 'bz2'].includes(ext || '')) return <Archive size={16} style={{ color: 'var(--status-info)' }} />;
  if (['sh', 'bash', 'py', 'js', 'ts', 'rs', 'yml', 'yaml', 'json', 'toml'].includes(ext || '')) return <FileText size={16} style={{ color: 'var(--status-success)' }} />;
  return <File size={16} style={{ color: 'var(--text-tertiary)' }} />;
}

export function SftpPanel() {
  const [currentPath, setCurrentPath] = useState('/home/user');
  const [showHidden, setShowHidden] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<'name' | 'size' | 'modified'>('name');

  const files = DEMO_FILES
    .filter((f) => showHidden || !f.isHidden)
    .filter((f) => !searchQuery || f.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'size') return b.size - a.size;
      return b.modified.localeCompare(a.modified);
    });

  const toggleSelect = (path: string) => {
    setSelectedFiles((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path); else next.add(path);
      return next;
    });
  };

  return (
    <div className="sftp-panel">
      {/* Toolbar */}
      <div className="sftp-toolbar">
        <button className="btn btn-ghost btn-sm" title="Back"><ArrowLeft size={14} /></button>
        <button className="btn btn-ghost btn-sm" title="Home"><Home size={14} /></button>
        <button className="btn btn-ghost btn-sm" title="Refresh"><RefreshCw size={14} /></button>
        <div className="sftp-path-bar">
          {currentPath.split('/').filter(Boolean).map((seg, i) => (
            <span key={i} className="sftp-path-segment">
              {i > 0 && <ChevronRight size={10} style={{ color: 'var(--text-tertiary)' }} />}
              <button className="sftp-path-btn">{seg}</button>
            </span>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowHidden(!showHidden)} title={showHidden ? 'Hide hidden' : 'Show hidden'}>
            {showHidden ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
          <button className="btn btn-primary btn-sm"><Upload size={12} /> Upload</button>
          <button className="btn btn-secondary btn-sm"><Plus size={12} /> New</button>
        </div>
      </div>

      {/* Search */}
      <div className="sftp-search">
        <Search size={13} style={{ color: 'var(--text-tertiary)' }} />
        <input placeholder="Filter files..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
      </div>

      {/* File List Header */}
      <div className="sftp-header">
        <span className="sftp-col-name" onClick={() => setSortBy('name')}>Name {sortBy === 'name' && '↓'}</span>
        <span className="sftp-col-size" onClick={() => setSortBy('size')}>Size {sortBy === 'size' && '↓'}</span>
        <span className="sftp-col-perm">Permissions</span>
        <span className="sftp-col-modified" onClick={() => setSortBy('modified')}>Modified {sortBy === 'modified' && '↓'}</span>
      </div>

      {/* File List */}
      <div className="sftp-filelist">
        {files.map((file) => (
          <div
            key={file.path}
            className={`sftp-file-row ${selectedFiles.has(file.path) ? 'selected' : ''}`}
            onClick={() => toggleSelect(file.path)}
            onDoubleClick={() => { if (file.isDir) setCurrentPath(file.path); }}
          >
            <span className="sftp-col-name">
              {getFileIcon(file)}
              <span className={file.isHidden ? 'sftp-hidden-name' : ''}>{file.name}</span>
            </span>
            <span className="sftp-col-size">{formatSize(file.size)}</span>
            <span className="sftp-col-perm"><code>{file.permissions}</code></span>
            <span className="sftp-col-modified">{file.modified}</span>
          </div>
        ))}
      </div>

      {/* Status Bar */}
      <div className="sftp-status">
        <span>{files.length} items</span>
        {selectedFiles.size > 0 && <span>{selectedFiles.size} selected</span>}
        <span style={{ marginLeft: 'auto' }}>{currentPath}</span>
      </div>
    </div>
  );
}
