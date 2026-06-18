import os
import joblib
import numpy as np

class MultiDiseasePipeline:
    def __init__(self, models_dir="models"):
        self.models_dir = models_dir
        self.active_pipelines = {}
        os.makedirs(models_dir, exist_ok=True)

    def load_all_pipelines(self):
        """Pre-loads serialized predictive nodes from disk memory."""
        diseases = ["diabetes", "heart", "cancer"]
        for disease in diseases:
            path = os.path.join(self.models_dir, f"{disease}_model.pkl")
            if os.path.exists(path):
                self.active_pipelines[disease] = joblib.load(path)
                print(f"[ONLINE] Model node weights verified for: {disease}")
            else:
                self.active_pipelines[disease] = None

    def execute_inference(self, disease_type, features_dict):
        """Transforms JSON clinical vectors into standardized matrices for evaluation."""
        model_node = self.active_pipelines.get(disease_type)
        if not model_node:
            return {"status": "error", "message": f"Diagnostic module for {disease_type} is currently offline."}

        # Enforce sorted extraction to align flawlessly with the array training schema
        feature_values = [float(features_dict[key]) for key in sorted(features_dict.keys())]
        input_matrix = np.array(feature_values).reshape(1, -1)
        
        # Binary target prediction and probability array extraction
        prediction_class = int(model_node.predict(input_matrix)[0])
        probabilities = model_node.predict_proba(input_matrix)[0]
        confidence_score = float(probabilities[prediction_class]) * 100

        return {
            "status": "success",
            "prediction": "High Risk / Action Required" if prediction_class == 1 else "Normal / Safe Range",
            "risk_score": prediction_class,
            "confidence": f"{confidence_score:.2f}%"
        }
    