# PDF-GPT - Intelligent Document Interaction Platform

A futuristic, AI-powered platform that transforms how you interact with PDF documents. Featuring a stunning 3D galaxy interface, PDF-GPT allows users to create custom chatbots trained on their own documents, enabling semantic search and intelligent conversation using advanced RAG (Retrieval-Augmented Generation) technology.

## 🏗️ Architecture Overview

The system is built on a modern microservices-inspired architecture, separating the immersive frontend, the robust Next.js backend, and a specialized high-performance Python service for PDF processing.

```mermaid
graph TD
    User[User] -->|Interacts| Frontend[Frontend (React + Vite)]
    Frontend -->|API Calls| Backend[Backend (Next.js)]
    
    subgraph "Backend Services"
        Backend -->|Upload/Chat| API[API Routes]
        API -->|Process PDF| PythonService[Python Microservice (FastAPI)]
        API -->|Store/Retrieve| Supabase[(Supabase Database)]
        API -->|Generate/Embed| OpenRouter[OpenRouter API]
    end
    
    PythonService -->|Extract Text| PyMuPDF[PyMuPDF]
    OpenRouter -->|LLM| GPT4[GPT-4o-mini]
    OpenRouter -->|Embeddings| Embed3[Text-Embedding-3-Small]
    
    Supabase -->|Vector Search| pgvector[pgvector]
```

## 🛠️ Tech Stack

### Frontend (PDF-GPT)
*   **Framework:** React 19 + Vite
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS + Glassmorphism
*   **Animations:** Framer Motion
*   **3D Graphics:** Three.js + React Three Fiber (Galaxy Interface)
*   **State Management:** Zustand
*   **HTTP Client:** Axios

### Backend (pdf-gpt-backend)
*   **Framework:** Next.js 16 (App Router)
*   **Language:** TypeScript
*   **Database:** Supabase (PostgreSQL + pgvector)
*   **Auth:** Supabase Auth
*   **AI Integration:** OpenRouter API
    *   **Chat Model:** `openai/gpt-4o-mini`
    *   **Embeddings:** `openai/text-embedding-3-small`
*   **PDF Processing:** Python Microservice (FastAPI + PyMuPDF)

## 🔄 Data Flow

### 1. PDF Upload & Processing
1.  **Upload:** User uploads a PDF via the frontend.
2.  **Transmission:** File is sent to the Next.js backend (`/api/process-pdf`).
3.  **Extraction:** Backend delegates text extraction to the Python microservice (`/extract`) for high-fidelity parsing using PyMuPDF.
4.  **Chunking:** Extracted text is split into manageable chunks.
5.  **Embedding:** Chunks are converted into vector embeddings using `text-embedding-3-small` via OpenRouter.
6.  **Storage:** Text chunks and their embeddings are stored in Supabase `document_chunks` table.

### 2. Chat & Retrieval (RAG)
1.  **Query:** User asks a question in the chat interface.
2.  **Embedding:** The query is converted into a vector embedding.
3.  **Retrieval:** The system performs a semantic search in Supabase to find the most relevant document chunks (`retrieveRelevantChunks`).
4.  **Generation:** Relevant chunks are combined with the user's query to form a context-rich prompt.
5.  **Response:** The prompt is sent to `gpt-4o-mini` via OpenRouter, and the AI's response is streamed back to the user.

## 🔌 API Routes

### Core Endpoints
*   `POST /api/process-pdf`: Main entry point for PDF processing. Orchestrates download, extraction (via Python), chunking, and embedding.
*   `POST /api/chat`: Handles chat interactions. Performs retrieval and generates AI responses.
*   `POST /api/upload`: Handles raw file uploads to storage.

### Feature Endpoints
*   `GET /api/bot`: Retrieves user's chatbots.
*   `POST /api/bot`: Creates or updates a chatbot.
*   `POST /api/quiz`: Generates quiz questions based on document content.
*   `POST /api/short-notes`: Generates concise notes and summaries.
*   `POST /api/summarize`: Creates full document summaries.

## 🚀 Getting Started

### Prerequisites
*   Node.js (v18+)
*   Python 3.8+
*   Supabase Account
*   OpenRouter API Key

### 1. Backend Setup
```bash
cd pdf-gpt-backend
npm install
# Set up .env with SUPABASE_URL, SUPABASE_KEY, OPENROUTER_API_KEY
npm run dev
```

### 2. Python Microservice Setup
```bash
cd pdf-gpt-backend/pdf-processor
python -m venv venv
source venv/bin/activate # or venv\Scripts\activate on Windows
pip install -r requirements.txt
python main.py
```

### 3. Frontend Setup
```bash
cd PDF-GPT
npm install
# Set up .env with VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npm run dev
```
