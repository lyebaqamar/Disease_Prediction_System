let currentTabContext = 'diabetes';

const dynamicMatrixSchema = {
    diabetes: [
        { key: 'v1_preg', label: 'Pregnancies Record Metric', default: 2 },
        { key: 'v2_gluc', label: 'Plasma Glucose Concentration', default: 115 },
        { key: 'v3_bp', label: 'Diastolic Blood Pressure (mmHg)', default: 72 },
        { key: 'v4_skin', label: 'Triceps Skin Fold Thickness (mm)', default: 24 },
        { key: 'v5_ins', label: '2-Hour Serum Insulin (mu U/ml)', default: 80 },
        { key: 'v6_bmi', label: 'Body Mass Index (Weight/Height²)', default: 30.5 },
        { key: 'v7_ped', label: 'Diabetes Pedigree Function Score', default: 0.40 },
        { key: 'v8_age', label: 'Current Patient Age (Years)', default: 32 }
    ],
    heart: [
        { key: 'v01_age', label: 'Age Reference Vector', default: 54 },
        { key: 'v02_sex', label: 'Biological Sex Configuration (1/0)', default: 1 },
        { key: 'v03_cp', label: 'Chest Pain Modality Scalar (0-3)', default: 2 },
        { key: 'v04_bp', label: 'Resting Systolic Blood Pressure', default: 125 },
        { key: 'v05_chol', label: 'Serum Cholesterol Dimension (mg/dl)', default: 235 },
        { key: 'v06_fbs', label: 'Fasting Blood Sugar > 120 mg/dl (1/0)', default: 0 },
        { key: 'v07_ecg', label: 'Resting Electrocardiographic Layout', default: 0 },
        { key: 'v08_hr', label: 'Maximum Heart Rate Achieved', default: 152 },
        { key: 'v09_ang', label: 'Exercise Induced Angina Scalar (1/0)', default: 0 },
        { key: 'v10_st', label: 'ST Depression Induced Vector', default: 1.2 },
        { key: 'v11_slope', label: 'Slope of Peak Exercise ST Segment', default: 1 },
        { key: 'v12_ca', label: 'Number of Major Fluoroscopy Vessels', default: 0 },
        { key: 'v13_thal', label: 'Thalassemia Spectrum Metric (0-3)', default: 2 }
    ],
    cancer: Array.from({ length: 30 }, (_, index) => ({
        key: `v${String(index + 1).padStart(2, '0')}_metric`,
        label: `Mean Clinical Cell Biomarker ${index + 1}`,
        default: parseFloat((Math.random() * 10 + 4).toFixed(2))
    }))
};

function toggleAnalysisTab(selectedTab) {
    currentTabContext = selectedTab;
    document.querySelectorAll('.btn-group button').forEach(button => button.classList.remove('active'));
    event.target.classList.add('active');

    const headersMap = { 
        diabetes: "Patient Metabolic Coordinates", 
        heart: "Cardiovascular Matrix Dimensions", 
        cancer: "Fine Needle Aspirate (FNA) Nuclear Attributes" 
    };
    document.getElementById('panel-header-title').innerText = headersMap[selectedTab];
    generateDynamicFormLayout();
}

function generateDynamicFormLayout() {
    const rootContainer = document.getElementById('form-injected-fields');
    rootContainer.innerHTML = '';
    
    dynamicMatrixSchema[currentTabContext].forEach(vector => {
        const structuralColumn = document.createElement('div');
        structuralColumn.className = currentTabContext === 'cancer' ? 'col-md-4' : 'col-md-6';
        structuralColumn.innerHTML = `
            <label class="form-label text-white-50 small mb-1 font-monospace">${vector.label}</label>
            <input type="number" step="any" id="${vector.key}" class="form-control form-input-cyber" value="${vector.default}" required>
        `;
        rootContainer.appendChild(structuralColumn);
    });
}

function dispatchDiagnosticAnalysis(event) {
    event.preventDefault();
    document.getElementById('network-spinner').classList.remove('d-none');

    const outboundPayload = {};
    dynamicMatrixSchema[currentTabContext].forEach(field => {
        outboundPayload[field.key] = parseFloat(document.getElementById(field.key).value);
    });

    fetch(`/predict/${currentTabContext}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(outboundPayload)
    })
    .then(response => response.json())
    .then(data => {
        document.getElementById('network-spinner').classList.add('d-none');
        const visualOutput = document.getElementById('prediction-output-display');
        
        if (data.status === 'success') {
            visualOutput.innerText = data.prediction;
            visualOutput.className = data.risk_score === 1 ? 'fw-bold tracking-wide uppercase m-0 output-danger' : 'fw-bold tracking-wide uppercase m-0 output-safe';
            document.getElementById('confidence-percentage-display').innerText = data.confidence;
        } else {
            alert("Inference Gateway Exception: " + data.message);
        }
    })
    .catch(() => document.getElementById('network-spinner').classList.add('d-none'));
}

window.onload = () => generateDynamicFormLayout();
