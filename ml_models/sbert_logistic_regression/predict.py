#!/usr/bin/env python3
"""
Minimal text prediction script for SBERT + Logistic Regression.

Usage:
    python predict.py

Then type a sentence when prompted.
"""

import os
import sys
import joblib

try:
    from sentence_transformers import SentenceTransformer
except ImportError:
    print("Error: sentence-transformers not installed.")
    print("Install it with: pip install sentence-transformers")
    sys.exit(1)

CLASSIFIER_PATHS = [
    'logits_sbert_classifier.pkl',
    '../backend-server/app/models/classify_models/logits_sbert_classifier.pkl',
    'sbert_logistic_regression/logits_sbert_classifier.pkl',
]
THRESHOLD = 0.5


def find_classifier_path():
    for path in CLASSIFIER_PATHS:
        if os.path.exists(path):
            return path
    print('Classifier not found. Checked:')
    for path in CLASSIFIER_PATHS:
        print('  -', path)
    sys.exit(1)


def main():
    text = input('Enter text: ').strip()
    if not text:
        print('No text entered.')
        return

    print('Loading SBERT model...')
    model = SentenceTransformer('all-MiniLM-L6-v2')

    classifier_path = find_classifier_path()
    print('Loading classifier from:', classifier_path)
    classifier = joblib.load(classifier_path)

    embedding = model.encode([text], convert_to_numpy=True)
    proba = classifier.predict_proba(embedding)[0]
    positive_score = float(proba[1])

    if positive_score >= THRESHOLD:
        print(f'Prediction: POSITIVE ({positive_score:.3f})')
    else:
        print(f'Prediction: NEGATIVE ({positive_score:.3f})')


if __name__ == '__main__':
    main()
