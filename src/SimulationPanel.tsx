// === SIMULATION PANEL ===
import React from 'react';
import { useWorkflowStore } from './store';
import type { SimulationStep } from './types';

const NODE_ICONS: Record<string, string> = {
  startNode: '▶', taskNode: '📋', approvalNode: '✅', automatedNode: '⚙️', endNode: '⏹',
};

const NODE_COLORS: Record<string, string> = {
  startNode: '#10b981', taskNode: '#3b82f6', approvalNode: '#f59e0b',
  automatedNode: '#8b5cf6', endNode: '#ef4444',
};

function StepRow({ step, index }: { step: SimulationStep; index: number }) {
  const color = NODE_COLORS[step.nodeType] ?? '#6366f1';
  const icon = NODE_ICONS[step.nodeType] ?? '●';
  const time = new Date(step.timestamp).toLocaleTimeString();

  return (
    <div className="timeline-step" style={{ animationDelay: `${index * 80}ms` }}>
      {/* Icon */}
      <div style={{
        width: 36, height: 36, borderRadius: '50%',
        background: `${color}22`, border: `2px solid ${color}66`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 16, flexShrink: 0,
      }}>
        {icon}
      </div>
      {/* Content */}
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{step.label}</span>
          <span className={`badge badge-${step.status === 'success' ? 'success' : step.status === 'error' ? 'error' : 'skipped'}`}>
            {step.status}
          </span>
        </div>
        <div style={{ fontSize: 12, color: '#64748b' }}>{step.message}</div>
        <div style={{ fontSize: 11, color: '#374151', marginTop: 3 }}>{time}</div>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div style={{
      width: 24, height: 24, borderRadius: '50%',
      border: '3px solid #1e293b', borderTopColor: '#6366f1',
    }}
      className="animate-spin"
    />
  );
}

export function SimulationPanel() {
  const { simOpen, simRunning, simSteps, validationErrors, setSimOpen, runSimulation } = useWorkflowStore();

  if (!simOpen) return null;

  const hardErrors = validationErrors.filter((e) => e.severity === 'error');

  return (
    <div className="modal-overlay" onClick={() => setSimOpen(false)}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up"
        style={{
          background: '#111827',
          border: '1px solid #1e293b',
          borderRadius: 14,
          width: '95%',
          maxWidth: 600,
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px 16px',
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#0d1117',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {simRunning && <Spinner />}
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#e2e8f0' }}>
                {simRunning ? 'Running Simulation…' : 'Simulation Results'}
              </h2>
            </div>
            <div style={{ fontSize: 12, color: '#4a5568', marginTop: 4 }}>
              {simRunning ? 'Executing nodes in topological order' : `${simSteps.length} nodes processed`}
            </div>
          </div>
          <button className="btn btn-secondary" style={{ padding: '6px 12px' }} onClick={() => setSimOpen(false)}>✕ Close</button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {/* Validation Errors */}
          {hardErrors.length > 0 && (
            <div style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 10,
              padding: 16,
              marginBottom: 20,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#ef4444', marginBottom: 8 }}>
                ⛔ Cannot run — fix errors first
              </div>
              {hardErrors.map((e, i) => (
                <div key={i} style={{ fontSize: 12, color: '#fca5a5', marginBottom: 4 }}>• {e.message}</div>
              ))}
            </div>
          )}

          {/* Warnings */}
          {validationErrors.filter((e) => e.severity === 'warning').map((e, i) => (
            <div key={i} style={{
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: 8,
              padding: '8px 12px',
              marginBottom: 10,
              fontSize: 12,
              color: '#fcd34d',
            }}>
              ⚠ {e.message}
            </div>
          ))}

          {/* Steps */}
          {simSteps.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {simSteps.map((step, i) => (
                <React.Fragment key={step.nodeId + i}>
                  <StepRow step={step} index={i} />
                  {i < simSteps.length - 1 && (
                    <div style={{ marginLeft: 17, height: 20, width: 2, background: 'linear-gradient(to bottom, #1e293b, transparent)' }} />
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!simRunning && simSteps.length === 0 && hardErrors.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#374151' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🧪</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#64748b' }}>No steps yet</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>Click "Run Again" to simulate</div>
            </div>
          )}
        </div>

        {/* Footer */}
        {!simRunning && hardErrors.length === 0 && (
          <div style={{ padding: '12px 24px', borderTop: '1px solid #1e293b', display: 'flex', gap: 10 }}>
            <button className="btn btn-success" style={{ flex: 1, justifyContent: 'center' }} onClick={runSimulation}>
              ▶ Run Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
