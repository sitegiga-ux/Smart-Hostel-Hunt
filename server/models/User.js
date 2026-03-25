// server/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
    },
    role: {
      type: String,
      enum: ['student', 'owner', 'admin'],
      default: 'student',
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
    },
    university: {
      type: String,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    // 👇 Email verification code fields (6-digit code)
    verificationCode: String,
    verificationCodeExpires: Date,
    emailVerificationToken:String,
    // 👇 Payment Details for Owners
    paymentDetails: {
      bankName: String,
      accountHolder: String,
      accountNumber: String,
      accountIban: String,
      jazzcash: String,
      easypaisa: String,
      preferredMethod: {
        type: String,
        enum: ['bank', 'jazzcash', 'easypaisa'],
      },
    },
    // 👇 Password reset fields
    passwordResetToken: String,
    passwordResetExpires: Date,
  },
  {
    timestamps: true,
  }
);

// Password hash before save
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Generate 4-digit verification code
userSchema.methods.generateVerificationCode = function () {
  const code = Math.floor(1000 + Math.random() * 9000).toString();
 const hashedCode = crypto
       .createHash('sha256')
       .update(code)
       .digest('hex');
 
  this.verificationCode = code;
  this.emailVerificationToken=hashedCode;
  this.verificationCodeExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
  return code;
};

// Generate password reset token
userSchema.methods.generatePasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  this.passwordResetExpires = Date.now() + 3600000; // 1 hour
  return resetToken;
};

const User = mongoose.model('User', userSchema);
export default User;