import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Medicine from './models/Medicine.js';
import Scheme from './models/Scheme.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rural_telemedicine';
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Seed Medicines
    await Medicine.deleteMany({});
    const medicines = [
      {
        name: 'Paracetamol 500mg',
        description: 'Pain reliever and a fever reducer (Infectious Diseases like Dengue, COVID-19, Malaria symptom relief).',
        category: 'Fever',
        price: 30,
        alternatives: ['Crocin', 'Dolo 650', 'Calpol'],
        pharmacies: [
          { pharmacyName: 'City Care Pharmacy', location: { address: 'Main Street, Rural Area 1' }, stock: 150 },
          { pharmacyName: 'Health First Meds', location: { address: 'North Avenue' }, stock: 0 }
        ]
      },
      {
        name: 'Azithromycin 500mg',
        description: 'Macrolide antibiotic used to treat various bacterial infections (Infectious Diseases).',
        category: 'Antibiotic',
        price: 150,
        alternatives: ['Zithromax', 'Azithral'],
        pharmacies: [
          { pharmacyName: 'City Care Pharmacy', location: { address: 'Main Street, Rural Area 1' }, stock: 50 },
          { pharmacyName: 'Rural Health Dispensary', location: { address: 'Village Square' }, stock: 200 }
        ]
      },
      {
        name: 'Ivermectin 12mg',
        description: 'Antiparasitic medication used to treat certain parasitic roundworm infections (Infectious Diseases).',
        category: 'Antiparasitic',
        price: 75,
        alternatives: ['Stromectol'],
        pharmacies: [
          { pharmacyName: 'Health First Meds', location: { address: 'North Avenue' }, stock: 100 }
        ]
      },
      {
        name: 'Metformin 500mg',
        description: 'First-line medication for the treatment of type 2 diabetes (Chronic Diseases).',
        category: 'Diabetes',
        price: 80,
        alternatives: ['Glucophage', 'Fortamet'],
        pharmacies: [
          { pharmacyName: 'City Care Pharmacy', location: { address: 'Main Street, Rural Area 1' }, stock: 300 },
          { pharmacyName: 'Village Pharmacy', location: { address: 'Market Road' }, stock: 50 }
        ]
      },
      {
        name: 'Insulin Glargine',
        description: 'Long-acting insulin used to treat type 1 and type 2 diabetes (Chronic Diseases).',
        category: 'Diabetes',
        price: 450,
        alternatives: ['Lantus', 'Basaglar'],
        pharmacies: [
          { pharmacyName: 'Rural Health Dispensary', location: { address: 'Village Square' }, stock: 20 }
        ]
      },
      {
        name: 'Amlodipine 5mg',
        description: 'Calcium channel blocker used to treat high blood pressure (Chronic Diseases, Hypertension).',
        category: 'Blood Pressure',
        price: 55,
        alternatives: ['Norvasc'],
        pharmacies: [
          { pharmacyName: 'Health First Meds', location: { address: 'North Avenue' }, stock: 120 }
        ]
      },
      {
        name: 'Prednisone 20mg',
        description: 'Corticosteroid used to suppress the immune system and decrease inflammation (Autoimmune Diseases, Rheumatoid Arthritis, Lupus).',
        category: 'Corticosteroid',
        price: 110,
        alternatives: ['Deltasone', 'Rayos'],
        pharmacies: [
          { pharmacyName: 'City Care Pharmacy', location: { address: 'Main Street, Rural Area 1' }, stock: 80 }
        ]
      },
      {
        name: 'Methotrexate 2.5mg',
        description: 'Immunosuppressant used to treat severe psoriasis and rheumatoid arthritis (Autoimmune Diseases).',
        category: 'Immunosuppressant',
        price: 250,
        alternatives: ['Trexall', 'Otrexup'],
        pharmacies: [
          { pharmacyName: 'City Care Pharmacy', location: { address: 'Main Street, Rural Area 1' }, stock: 45 }
        ]
      },
      {
        name: 'Ferrous Sulfate',
        description: 'Iron supplement used to treat and prevent iron deficiency anemia (Deficiency Diseases).',
        category: 'Supplement',
        price: 35,
        alternatives: ['Iron Pill', 'Slow Fe'],
        pharmacies: [
          { pharmacyName: 'Village Pharmacy', location: { address: 'Market Road' }, stock: 500 }
        ]
      },
      {
        name: 'Vitamin D3 (Cholecalciferol)',
        description: 'Supplement used to treat conditions like rickets and osteomalacia (Deficiency Diseases).',
        category: 'Supplement',
        price: 120,
        alternatives: ['Calcirol', 'Uprise-D3'],
        pharmacies: [
          { pharmacyName: 'Rural Health Dispensary', location: { address: 'Village Square' }, stock: 350 }
        ]
      },
      {
        name: 'Sertraline 50mg',
        description: 'SSRI antidepressant used to treat depression, anxiety, and obsessive-compulsive disorders (Mental Health Disorders).',
        category: 'Antidepressant',
        price: 130,
        alternatives: ['Zoloft', 'Lustral'],
        pharmacies: [
          { pharmacyName: 'Health First Meds', location: { address: 'North Avenue' }, stock: 65 }
        ]
      },
      {
        name: 'Fluoxetine 20mg',
        description: 'SSRI used for the treatment of major depressive disorder, bulimia nervosa, and panic disorder (Mental Health Disorders).',
        category: 'Antidepressant',
        price: 95,
        alternatives: ['Prozac', 'Fludac'],
        pharmacies: [
          { pharmacyName: 'City Care Pharmacy', location: { address: 'Main Street, Rural Area 1' }, stock: 110 }
        ]
      },
      {
        name: 'Genetic Counseling Consultation',
        description: 'Supportive therapy and advice for tracking genetic traits (Genetic Diseases like Down Syndrome, Cystic Fibrosis, Sickle Cell).',
        category: 'Therapy',
        price: 0,
        alternatives: ['DNA Screening'],
        pharmacies: [
          { pharmacyName: 'Regional Hospital Lab', location: { address: 'City Center' }, stock: 999 }
        ]
      },
      {
        name: 'Chemotherapy IV Drip (General)',
        description: 'Infusion therapy used in the treatment of various forms of Cancer (Lung Cancer, Breast Cancer, Leukemia).',
        category: 'Cancer Treatment',
        price: 5000,
        alternatives: ['Radiation Therapy', 'Oncology Surgery Referral'],
        pharmacies: [
          { pharmacyName: 'MedStar Oncology Center', location: { address: 'District Hospital Wing C' }, stock: 30 }
        ]
      }
    ];
    await Medicine.insertMany(medicines);
    console.log('Medicines seeded successfully.');

    // Seed Schemes
    await Scheme.deleteMany({});
    const schemes = [
      {
        name: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (PM-JAY)',
        description: 'A national public health insurance fund of the Government of India that aims to provide free access to health insurance coverage for low income earners in the country.',
        eligibility: {
          incomeLimit: 100000,
          gender: 'All'
        },
        benefits: 'Provides health cover of Rs. 5 lakhs per family per year for secondary and tertiary care hospitalization.',
        applicationLink: 'https://pmjay.gov.in/'
      },
      {
        name: 'Janani Suraksha Yojana (JSY)',
        description: 'A safe motherhood intervention under the National Health Mission.',
        eligibility: {
          gender: 'Female',
          conditions: ['Pregnancy']
        },
        benefits: 'Provides cash assistance to pregnant women.',
        applicationLink: 'https://nhm.gov.in/'
      },
      {
        name: 'Senior Citizen Health Insurance Scheme (SCHIS)',
        description: 'Health insurance coverage for senior citizens.',
        eligibility: {
          minAge: 60,
          gender: 'All'
        },
        benefits: 'Additional cover of Rs. 30,000 for senior citizens.',
        applicationLink: 'https://mohfw.gov.in/'
      }
    ];
    await Scheme.insertMany(schemes);
    console.log('Schemes seeded successfully.');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedDatabase();
