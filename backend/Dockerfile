FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH" \
    HF_HOME=/app/.cache/huggingface \
    TRANSFORMERS_CACHE=/app/.cache/huggingface

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3.11 \
    python3.11-venv \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN python3.11 -m venv /app/.venv && \
    /app/.venv/bin/pip install --no-cache-dir --timeout 300 --retries 5 -r requirements.txt

COPY . .

RUN groupadd --system appgroup && useradd --system --gid appgroup appuser \
    && mkdir -p /app/logs /app/.cache/huggingface \
    && chown -R appuser:appgroup /app/logs /app/.cache/huggingface

# Télécharger le modèle au build (pas au runtime)
RUN /app/.venv/bin/python -c "\
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM; \
AutoTokenizer.from_pretrained('google/flan-t5-small'); \
AutoModelForSeq2SeqLM.from_pretrained('google/flan-t5-small')"

USER appuser

EXPOSE 8000

HEALTHCHECK --interval=10s --timeout=5s --retries=5 --start-period=15s \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')" || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
