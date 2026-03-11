import { MockState } from './types';
import { ProcessDetailed, ProcessUpdateInput, FieldUI } from '../types';
import { createMockBase } from '../mock-data/utils';
import { evaluateLogicRule } from '@/utils/form-logic';
import { Process, ProcessComment } from '@/models';
import { Notification } from '@/models/notification';

const parseJSON = (val?: any) => {
  if (!val) return undefined;
  if (typeof val !== 'string') return val;
  try { return JSON.parse(val); } catch { return undefined; }
};

export const ProcessLogic = {
  async getProcesses(state: MockState) {
    return state.processes.map(p => {
      const flow = state.flows.find(f => f.id === p.flow_id) || { name: 'Fluxo Desconhecido', version: 0 };
      const node = state.nodes.find(n => n.flow_id === p.flow_id && n.node_key === p.current_node_key) || { label: 'Etapa N/A', type: 'N/A' };
      const creator = state.users.find(u => u.id === p.creator_id) || { name: 'Utilizador', surname: 'Desconhecido', mail: '-' };
      return { ...p, flow: { ...flow, nodes: [] }, current_node: node, creator: creator } as Process;
    });
  },

  async getProcess(state: MockState, uid: string): Promise<ProcessDetailed | null> {
    const p = state.processes.find(proc => proc.uid === uid);
    if (!p) return null;
    const flow = state.flows.find(f => f.id === p.flow_id);
    if (!flow) return null;
    
    const nodes = state.nodes.filter(n => n.flow_id === flow.id).map(n => ({
      node_key: n.node_key,
      type: n.type,
      label: n.label,
      fields: state.fields.filter(f => f.node_id === n.node_key).map(f => ({
        ...f,
        id: String(f.uid),
        options: parseJSON(f.options),
        summaryConfigs: parseJSON(f.summaryConfigs),
        validations: parseJSON(f.validations),
        visibilityCondition: parseJSON(f.visibilityCondition)
      } as FieldUI))
    }));

    const currentNode = nodes.find(n => n.node_key === p.current_node_key) || { label: 'N/A', type: 'N/A', node_key: p.current_node_key };
    const creator = state.users.find(u => u.id === p.creator_id) || { id: 0, name: 'N/A', surname: '', mail: '' };
    
    return {
      id: p.id, uid: p.uid, sid: p.sid, status: p.status, created_at: p.created_at, flow_uid: flow.uid,
      formData: p.form_data ? JSON.parse(p.form_data) : {},
      flow: { name: flow.name, version: flow.version, nodes },
      current_node: { node_key: p.current_node_key, label: currentNode.label, type: currentNode.type },
      creator: { id: creator.id, name: creator.name, surname: creator.surname, mail: creator.mail },
      history: state.history.filter(h => h.process_id === p.id).sort((a, b) => b.created_at - a.created_at),
      comments: state.comments.filter(c => c.process_id === p.id),
      documents: state.documents.filter(d => d.process_id === p.id),
      assigned_to: p.assigned_to,
      execution_status: p.execution_status || 'pending'
    } as any;
  },

  handleAutomaticTransitions(state: MockState, process: Process) {
    let currentNode = state.nodes.find(n => n.flow_id === process.flow_id && n.node_key === process.current_node_key);
    while (currentNode && (currentNode.type === 'decision' && currentNode.decision_mode === 'auto')) {
      const currentData = process.form_data ? JSON.parse(process.form_data) : {};
      const edges = state.edges.filter(e => e.source_node_key === currentNode!.node_key);
      const validEdge = edges.find(e => {
        const rule = e.rule_config ? JSON.parse(e.rule_config) : null;
        if (!rule) return true;
        return evaluateLogicRule(rule, currentData);
      });
      if (validEdge) {
        process.current_node_key = validEdge.target_node_key;
        currentNode = state.nodes.find(n => n.flow_id === process.flow_id && n.node_key === process.current_node_key);
      } else break;
    }
  },

  calculateAssignment(state: MockState, process: Process) {
    const node = state.nodes.find(n => n.flow_id === process.flow_id && n.node_key === process.current_node_key);
    if (!node) return;
    const type = node.assignment_type || '2';
    
    if (type === '1') {
      const creator = state.users.find(u => u.id === process.creator_id);
      if (creator?.type === 3) { 
        process.assigned_to = creator.uid; 
        process.execution_status = 'executing';
        return; 
      }
    }
    if (type === '2') {
      const ids = node.assignee_id?.split(',') || [];
      if (ids.length === 1) { 
        process.assigned_to = ids[0]; 
        process.execution_status = 'executing';
        return; 
      }
    }
    
    process.assigned_to = null;
    process.execution_status = 'pending';
  },

  generateNotification(state: MockState, process: Process) {
    const node = state.nodes.find(n => n.flow_id === process.flow_id && n.node_key === process.current_node_key);
    const flow = state.flows.find(f => f.id === process.flow_id);
    if (!node || !flow || process.status !== 1) return;

    const type = node.assignment_type || '2';
    const notification: Partial<Notification> = {
      ...createMockBase(Date.now(), crypto.randomUUID()),
      title: `Nova Tarefa: ${flow.name}`,
      description: `A etapa "${node.label}" aguarda a sua ação.`,
      type: 'info',
      time: 'Agora',
      read: false,
      process_uid: process.uid
    };

    if (type === '1') notification.target_user_uid = state.users.find(u => u.id === process.creator_id)?.uid;
    else if (type === '2') notification.target_user_uid = node.assignee_id;
    else if (type === '3') notification.target_dept_id = node.dept_id;
    else if (type === '4') notification.target_role_id = node.role_id;
    else if (type === '5') {
      notification.target_dept_id = node.dept_id;
      notification.target_role_id = node.role_id;
    }

    state.notifications.unshift(notification as Notification);
  },

  async createProcess(state: MockState, flowUid: string, creatorId: number | string, initialData?: Record<string, any>) {
    const flow = state.flows.find(f => f.uid === flowUid)!;
    const startNode = state.nodes.find(n => n.flow_id === flow.id && n.type === 'start');
    const creator = state.users.find(u => String(u.id) === String(creatorId) || u.uid === String(creatorId));
    
    const process: Process = { 
      ...createMockBase(Date.now(), `proc-${Date.now()}`), 
      flow_id: flow.id, 
      creator_id: creator?.id || 0, 
      current_node_key: startNode?.node_key || 'start', 
      form_data: initialData ? JSON.stringify(initialData) : '{}',
      status: 1,
      execution_status: 'pending'
    } as any;

    if (initialData && Object.keys(initialData).length > 0) {
      const firstEdge = state.edges.find(e => e.flow_id === flow.id && e.source_node_key === startNode?.node_key);
      if (firstEdge) {
        process.current_node_key = firstEdge.target_node_key;
        this.handleAutomaticTransitions(state, process);
      }
    }

    this.calculateAssignment(state, process);
    state.processes.push(process);
    this.generateNotification(state, process);

    state.history.push({ 
      ...createMockBase(Date.now(), crypto.randomUUID()), 
      process_id: Number(process.id), 
      node_label: 'Início', 
      action_label: 'Criação', 
      user_name: creator?.name || 'Sistema', 
      timestamp: new Date().toISOString(),
      data_snapshot: process.form_data
    });

    return { uid: process.uid };
  },

  async updateProcessStatus(state: MockState, uid: string, data: ProcessUpdateInput) {
    const idx = state.processes.findIndex(p => p.uid === uid);
    if (idx < 0) return;
    const p = state.processes[idx];
    const oldNode = state.nodes.find(n => n.flow_id === p.flow_id && n.node_key === p.current_node_key);
    
    if (data.status !== undefined) p.status = data.status;
    if (data.formData) p.form_data = JSON.stringify(data.formData);
    
    if (data.node_key) {
      p.current_node_key = data.node_key;
      this.handleAutomaticTransitions(state, p);
      this.calculateAssignment(state, p);
      this.generateNotification(state, p);
    }

    state.history.push({ 
      ...createMockBase(Date.now(), crypto.randomUUID()), 
      process_id: Number(p.id), 
      node_label: oldNode?.label || 'N/A', 
      action_label: data.action_label || 'Avançar', 
      user_name: 'Utilizador Demo', 
      timestamp: new Date().toISOString(), 
      comment: data.comment,
      data_snapshot: p.form_data
    });
  },

  async claimTask(state: MockState, processUid: string, userUid: string) {
    const p = state.processes.find(proc => proc.uid === processUid);
    if (p) {
      p.assigned_to = userUid;
      p.execution_status = 'executing';
      
      state.history.push({ 
        ...createMockBase(Date.now(), crypto.randomUUID()), 
        process_id: Number(p.id), 
        node_label: 'Sistema', 
        action_label: 'Claim', 
        user_name: state.users.find(u => u.uid === userUid)?.name || 'Utilizador', 
        timestamp: new Date().toISOString(), 
        comment: 'Tarefa assumida pelo utilizador.' 
      });
    }
  },

  async addComment(state: MockState, processUid: string, text: string, userName: string) {
    const p = state.processes.find(proc => proc.uid === processUid)!;
    const comment: ProcessComment = { 
      ...createMockBase(Date.now(), crypto.randomUUID()), 
      process_id: Number(p.id), 
      user_name: userName, 
      text, 
      timestamp: new Date().toISOString() 
    };
    state.comments.push(comment);
    return { id: comment.id, user_name: comment.user_name, text: comment.text, timestamp: comment.timestamp };
  }
};