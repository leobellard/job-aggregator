import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

MODEL_NAME = "sshleifer/distilbart-cnn-12-6" # Check the model size (Maybe not -500mb)

# NOTE: Old code ------------------------------------------------
# def get_summarizer():
#     global _model, _tokenizer
#     if _model is None:
#         _tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
#         _model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)
#         _model.eval()
#     return _model, _tokenizer


# def summarize(text: str, max_length: int = 100) -> str:
#     if not text or len(text) < 100:
#         return "Aucun résumé disponible"
#     model, tokenizer = get_summarizer()
#     inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=512)
#     with torch.no_grad():
#         output = model.generate(**inputs, max_length=max_length, min_length=30, do_sample=False)
#     return tokenizer.decode(output[0], skip_special_tokens=True)
# NOTE: --------------------------------------------------------

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)

model.to(device)
model.eval()


def summarize( text: str, max_length: int = 50, min_length: int = 5 ) -> str:
    if not text or not text.strip():
        return ""

    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        max_length=1024,
    ).to(device)

    with torch.no_grad():
        output = model.generate(
            inputs["input_ids"],
            attention_mask=inputs["attention_mask"],
            max_new_tokens=max_length,
            min_length=min_length,
            num_beams=4,
            length_penalty=1.2,
            early_stopping=True,
        )

    return tokenizer.decode(output[0], skip_special_tokens=True)

if __name__ == "__main__":
    # Simple test case
    sample = (
        "We are looking for a senior Python backend developer to join our team in Paris. "
        "You will work on a high-traffic job aggregation platform serving thousands of users across Europe. "
        "Your responsibilities include designing and maintaining REST APIs with FastAPI, optimizing PostgreSQL queries, "
        "and collaborating with the frontend team on Next.js integrations. "
        "The ideal candidate has 5+ years of experience with Python, strong knowledge of async programming, "
        "and a good understanding of cloud infrastructure (AWS or GCP). "
        "We offer a competitive salary, full remote flexibility, and 35 days of paid leave per year. "
        "Our stack: Python, FastAPI, PostgreSQL, Redis, Docker, Kubernetes, GitHub Actions."
    )

    print("Loading model...")
    result = summarize(sample)
    print(f"\nOriginal ({len(sample)} chars):\n{sample}")
    print(f"\nSummary: ({len(result)} chars)\n{result}") # NOTE: Check the length of the summary (Try -50 chars)