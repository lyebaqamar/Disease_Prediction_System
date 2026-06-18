from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
import xgboost as xgb

def get_algorithm_instance(disease_type):
    """
    Returns specific clinical algorithms optimized mathematically for 
    individual UCI diagnostic datasets.
    """
    if disease_type == "diabetes":
        # Logistic Regression handles binary log-odds for insulin traits beautifully
        return LogisticRegression(max_iter=2500, C=1.0, random_state=42)
    elif disease_type == "heart":
        # Random Forest performs exceptionally well on mixed categorical/numerical cardiac arrays
        return RandomForestClassifier(n_estimators=150, max_depth=6, random_state=42)
    elif disease_type == "cancer":
        # SVM is the gold standard for drawing boundary margins on high-dimensional tumor matrices
        return SVC(probability=True, kernel='linear', C=0.1, random_state=42)
    else:
        raise ValueError(f"Unsupported pathology type: {disease_type}")
    