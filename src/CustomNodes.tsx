// === CUSTOM NODES ===
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { StartNodeData, TaskNodeData, ApprovalNodeData, AutomatedNodeData, EndNodeData } from './types';

const ErrorBadge = () => (
  <div className="node-error-badge" title="Validation error">!</div>
);

// ---- START NODE ----
export const StartNode = memo(({ data, selected }: NodeProps) => {
  const d = data as StartNodeData;
  return (
    <div
      className={`hr-node ${selected ? 'selected' : ''}`}
      style={{
        background: 'linear-gradient(135deg, #064e3b, #065f46)',
        border: '2px solid #10b981',
        borderRadius: '999px',
        padding: '12px 24px',
        minWidth: 160,
        textAlign: 'center',
        position: 'relative',
        boxShadow: '0 4px 20px rgba(16,185,129,0.2)',
      }}
    >
      {d.hasError && <ErrorBadge />}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <span style={{ fontSize: 18 }}>▶</span>
        <div>
          <div style={{ fontSize: 11, color: '#6ee7b7', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>START</div>
          <div style={{ fontSize: 13, color: '#ecfdf5', fontWeight: 500, marginTop: 2 }}>
            {d.startTitle || 'Start Node'}
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Right} style={{ background: '#10b981', border: '2px solid #064e3b' }} />
    </div>
  );
});

// ---- TASK NODE ----
export const TaskNode = memo(({ data, selected }: NodeProps) => {
  const d = data as TaskNodeData;
  return (
    <div
      className={`hr-node ${selected ? 'selected' : ''}`}
      style={{
        background: '#0f1b2d',
        border: '1px solid #1d4ed8',
        borderLeft: '4px solid #3b82f6',
        borderRadius: 10,
        padding: '12px 16px',
        minWidth: 200,
        position: 'relative',
        boxShadow: '0 4px 20px rgba(59,130,246,0.15)',
      }}
    >
      {d.hasError && <ErrorBadge />}
      <Handle type="target" position={Position.Left} style={{ background: '#3b82f6', border: '2px solid #0f1b2d' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 16 }}>📋</span>
        <span style={{ fontSize: 10, color: '#60a5fa', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Task</span>
      </div>
      <div style={{ fontSize: 13, color: '#eff6ff', fontWeight: 600 }}>{d.title || 'Untitled Task'}</div>
      {d.assignee && <div style={{ fontSize: 11, color: '#93c5fd', marginTop: 4 }}>👤 {d.assignee}</div>}
      {d.dueDate && <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>📅 {d.dueDate}</div>}
      <Handle type="source" position={Position.Right} style={{ background: '#3b82f6', border: '2px solid #0f1b2d' }} />
    </div>
  );
});

// ---- APPROVAL NODE ----
export const ApprovalNode = memo(({ data, selected }: NodeProps) => {
  const d = data as ApprovalNodeData;
  return (
    <div
      className={`hr-node ${selected ? 'selected' : ''}`}
      style={{
        background: '#1c1004',
        border: '1px solid #d97706',
        borderLeft: '4px solid #f59e0b',
        borderRadius: 10,
        padding: '12px 16px',
        minWidth: 200,
        position: 'relative',
        boxShadow: '0 4px 20px rgba(245,158,11,0.15)',
      }}
    >
      {d.hasError && <ErrorBadge />}
      <Handle type="target" position={Position.Left} style={{ background: '#f59e0b', border: '2px solid #1c1004' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 16 }}>✅</span>
        <span style={{ fontSize: 10, color: '#fbbf24', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Approval</span>
      </div>
      <div style={{ fontSize: 13, color: '#fffbeb', fontWeight: 600 }}>{d.title || 'Approval Step'}</div>
      <div style={{ fontSize: 11, color: '#fcd34d', marginTop: 4 }}>👔 {d.approverRole}</div>
      {d.autoApproveThreshold > 0 && (
        <div style={{ fontSize: 11, color: '#92400e', marginTop: 2 }}>Auto ≥ {d.autoApproveThreshold}%</div>
      )}
      <Handle type="source" position={Position.Right} style={{ background: '#f59e0b', border: '2px solid #1c1004' }} />
    </div>
  );
});

// ---- AUTOMATED NODE ----
export const AutomatedNode = memo(({ data, selected }: NodeProps) => {
  const d = data as AutomatedNodeData;
  return (
    <div
      className={`hr-node ${selected ? 'selected' : ''}`}
      style={{
        background: '#120a1f',
        border: '1px solid #7c3aed',
        borderLeft: '4px solid #8b5cf6',
        borderRadius: 10,
        padding: '12px 16px',
        minWidth: 200,
        position: 'relative',
        boxShadow: '0 4px 20px rgba(139,92,246,0.15)',
      }}
    >
      {d.hasError && <ErrorBadge />}
      <Handle type="target" position={Position.Left} style={{ background: '#8b5cf6', border: '2px solid #120a1f' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 16 }}>⚙️</span>
        <span style={{ fontSize: 10, color: '#a78bfa', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Automated</span>
      </div>
      <div style={{ fontSize: 13, color: '#faf5ff', fontWeight: 600 }}>{d.title || 'Automated Step'}</div>
      {d.action && <div style={{ fontSize: 11, color: '#c4b5fd', marginTop: 4 }}>🔧 {d.action}</div>}
      <Handle type="source" position={Position.Right} style={{ background: '#8b5cf6', border: '2px solid #120a1f' }} />
    </div>
  );
});

// ---- END NODE ----
export const EndNode = memo(({ data, selected }: NodeProps) => {
  const d = data as EndNodeData;
  return (
    <div
      className={`hr-node ${selected ? 'selected' : ''}`}
      style={{
        background: 'linear-gradient(135deg, #3b0a0a, #450a0a)',
        border: '2px solid #ef4444',
        borderRadius: '999px',
        padding: '12px 24px',
        minWidth: 160,
        textAlign: 'center',
        position: 'relative',
        boxShadow: '0 4px 20px rgba(239,68,68,0.2)',
      }}
    >
      {d.hasError && <ErrorBadge />}
      <Handle type="target" position={Position.Left} style={{ background: '#ef4444', border: '2px solid #3b0a0a' }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <span style={{ fontSize: 18 }}>⏹</span>
        <div>
          <div style={{ fontSize: 11, color: '#fca5a5', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>END</div>
          <div style={{ fontSize: 13, color: '#fef2f2', fontWeight: 500, marginTop: 2 }}>
            {d.endMessage || 'End Node'}
          </div>
        </div>
      </div>
    </div>
  );
});

export const nodeTypes = {
  startNode: StartNode,
  taskNode: TaskNode,
  approvalNode: ApprovalNode,
  automatedNode: AutomatedNode,
  endNode: EndNode,
};
