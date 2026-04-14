# backend/api/ai_utils.py
from sentence_transformers import SentenceTransformer
import os
from functools import lru_cache

os.environ["HF_HUB_DOWNLOAD_TIMEOUT"] = "300"

@lru_cache(maxsize=1)
def get_model():
    return SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
