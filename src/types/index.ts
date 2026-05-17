/* ============================================================
   HyperShell — TypeScript Type Definitions
   ============================================================ */

export interface Connection {
  id: string;
  name: string;
  hostname: string;
  port: number;
  username: string;
  authMethod: 'password' | 'key' | 'key_passphrase' | 'agent';
  credentialId?: string;
  groupId?: string;
  jumpHostId?: string;
  startupScript?: string;
  envVars?: Record<string, string>;
  notes?: string;
  tags?: string[];
  isFavorite: boolean;
  lastConnected?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionGroup {
  id: string;
  name: string;
  parentId?: string;
  color?: string;
  icon?: string;
  sortOrder: number;
  children?: ConnectionGroup[];
}

export interface Credential {
  id: string;
  name: string;
  credType: 'password' | 'private_key';
  keyType?: 'rsa' | 'ed25519' | 'ecdsa' | 'pem' | 'ppk' | 'openssh';
  hasPassphrase: boolean;
  fingerprint?: string;
  createdAt: string;
}

export interface User {
  id: string;
  username: string;
  email?: string;
  role: 'super_admin' | 'admin' | 'standard_user' | 'read_only';
  totpEnabled: boolean;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resourceType?: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  status: 'success' | 'failure';
  createdAt: string;
}

export interface Snippet {
  id: string;
  name: string;
  command: string;
  description?: string;
  category?: string;
  tags?: string[];
  variables?: SnippetVariable[];
  scope: 'personal' | 'team' | 'global';
  teamId?: string;
  createdBy: string;
}

export interface SnippetVariable {
  name: string;
  defaultValue?: string;
  description?: string;
}

export interface TerminalProfile {
  id: string;
  name: string;
  fontFamily: string;
  fontSize: number;
  theme: string;
  cursorStyle: 'block' | 'underline' | 'bar';
  cursorBlink: boolean;
  scrollback: number;
  opacity: number;
  isDefault: boolean;
}

export interface SshTunnel {
  id: string;
  connectionId: string;
  tunnelType: 'local' | 'remote' | 'dynamic';
  localHost: string;
  localPort: number;
  remoteHost?: string;
  remotePort?: number;
  autoStart: boolean;
  isActive?: boolean;
}

export interface TransferItem {
  id: string;
  fileName: string;
  localPath: string;
  remotePath: string;
  direction: 'upload' | 'download';
  size: number;
  transferred: number;
  status: 'pending' | 'active' | 'paused' | 'completed' | 'failed';
  speed?: number;
}

export interface RemoteFile {
  name: string;
  path: string;
  isDir: boolean;
  size: number;
  permissions: string;
  owner: string;
  group: string;
  modified: string;
  isHidden: boolean;
  isSymlink: boolean;
}
