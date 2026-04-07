import { registerUser } from "../api/api";

const handleRegister = async (e) => {
  e.preventDefault();

  try {
    const res = await registerUser({
      name,
      email,
      password,
    });

    alert("Registered Successfully ✅");
  } catch (err) {
    alert("Registration failed ❌");
  }
};