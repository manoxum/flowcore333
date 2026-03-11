import { MockState } from './types';
import { FlowDetailed, FlowUpsertInput, FieldUI } from '../types';
import { createMockBase } from '../mock-data/utils';
import { Folder } from '@/models';

const parseJSON = (val?: any) => {
  if (!val) return undefined;
  if (typeof val !== 'string') return val;
  try { return JSON.parse(val); } catch { return undefined; }
};

export const FlowLogic = {
  async getFlows(state: MockState) {
    return state.flows;
  },

  async getFlow(state: MockState, uid: string): Promise<FlowDetailed | null> {
    const flow = state.flows.find(f => f.uid === uid);
    if (!flow) return null;
    const nodes = state.nodes.filter(n => n.flow_id === flow.id).map(n => ({
      ...n,
      fields: state.fields.filter(f => f.node_id === n.node_key).map(f => ({
        ...f, 
        id: String(f.uid), 
        options: parseJSON(f.options), 
        summaryConfigs: parseJSON(f.summaryConfigs),
        validations: parseJSON(f.validations), 
        visibilityCondition: parseJSON(f.visibilityCondition)
      } as FieldUI))
    }));
    const edges = state.edges.filter(e => e.flow_id === flow.id);
    return { ...flow, nodes, edges } as any;
  },

  async upsertFlow(state: MockState, uid: string, data: FlowUpsertInput) {
    let flow = state.flows.find(f => f.uid === uid);
    if (!flow) {
      flow = { ...createMockBase(Date.now(), uid), name: data.name, description: data.description, is_public: data.is_public, version: 1 };
      state.flows.push(flow);
    } else {
      flow.name = data.name; 
      flow.description = data.description; 
      flow.is_public = data.is_public;
    }

    state.nodes = state.nodes.filter(n => n.flow_id !== flow!.id);
    state.edges = state.edges.filter(e => e.flow_id !== flow!.id);

    data.nodes.forEach(nInput => {
      const nodeKey = nInput.node_key;
      const node = { ...createMockBase(Date.now(), crypto.randomUUID()), ...nInput, flow_id: flow!.id } as any;
      state.nodes.push(node);
      
      state.fields = state.fields.filter(f => f.node_id !== nodeKey);
      nInput.fields.forEach(fInput => {
        const field = { 
          ...createMockBase(Date.now(), fInput.id), 
          ...fInput, 
          node_id: nodeKey, 
          options: fInput.options ? JSON.stringify(fInput.options) : undefined, 
          summaryConfigs: fInput.summaryConfigs ? JSON.stringify(fInput.summaryConfigs) : undefined, 
          validations: fInput.validations ? JSON.stringify(fInput.validations) : undefined, 
          visibilityCondition: fInput.visibilityCondition ? JSON.stringify(fInput.visibilityCondition) : undefined 
        } as any;
        state.fields.push(field);
      });
    });

    data.edges.forEach(eInput => {
      const edge = { ...createMockBase(Date.now(), crypto.randomUUID()), ...eInput, flow_id: flow!.id } as any;
      state.edges.push(edge);
    });

    return { uid: flow.uid, name: flow.name };
  },

  async deleteFlow(state: MockState, uid: string) {
    const flow = this.state.flows.find(f => f.uid === uid);
    if (flow) {
      state.flows = state.flows.filter(f => f.uid !== uid);
      state.nodes = state.nodes.filter(n => n.flow_id !== flow.id);
      state.edges = state.edges.filter(e => e.flow_id !== flow.id);
    }
  },

  async getFolders(state: MockState) {
    return state.folders;
  },

  async createFolder(state: MockState, name: string) {
    const folder: Folder = { 
      ...createMockBase(Date.now(), `fld-${Date.now()}`), 
      name, 
      color: 'bg-primary', 
      icon: 'Folder' 
    };
    state.folders.push(folder);
    return folder;
  },

  async deleteFolder(state: MockState, uid: string) {
    state.folders = state.folders.filter(f => f.uid !== uid);
    state.flows = state.flows.map(f => f.folder_uid === uid ? { ...f, folder_uid: undefined } : f);
  }
};