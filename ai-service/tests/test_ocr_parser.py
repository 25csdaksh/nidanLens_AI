from app.services.ocr_service import parse_structured_parameters


def test_parse_structured_parameters_with_range():
    text = "Hemoglobin 14.2 g/dL (13.5 - 17.5)\nFasting Glucose 104 mg/dL (70 - 99)"
    params = parse_structured_parameters(text)
    assert len(params) == 2
    assert params[0].canonicalName == "Hemoglobin"
    assert params[0].status == "Within stated range"
    assert params[1].canonicalName == "Fasting Glucose"
    assert params[1].status == "Above stated range"


def test_parse_structured_parameters_missing_range():
    text = "TSH 2.5 mIU/L"
    params = parse_structured_parameters(text)
    assert len(params) == 1
    assert params[0].canonicalName == "Thyroid Stimulating Hormone (TSH)"
    assert params[0].status == "Not assessable"
    assert params[0].verificationStatus == "flagged"


def test_parse_comma_numbers_and_inequality_ranges():
    text = (
        "Total Leukocyte Count (TLC) 7,800 cells/uL (4,000 - 11,000)\n"
        "Triglycerides 162 mg/dL < 150\n"
        "HDL Cholesterol 46 mg/dL > 40"
    )
    params = parse_structured_parameters(text)
    assert len(params) == 3
    assert params[0].numericValue == 7800.0
    assert params[0].status == "Within stated range"
    assert params[1].canonicalName == "Triglycerides"
    assert params[1].status == "Above stated range"
    assert params[2].canonicalName == "HDL Cholesterol"
    assert params[2].status == "Within stated range"


def test_rejects_dates_and_extracts_14_synthetic_parameters():
    synthetic_text = """
    Patient Name : Dhruv Patel
    Report Date : 25 Dec 2026
    25 Dec 2026
    Hemoglobin (Hb) 14.2 g/dL 13.0 - 17.0
    Total Leukocyte Count (TLC) 7,800 cells/uL 4,000 - 11,000
    Red Blood Cell Count (RBC) 5.10 million/uL 4.50 - 5.90
    Hematocrit (PCV) 42.8 % 40.0 - 50.0
    Mean Corpuscular Volume (MCV) 84.0 fL 80.0 - 100.0
    Mean Corpuscular Hemoglobin (MCH) 27.8 pg 27.0 - 33.0
    Mean Corpuscular Hemoglobin Conc. (MCHC) 33.1 g/dL 32.0 - 36.0
    Platelet Count 2.45 lakh/uL 1.50 - 4.00
    Total Cholesterol 198 mg/dL < 200
    Triglycerides 162 mg/dL < 150
    HDL Cholesterol 46 mg/dL > 40
    LDL Cholesterol (Calculated) 118 mg/dL < 130
    VLDL Cholesterol 32.4 mg/dL 5 - 40
    Total Cholesterol / HDL Ratio 4.30 Ratio < 5.0
    """
    params = parse_structured_parameters(synthetic_text)
    names = [p.canonicalName for p in params]
    assert "25 Dec" not in names
    assert len(params) == 14
    trig = next(p for p in params if p.canonicalName == "Triglycerides")
    assert trig.numericValue == 162.0
    assert trig.status == "Above stated range"


def test_rejects_numeric_reference_lines_as_parameter_names():
    noisy_ocr = "12.0 - 15.5\n3.8 5.2\nHemoglobin 14.2 g/dL 13.0 - 17.0"
    params = parse_structured_parameters(noisy_ocr)
    assert len(params) == 1
    assert params[0].canonicalName == "Hemoglobin"
