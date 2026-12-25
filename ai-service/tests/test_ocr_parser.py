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
