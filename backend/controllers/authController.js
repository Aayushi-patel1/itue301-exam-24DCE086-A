const Customer = require("../models/Customer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const safeCustomer = (customer) => ({
  id: customer._id.toString(),
  name: customer.name,
  email: customer.email,
  phone: customer.phone,
  role: customer.role
});

const badRequest = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  error.isOperational = true;
  return error;
};

exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password ||
    typeof phone !== "string" ||
    !phone.trim()
  ) {
    throw badRequest("Name, email, password, and phone are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await Customer.findOne({ email: normalizedEmail });
  if (existing) {
    const error = new Error("Email already registered");
    error.statusCode = 409;
    error.isOperational = true;
    throw error;
  }

  const customer = await Customer.create({
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 10),
    phone: phone.trim(),
    role: "customer"
  });

  res.status(201).json({
    success: true,
    message: "Registration successful",
    customer: safeCustomer(customer)
  });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    throw badRequest("Email and password are required");
  }

  const customer = await Customer.findOne({
    email: email.trim().toLowerCase()
  }).select("+password");
  if (
    !customer ||
    !(await bcrypt.compare(password, customer.password))
  ) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    error.isOperational = true;
    throw error;
  }

  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({
    success: true,
    message: "Login successful",
    token,
    customer: safeCustomer(customer)
  });
};
