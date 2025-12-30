# Backend Architecture & Flowchart

## 🏗️ Architecture Diagram

```mermaid
graph TD
    %% Nodes
    User([User])
    
    subgraph Frontend_Layer [Frontend Layer]
        FE[**Frontend**<br/>React 19 + Vite<br/>TypeScript<br/>Tailwind CSS]
    end
    
    subgraph Backend_Layer [Backend Layer]
        NextJS[**Backend API**<br/>Next.js 16 App Router<br/>TypeScript]
        PyService[**PDF Processor**<br/>Python 3.8+<br/>FastAPI<br/>PyMuPDF (fitz)]
    end
    
    subgraph Data_Layer [Data Layer]
        Supabase[(**Database**<br/>Supabase<br/>PostgreSQL + pgvector)]
    end
    
    subgraph AI_Layer [AI Services]
        OpenRouter[**OpenRouter API**]
        LLM[**Chat Model**<br/>openai/gpt-4o-mini]
        Embed[**Embedding Model**<br/>openai/text-embedding-3-small]
    end

    %% Connections
    User -->|Interacts| FE
    FE -->|HTTP Requests| NextJS
    
    %% PDF Processing Flow
    NextJS -- "1. Send PDF" --> PyService
    PyService -- "2. Extracted Text" --> NextJS
    NextJS -- "3. Generate Embeddings" --> OpenRouter
    OpenRouter -- "4. Vectors" --> NextJS
    NextJS -- "5. Store Chunks & Vectors" --> Supabase
    
    %% Chat Flow
    NextJS -- "A. Query Embedding" --> OpenRouter
    NextJS -- "B. Vector Search" --> Supabase
    Supabase -- "C. Relevant Context" --> NextJS
    NextJS -- "D. Context + Query" --> OpenRouter
    OpenRouter -- "E. AI Response" --> NextJS
    
    %% Internal AI Connections
    OpenRouter -.-> LLM
    OpenRouter -.-> Embed
    
    %% Styling
    classDef default fill:#f9f9f9,stroke:#333,stroke-width:1px;
    classDef frontend fill:#e3f2fd,stroke:#1565c0,stroke-width:2px;
    classDef backend fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;
    classDef database fill:#fff3e0,stroke:#ef6c00,stroke-width:2px;
    classDef ai fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px;
    
    class FE frontend;
    class NextJS,PyService backend;
    class Supabase database;
    class OpenRouter,LLM,Embed ai;
```

## 🛠️ Tech Stack Details

### Backend Core (`pdf-gpt-backend`)
*   **Framework**: Next.js 16 (App Router)
*   **Language**: TypeScript
*   **Runtime**: Node.js
*   **Key Libraries**:
    *   `@supabase/supabase-js`: Database interaction
    *   `next`: Server-side logic and API routes

### PDF Processing Microservice (`pdf-gpt-backend/pdf-processor`)
*   **Framework**: FastAPI
*   **Language**: Python 3.8+
*   **Key Libraries**:
    *   `PyMuPDF` (`fitz`): High-performance PDF text extraction
    *   `uvicorn`: ASGI server

### Database & Storage
*   **Provider**: Supabase
*   **Database**: PostgreSQL
*   **Extensions**: `pgvector` (for vector similarity search)
*   **Tables**: `chatbots`, `pdf_documents`, `document_chunks`, `chat_history`

### AI & LLM Integration
*   **Gateway**: OpenRouter API
*   **Chat Model**: `openai/gpt-4o-mini` (Cost-effective, high performance)
*   **Embedding Model**: `openai/text-embedding-3-small` (1536 dimensions)
