import unittest

from rag_evaluation import evaluate_retrieval, keyword_retrieve, load_dataset


class RetrievalEvaluationTests(unittest.TestCase):
    def test_metrics_use_ranked_relevant_documents(self):
        dataset = {
            "documents": [
                {"id": "relevant", "title": "Relevant", "content": "career"},
                {"id": "other", "title": "Other", "content": "unrelated"},
                {"id": "also_relevant", "title": "Also relevant", "content": "career"},
            ],
            "queries": [
                {
                    "question": "career",
                    "relevant_doc_ids": ["relevant", "also_relevant"],
                }
            ],
        }

        result = evaluate_retrieval(
            dataset,
            k=3,
            retriever=lambda _query, _documents, _k: [
                {"id": "other"},
                {"id": "also_relevant"},
                {"id": "relevant"},
            ],
        )

        self.assertAlmostEqual(result["metrics"]["precision_at_k"], 2 / 3)
        self.assertEqual(result["metrics"]["recall_at_k"], 1.0)
        self.assertAlmostEqual(result["metrics"]["mrr"], 0.5)
        self.assertFalse(result["queries"][0]["retrieved"][0]["relevant"])

    def test_missing_relevant_documents_produce_zero_metrics(self):
        dataset = {
            "documents": [{"id": "irrelevant", "title": "Other", "content": "unrelated"}],
            "queries": [{"question": "career", "relevant_doc_ids": ["irrelevant"]}],
        }

        result = evaluate_retrieval(
            dataset,
            k=2,
            retriever=lambda _query, _documents, _k: [],
        )

        self.assertEqual(result["metrics"], {
            "precision_at_k": 0.0,
            "recall_at_k": 0.0,
            "mrr": 0.0,
        })

    def test_invalid_k_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "at least 1"):
            keyword_retrieve("career", [], 0)

    def test_retriever_cannot_return_documents_outside_the_corpus(self):
        dataset = {
            "documents": [{"id": "known", "title": "Known", "content": "career"}],
            "queries": [{"question": "career", "relevant_doc_ids": ["known"]}],
        }

        with self.assertRaisesRegex(ValueError, "outside the evaluation corpus"):
            evaluate_retrieval(
                dataset,
                retriever=lambda _query, _documents, _k: [{"id": "unknown"}],
            )

    def test_checked_in_dataset_has_at_least_ten_queries(self):
        dataset = load_dataset()

        self.assertGreaterEqual(len(dataset["queries"]), 10)
        result = evaluate_retrieval(dataset, k=5)
        self.assertEqual(result["query_count"], len(dataset["queries"]))
        for metric in result["metrics"].values():
            self.assertGreaterEqual(metric, 0.0)
            self.assertLessEqual(metric, 1.0)


if __name__ == "__main__":
    unittest.main()
