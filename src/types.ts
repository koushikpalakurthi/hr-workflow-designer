// === TYPES ===

export type NodeKind = 'startNode' | 'taskNode' | 'approvalNode' | 'automatedNode' | 'endNode';

export interface KVPair {
  id: string;
  key: string;
  value: string;
}

export interface StartNodeData {
  kind: 'startNode';
  startTitle: string;
  metadata: KVPair[];
  hasError?: boolean;
}

export interface TaskNodeData {
  kind: 'taskNode';
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KVPair[];
  hasError?: boolean;
}

export interface ApprovalNodeData {
  kind: 'approvalNode';
  title: string;
  approverRole: 'Manager' | 'HRBP' | 'Director' | 'VP';
  autoApproveThreshold: number;
  hasError?: boolean;
}

export interface AutomatedNodeData {
  kind: 'automatedNode';
  title: string;
  action: string;
  actionParams: Record<string, string>;
  hasError?: boolean;
}

export interface EndNodeData {
  kind: 'endNode';
  endMessage: string;
  showSummary: boolean;
  hasError?: boolean;
}

export type AnyNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

export interface Automation {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationStep {
  nodeId: string;
  nodeType: string;
  label: string;
  status: 'success' | 'skipped' | 'error';
  message: string;
  timestamp: string;
}

export interface ValidationError {
  nodeId?: string;
  message: string;
  severity: 'error' | 'warning';
}
