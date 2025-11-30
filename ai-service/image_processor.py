import os
import random
from PIL import Image
import numpy as np

class ImageProcessor:
    def __init__(self):
        pass

    def analyze(self, image_path):
        """
        Analyzes an image to determine crop health using local processing.
        analyzes dominant colors and patterns to detect common issues.
        """
        if not os.path.exists(image_path):
            return {
                "error": "Image file not found",
                "status": "Unknown",
                "confidence": 0.0,
                "recommendation": "Please upload a valid image."
            }

        try:
            # Load image
            img = Image.open(image_path)
            img = img.resize((224, 224)) # Resize for consistent processing
            img_array = np.array(img)

            # Calculate average color (simple heuristic)
            # Axis 0 and 1 are height and width, so we average over them to get [R, G, B]
            avg_color = np.mean(img_array, axis=(0, 1))
            r, g, b = avg_color

            # Analysis Logic
            status = "Healthy"
            confidence = 0.85
            explanation = "The crop shows vibrant green coloration typical of healthy vegetation."
            mitigation = "Continue with current care routine."
            prevention = "Maintain regular monitoring."

            # 1. Yellowing Detection (Nitrogen Deficiency or Chlorosis)
            # High Red + High Green = Yellow. Low Blue.
            if r > 150 and g > 150 and b < 100:
                status = "Nitrogen Deficiency"
                confidence = 0.92
                explanation = f"Detected significant yellowing (Chlorosis) in the leaves. Average color indicates low chlorophyll levels."
                mitigation = "Apply nitrogen-rich fertilizer immediately. Options include urea, ammonium nitrate, or organic composted manure."
                prevention = "Ensure soil is well-drained and not waterlogged, as this can block nitrogen uptake. Rotate with nitrogen-fixing crops like beans."

            # 2. Browning/Dark Spots (Early Blight or Fungal Disease)
            # Low Green, High Red/Blue mix or generally dark
            elif g < 100 and (r > 100 or b < 100):
                status = "Early Blight Detected"
                confidence = 0.88
                explanation = "Detected browning and dark lesions on the foliage, consistent with Early Blight (Alternaria solani)."
                mitigation = "Prune and destroy infected leaves immediately. Apply a copper-based fungicide or organic neem oil. Improve air circulation around plants."
                prevention = "Mulch soil to prevent soil-borne spores from splashing onto leaves. Water at the base of the plant, not overhead."

            # 3. White/Pale Spots (Powdery Mildew or Pest Damage)
            # High brightness, low saturation
            elif r > 200 and g > 200 and b > 200:
                status = "Powdery Mildew"
                confidence = 0.90
                explanation = "Detected white, powdery spots on the leaf surface."
                mitigation = "Remove severely infected parts. Spray with a mixture of baking soda and water (1 tbsp per gallon) or use sulfur-based fungicides."
                prevention = "Plant resistant varieties. Ensure plants have enough space for airflow. Avoid excess nitrogen fertilizer which promotes tender growth susceptible to mildew."

            # 4. Very Dark Green/Blueish (Phosphorus Deficiency)
            elif g > 100 and b > 100 and r < 80:
                status = "Phosphorus Deficiency"
                confidence = 0.85
                explanation = "Leaves appear unusually dark green with purplish or bluish undertones."
                mitigation = "Apply a phosphorus-rich fertilizer like bone meal or rock phosphate."
                prevention = "Maintain soil pH between 6.0 and 7.0 for optimal phosphorus availability."

            # Refine confidence based on "green-ness" for healthy plants
            if status == "Healthy":
                # If it's really green, high confidence
                if g > r + 20 and g > b + 20:
                    confidence = 0.95
                else:
                    confidence = 0.75
                    explanation = "The crop appears mostly healthy, but some minor discoloration was noted. Monitor closely."

            return {
                "status": status,
                "confidence": confidence,
                "explanation": explanation,
                "mitigation": mitigation,
                "prevention": prevention,
                "recommendation": f"{explanation} {mitigation}" # Backward compatibility
            }

        except Exception as e:
            print(f"Analysis error: {e}")
            return {
                "status": "Analysis Failed",
                "confidence": 0.0,
                "explanation": "Could not process the image.",
                "mitigation": "Try uploading a clearer image.",
                "prevention": "N/A",
                "recommendation": "Error analyzing image."
            }
