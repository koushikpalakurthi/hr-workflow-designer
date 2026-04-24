// === NODE CONFIG FORMS ===
import React, { useState, useEffect } from 'react';
import { useWorkflowStore } from './store';
import type {
  AnyNodeData, StartNodeData, TaskNodeData,
  ApprovalNodeData, AutomatedNodeData, EndNodeData, KVPair
} from './types';

let _kvId = 0;
const newKV = (): KVPair => ({ id: `kv-${++_kvId}`, key: '', value: '' });

// ---- KV PAIRS EDITOR ----
function KVEditor({ pairs, onChange }: { pairs: KVPair[]; onChange: (p: KVPair[]) => void }) {
  return (
    <div>
      {pairs.map((pair) => (
        <div key={pair.id} style={{ display: 'flex', gap: 6, marginBottom: 6, alignItems: 'center' }}>
          <input
            className="form-input"
            placeholder="Key"
            value={pair.key}
            onChange={(e) => onChange(pairs.map((p) => p.id === pair.id ? { ...p, key: e.target.value } : p))}
            style={{ flex: 1 }}
          />
          <input
            className="form-input"
            placeholder="Value"
            value={pair.value}
            onChange={(e) => onChange(pairs.map((p) => p.id === pair.id ? { ...p, value: e.target.value } : p))}
            style={{ flex: 1 }}
          />
          <button
            className="btn btn-danger"
            style={{ padding: '6px 10px', fontSize: 14 }}
            onClick={() => onChange(pairs.filter((p) => p.id !== pair.id))}
          >✕</button>
        </div>
      ))}
      <button className="btn btn-secondary" style={{ marginTop: 4, width: '100%' }} onClick={() => onChange([...pairs, newKV()])}>
        + Add Row
      </button>
    </div>
  );
}

// ---- FORM FIELD WRAPPER ----
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </label>
      {children}
      {error && <div style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>⚠ {error}</div>}
    </div>
  );
}

// ---- START FORM ----
function StartForm({ nodeId }: { nodeId: string }) {
  const { nodes, updateNode } = useWorkflowStore();
  const node = nodes.find((n) => n.id === nodeId);
  const [form, setForm] = useState<StartNodeData>(node?.data as StartNodeData);
  useEffect(() => { setForm(node?.data as StartNodeData); }, [nodeId]);

  const apply = () => updateNode(nodeId, form);
  return (
    <div>
      <Field label="Start Title">
        <input className="form-input" value={form.startTitle} onChange={(e) => setForm({ ...form, startTitle: e.target.value })} placeholder="e.g. Onboarding Flow" />
      </Field>
      <Field label="Metadata">
        <KVEditor pairs={form.metadata} onChange={(metadata) => setForm({ ...form, metadata })} />
      </Field>
      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={apply}>Apply Changes</button>
    </div>
  );
}

// ---- TASK FORM ----
function TaskForm({ nodeId }: { nodeId: string }) {
  const { nodes, updateNode } = useWorkflowStore();
  const node = nodes.find((n) => n.id === nodeId);
  const [form, setForm] = useState<TaskNodeData>(node?.data as TaskNodeData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => { setForm(node?.data as TaskNodeData); setErrors({}); }, [nodeId]);

  const apply = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (Object.keys(e).length) { setErrors(e); return; }
    updateNode(nodeId, form);
    setErrors({});
  };
  return (
    <div>
      <Field label="Title *" error={errors.title}>
        <input className={`form-input ${errors.title ? 'error' : ''}`} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Task name" />
      </Field>
      <Field label="Description">
        <textarea className="form-input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What needs to be done..." style={{ resize: 'vertical' }} />
      </Field>
      <Field label="Assignee">
        <input className="form-input" value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} placeholder="Name or email" />
      </Field>
      <Field label="Due Date">
        <input className="form-input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
      </Field>
      <Field label="Custom Fields">
        <KVEditor pairs={form.customFields} onChange={(customFields) => setForm({ ...form, customFields })} />
      </Field>
      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={apply}>Apply Changes</button>
    </div>
  );
}

