#!/usr/bin/env bash
# Render build script — installs deps + rebuilds vectorstore
set -e

pip install -r requirements.txt
pip install langchain-groq

# Rebuild ChromaDB vectorstore from JSON data
echo "Building vectorstore..."
cd /opt/render/project/src/backend
python -c "
import sys, os
sys.path.insert(0, os.getcwd())
from utils.embedder import load_and_embed_schemes, load_and_embed_documents
load_and_embed_schemes()
load_and_embed_documents()
"
echo "Vectorstore built successfully!"
