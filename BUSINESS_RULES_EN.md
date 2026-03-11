# Business Rules - Flowcore (EN)

> **MAINTENANCE RULE**: This document must be updated after every code change to reflect new features or logic changes. It serves as the "source of truth" for development.

## 1. Access and User Management
- **User Types**:
    1. **Master (1)**: Full administrative access.
    2. **Standard (2)**: Operational access.
    3. **User/Utente (3)**: Restricted access to the User Portal.
- **Route Protection**: `ProtectedRoute` validates `accessToken` and `type`. Redirects to the appropriate Home page on unauthorized access.

## 2. FlowEditor Topology and Intelligence
- **Connection Rules**:
    - **Start**: 1 output, 0 inputs.
    - **End**: 1 input, 0 outputs.
    - **Merge**: N inputs, 1 output.
    - **Decision**: 1 input, N outputs.
- **Intelligent Behavior**: Automatic insertion of *Merge* or *Decision* nodes when multiple connections are detected on standard nodes.

## 3. Form Logic and Fields
- **Calculated Fields**: Real-time formula execution via `FormRenderer`.
- **Conditional Visibility**: Support for fields and sections based on dependency logic.
- **Dynamic Tables**: Support for infinite rows and summaries (Sum, Average, Count).

## 4. Model Architecture (Models)
- **BaseModel**: All data models inherit from `BaseModel` (`src/models/base.ts`), ensuring audit integrity and multi-tenancy:
    - `id` (numeric), `uid` (UUID), `sid` (readable code).
    - `status`: 1 (Active), 0 (Inactive), 2 (Pending), -1 (Deleted).
    - **Context Audit**: `created_in` and `updated_in` record the workspace where the user was logged in.
    - **Multi-Tenancy**: `branch_id` identifies the business account (SaaS instance) the record belongs to, isolating data between different clients.
    - Timestamps and User IDs: `created_at`, `created_by`, `updated_at`, `updated_by`.
- **Entities**: Organized in specific files (`user.ts`, `flow.ts`, `process.ts`, etc.) and centrally exported in `src/models/index.ts`.

## 5. Adapter Pattern and Service Layer
- **Unified Interface**: The system uses the `IDataAdapter` interface (`src/services/adapters/interface.ts`) to ensure the frontend is data-source agnostic.
- **Implementations**:
    1. **ServiceDataAdapter**: Communicates with the GraphQL API via Apollo Client.
    2. **MockDataAdapter**: Simulates a relational database using `localStorage`.
- **DataProvider**: The `useDataProvider` hook decides which adapter to instantiate based on the user's email (emails containing 'demo' activate Mock mode).

## 6. Data Typing and Transformation (Types)
- **Models vs UI Types**: Database models often store complex configurations as JSON strings. The Adapter layer is responsible for transforming this data into UI-friendly types (`src/services/adapters/types.ts`):
    - `FieldUI`: Converts JSON strings from `options`, `validations`, and `visibilityCondition` into objects/arrays.
    - `FlowDetailed` / `ProcessDetailed`: Aggregates nodes, edges, and fields into a single structured object to avoid multiple frontend queries.

## 7. Mock System and Initial Data
- **Persistence**: `MockDataAdapter` uses a versioned `STORAGE_KEY` (e.g., `v5`) to manage state in `localStorage`. Changing the version forces a data reset.
- **Mock Data**: Located in `src/services/adapters/mock-data/`, it contains the initial state for flows, processes, users, and departments, ensuring a consistent demo experience.

## 8. Execution and Audit (Runtime)
- **History**: Every step transition generates a record in `ProcessHistory`.
- **PIN**: Mandatory security validation in approval steps when configured.