// ---- APPROVAL FORM ----
function ApprovalForm({ nodeId }: { nodeId: string }) {
  const { nodes, updateNode } = useWorkflowStore();
  const node = nodes.find((n) => n.id === nodeId);
  const [form, setForm] = useState<ApprovalNodeData>(node?.data as ApprovalNodeData);
  useEffect(() => { setForm(node?.data as ApprovalNodeData); }, [nodeId]);

  const apply = () => updateNode(nodeId, form);
  return (
    <div>
      <Field label="Title">
        <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Approval name" />
      </Field>
      <Field label="Approver Role">
        <select className="form-input" value={form.approverRole} onChange={(e) => setForm({ ...form, approverRole: e.target.value as ApprovalNodeData['approverRole'] })}>
          {(['Manager', 'HRBP', 'Director', 'VP'] as const).map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </Field>
      <Field label="Auto-Approve Threshold (%)">
        <input className="form-input" type="number" min={0} max={100} value={form.autoApproveThreshold} onChange={(e) => setForm({ ...form, autoApproveThreshold: Number(e.target.value) })} />
      </Field>
      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={apply}>Apply Changes</button>
    </div>
  );
}

// ---- AUTOMATED FORM ----
function AutomatedForm({ nodeId }: { nodeId: string }) {
  const { nodes, automations, updateNode } = useWorkflowStore();
  const node = nodes.find((n) => n.id === nodeId);
  const [form, setForm] = useState<AutomatedNodeData>(node?.data as AutomatedNodeData);
  useEffect(() => { setForm(node?.data as AutomatedNodeData); }, [nodeId]);

  const selectedAutomation = automations.find((a) => a.id === form.action);

  const setParam = (key: string, val: string) => setForm({ ...form, actionParams: { ...form.actionParams, [key]: val } });
  const apply = () => updateNode(nodeId, form);

  return (
    <div>
      <Field label="Title">
        <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Step name" />
      </Field>
      <Field label="Action">
        <select className="form-input" value={form.action} onChange={(e) => setForm({ ...form, action: e.target.value, actionParams: {} })}>
          <option value="">— Select action —</option>
          {automations.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </Field>
      {selectedAutomation && selectedAutomation.params.map((param) => (
        <Field key={param} label={param}>
          <input className="form-input" value={form.actionParams[param] ?? ''} onChange={(e) => setParam(param, e.target.value)} placeholder={`Enter ${param}`} />
        </Field>
      ))}
      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={apply}>Apply Changes</button>
    </div>
  );
}

// ---- END FORM ----
function EndForm({ nodeId }: { nodeId: string }) {
  const { nodes, updateNode } = useWorkflowStore();
  const node = nodes.find((n) => n.id === nodeId);
  const [form, setForm] = useState<EndNodeData>(node?.data as EndNodeData);
  useEffect(() => { setForm(node?.data as EndNodeData); }, [nodeId]);

  const apply = () => updateNode(nodeId, form);
  return (
    <div>
      <Field label="End Message">
        <input className="form-input" value={form.endMessage} onChange={(e) => setForm({ ...form, endMessage: e.target.value })} placeholder="e.g. Workflow complete!" />
      </Field>
      <Field label="Show Summary">
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <div
            onClick={() => setForm({ ...form, showSummary: !form.showSummary })}
            style={{
              width: 40, height: 22, borderRadius: 11, background: form.showSummary ? '#6366f1' : '#2d3748',
              position: 'relative', cursor: 'pointer', transition: 'background 0.2s',
            }}
          >
            <div style={{
              position: 'absolute', top: 3, left: form.showSummary ? 20 : 3,
              width: 16, height: 16, borderRadius: '50%', background: 'white',
              transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
            }} />
          </div>
          <span style={{ fontSize: 13, color: '#94a3b8' }}>{form.showSummary ? 'Enabled' : 'Disabled'}</span>
        </label>
      </Field>
      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={apply}>Apply Changes</button>
    </div>
  );
}

// ---- MAIN CONFIG PANEL ----
const NODE_COLORS: Record<string, string> = {
  startNode: '#10b981', taskNode: '#3b82f6', approvalNode: '#f59e0b',
  automatedNode: '#8b5cf6', endNode: '#ef4444',
};
const NODE_LABELS: Record<string, string> = {
  startNode: 'Start Node', taskNode: 'Task Node', approvalNode: 'Approval Node',
  automatedNode: 'Automated Step', endNode: 'End Node',
};

export function NodeConfigPanel() {
  const { selectedNodeId, nodes, deleteNode, selectNode } = useWorkflowStore();
  const node = nodes.find((n) => n.id === selectedNodeId);

  if (!node || !selectedNodeId) return null;

  const kind = (node.data as AnyNodeData).kind;
  const color = NODE_COLORS[kind] ?? '#6366f1';

  return (
    <div
      className="animate-slide-in-right"
      style={{
        width: 300,
        background: '#111827',
        borderLeft: '1px solid #1e293b',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #1e293b', background: '#0d1117' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, boxShadow: `0 0 8px ${color}` }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>{NODE_LABELS[kind]}</span>
          </div>
          <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => selectNode(null)}>✕</button>
        </div>
        <div style={{ fontSize: 11, color: '#4a5568', marginTop: 4 }}>ID: {selectedNodeId}</div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {kind === 'startNode' && <StartForm nodeId={selectedNodeId} />}
        {kind === 'taskNode' && <TaskForm nodeId={selectedNodeId} />}
        {kind === 'approvalNode' && <ApprovalForm nodeId={selectedNodeId} />}
        {kind === 'automatedNode' && <AutomatedForm nodeId={selectedNodeId} />}
        {kind === 'endNode' && <EndForm nodeId={selectedNodeId} />}
      </div>

      {/* Delete */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid #1e293b' }}>
        <button
          className="btn btn-danger"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => deleteNode(selectedNodeId)}
        >
          🗑 Delete Node
        </button>
      </div>
    </div>
  );
}
