import { useState, useCallback } from 'react';
import { TerminalView } from './TerminalView';
import { GripVertical, GripHorizontal, X, SplitSquareHorizontal, SplitSquareVertical } from 'lucide-react';

interface PaneNode {
  id: string;
  type: 'terminal' | 'split';
  direction?: 'horizontal' | 'vertical';
  children?: PaneNode[];
  ratio?: number;
  connectionId?: string;
}

interface Props {
  tabId: string;
  connectionId?: string;
}

let paneCounter = 0;
const createPane = (connectionId?: string): PaneNode => ({
  id: `pane-${++paneCounter}`,
  type: 'terminal',
  connectionId,
});

export function SplitPaneTerminal({ tabId, connectionId }: Props) {
  const [root, setRoot] = useState<PaneNode>(() => createPane(connectionId));

  const splitPane = useCallback((paneId: string, direction: 'horizontal' | 'vertical') => {
    setRoot((prev) => splitNode(prev, paneId, direction, connectionId));
  }, [connectionId]);

  const closePane = useCallback((paneId: string) => {
    setRoot((prev) => {
      const result = removeNode(prev, paneId);
      return result || createPane(connectionId);
    });
  }, [connectionId]);

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
      <PaneRenderer node={root} tabId={tabId} onSplit={splitPane} onClose={closePane} depth={0} />
    </div>
  );
}

function PaneRenderer({
  node, tabId, onSplit, onClose, depth,
}: {
  node: PaneNode;
  tabId: string;
  onSplit: (id: string, dir: 'horizontal' | 'vertical') => void;
  onClose: (id: string) => void;
  depth: number;
}) {
  if (node.type === 'terminal') {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0, position: 'relative' }}>
        <div className="pane-toolbar">
          <button className="pane-toolbar-btn" onClick={() => onSplit(node.id, 'horizontal')} title="Split right">
            <SplitSquareHorizontal size={12} />
          </button>
          <button className="pane-toolbar-btn" onClick={() => onSplit(node.id, 'vertical')} title="Split down">
            <SplitSquareVertical size={12} />
          </button>
          {depth > 0 && (
            <button className="pane-toolbar-btn" onClick={() => onClose(node.id)} title="Close pane">
              <X size={12} />
            </button>
          )}
        </div>
        <TerminalView tabId={`${tabId}-${node.id}`} connectionId={node.connectionId} />
      </div>
    );
  }

  const isHorizontal = node.direction === 'horizontal';

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: isHorizontal ? 'row' : 'column',
      minWidth: 0,
      minHeight: 0,
    }}>
      {node.children?.map((child, i) => (
        <div key={child.id} style={{ flex: 1, display: 'flex', minWidth: 0, minHeight: 0, position: 'relative' }}>
          {i > 0 && (
            <div className={`pane-divider ${isHorizontal ? 'vertical' : 'horizontal'}`}>
              {isHorizontal ? <GripVertical size={10} /> : <GripHorizontal size={10} />}
            </div>
          )}
          <PaneRenderer node={child} tabId={tabId} onSplit={onSplit} onClose={onClose} depth={depth + 1} />
        </div>
      ))}
    </div>
  );
}

function splitNode(node: PaneNode, targetId: string, direction: 'horizontal' | 'vertical', connectionId?: string): PaneNode {
  if (node.id === targetId && node.type === 'terminal') {
    return {
      id: `split-${++paneCounter}`,
      type: 'split',
      direction,
      children: [node, createPane(connectionId)],
    };
  }
  if (node.children) {
    return {
      ...node,
      children: node.children.map((c) => splitNode(c, targetId, direction, connectionId)),
    };
  }
  return node;
}

function removeNode(node: PaneNode, targetId: string): PaneNode | null {
  if (node.id === targetId) return null;
  if (!node.children) return node;

  const remaining = node.children
    .map((c) => removeNode(c, targetId))
    .filter(Boolean) as PaneNode[];

  if (remaining.length === 0) return null;
  if (remaining.length === 1) return remaining[0];
  return { ...node, children: remaining };
}
