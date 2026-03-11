import { Type, Hash, Calendar, CheckSquare, Database, FileText, PenTool } from 'lucide-react';

export const CURRENCIES = [
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'USD', symbol: '$', name: 'Dólar Americano' },
  { code: 'GBP', symbol: '£', name: 'Libra Esterlina' },
  { code: 'CHF', symbol: 'Fr', name: 'Franco Suíço' },
  { code: 'STN', symbol: 'Db', name: 'Dobra (STP)' },
  { code: 'AOA', symbol: 'Kz', name: 'Kwanza (Angola)' },
  { code: 'MZN', symbol: 'MT', name: 'Metical (Moçambique)' },
  { code: 'BRL', symbol: 'R$', name: 'Real Brasileiro' },
];

export const FIELD_WIDTHS = [
  { label: '20%', value: '1/5' },
  { label: '25%', value: '1/4' },
  { label: '33%', value: '1/3' },
  { label: '50%', value: '1/2' },
  { label: '75%', value: '3/4' },
  { label: '80%', value: '4/5' },
  { label: '100%', value: 'full' },
];

export const FIELD_FAMILIES = [
  {
    label: "Texto",
    icon: Type,
    types: [
      { id: 'text', label: 'Texto Curto', description: 'Nomes, títulos, frases curtas.' },
      { id: 'textarea', label: 'Texto Longo', description: 'Descrições, observações, parágrafos.' },
      { id: 'email', label: 'Email', description: 'Validação automática de formato de email.' },
      { id: 'tel', label: 'Telefone', description: 'Números de contacto telefónico.' },
      { id: 'url', label: 'URL / Link', description: 'Endereços web (http/https).' },
      { id: 'password', label: 'Palavra-passe', description: 'Campo de texto oculto.' },
    ]
  },
  {
    label: "Numérica",
    icon: Hash,
    types: [
      { id: 'integer', label: 'Número Inteiro', description: 'Apenas números sem casas decimais.' },
      { id: 'decimal', label: 'Número Decimal', description: 'Valores com precisão decimal.' },
      { id: 'currency', label: 'Monetário / Moeda', description: 'Valores financeiros com divisa.' },
      { id: 'percentage', label: 'Percentual', description: 'Valores em percentagem (%).' },
    ]
  },
  {
    label: "Temporal",
    icon: Calendar,
    types: [
      { id: 'date', label: 'Data', description: 'Seleção de dia, mês e ano.' },
      { id: 'time', label: 'Hora', description: 'Seleção de horário (HH:mm).' },
      { id: 'datetime', label: 'Data e Hora', description: 'Timestamp completo.' },
      { id: 'interval', label: 'Intervalo', description: 'Duração entre dois pontos temporais.' },
    ]
  },
  {
    label: "Seleção & Lógica",
    icon: CheckSquare,
    types: [
      { id: 'select', label: 'Dropdown / Lista', description: 'Escolha uma ou mais opções de uma lista.' },
      { id: 'radio', label: 'Radio Group', description: 'Escolha única visível.' },
      { id: 'checkbox', label: 'Checkbox', description: 'Confirmação simples (Sim/Não).' },
      { id: 'switch', label: 'Interruptor / Switch', description: 'Alternador de estado lógico.' },
    ]
  },
  {
    label: "Avançado & Sistema",
    icon: Database,
    types: [
      { id: 'uuid', label: 'UUID / Identificador', description: 'ID único gerado pelo sistema.' },
      { id: 'calculated', label: 'Campo Calculado', description: 'Valor baseado em fórmulas matemáticas.' },
      { id: 'table', label: 'Tabela Dinâmica', description: 'Grelha de dados repetíveis com resumos.' },
      { id: 'file', label: 'Upload de Ficheiro', description: 'Anexar documentos ou imagens.' },
      { id: 'signature', label: 'Assinatura Digital', description: 'Recolha de assinatura manuscrita.' },
    ]
  }
];