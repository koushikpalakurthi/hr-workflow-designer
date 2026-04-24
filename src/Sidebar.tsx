// === SIDEBAR (Node Palette) ===
import React from 'react';

interface PaletteItem {
  kind: string;
  label: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

const PALETTE_ITEMS: PaletteItem[] = [
  {
    kind: 'startNode', label: 'Start', description: 'Begin the workflow',
    icon: '▶', color: '#10b981', bgColor: '#064e3b22', borderColor: '#10b98144',
  },
  {
    kind: 'taskNode', label: 'Task', description: 'Assign a human task',
    icon: '📋', color: '#3b82f6', bgColor: '#1d4ed822', borderColor: '#3b82f644',
  },
  {
    kind: 'approvalNode', label: 'Approval', description: 'Require sign-off',
    icon: '✅', color: '#f59e0b', bgColor: '#d9770622', borderColor: '#f59e0b44',
  },
  {
    kind: 'automatedNode', label: 'Automated', description: 'Run an automation',
    icon: '⚙️', color: '#8b5cf6', bgColor: '#7c3aed22', borderColor: '#8b5cf644',
  },
  {
    kind: 'endNode', label: 'End', description: 'Terminate the workflow',
    icon: '⏹', color: '#ef4444', bgColor: '#3b0a0a22', borderColor: '#ef444444',
  },
];

export function Sidebar() {
  const onDragStart = (e: React.DragEvent, kind: string) => {
    e.dataTransfer.setData('application/reactflow', kind);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div style={{
      width: 220,
      background: '#111827',
      borderRight: '1px solid #1e293b',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #1e293b' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#4a5568', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Node Palette</div>
        <div style={{ fontSize: 12, color: '#374151', marginTop: 4 }}>Drag nodes onto canvas</div>
      </div>

      {/* Palette Items */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 12px' }}>
        {PALETTE_ITEMS.map((item) => (
          <div
            key={item.kind}
            className="palette-item"
            draggable
            onDragStart={(e) => onDragStart(e, item.kind)}
            style={{
              background: item.bgColor,
              border: `1px solid ${item.borderColor}`,
              borderLeft: `3px solid ${item.color}`,
              borderRadius: 8,
              padding: '10px 12px',
              marginBottom: 8,
              cursor: 'grab',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{item.label}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 1 }}>{item.description}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tips */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid #1e293b' }}>
        <div style={{ fontSize: 10, color: '#374151', lineHeight: 1.6 }}>
          <div style={{ fontWeight: 600, color: '#4a5568', marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Quick Tips</div>
          <div>• Drag nodes to canvas</div>
          <div>• Click to configure</div>
          <div>• Delete key to remove</div>
          <div>• Ctrl+Z to undo</div>
        </div>
      </div>
    </div>
  );
}
