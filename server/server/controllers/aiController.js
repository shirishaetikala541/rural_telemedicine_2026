// Simulated AI Symptom Checker & Chatbot
// In a production app, this would call OpenAI, Gemini, or a Python ML service.
export const checkSymptoms = async (req, res) => {
  try {
    const { symptoms, message } = req.body;
    const input = symptoms || message;
    
    if (!input) {
      return res.status(400).json({ message: 'Please provide input text', reply: 'I am here, how can I help you today?' });
    }

    const inputLower = input.toLowerCase();
    
    let recommendation = {
      disease: 'General Query',
      specialization: 'General Physician',
      advice: 'Please consult a doctor for a proper diagnosis.',
      reply: 'I understand. Please consult a doctor for a detailed diagnosis. In case of emergency, use the SOS button.'
    };

    // Keyword based simulation of NLP
    if (inputLower.includes('hello') || inputLower.includes('hi')) {
      recommendation.reply = 'Hello! I am your AI Health Assistant. How can I help you today?';
    } else if (inputLower.includes('chest') || inputLower.includes('heart') || inputLower.includes('breath')) {
      recommendation = { disease: 'Possible Cardiac Issue', specialization: 'Cardiologist', advice: 'Seek immediate medical attention if pain is severe.', reply: 'Chest pain or breathlessness can be a sign of a cardiac issue. Please seek immediate medical attention or press the SOS button.' };
    } else if (inputLower.includes('skin') || inputLower.includes('rash') || inputLower.includes('itch')) {
      recommendation = { disease: 'Dermatitis / Skin Infection', specialization: 'Dermatologist', advice: 'Keep the area clean and avoid scratching.', reply: 'Skin rashes or itching might be dermatitis. Keep the area clean and avoid scratching. Consider consulting a Dermatologist.' };
    } else if (inputLower.includes('fever') || inputLower.includes('cough') || inputLower.includes('cold') || inputLower.includes('flu')) {
      recommendation = { disease: 'Viral Infection / Flu', specialization: 'General Physician', advice: 'Rest and stay hydrated.', reply: 'Fever and cough are common symptoms of a viral infection. Please rest and stay hydrated. You can check for medicines using our Medicine Finder.' };
    } else if (inputLower.includes('stomach') || inputLower.includes('pain') || inputLower.includes('vomit')) {
      recommendation = { disease: 'Gastric Indigestion', specialization: 'Gastroenterologist', advice: 'Avoid spicy food and drink plenty of fluids.', reply: 'Stomach pain might be due to gastric issues. Avoid spicy food and drink plenty of fluids.' };
    } else if (inputLower.includes('bone') || inputLower.includes('joint') || inputLower.includes('fracture')) {
      recommendation = { disease: 'Orthopedic Strain / Injury', specialization: 'Orthopedic', advice: 'Rest the affected area and apply ice.', reply: 'Joint or bone pain points to an orthopedic issue. Rest the affected area and apply ice.' };
    } else if (inputLower.includes('medicine')) {
      recommendation.reply = 'You can search for medicines and check nearby availability using our Medicine Finder feature from your dashboard.';
    } else if (inputLower.includes('emergency') || inputLower.includes('sos')) {
      recommendation.reply = 'If this is a critical emergency, please use the SOS button on your dashboard immediately to alert nearby hospitals.';
    } else {
      recommendation.reply = `I heard you mention "${input}". While I cannot give a precise medical diagnosis, I suggest scheduling an appointment with a doctor.`;
    }

    // Faster simulated AI network delay to improve responsiveness of the bot
    setTimeout(() => {
      res.json(recommendation);
    }, 500);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'AI Engine Error', reply: 'Sorry, my AI engine encountered an error.' });
  }
};
