import Record from '../models/Record.js';
import multer from 'multer';
import path from 'path';

// Configure Multer Storage
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

// File validation
function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png|pdf|doc|docx/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb('Images and PDFs only!');
  }
}

export const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  }
});

// @desc    Upload a new record (Report or Prescription)
// @route   POST /api/records
// @access  Private
export const uploadRecord = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { type, title, notes, patientId } = req.body;
    
    // Determine the patient context. 
    // If a doctor is uploading a prescription, patientId must be provided.
    // If a patient is uploading their own report, use req.user._id.
    const actualPatientId = req.user.role === 'doctor' ? patientId : req.user._id;

    const record = new Record({
      patient: actualPatientId,
      doctor: req.user.role === 'doctor' ? req.user._id : undefined,
      type: type || 'Report',
      title: title || 'Untitled Document',
      notes,
      fileUrl: `/uploads/${req.file.filename}`
    });

    const savedRecord = await record.save();
    res.status(201).json(savedRecord);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error saving record' });
  }
};

// @desc    Get all records for logged-in user (Patient gets theirs, Doctor gets their specific uploads)
// @route   GET /api/records
// @access  Private
export const getMyRecords = async (req, res) => {
  try {
    let records;
    if (req.user.role === 'doctor') {
      records = await Record.find({ doctor: req.user._id }).populate('patient', 'name email');
    } else {
      records = await Record.find({ patient: req.user._id }).populate('doctor', 'name specialization');
    }
    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error fetching records' });
  }
};
