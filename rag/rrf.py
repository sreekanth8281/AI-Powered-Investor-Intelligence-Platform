from rag.retriever import retrieve
from rag.bm25 import BM25
from database.vector_store import get_chunk_by_ids



def rrf(vector_res, bm25_res, k=60):
    scores = {}

    for rank, res in enumerate(vector_res, start=1):
        chunk_id = res[0]
        scores[chunk_id] = scores.get(chunk_id, 0) + 1 / (k + rank)

    for rank, res in enumerate(bm25_res, start=1):
        chunk_id = res[0]
        scores[chunk_id] = scores.get(chunk_id, 0) + 1 / (k + rank)

    return scores


if __name__ == "__main__":

    query = "What was Microsoft's operating income in fiscal year 2024?"

    target_id = 2316
    candidates = 250

    # Step 1: Vector search
    vector_res = retrieve(
        query,
        top_k=candidates,
        company="Microsoft",
        year=2024
    )

    # Step 2: BM25 search
    bm25 = BM25(company="Microsoft", year=2024)

    bm25_res = bm25.search(
        query,
        top_k=candidates
    )

    # Step 3: Combine rankings using RRF
    scores = rrf(vector_res, bm25_res)

    # Step 4: Sort RRF results
    ranked_results = sorted(
        scores.items(),
        key=lambda x: x[1],
        reverse=True
    )

    # Step 5: Check chunk 344
    print("\n--- TARGET CHUNK DIAGNOSTICS ---")

    vector_rank = next(
        (i for i, res in enumerate(vector_res, start=1)
         if res[0] == target_id),
        None
    )

    bm25_rank = next(
        (i for i, res in enumerate(bm25_res, start=1)
         if res[0] == target_id),
        None
    )

    rrf_rank = next(
        (i for i, (chunk_id, score) in enumerate(ranked_results, start=1)
         if chunk_id == target_id),
        None
    )

    print("Vector rank:", vector_rank or "Not found")
    print("BM25 rank:", bm25_rank or "Not found")
    print("RRF rank:", rrf_rank or "Not found")

    # Step 6: Display final top 5 chunks
    print("\n--- FINAL RRF TOP 5 ---")

    top_results = ranked_results[:10]

    chunk_ids = [chunk_id for chunk_id, score in top_results]

    chunks = get_chunk_by_ids(chunk_ids)

    chunks_by_id = {row[0]: row for row in chunks}

    for position, (chunk_id, score) in enumerate(top_results, start=1):

        row = chunks_by_id.get(chunk_id)

        if row is None:
            continue

        print("\n" + "=" * 80)
        print("RRF Rank:", position)
        print("Chunk ID:", row[0])
        print("RRF Score:", round(score, 6))
        print("Company:", row[2])
        print("Year:", row[3])
        print("Source:", row[4])
        print("Chunk Text:")
        print(row[1])
        print("=" * 80)
