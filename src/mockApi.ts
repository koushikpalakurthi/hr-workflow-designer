// === MOCK API ===
import type { Automation, SimulationStep } from './types';
import type { Node, Edge } from '@xyflow/react';
import type { AnyNodeData } from './types';

export const mockAutomations: Automation[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'slack_notify', label: 'Slack Notification', params: ['channel', 'message'] },
  { id: 'update_hris', label: 'Update HRIS', params: ['employeeId', 'field', 'value'] },
];

export async function getAutomations(): Promise<Automation[]> {
  return new Promise((resolve) => setTimeout(() => resolve(mockAutomations), 100));
}

function topoSort(nodes: Node[], edges: Edge[]): Node[] {
  const adj: Record<string, string[]> = {};
  const inDeg: Record<string, number> = {};
  nodes.forEach((n) => { adj[n.id] = []; inDeg[n.id] = 0; });
  edges.forEach((e) => {
    if (adj[e.source]) adj[e.source].push(e.target);
    if (inDeg[e.target] !== undefined) inDeg[e.target]++;
  });
  const queue = nodes.filter((n) => inDeg[n.id] === 0);
  const result: Node[] = [];
  while (queue.length) {
    const node = queue.shift()!;
    result.push(node);
    for (const nb of adj[node.id] ?? []) {
      inDeg[nb]--;
      if (inDeg[nb] === 0) {
        const nbNode = nodes.find((n) => n.id === nb);
        if (nbNode) queue.push(nbNode);
      }
    }
  }
  return result;
}

function getNodeLabel(data: AnyNodeData): string {
  if (data.kind === 'startNode') return data.startTitle || 'Start';
  if (data.kind === 'taskNode') return data.title || 'Task';
  if (data.kind === 'approvalNode') return data.title || 'Approval';
  if (data.kind === 'automatedNode') return data.title || 'Automated Step';
  if (data.kind === 'endNode') return data.endMessage || 'End';
  return 'Node';
}

function getNodeMessage(data: AnyNodeData): string {
  if (data.kind === 'startNode') return `Workflow initiated: "${data.startTitle || 'Untitled'}"`;
  if (data.kind === 'taskNode') return `Task "${data.title}" assigned to ${data.assignee || 'Unassigned'}`;
  if (data.kind === 'approvalNode') return `Approval requested from ${data.approverRole}`;
  if (data.kind === 'automatedNode') return `Running automation: ${data.action || 'none'}`;
  if (data.kind === 'endNode') return data.endMessage || 'Workflow completed';
  return 'Processed';
}

export async function postSimulate(
  nodes: Node[],
  edges: Edge[],
  onStep: (step: SimulationStep) => void
): Promise<SimulationStep[]> {
  const sorted = topoSort(nodes, edges);
  const steps: SimulationStep[] = [];

  for (let i = 0; i < sorted.length; i++) {
    await new Promise((r) => setTimeout(r, 350));
    const node = sorted[i];
    const data = node.data as AnyNodeData;
    const step: SimulationStep = {
      nodeId: node.id,
      nodeType: data.kind,
      label: getNodeLabel(data),
      status: 'success',
      message: getNodeMessage(data),
      timestamp: new Date().toISOString(),
    };
    steps.push(step);
    onStep(step);
  }
  return steps;
}
