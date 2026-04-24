// === STORE (Zustand) ===
import { create } from 'zustand';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react';
import type { AnyNodeData, Automation, SimulationStep, ValidationError } from './types';
import { getAutomations, postSimulate } from './mockApi';

interface WorkflowState {
  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;
  automations: Automation[];
  simSteps: SimulationStep[];
  simRunning: boolean;
  simOpen: boolean;
  validationErrors: ValidationError[];
  history: { nodes: Node[]; edges: Edge[] }[];
  historyIdx: number;

  // Actions
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  selectNode: (id: string | null) => void;
  addNode: (node: Node) => void;
  updateNode: (id: string, data: Partial<AnyNodeData>) => void;
  deleteNode: (id: string) => void;
  deleteEdge: (id: string) => void;
  loadAutomations: () => Promise<void>;
  runSimulation: () => Promise<void>;
  setSimOpen: (open: boolean) => void;
  validate: () => ValidationError[];
  importWorkflow: (data: { nodes: Node[]; edges: Edge[] }) => void;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
}

function validateGraph(nodes: Node[], edges: Edge[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const startNodes = nodes.filter((n) => (n.data as AnyNodeData).kind === 'startNode');
  const endNodes = nodes.filter((n) => (n.data as AnyNodeData).kind === 'endNode');

  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must have at least one Start node', severity: 'error' });
  }
  if (startNodes.length > 1) {
    errors.push({ message: 'Workflow should have only one Start node', severity: 'warning' });
  }
  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow must have at least one End node', severity: 'error' });
  }

  // Check required fields on task nodes
  nodes.forEach((n) => {
    const d = n.data as AnyNodeData;
    if (d.kind === 'taskNode' && !d.title) {
      errors.push({ nodeId: n.id, message: `Task node is missing a title`, severity: 'error' });
    }
  });

  // Check connectivity — find unreachable nodes from start
  if (startNodes.length > 0) {
    const startId = startNodes[0].id;
    const adj: Record<string, string[]> = {};
    nodes.forEach((n) => { adj[n.id] = []; });
    edges.forEach((e) => { if (adj[e.source]) adj[e.source].push(e.target); });
    const visited = new Set<string>();
    const dfs = (id: string) => {
      if (visited.has(id)) return;
      visited.add(id);
      (adj[id] ?? []).forEach(dfs);
    };
    dfs(startId);
    nodes.forEach((n) => {
      if (!visited.has(n.id) && n.id !== startId) {
        errors.push({ nodeId: n.id, message: `Node "${(n.data as AnyNodeData).kind}" is unreachable`, severity: 'warning' });
      }
    });
  }

  return errors;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  automations: [],
  simSteps: [],
  simRunning: false,
  simOpen: false,
  validationErrors: [],
  history: [{ nodes: [], edges: [] }],
  historyIdx: 0,

  pushHistory: () => {
    const { nodes, edges, history, historyIdx } = get();
    const newHistory = history.slice(0, historyIdx + 1);
    newHistory.push({ nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) });
    set({ history: newHistory.slice(-50), historyIdx: newHistory.length - 1 });
  },

  onNodesChange: (changes) => {
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) }));
  },

  onEdgesChange: (changes) => {
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) }));
  },

  onConnect: (connection) => {
    get().pushHistory();
    set((s) => ({ edges: addEdge({ ...connection, animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } }, s.edges) }));
  },

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  selectNode: (id) => set({ selectedNodeId: id }),

  addNode: (node) => {
    get().pushHistory();
    set((s) => ({ nodes: [...s.nodes, node] }));
    get().validate();
  },

  updateNode: (id, data) => {
    get().pushHistory();
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n
      ),
    }));
    get().validate();
  },

  deleteNode: (id) => {
    get().pushHistory();
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: s.selectedNodeId === id ? null : s.selectedNodeId,
    }));
    get().validate();
  },

  deleteEdge: (id) => {
    get().pushHistory();
    set((s) => ({ edges: s.edges.filter((e) => e.id !== id) }));
  },

  loadAutomations: async () => {
    const automations = await getAutomations();
    set({ automations });
  },

  validate: () => {
    const { nodes, edges } = get();
    const errors = validateGraph(nodes, edges);
    // Mark nodes with errors
    const errNodeIds = new Set(errors.filter((e) => e.nodeId).map((e) => e.nodeId!));
    set((s) => ({
      validationErrors: errors,
      nodes: s.nodes.map((n) => ({
        ...n,
        data: { ...n.data, hasError: errNodeIds.has(n.id) },
      })),
    }));
    return errors;
  },

  runSimulation: async () => {
    const errors = get().validate();
    const hardErrors = errors.filter((e) => e.severity === 'error');
    if (hardErrors.length > 0) {
      set({ simOpen: true, simRunning: false, simSteps: [] });
      return;
    }
    set({ simOpen: true, simRunning: true, simSteps: [] });
    const { nodes, edges } = get();
    await postSimulate(nodes, edges, (step) => {
      set((s) => ({ simSteps: [...s.simSteps, step] }));
    });
    set({ simRunning: false });
  },

  setSimOpen: (open) => set({ simOpen: open }),

  importWorkflow: (data) => {
    get().pushHistory();
    set({ nodes: data.nodes, edges: data.edges, selectedNodeId: null });
    get().validate();
  },

  undo: () => {
    const { history, historyIdx } = get();
    if (historyIdx <= 0) return;
    const prev = history[historyIdx - 1];
    set({ nodes: prev.nodes, edges: prev.edges, historyIdx: historyIdx - 1 });
  },

  redo: () => {
    const { history, historyIdx } = get();
    if (historyIdx >= history.length - 1) return;
    const next = history[historyIdx + 1];
    set({ nodes: next.nodes, edges: next.edges, historyIdx: historyIdx + 1 });
  },
}));
