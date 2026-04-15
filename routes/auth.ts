import { Router } from "express";
import { register, login } from "../services/auth";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const user = await register(req.body);
    res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error: any) {
    const status = error.status || 500;
    res.status(status).json({ error: error.message || "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const result = await login(req.body);
    res.status(200).json({
      message: "Login successful",
      ...result,
    });
  } catch (error: any) {
    const status = error.status || 500;
    res.status(status).json({ error: error.message || "Login failed" });
  }
});

export default router;
