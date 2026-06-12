#!/usr/bin/env python3
"""
Random Forest Multiclass Classifier Training Script for Smart Crutch Activity Recognition.

This script trains a Random Forest model to predict user activity ('Walking', 'Standing', 'Sitting', 'Fall')
from 11 telemetry features: accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery.

Usage:
  1. Ensure you have the dependencies installed:
     pip install pandas numpy scikit-learn joblib
  2. Run the script:
     python src/scripts/train_random_forest.py
"""

import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import joblib

def main():
    # 1. Resolve paths
    script_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_path = os.path.join(script_dir, '../../activity_dataset.csv')
    model_output_path = os.path.join(script_dir, '../../activity_rf_model.pkl')

    print("--- Smart Crutch Activity Recognition Model Training ---")
    
    if not os.path.exists(dataset_path):
        print(f"Error: Dataset not found at: {dataset_path}")
        print("Please run the dataset generator script first: node src/scripts/generateActivityDataset.js")
        return

    # 2. Load dataset
    print(f"Loading dataset from: {dataset_path} ...")
    df = pd.read_csv(dataset_path)
    print(f"Dataset shape: {df.shape}")
    print("\nClass distribution:")
    print(df['activity'].value_counts())

    # 3. Separate features (X) and label (y)
    # The columns are: accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery, activity
    features = ['accX', 'accY', 'accZ', 'gyroX', 'gyroY', 'gyroZ', 'pressure', 'distance', 'temperature', 'pulse', 'battery']
    X = df[features]
    y = df['activity']

    # 4. Split dataset into training (80%) and testing (20%) sets
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    print(f"\nTraining set size: {X_train.shape[0]} samples")
    print(f"Testing set size: {X_test.shape[0]} samples")

    # 5. Initialize and train Random Forest Classifier
    print("\nTraining Random Forest Classifier (n_estimators=100)...")
    clf = RandomForestClassifier(n_estimators=100, random_state=42, max_depth=12)
    clf.fit(X_train, y_train)
    print("Model training completed successfully.")

    # 6. Evaluate model performance on the test set
    y_pred = clf.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"\nModel Accuracy: {accuracy * 100:.2f}%")

    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))

    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

    # 7. Print Feature Importances
    importances = clf.feature_importances_
    indices = np.argsort(importances)[::-1]
    print("\nFeature Importances Ranking:")
    for f in range(X.shape[1]):
        print(f"{f + 1}. {features[indices[f]]}: {importances[indices[f]]:.4f}")

    # 8. Save/Serialize the trained model
    print(f"\nSaving serialized model model to: {model_output_path} ...")
    joblib.dump(clf, model_output_path)
    print("Model saved successfully. You can load this in your ML endpoint service using joblib.load().")

if __name__ == '__main__':
    main()
