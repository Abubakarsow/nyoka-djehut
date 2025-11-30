import json

data = {
  "intents": [
    {
      "tag": "greeting",
      "keywords": ["hello", "hi", "hey", "greetings", "morning", "afternoon"],
      "responses": [
        "Hello! I am your AI Crop Doctor. How can I assist you with your farm today?",
        "Greetings! I'm here to help with crop health, market prices, and farming advice.",
        "Hi there! Ask me anything about your crops or the market."
      ]
    },
    {
      "tag": "crop_health_general",
      "keywords": ["health", "sick", "disease", "problem", "dying", "leaves", "yellow"],
      "responses": [
        "To diagnose a specific issue, please upload a clear photo of the affected plant. I can analyze leaf color and patterns to detect diseases.",
        "I can help identify issues like blight, nutrient deficiencies, or pests. Please upload an image for a detailed analysis.",
        "Yellowing leaves often indicate nitrogen deficiency, while brown spots might suggest a fungal infection. Upload a photo for a confirmation."
      ]
    },
    {
      "tag": "market_prices",
      "keywords": ["price", "cost", "market", "sell", "value", "trading", "tomato price", "rice price"],
      "responses": [
        "Market prices fluctuate based on supply and demand. Currently, demand for organic produce is high. Check the 'Marketplace' tab for real-time listings.",
        "To get the best price, consider selling directly to consumers or forming a cooperative with other farmers.",
        "Prices are generally higher during the off-season. If you have storage capacity, holding your harvest can increase profits."
      ]
    },
    {
      "tag": "pest_control",
      "keywords": ["pest", "insect", "bug", "worm", "eat", "attack"],
      "responses": [
        "For organic pest control, Neem oil is very effective against aphids and mites.",
        "Introduce beneficial insects like ladybugs to control aphid populations naturally.",
        "Crop rotation helps break the life cycle of many soil-borne pests."
      ]
    },
    {
      "tag": "fertilizer",
      "keywords": ["fertilizer", "nutrient", "feed", "growth", "manure", "compost"],
      "responses": [
        "Organic compost is excellent for long-term soil health. For a quick nitrogen boost, chicken manure is very effective.",
        "Always test your soil pH before applying heavy fertilizers. Most vegetables prefer a pH between 6.0 and 7.0.",
        "NPK (Nitrogen, Phosphorus, Potassium) are the primary nutrients. Leafy crops need more Nitrogen, while fruiting crops need more Phosphorus and Potassium."
      ]
    },
    {
      "tag": "irrigation",
      "keywords": ["water", "irrigation", "dry", "wet", "rain"],
      "responses": [
        "Drip irrigation is the most water-efficient method, delivering water directly to the roots.",
        "Water early in the morning to minimize evaporation and prevent fungal diseases caused by wet foliage at night.",
        "Mulching helps retain soil moisture and suppresses weeds, reducing the need for frequent watering."
      ]
    },
    {
      "tag": "trading_strategy",
      "keywords": ["strategy", "profit", "business", "money", "invest"],
      "responses": [
        "Diversify your crops to spread risk. Don't rely on a single commodity.",
        "Value addition (like drying fruits or making jams) can significantly increase your profit margins compared to selling raw produce.",
        "Build long-term relationships with buyers. Reliability often commands a premium price over time."
      ]
    },
    {
      "tag": "storage",
      "keywords": ["store", "storage", "keep", "preserve", "rot"],
      "responses": [
        "Proper post-harvest handling is crucial. Ensure crops are dry and cool before storage to prevent rotting.",
        "For grains, hermetic bags (airtight) are excellent for preventing weevil damage without chemicals.",
        "Root vegetables store best in cool, dark, and humid environments (root cellars)."
      ]
    },
    {
      "tag": "fallback",
      "keywords": [],
      "responses": [
        "I'm not sure I understand. You can ask me about crop health, pest control, fertilizers, or market advice.",
        "Could you rephrase that? I specialize in farming and agricultural trading.",
        "I'm learning every day. Try asking about 'irrigation', 'pests', or 'market prices'."
      ]
    }
  ]
}

with open('knowledge_base.json', 'w') as f:
    json.dump(data, f, indent=2)
print("knowledge_base.json updated")
