
from rag.retriever import retrieve
from rag.rrf import rrf
from database.vector_store import get_chunk_by_ids


def hybrid_search(query, bm25, top_k=5, candidates=250, company=None, year=None):

    # Step 1: Vector search
    vector_res = retrieve(
        query,
        top_k=candidates,
        company=company,
        year=year
    )

    # Step 2: BM25 search
    bm25_res = bm25.search(
        query,
        top_k=candidates
    )

    # Step 3: Combine both rankings
    scores = rrf(vector_res, bm25_res)

    # Step 4: Get final top-k results
    ranked = sorted(
        scores.items(),
        key=lambda x: x[1],
        reverse=True
    )[:top_k]

    # Step 5: Fetch chunk details from database
    rows = {
        row[0]: row
        for row in get_chunk_by_ids(
            [chunk_id for chunk_id, score in ranked]
        )
    }

    # Step 6: Prepare final results
    results = []

    for chunk_id, score in ranked:

        row = rows.get(chunk_id)

        if row is None:
            continue

        results.append({
            "chunk_id": row[0],
            "text": row[1],
            "company": row[2],
            "year": row[3],
            "source_file": row[4],
            "rrf_score": round(score, 6)
        })

    return results
