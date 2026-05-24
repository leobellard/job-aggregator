import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

# Change this to switch the model used by summarize()
MODEL_NAME = "google/flan-t5-small"

tokenizer = None
model = None

def init_model():
    global tokenizer, model
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)
    model.eval()


def summarize(text: str) -> str:
    global tokenizer, model
    if tokenizer is None or model is None:
        init_model()

    if not text or not text.strip():
        return ""

    inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=512)

    with torch.no_grad():
        outputs = model.generate(
            inputs["input_ids"],
            attention_mask=inputs["attention_mask"],
            max_new_tokens=13,
            min_length=7,
            num_beams=4,
            length_penalty=1.2,
            early_stopping=True,
        )

    return tokenizer.decode(outputs[0], skip_special_tokens=True)


# NOTE: This is just for testing the different models. In production, we will only use the one defined in MODEL_NAME.
# ALL_MODELS = [
#     "sshleifer/distilbart-cnn-12-6",
#     "google/flan-t5-small",
#     "t5-small",
# ]

# def _test_models(text: str) -> None:
#     global tokenizer, model

#     for name in ALL_MODELS:
#         print("\n" + "=" * 50)
#         print("Model :", name)

#         tokenizer = AutoTokenizer.from_pretrained(name)
#         model = AutoModelForSeq2SeqLM.from_pretrained(name)
#         model.eval()

#         # Adapt summarize() to take tokenizer and model as args if you want to test 
#         result = summarize(tokenizer, model, text)
#         print("Result :", result)
#         print("Length :", len(result), "chars")


if __name__ == "__main__":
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
    result = summarize(sample)
    print(f"\nSummary ({len(result)} chars): {result}")