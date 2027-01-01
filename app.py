
import os
from contextlib import asynccontextmanager

import requests
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from rag.bm25 import BM25
from rag.hybrid import hybrid_search
from rag.scope import detect_scope
from database.vector_store import get_available_documents
from ingestion.embeddings import get_embedding_model


# --------------------------------------------------
# 1. Environment Configuration
# --------------------------------------------------

load_dotenv()

OLLAMA_URL = os.getenv(
    "OLLAMA_URL",
    "http://localhost:11434"
)

MODEL = os.getenv(
    "OLLAMA_MODEL",
    "llama3.1:8b"
)

document
# --------------------------------------------------
# 2. System Prompt
# --------------------------------------------------

SYSTEM_PROMPT = (
    "You are a financial analyst assistant. Answer the question using ONLY "
    "the provided context from company annual reports. Quote figures "
    "exactly as written and include units. Cite the sources you used as "
    "[1], [2], etc. If the context does not contain the answer, say "
    "'I could not find this in the provided documents.' Do not guess."
)


# --------------------------------------------------
# 3. Application Lifespan
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):

    # Load embedding model once during startup
    get_embedding_model()

    # Store available documents in FastAPI application state
    app.state.documents = get_available_documents()

    # Initialize BM25 cache
    app.state.bm25_cache = {}

    print("Application startup completed.")

    yield

    # Application shutdown
    app.state.bm25_cache.clear()

    print("Application shutdown completed.")


# --------------------------------------------------
# 4. Create FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="Investor Intelligence Platform",
    lifespan=lifespan
)


# --------------------------------------------------
# 5. BM25 Cache
# --------------------------------------------------

def get_bm25(company, year):

    key = (
        company.lower() if company else None,
        year
    )

    cache = app.state.bm25_cache

    if key not in cache:
        cache[key] = BM25(
            company=company,
            year=year
        )

    return cache[key]


# --------------------------------------------------
# 6. Request Schema
# --------------------------------------------------

class AskRequest(BaseModel):

    question: str = Field(
        ...,
        min_length=3
    )

    top_k: int = Field(
        5,
        ge=1,
        le=10
    )

    company: str | None = Field(
        None,
        description="e.g. Microsoft. Auto-detected from the question if omitted."
    )

    year: int | None = Field(
        None,
        description="e.g. 2024. Auto-detected from the question if omitted."
    )


# --------------------------------------------------
# 7. Response Schemas
# --------------------------------------------------

class Source(BaseModel):

    chunk_id: int
    company: str
    year: int
    source_file: str
    rrf_score: float
    text: str


class AskResponse(BaseModel):

    answer: str
    company_filter: str | None = None
    year_filter: int | None = None
    sources: list[Source]


# --------------------------------------------------
# 8. Build LLM Context
# --------------------------------------------------

def build_context(chunks):

    parts = []

    for i, c in enumerate(chunks, start=1):

        parts.append(
            f"[{i}] ({c['company']} {c['year']})\n{c['text']}"
        )

    return "\n\n---\n\n".join(parts)


# --------------------------------------------------
# 9. Health Endpoint
# --------------------------------------------------

@app.get("/health")
def health():

    return {
        "status": "ok",
        "application": "Investor Intelligence Platform"
    }


# --------------------------------------------------
# 10. Ask Endpoint
# --------------------------------------------------

@app.post(
    "/ask",
    response_model=AskResponse
)
def ask(
    req: AskRequest
):

    # Step 1: Detect company and year
    detected_company, detected_year = detect_scope(
        req.question,
        app.state.documents
    )

    # Step 2: Explicit filters take priority
    company = req.company or detected_company
    year = req.year or detected_year

    # Step 3: Perform hybrid retrieval
    chunks = hybrid_search(
        req.question,
        get_bm25(company, year),
        top_k=req.top_k,
        company=company,
        year=year
    )

    # Step 4: Handle empty retrieval results
    if not chunks:

        return AskResponse(
            answer="I could not find this in the provided documents.",
            company_filter=company,
            year_filter=year,
            sources=[]
        )

    # Step 5: Build context for LLM
    prompt = (
        f"Context:\n{build_context(chunks)}\n\n"
        f"Question: {req.question}"
    )

    # Step 6: Call Ollama
    try:

        resp = requests.post(
            f"{OLLAMA_URL}/api/chat",
            json={
                "model": MODEL,
                "messages": [
                    {
                        "role": "system",
                        "content": SYSTEM_PROMPT
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "stream": False,
                "options": {
                    "temperature": 0,
                    "num_ctx": 4096
                }
            },
            timeout=180
        )

        resp.raise_for_status()

        answer = resp.json()["message"]["content"].strip()

    except requests.exceptions.ConnectionError:

        raise HTTPException(
            status_code=503,
            detail="Cannot reach Ollama. Is it running? Try: ollama serve"
        )

    except requests.exceptions.Timeout:

        raise HTTPException(
            status_code=504,
            detail="Ollama request timed out."
        )

    except Exception as e:
        print(f"LLM ERROR: {type(e).__name__}: {e}")
        raise HTTPException(
            status_code=502,
            detail="LLM call failed. Check application logs."
        )

    # Step 7: Return final response
    return AskResponse(
        answer=answer,
        company_filter=company,
        year_filter=year,
        sources=chunks
    )
