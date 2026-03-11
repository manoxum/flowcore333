# Regras de Negócio - Flowcore (PT)

> **REGRA DE MANUTENÇÃO**: Este documento deve ser obrigatoriamente atualizado após cada alteração no código para refletir as novas funcionalidades ou mudanças de lógica. Serve como a "fonte da verdade" para o desenvolvimento.

## 1. Gestão de Acessos e Utilizadores
- **Tipos de Utilizador**:
    1. **Master (1)**: Acesso total administrativo.
    2. **Standard (2)**: Acesso operacional.
    3. **Utente (3)**: Acesso restrito ao Portal do Utente.
- **Proteção de Rotas**: O `ProtectedRoute` valida o `accessToken` e o `type`. Redireciona para a Home correspondente em caso de acesso indevido.

## 2. Topologia e Inteligência do FlowEditor
- **Regras de Conexão**:
    - **Início**: 1 saída, 0 entradas.
    - **Fim**: 1 entrada, 0 saídas.
    - **Merge**: N entradas, 1 saída.
    - **Decisão**: 1 entrada, N saídas.
- **Comportamento Inteligente**: Inserção automática de nós de *Merge* ou *Decision* ao detetar múltiplas conexões em nós padrão.

## 3. Lógica de Formulários e Campos
- **Campos Calculados**: Execução de fórmulas em tempo real via `FormRenderer`.
- **Visibilidade Condicional**: Suporte para campos e secções baseados em lógica de dependência.
- **Tabelas Dinâmicas**: Suporte para linhas infinitas e resumos (Soma, Média, Contagem).

## 4. Arquitetura de Modelos (Models)
- **BaseModel**: Todos os modelos de dados herdam da `BaseModel` (`src/models/base.ts`), que garante a integridade da auditoria e multi-tenancy:
    - `id` (numérico), `uid` (UUID), `sid` (código legível).
    - `status`: 1 (Ativo), 0 (Inativo), 2 (Pendente), -1 (Eliminado).
    - **Auditoria de Contexto**: `created_in` e `updated_in` registam o workspace onde o utilizador estava logado.
    - **Multi-Tenancy**: `branch_id` identifica a conta empresarial (instância SaaS) a que o registo pertence, isolando os dados entre diferentes clientes.
    - Timestamps e IDs de utilizador: `created_at`, `created_by`, `updated_at`, `updated_by`.
- **Entidades**: Organizadas em ficheiros específicos (`user.ts`, `flow.ts`, `process.ts`, etc.) e exportadas centralmente em `src/models/index.ts`.

## 5. Padrão Adapter e Camada de Serviço
- **Interface Única**: O sistema utiliza a interface `IDataAdapter` (`src/services/adapters/interface.ts`) para garantir que o frontend é agnóstico à fonte de dados.
- **Implementações**:
    1. **ServiceDataAdapter**: Comunica com a API GraphQL via Apollo Client.
    2. **MockDataAdapter**: Simula uma base de dados relacional usando `localStorage`.
- **DataProvider**: O hook `useDataProvider` decide qual adapter instanciar com base no email do utilizador (emails com 'demo' ativam o modo Mock).

## 6. Tipagem e Transformação de Dados (Types)
- **Modelos vs UI Types**: Os modelos da base de dados costumam armazenar configurações complexas como strings JSON. A camada de Adapter é responsável por transformar estes dados em tipos amigáveis para a UI (`src/services/adapters/types.ts`):
    - `FieldUI`: Converte strings JSON de `options`, `validations` e `visibilityCondition` em objetos/arrays.
    - `FlowDetailed` / `ProcessDetailed`: Agregam nós, arestas e campos num único objeto estruturado para evitar múltiplas queries no frontend.

## 7. Sistema de Mock e Dados Iniciais
- **Persistência**: O `MockDataAdapter` utiliza uma `STORAGE_KEY` com versão (ex: `v5`) para gerir o estado no `localStorage`. Alterar a versão força um reset dos dados.
- **Mock Data**: Localizado em `src/services/adapters/mock-data/`, contém o estado inicial para fluxos, processos, utilizadores e departamentos, garantindo uma experiência demo consistente.

## 8. Execução e Auditoria (Runtime)
- **Histórico**: Cada transição de etapa gera um registo em `ProcessHistory`.
- **PIN**: Validação de segurança obrigatória em etapas de aprovação quando configurado.