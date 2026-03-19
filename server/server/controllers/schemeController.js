import Scheme from '../models/Scheme.js';

export const getSchemes = async (req, res) => {
  try {
    const schemes = await Scheme.find({});
    res.json(schemes);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching schemes' });
  }
};

export const recommendSchemes = async (req, res) => {
  try {
    const { age, income, gender } = req.body;
    
    const allSchemes = await Scheme.find({});
    
    const recommended = allSchemes.filter(scheme => {
      let match = true;
      if (age && scheme.eligibility.minAge && age < scheme.eligibility.minAge) match = false;
      if (age && scheme.eligibility.maxAge && age > scheme.eligibility.maxAge) match = false;
      if (income && scheme.eligibility.incomeLimit && income > scheme.eligibility.incomeLimit) match = false;
      if (gender && scheme.eligibility.gender !== 'All' && gender !== scheme.eligibility.gender) match = false;
      return match;
    });

    res.json(recommended);
  } catch (error) {
    res.status(500).json({ message: 'Error matching schemes' });
  }
};

export const addScheme = async (req, res) => {
  try {
    const scheme = new Scheme(req.body);
    await scheme.save();
    res.status(201).json(scheme);
  } catch (error) {
    res.status(500).json({ message: 'Error adding scheme' });
  }
};
