const express = require('express');
const User = require('../models/user-model');

const logIn = async (req, res) => {
  const { email, password } = req.body;
  console.log("email,password", email, password);
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = await User.findOne({ email });
  console.log("user", user);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  const isMatch = await user.isPasswordCorrect(password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const userData = user.toObject();
  delete userData.password; // Remove password before sending response
  const token = user.generateAuthToken();
  return res.status(200).json({
    data: userData,
    token
  });
}

const register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(409).json({ message: 'User already exists' });
  }
  const newUser = new User({ username, email, password });
  await newUser.save();
  return res.status(201).json({ message: 'User registered successfully' });
}

const googleAuth = async (req, res) => {
  try {
    const { email, username, uid, photoURL, idToken } = req.body;
    console.log("googleAuth", email, username, uid, photoURL, idToken);
    if (!email || !uid) {
      return res.status(400).json({ message: 'Email and Google UID are required' });
    }

    // Check if user already exists with this email or googleId
    let user = await User.findOne({ $or: [{ email }, { googleId: uid }] });

    if (user) {
      user.token = idToken
      // User exists - update if needed
      if (!user.googleId) {
        user.googleId = uid;
        user.authProvider = 'google';
      }
      if (photoURL && !user.photoURL) {
        user.photoURL = photoURL;
      }
      await user.save();
    } else {
      // Create new user
      user = new User({
        username: username || email.split('@')[0],
        email,
        googleId: uid,
        photoURL,
        authProvider: 'google',
        token: idToken
      });
      await user.save();
    }

    const userData = user.toObject();
    delete userData.password; // Remove password field
    const token = user.generateAuthToken();

    return res.status(200).json({
      data: userData,
      token,
      message: 'Google authentication successful'
    });

  } catch (error) {
    console.error('Google Auth Error:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

const profile = async (req, res) => {
  try {
    // req.user contains the decoded Firebase token, which has 'uid'
    const user = await User.findOne({ googleId: req.user.uid });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ data: user });
  } catch (error) {
    console.error('Profile Error:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

module.exports = {
  logIn,
  register,
  googleAuth,
  profile
};