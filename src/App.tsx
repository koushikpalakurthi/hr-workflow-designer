// === MAIN APP ===
import React, { useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type Node,
  type OnNodesDelete,
  type OnEdgesDelete,
} from '@xyflow/react';
import { useWorkflowStore } from './store';
import { nodeTypes } from './CustomNodes';
import { Sidebar } from './Sidebar';
import { NodeConfigPanel } from './NodeConfigPanel';
import { SimulationPanel } from './SimulationPanel';
import type { AnyNodeData } from './types';

let nodeCounter = 1;

function makeDefaultData(kind: string): AnyNodeData {
  switch (kind) {
    case 'startNode': return { kind: 'startNode', startTitle: 'Start', metadata: [] };
    case 'taskNode': return { kind: 'taskNode', title: '', description: '', assignee: '', dueDate: '', customFields: [] };
    case 'approvalNode': return { kind: 'approvalNode', title: 'Approval', approverRole: 'Manager', autoApproveThreshold: 0 };
    case 'automatedNode': return { kind: 'automatedNode', title: 'Automated Step', action: '', actionParams: {} };
    case 'endNode': return { kind: 'endNode', endMessage: 'Workflow Complete', showSummary: false };
    default: return { kind: 'startNode', startTitle: 'Start', metadata: [] };
  }
}

// ---- TOP NAVBAR ----
function Navbar() {
  const { runSimulation, nodes, edges, importWorkflow, validationErrors } = useWorkflowStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const errorCount = validationErrors.filter((e) => e.severity === 'error').length;
  const warnCount = validationErrors.filter((e) => e.severity === 'warning').length;

  const exportJSON = () => {
    const data = JSON.stringify({ nodes, edges }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.nodes && data.edges) importWorkflow(data);
      } catch {
        alert('Invalid workflow JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div style={{
      height: 56,
      background: '#0d1117',
      borderBottom: '1px solid #1e293b',
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
      gap: 12,
      flexShrink: 0,
      zIndex: 100,
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 'auto' }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, boxShadow: '0 0 12px rgba(99,102,241,0.4)',
        }}>⚡</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0', lineHeight: 1 }}>HR Workflow Designer</div>
          <div style={{ fontSize: 10, color: '#4a5568', marginTop: 1 }}>Visual Automation Builder</div>
        </div>
      </div>

      {/* Validation Status */}
      {(errorCount > 0 || warnCount > 0) && (
        <div style={{ display: 'flex', gap: 6 }}>
          {errorCount > 0 && (
            <span className="badge badge-error">{errorCount} error{errorCount > 1 ? 's' : ''}</span>
          )}
          {warnCount > 0 && (
            <span className="badge badge-warning">{warnCount} warning{warnCount > 1 ? 's' : ''}</span>
          )}
        </div>
      )}

      {/* Actions */}
      <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
      <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
        📂 Import JSON
      </button>
      <button className="btn btn-secondary" onClick={exportJSON}>
        💾 Export JSON
      </button>
      <button className="btn btn-success" onClick={runSimulation}>
        ▶ Test Workflow
      </button>
    </div>
  );
}

// ---- CANVAS ----
function Canvas() {
  const {
    nodes, edges,
    onNodesChange, onEdgesChange, onConnect,
    selectNode, addNode, deleteNode, deleteEdge,
    undo, redo, validate,
  } = useWorkflowStore();

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = React.useState<any>(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        // Delete handled by React Flow's built-in deletion or we handle via store
      }
      if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo(); }
      if (e.ctrlKey && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  // Validate on mount
  useEffect(() => { validate(); }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const kind = e.dataTransfer.getData('application/reactflow');
      if (!kind || !reactFlowInstance) return;

      const bounds = reactFlowWrapper.current?.getBoundingClientRect();
      const pos = reactFlowInstance.screenToFlowPosition({
        x: e.clientX - (bounds?.left ?? 0),
        y: e.clientY - (bounds?.top ?? 0),
      });

      const id = `${kind}-${Date.now()}-${nodeCounter++}`;
      const newNode: Node = {
        id,
        type: kind,
        position: pos,
        data: makeDefaultData(kind),
      };
      addNode(newNode);
      selectNode(id);
    },
    [reactFlowInstance, addNode, selectNode]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    selectNode(node.id);
  }, [selectNode]);

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const onNodesDelete: OnNodesDelete = useCallback((deleted) => {
    deleted.forEach((n) => deleteNode(n.id));
  }, [deleteNode]);

  const onEdgesDelete: OnEdgesDelete = useCallback((deleted) => {
    deleted.forEach((e) => deleteEdge(e.id));
  }, [deleteEdge]);

  return (
    <div ref={reactFlowWrapper} style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onNodesDelete={onNodesDelete}
        onEdgesDelete={onEdgesDelete}
        nodeTypes={nodeTypes}
        fitView
        deleteKeyCode="Delete"
        multiSelectionKeyCode="Shift"
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: '#4a5568', strokeWidth: 2 },
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.2}
          color="#1e293b"
        />
        <Controls style={{ bottom: 120 }} />
        <MiniMap
          nodeColor={(n) => {
            const kind = (n.data as AnyNodeData).kind;
            const colors: Record<string, string> = {
              startNode: '#10b981', taskNode: '#3b82f6',
              approvalNode: '#f59e0b', automatedNode: '#8b5cf6', endNode: '#ef4444',
            };
            return colors[kind] ?? '#6366f1';
          }}
          maskColor="rgba(0,0,0,0.5)"
          style={{ bottom: 24, right: 24, background: '#1a1f2e', border: '1px solid #2d3748' }}
        />
      </ReactFlow>

      {/* Empty State */}
      {nodes.length === 0 && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚡</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#2d3748', marginBottom: 8 }}>
            Your canvas is empty
          </div>
          <div style={{ fontSize: 14, color: '#1e293b', textAlign: 'center', maxWidth: 320 }}>
            Drag node types from the left panel to start building your HR workflow
          </div>
        </div>
      )}
    </div>
  );
}

// ---- ROOT APP ----
export default function App() {
  const { loadAutomations } = useWorkflowStore();

  useEffect(() => {
    loadAutomations();
  }, [loadAutomations]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#0f1117', overflow: 'hidden' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <Canvas />
        <NodeConfigPanel />
      </div>
      <SimulationPanel />
    </div>
  );
}
