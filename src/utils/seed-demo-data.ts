// filename: src/utils/seed-demo-data.ts
import { ApolloClient, gql } from '@apollo/client';

const CREATE_FLOW = gql`
  mutation CreateFlow($data: FlowCreateInput!) {
    createOneFlow(data: $data) {
      uid
      id
    }
  }
`;

const CREATE_PROCESS = gql`
  mutation CreateProcess($data: ProcessCreateInput!) {
    createOneProcess(data: $data) {
      uid
    }
  }
`;

const CHECK_FLOWS = gql`
  query CheckFlows {
    flows(where: { status: { equals: 1 } }) {
      id
    }
  }
`;

export const seedDemoData = async (client: ApolloClient<any>, userId: number) => {
  try {
    const { data: existing } = await client.query({ query: CHECK_FLOWS, fetchPolicy: 'network-only' });
    if (existing?.flows?.length > 0) return;

    console.log("Iniciando seeding de fluxos relacionais...");

    // 1. Fluxo de Compras
    const procurementNodes = [
      { id: 'start-1', type: 'start', position_x: 400, position_y: 0, data: JSON.stringify({ label: 'Início' }) },
      { id: 'form-1', type: 'form', position_x: 400, position_y: 100, data: JSON.stringify({ label: 'Requisição', config: { fields: [
        { id: 'f1', label: 'Item', type: 'text', width: 'full', required: true },
        { id: 'f2', label: 'Quantidade', type: 'number', width: '1/2', required: true },
        { id: 'f3', label: 'Preço Unitário', type: 'currency', width: '1/2', currencyCode: 'EUR', required: true },
        { id: 'f4', label: 'Total Estimado', type: 'calculated', width: 'full', formula: '{{f2}} * {{f3}}' }
      ]}}) },
      { id: 'end-1', type: 'end', position_x: 400, position_y: 300, data: JSON.stringify({ label: 'Concluído' }) }
    ];

    const procurementEdges = [
      { id: 'e1', source: 'start-1', target: 'form-1', label: 'Iniciar', data: JSON.stringify({}) },
      { id: 'e2', source: 'form-1', target: 'end-1', label: 'Finalizar', data: JSON.stringify({}) }
    ];

    const { data: flow1 } = await client.mutate({
      mutation: CREATE_FLOW,
      variables: {
        data: {
          name: "Processo de Compras",
          description: "Fluxo relacional estruturado.",
          is_public: true,
          status: 1,
          nodes: { create: procurementNodes },
          edges: { create: procurementEdges }
        }
      }
    });

    // Criar um processo ativo
    if (flow1?.createOneFlow?.uid) {
      await client.mutate({
        mutation: CREATE_PROCESS,
        variables: {
          data: {
            current_node: "form-1",
            flow: { connect: { uid: flow1.createOneFlow.uid } },
            status: 1
          }
        }
      });
    }

    console.log("Seeding concluído.");
  } catch (error) {
    console.error("Erro ao executar seeding:", error);
  }
};