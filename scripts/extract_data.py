import sys
import json
import cv2
import pytesseract
from pathlib import Path

def extract_document_data(image_path, model_path, document_type):
    """
    Extract data from document using YOLO detection and OCR
    """
    try:
        # Load image
        image = cv2.imread(image_path)
        if image is None:
            return {"success": False, "error": "Failed to load image"}
        
        # For now, return mock extracted data
        # In production, this would use YOLOv8 + EasyOCR/Tesseract
        
        extracted_data = {
            "document_number": "XXXX XXXX XXXX",
            "name": "John Doe",
            "date_of_birth": "01/01/1990",
            "gender": "Male",
            "address": "123 Main Street"
        }
        
        if document_type == "pan":
            extracted_data = {
                "pan_number": "AAAA0000A",
                "name": "John Doe",
                "father_name": "James Doe",
                "date_of_birth": "01/01/1990"
            }
        elif document_type == "driving_license":
            extracted_data = {
                "license_number": "DL-0000000000000",
                "name": "John Doe",
                "date_of_birth": "01/01/1990",
                "validity": "01/01/2030",
                "address": "123 Main Street"
            }
        
        return {
            "success": True,
            "extractedData": extracted_data,
            "confidence": 0.95
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    image_path = sys.argv[1]
    model_path = sys.argv[2]
    document_type = sys.argv[3]
    
    result = extract_document_data(image_path, model_path, document_type)
    print(json.dumps(result))
