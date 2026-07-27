# Scheme Retrieval & Matching Pipeline Analysis

This document details the critical problems identified in the current Government Scheme eligibility matching backend.

---

## Identified Problems

### 1. Vector Search Recall Gap (Retrieval Phase)
*   **The Issue:** The semantic search (`agentic_retrieve(..., n_results=20)`) does not consistently retrieve niche, highly specific schemes from the database, even when they are a perfect match.
*   **Example:** For a "60-year-old female vegetable farmer from UP," the vector store failed to return:
    *   **Mahila Kisan Sashaktikaran Pariyojana (MKSP)** (specific to female farmers)
    *   **MIDH (Mission for Integrated Development of Horticulture)** (specific to vegetable growers)
*   **Root Cause:** General vector search embeddings may rank generic/universal schemes higher, crowding out highly targeted niche schemes.

### 2. Waste of Candidate Slots
*   **The Issue:** Ineligible state-specific schemes (e.g., *Rythu Bandhu* for Telangana, *KALIA* for Odisha) are retrieved in the top 20 candidates, wasting slots that could have been used for eligible schemes.
*   **Root Cause:** Retrieval is purely semantic/vector-based and does not pre-filter by the farmer's state before retrieval, leaving it to the Eligibility Agent to filter them out post-retrieval.

### 3. Rigid Eligibility Definitions (e.g., Crop Types)
*   **The Issue:** Crop categories are mapped statically. If the database schema uses broad terms like "oilseeds" or "horticulture" and the farmer uses specific words (or vice-versa), mismatch can occur if not extensively mapped in `CROP_CATEGORIES`.
*   **Example:** In `schemes.json`, crop insurance (PMFBY) covers specific crops, whereas vegetables are excluded. However, the vector search still retrieves PMFBY for vegetable farmers, which is a guaranteed reject.

---

## Proposed Technical Recommendations
1.  **Hybrid Retrieval (Metadata Filtering + Semantic Search):** Instead of pure semantic search on text, apply a hard filter on constraints like **State** and **Gender** (e.g., if State is UP, exclude other state-specific schemes before vector query or within metadata search).
2.  **Explicit Profile Booster:** Boost queries with specific tags like `caste: ST`, `gender: female`, `crop: horticulture/vegetables` directly in the database lookup logic.
