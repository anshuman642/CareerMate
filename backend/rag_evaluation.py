"""Offline retrieval evaluation for CareerMate's career-guidance corpus."""

import argparse
import json
import logging
import math
import re
from pathlib import Path
from typing import Callable, Mapping, Sequence


DEFAULT_DATASET = Path(__file__).with_name("evaluation_dataset.json")
logger = logging.getLogger("rag_evaluation")
_TOKEN_PATTERN = re.compile(r"[a-z0-9]+")
_STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "do", "for", "from",
    "how", "i", "in", "is", "it", "me", "my", "of", "on", "or", "should",
    "the", "to", "what", "when", "with",
}

Document = Mapping[str, str]
RetrievedDocument = Mapping[str, object]
Retriever = Callable[
    [str, Sequence[Document], int],
    Sequence[RetrievedDocument],
]


def _tokens(text: str) -> list[str]:
    return [
        token for token in _TOKEN_PATTERN.findall(text.lower())
        if token not in _STOP_WORDS
    ]


def load_dataset(path: Path = DEFAULT_DATASET) -> dict:
    with path.open(encoding="utf-8") as dataset_file:
        dataset = json.load(dataset_file)

    documents = dataset.get("documents")
    cases = dataset.get("queries")
    if not isinstance(documents, list) or not isinstance(cases, list):
        raise ValueError("Dataset must contain 'documents' and 'queries' lists.")

    document_ids = [document.get("id") for document in documents]
    if not all(isinstance(document_id, str) and document_id for document_id in document_ids):
        raise ValueError("Every document must have a non-empty string 'id'.")
    if len(set(document_ids)) != len(document_ids):
        raise ValueError("Document IDs must be unique.")

    for case in cases:
        if not isinstance(case.get("question"), str) or not case["question"].strip():
            raise ValueError("Every query must have a non-empty 'question'.")
        expected = case.get("relevant_doc_ids")
        if not isinstance(expected, list) or not expected:
            raise ValueError("Every query must include at least one relevant_doc_id.")
        unknown_ids = set(expected) - set(document_ids)
        if unknown_ids:
            raise ValueError(
                f"Query references unknown document IDs: {', '.join(sorted(unknown_ids))}"
            )

    return dataset


def keyword_retrieve(
    query: str,
    documents: Sequence[Document],
    k: int,
) -> list[dict]:
    """Return a deterministic term-overlap baseline, not a production RAG retriever."""
    if k < 1:
        raise ValueError("k must be at least 1.")

    query_terms = set(_tokens(query))
    if not query_terms:
        return []

    ranked = []
    for position, document in enumerate(documents):
        searchable_text = " ".join(
            (document.get("title", ""), document.get("content", ""))
        )
        document_terms = _tokens(searchable_text)
        term_counts = {term: document_terms.count(term) for term in query_terms}
        matched_terms = sum(count > 0 for count in term_counts.values())
        score = sum(math.log1p(count) for count in term_counts.values())
        ranked.append((
            -matched_terms,
            -score,
            position,
            {
                "id": document["id"],
                "title": document["title"],
                "score": round(score / len(query_terms), 4),
            },
        ))

    ranked.sort(key=lambda result: result[:3])
    return [result[3] for result in ranked[:k] if result[0] < 0]


def evaluate_retrieval(
    dataset: dict,
    k: int = 5,
    retriever: Retriever | None = None,
) -> dict:
    if k < 1:
        raise ValueError("k must be at least 1.")

    documents = dataset["documents"]
    retrieval_function = retriever or keyword_retrieve
    known_ids = {document["id"] for document in documents}
    query_results = []

    for case in dataset["queries"]:
        relevant_ids = set(case["relevant_doc_ids"])
        retrieved = list(
            retrieval_function(case["question"], documents, k)
        )[:k]
        retrieved_ids = [document.get("id") for document in retrieved]
        if any(document_id not in known_ids for document_id in retrieved_ids):
            raise ValueError("Retriever returned a document outside the evaluation corpus.")
        if len(set(retrieved_ids)) != len(retrieved_ids):
            raise ValueError("Retriever returned duplicate document IDs for one query.")

        relevant_ranks = [
            rank for rank, document_id in enumerate(retrieved_ids, start=1)
            if document_id in relevant_ids
        ]
        hit_count = len(relevant_ranks)
        precision = hit_count / k
        recall = hit_count / len(relevant_ids)
        reciprocal_rank = 1 / relevant_ranks[0] if relevant_ranks else 0.0
        retrieved_details = []

        for rank, result in enumerate(retrieved, start=1):
            source = next(document for document in documents if document["id"] == result["id"])
            content = re.sub(r"\s+", " ", source["content"]).strip()
            detail = {
                "rank": rank,
                "id": result["id"],
                "title": result.get("title", source["title"]),
                "score": result.get("score"),
                "relevant": result["id"] in relevant_ids,
                "excerpt": content[:220],
            }
            retrieved_details.append(detail)
            logger.info(
                "  #%d %s (score=%s, relevant=%s) %s",
                rank,
                detail["id"],
                detail["score"],
                detail["relevant"],
                detail["excerpt"],
            )

        logger.info(
            "Query: %s | expected=%s | P@%d=%.3f R@%d=%.3f RR=%.3f",
            case["question"],
            ", ".join(case["relevant_doc_ids"]),
            k,
            precision,
            k,
            recall,
            reciprocal_rank,
        )
        query_results.append({
            "question": case["question"],
            "expected_doc_ids": case["relevant_doc_ids"],
            "retrieved": retrieved_details,
            "precision_at_k": precision,
            "recall_at_k": recall,
            "reciprocal_rank": reciprocal_rank,
        })

    query_count = len(query_results)
    if not query_count:
        raise ValueError("Dataset must contain at least one query.")

    metrics = {
        "precision_at_k": sum(item["precision_at_k"] for item in query_results) / query_count,
        "recall_at_k": sum(item["recall_at_k"] for item in query_results) / query_count,
        "mrr": sum(item["reciprocal_rank"] for item in query_results) / query_count,
    }
    return {
        "retriever": getattr(retrieval_function, "__name__", "custom_retriever"),
        "k": k,
        "query_count": query_count,
        "metrics": metrics,
        "queries": query_results,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate CareerMate document retrieval.")
    parser.add_argument("-k", type=int, default=5, help="Number of documents to retrieve (default: 5).")
    parser.add_argument(
        "--dataset",
        type=Path,
        default=DEFAULT_DATASET,
        help="Path to the evaluation dataset JSON.",
    )
    arguments = parser.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(message)s")

    result = evaluate_retrieval(load_dataset(arguments.dataset), k=arguments.k)
    metrics = result["metrics"]
    logger.info(
        "Summary (%s, %d queries, k=%d): Precision@K=%.3f Recall@K=%.3f MRR=%.3f",
        result["retriever"],
        result["query_count"],
        result["k"],
        metrics["precision_at_k"],
        metrics["recall_at_k"],
        metrics["mrr"],
    )


if __name__ == "__main__":
    main()
