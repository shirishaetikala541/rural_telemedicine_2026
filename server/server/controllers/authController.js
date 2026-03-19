import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new user (Patient or Doctor)
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password, role, phone, age, gender, address, specialization, experience } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const userData = {
      name,
      email,
      password,
      role: role || 'patient',
    };

    // Patient fields
    if (phone) userData.phone = phone;
    if (age) userData.age = age;
    if (gender) userData.gender = gender;
    if (address) userData.address = address;
    
    // Doctor fields
    if (specialization) userData.specialization = specialization;
    if (experience) userData.experience = experience;

    const user = await User.create(userData);

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    console.log(`[AUTH LOGIN ATTEMPT] Email/Phone provided: "${email}" (type: ${typeof email})`);
    const searchEmail = email ? email.toString().trim() : '';
    
    // Attempt to match by email or phone. Users might send their phone number in the 'email' field of the payload.
    const user = await User.findOne({ 
        $or: [
          { email: searchEmail.toLowerCase() },
          { phone: searchEmail } // assuming the client sends the phone string in the 'email' field
        ]
    }).select('+password');

    console.log(`[AUTH LOGIN] Found user in DB? ${user ? 'YES (' + user.name + ')' : 'NO'}`);

    if (user && (await user.matchPassword(password))) {
      console.log(`[AUTH LOGIN] Password matched for ${user.name}. Success!`);
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      if (user) {
         console.warn(`[AUTH LOGIN] Password DID NOT MATCH for ${user.name}.`);
      }
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('[AUTH LOGIN ERROR]', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get user profile (Self)
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Reset Password (Generate new 8 char password)
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  const { email, newPassword } = req.body;

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }

  try {
    const searchEmail = email ? email.toString().trim() : '';
    
    // Find the user by email or phone identical to the auth flow
    const user = await User.findOne({ 
      $or: [
        { email: searchEmail.toLowerCase() },
        { phone: searchEmail }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: 'We could not find an account matching that email or mobile number.' });
    }

    // Save to user (pre-save hook will hash it)
    user.password = newPassword;
    await user.save();

    res.json({ 
      message: 'Password reset successfully'
    });

  } catch (error) {
    console.error('[PASSWORD RESET ERROR]', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
