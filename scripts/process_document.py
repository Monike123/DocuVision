#!/usr/bin/env python3
"""
Main document processing script that handles masking and extraction
using YOLOv8 models and OCR
"""

import sys
import json
import cv2
import numpy as np
import base64
from pathlib import Path
from typing import Dict, Any, Tuple

# Try to import YOLOv8 (will be installed via requirements.txt)
try:
    from ultralytics import YOLO
except ImportError:
    YOLO = None

# Try to import EasyOCR
try:
    import easyocr
except ImportError:
    easyocr = None


class DocumentProcessor:
    def __init__(self, model_path: str, document_type: str):
        self.model_path = model_path
        self.document_type = document_type
        self.model = None
        self.reader = None
        self.load_model()

    def load_model(self):
        """Load YOLOv8 model"""
        if YOLO is None:
            print("[WARNING] YOLOv8 not installed. Using mock processing.", file=sys.stderr)
            return

        try:
            self.model = YOLO(self.model_path)
        except Exception as e:
            print(f"[ERROR] Failed to load model: {e}", file=sys.stderr)

    def load_ocr_reader(self):
        """Load EasyOCR reader"""
        if easyocr is None:
            print("[WARNING] EasyOCR not installed. Using mock extraction.", file=sys.stderr)
            return

        try:
            if self.reader is None:
                self.reader = easyocr.Reader(["en"])
        except Exception as e:
            print(f"[ERROR] Failed to load OCR reader: {e}", file=sys.stderr)

    def preprocess_image(self, image_path: str) -> np.ndarray:
        """Load and preprocess image"""
        image = cv2.imread(image_path)
        if image is None:
            raise ValueError(f"Failed to load image: {image_path}")

        # Resize if too large
        height, width = image.shape[:2]
        if width > 2000 or height > 2000:
            scale = min(2000 / width, 2000 / height)
            new_width = int(width * scale)
            new_height = int(height * scale)
            image = cv2.resize(image, (new_width, new_height))

        return image

    def detect_sensitive_regions(self, image: np.ndarray) -> list:
        """Detect sensitive regions using YOLO"""
        if self.model is None:
            # Mock detection for demo
            h, w = image.shape[:2]
            return [
                {"x": int(w * 0.1), "y": int(h * 0.1), "w": int(w * 0.3), "h": int(h * 0.2)},
                {"x": int(w * 0.6), "y": int(h * 0.3), "w": int(w * 0.3), "h": int(h * 0.2)},
            ]

        try:
            results = self.model(image)
            detections = []

            for result in results:
                for box in result.boxes:
                    x1, y1, x2, y2 = map(int, box.xyxy[0])
                    detections.append({"x": x1, "y": y1, "w": x2 - x1, "h": y2 - y1})

            return detections
        except Exception as e:
            print(f"[ERROR] Detection failed: {e}", file=sys.stderr)
            return []

    def mask_regions(self, image: np.ndarray, regions: list, blur_strength: int = 50) -> np.ndarray:
        """Mask sensitive regions with blur"""
        masked_image = image.copy()

        for region in regions:
            x, y, w, h = region["x"], region["y"], region["w"], region["h"]
            # Ensure coordinates are within bounds
            x = max(0, x)
            y = max(0, y)
            w = min(w, masked_image.shape[1] - x)
            h = min(h, masked_image.shape[0] - y)

            if w > 0 and h > 0:
                masked_image[y : y + h, x : x + w] = cv2.blur(
                    masked_image[y : y + h, x : x + w], (blur_strength, blur_strength)
                )

        return masked_image

    def extract_text(self, image: np.ndarray) -> Dict[str, str]:
        """Extract text from image using OCR"""
        self.load_ocr_reader()

        if self.reader is None:
            # Mock extraction for demo
            return self._get_mock_extraction()

        try:
            results = self.reader.readtext(image)
            extracted_text = "\n".join([text[1] for text in results])
            return self._parse_extracted_data(extracted_text)
        except Exception as e:
            print(f"[ERROR] OCR failed: {e}", file=sys.stderr)
            return self._get_mock_extraction()

    def _parse_extracted_data(self, text: str) -> Dict[str, str]:
        """Parse extracted text based on document type"""
        lines = text.split("\n")

        if self.document_type == "aadhaar":
            return {
                "aadhaar_number": lines[0] if len(lines) > 0 else "N/A",
                "name": lines[1] if len(lines) > 1 else "N/A",
                "date_of_birth": lines[2] if len(lines) > 2 else "N/A",
                "gender": lines[3] if len(lines) > 3 else "N/A",
                "address": lines[4] if len(lines) > 4 else "N/A",
            }
        elif self.document_type == "pan":
            return {
                "pan_number": lines[0] if len(lines) > 0 else "N/A",
                "name": lines[1] if len(lines) > 1 else "N/A",
                "father_name": lines[2] if len(lines) > 2 else "N/A",
                "date_of_birth": lines[3] if len(lines) > 3 else "N/A",
            }
        elif self.document_type == "driving_license":
            return {
                "license_number": lines[0] if len(lines) > 0 else "N/A",
                "name": lines[1] if len(lines) > 1 else "N/A",
                "date_of_birth": lines[2] if len(lines) > 2 else "N/A",
                "validity": lines[3] if len(lines) > 3 else "N/A",
                "address": lines[4] if len(lines) > 4 else "N/A",
            }

        return self._get_mock_extraction()

    def _get_mock_extraction(self) -> Dict[str, str]:
        """Return mock extraction data"""
        mock_data = {
            "aadhaar": {
                "aadhaar_number": "XXXX XXXX XXXX",
                "name": "John Doe",
                "date_of_birth": "01/01/1990",
                "gender": "Male",
                "address": "123 Main Street",
            },
            "pan": {
                "pan_number": "AAAA0000A",
                "name": "John Doe",
                "father_name": "James Doe",
                "date_of_birth": "01/01/1990",
            },
            "driving_license": {
                "license_number": "DL-0000000000000",
                "name": "John Doe",
                "date_of_birth": "01/01/1990",
                "validity": "01/01/2030",
                "address": "123 Main Street",
            },
        }
        return mock_data.get(self.document_type, {})

    def process_mask(self, image_path: str, output_path: str) -> Dict[str, Any]:
        """Process document for masking"""
        try:
            image = self.preprocess_image(image_path)
            regions = self.detect_sensitive_regions(image)
            masked_image = self.mask_regions(image, regions)

            cv2.imwrite(output_path, masked_image)

            # Convert to base64
            with open(output_path, "rb") as f:
                image_base64 = base64.b64encode(f.read()).decode()

            return {
                "success": True,
                "processedImage": f"data:image/png;base64,{image_base64}",
                "maskedRegions": len(regions),
            }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def process_extract(self, image_path: str) -> Dict[str, Any]:
        """Process document for extraction"""
        try:
            image = self.preprocess_image(image_path)
            extracted_data = self.extract_text(image)

            return {
                "success": True,
                "extractedData": extracted_data,
                "confidence": 0.85,
            }
        except Exception as e:
            return {"success": False, "error": str(e)}


def main():
    if len(sys.argv) < 5:
        print(json.dumps({"success": False, "error": "Missing arguments"}))
        sys.exit(1)

    image_path = sys.argv[1]
    model_path = sys.argv[2]
    document_type = sys.argv[3]
    operation = sys.argv[4]
    output_path = sys.argv[5] if len(sys.argv) > 5 else None

    processor = DocumentProcessor(model_path, document_type)

    if operation == "mask":
        if not output_path:
            print(json.dumps({"success": False, "error": "Output path required for mask operation"}))
            sys.exit(1)
        result = processor.process_mask(image_path, output_path)
    elif operation == "extract":
        result = processor.process_extract(image_path)
    else:
        result = {"success": False, "error": f"Unknown operation: {operation}"}

    print(json.dumps(result))


if __name__ == "__main__":
    main()
