from flask import Flask, render_template, request, jsonify
from src.pipeline import MultiDiseasePipeline

app = Flask(__name__)

# Bootstrapping automated diagnostics multi-pipeline
medical_pipeline = MultiDiseasePipeline()
medical_pipeline.load_all_pipelines()

@app.route('/')
def load_portal():
    return render_template('index.html')

@app.route('/predict/<disease_type>', methods=['POST'])
def process_biomarkers(disease_type):
    try:
        raw_telemetry = request.get_json()
        if not raw_telemetry:
            return jsonify({"status": "failed", "message": "Payload generation failed"}), 400
            
        inference_response = medical_pipeline.execute_inference(disease_type, raw_telemetry)
        return jsonify(inference_response)
    except Exception as error:
        return jsonify({"status": "error", "message": str(error)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=7860, debug=True)