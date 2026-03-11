// filename: src/services/adapters/mock-data/utentes.ts
import { Utente } from '@/models';
import { createMockBase } from './utils';

export const initialUtentes: Utente[] = [
  { 
    ...createMockBase(1, 'u-utente'), // UID partilhado com o utilizador João Silva
    name: 'João', 
    surname: 'Silva', 
    mail: 'demo.utente@flowcore.local',
    phone: '912345678',
    nif: '254123987',
    address: 'Rua da Liberdade, 123, Lisboa',
    birth_date: '1985-05-15'
  },
  { 
    ...createMockBase(2, 'ut-maria'), 
    name: 'Maria', 
    surname: 'Fernandes', 
    mail: 'maria.f@email.com',
    phone: '933445566',
    nif: '210987654',
    address: 'Avenida da República, 45, Porto',
    birth_date: '1992-11-20'
  },
  { 
    ...createMockBase(3, 'ut-carlos'), 
    name: 'Carlos', 
    surname: 'Mendes', 
    mail: 'c.mendes@empresa.pt',
    phone: '966778899',
    nif: '233445566',
    address: 'Rua das Flores, 12, Coimbra',
    birth_date: '1978-03-10'
  },
  { 
    ...createMockBase(4, 'ut-ana'), 
    name: 'Ana', 
    surname: 'Beatriz', 
    mail: 'ana.b@gmail.com',
    phone: '922113344',
    nif: '299887766',
    address: 'Praceta do Sol, 5, Faro',
    birth_date: '2000-01-25'
  }
];