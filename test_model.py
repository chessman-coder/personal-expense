
import joblib
from pathlib import Path

# Find the project directory automatically
BASE_DIR = Path(__file__).resolve().parent

# Locate the saved model
MODEL_PATH = BASE_DIR / "models" / "expense_classifier_svm.joblib"

# Load the trained model
model = joblib.load(MODEL_PATH)

print("=" * 45)
print("       PERSONAL EXPENSE CLASSIFIER")
print("=" * 45)
print("Enter an expense description to predict.")
print("Type 'exit' to quit.\n")

while True:
    expense = input("Enter expense: ").strip()

    if expense.lower() == "exit":
        print("Thank you for using the classifier!")
        break

    if not expense:
        print("Please enter an expense description.\n")
        continue

    prediction = model.predict([expense])[0]

    print(f"Predicted Category: {prediction}")
    print("-" * 45)
