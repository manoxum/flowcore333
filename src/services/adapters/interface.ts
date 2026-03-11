// filename: src/services/adapters/interface.ts
import { IFlowDomain } from './interfaces/flow';
import { IProcessDomain } from './interfaces/process';
import { IIdentityDomain } from './interfaces/identity';
import { ISystemDomain } from './interfaces/system';

/**
 * Interface Unificada do Data Adapter.
 * Composta por domínios específicos para facilitar a manutenção.
 */
export interface IDataAdapter extends 
  IFlowDomain, 
  IProcessDomain, 
  IIdentityDomain, 
  ISystemDomain {}