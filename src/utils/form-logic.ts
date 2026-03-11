// filename: src/utils/form-logic.ts
import { Field } from '@/models';

/**
 * Executa uma fórmula matemática baseada no contexto de dados.
 */
export const executeFormula = (formula: string, contextData: Record<string, any>): number => {
  try {
    let processedFormula = formula;
    const matches = formula.match(/\{\{(.*?)\}\}/g);
    
    if (matches) {
      matches.forEach(match => {
        const fieldId = match.replace('{{', '').replace('}}', '');
        const val = contextData[fieldId] || 0;
        processedFormula = processedFormula.replace(match, val.toString());
      });
    }

    const mathFunctions = Object.getOwnPropertyNames(Math).filter(
      prop => typeof (Math as any)[prop] === 'function'
    );
    
    const context: Record<string, any> = {};
    mathFunctions.forEach(fn => {
      context[fn] = (Math as any)[fn];
    });

    const func = new Function(...Object.keys(context), `return ${processedFormula}`);
    const result = func(...Object.values(context));
    
    return isNaN(result) || !isFinite(result) ? 0 : Number(result.toFixed(2));
  } catch (e) {
    return 0;
  }
};

/**
 * Avalia uma regra lógica recursiva (AND/OR) contra um conjunto de dados.
 */
export const evaluateLogicRule = (rule: any, data: Record<string, any>): boolean => {
  if (!rule || !rule.type) return true;

  // 1. Processar variáveis locais se existirem (apenas no nível raiz)
  let contextData = { ...data };
  if (rule.variables && Array.isArray(rule.variables)) {
    rule.variables.forEach((v: any) => {
      contextData[v.id] = executeFormula(v.formula, contextData);
    });
  }

  if (rule.type === 'condition') {
    const val = contextData[rule.fieldId];
    const target = rule.value;

    switch (rule.operator) {
      case 'eq': return String(val) === String(target);
      case 'neq': return String(val) !== String(target);
      case 'gt': return Number(val) > Number(target);
      case 'lt': return Number(val) < Number(target);
      case 'gte': return Number(val) >= Number(target);
      case 'lte': return Number(val) <= Number(target);
      case 'cont': return String(val).toLowerCase().includes(String(target).toLowerCase());
      default: return true;
    }
  }

  if (rule.type === 'group') {
    if (!rule.children || rule.children.length === 0) return true;
    
    if (rule.logic === 'AND') {
      return rule.children.every((child: any) => evaluateLogicRule(child, contextData));
    } else {
      return rule.children.some((child: any) => evaluateLogicRule(child, contextData));
    }
  }

  return true;
};

export const validateField = (field: Field, value: any, allValues: Record<string, any>): string => {
  let isRequired = !!field.required;
  if (!isRequired && field.requiredCondition) {
    isRequired = evaluateLogicRule(field.requiredCondition, allValues);
  }

  const isEmpty = value === undefined || value === null || value === '' || value === false || (Array.isArray(value) && value.length === 0);

  if (!isRequired && isEmpty) return '';
  if (isRequired && isEmpty) return 'Este campo é obrigatório';

  const validations = typeof field.validations === 'string' ? JSON.parse(field.validations || '{}') : field.validations;

  if (validations) {
    if (validations.valueRule) {
      const rule = validations.valueRule;
      const refVal = rule.mode === 'fixed' ? Number(rule.fixedValue) : executeFormula(rule.formula, allValues);
      const currentVal = Number(value);

      switch (rule.operator) {
        case 'gt': if (currentVal <= refVal) return `Deve ser maior que ${refVal}`; break;
        case 'lt': if (currentVal >= refVal) return `Deve ser menor que ${refVal}`; break;
        case 'gte': if (currentVal < refVal) return `Deve ser no mínimo ${refVal}`; break;
        case 'lte': if (currentVal > refVal) return `Deve ser no máximo ${refVal}`; break;
        case 'eq': if (currentVal !== refVal) return `Deve ser igual a ${refVal}`; break;
      }
    }

    if (field.type === 'text' || field.type === 'textarea') {
      if (validations.minLengthRule?.fixedValue && String(value).length < Number(validations.minLengthRule.fixedValue)) {
        return `Mínimo de ${validations.minLengthRule.fixedValue} caracteres`;
      }
      if (validations.maxLengthRule?.fixedValue && String(value).length > Number(validations.maxLengthRule.fixedValue)) {
        return `Máximo de ${validations.maxLengthRule.fixedValue} caracteres`;
      }
    }

    if (field.type === 'table' && Array.isArray(value)) {
      if (validations.rowCountRule) {
        const rule = validations.rowCountRule;
        const refVal = Number(rule.fixedValue);
        const count = value.length;
        if (rule.operator === 'gt' && count <= refVal) return `Deve ter mais de ${refVal} linhas`;
        if (rule.operator === 'lt' && count >= refVal) return `Deve ter menos de ${refVal} linhas`;
        if (rule.operator === 'gte' && count < refVal) return `Deve ter no mínimo ${refVal} linhas`;
      }
    }

    if (field.pattern && value && typeof value === 'string') {
      const regex = new RegExp(field.pattern);
      if (!regex.test(String(value))) return 'Formato inválido';
    }
  }

  return '';
};

export const isFieldVisible = (field: Field, values: Record<string, any>): boolean => {
  const condition = typeof field.visibilityCondition === 'string' ? JSON.parse(field.visibilityCondition || '{}') : field.visibilityCondition;
  if (!condition) return true;
  
  if (condition.type === 'group' || condition.type === 'condition') {
    return evaluateLogicRule(condition, values);
  }

  if (!condition.fieldId || condition.fieldId === 'none') return true;
  
  const parentValue = values[condition.fieldId];
  if (condition.value !== undefined && condition.value !== '') {
    return String(parentValue) === String(condition.value);
  }
  
  return parentValue !== undefined && parentValue !== null && parentValue !== '' && parentValue !== false;
};