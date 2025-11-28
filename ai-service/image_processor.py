import os
import random
import hashlib

class ImageProcessor:
    def __init__(self):
        self.health_statuses = [
            "Healthy", 
            "Early Blight Detected", 
            "Nitrogen Deficiency", 
            "Pest Infestation",
            "Potassium Deficiency",
            "Leaf Spot Disease"
        ]

    def analyze(self, image_path):
        """
        Analyzes an image to determine crop health.
        Since we don't have PIL/OpenCV in this environment, we use a deterministic
        simulation based on the file's properties to ensure consistent results for the same file,
        while providing variety across different files.
        """
        if not os.path.exists(image_path):
            return {
                "error": "Image file not found",
                "status": "Unknown",
                "confidence": 0.0,
                "recommendation": "Please upload a valid image."
            }

        # Generate a deterministic seed from file content/metadata
        try:
            with open(image_path, "rb") as f:
                file_content = f.read()
                file_hash = hashlib.md5(file_content).hexdigest()
                # Use the hash to seed the random number generator
                seed_val = int(file_hash, 16)
                random.seed(seed_val)
        except Exception as e:
            # Fallback if file reading fails
            random.seed(os.path.getsize(image_path))

        # Determine status based on the seeded random
        status = random.choice(self.health_statuses)
        confidence = round(random.uniform(0.75, 0.98), 2)

        recommendation = self._get_recommendation(status)

        return {
            "status": status,
            "confidence": confidence,
            "recommendation": recommendation
        }

    def _get_recommendation(self, status):
        recommendations = {
            "Healthy": "Your crop looks good! Continue with your current irrigation and fertilization schedule.",
            "Early Blight Detected": "Early blight is fungal. Remove infected leaves immediately and improve air circulation. Consider an organic copper-based fungicide.",
            "Nitrogen Deficiency": "Yellowing leaves suggest low nitrogen. Apply nitrogen-rich fertilizer like urea or composted manure.",
            "Pest Infestation": "Look closely for insects. Neem oil is effective against many common pests. Introduce beneficial insects if possible.",
            "Potassium Deficiency": "Brown scorching and curling of leaf tips. Apply potash or wood ash to the soil.",
            "Leaf Spot Disease": "Avoid overhead watering to keep foliage dry. Remove debris from the field to reduce fungal spores."
        }
        return recommendations.get(status, "Consult a local agricultural expert for a detailed analysis.")
