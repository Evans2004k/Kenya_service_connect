
import API from "./api";

// Register a new user
export const registerUser = async (userData) => {
  const response = await API.post(
    "accounts/register/",
    userData
  );

  return response.data;
};

// Login user
export const loginUser = async (credentials) => {
  const response = await API.post(
    "accounts/login/",
    credentials
  );

  if (response.data.token) {
    localStorage.setItem(
      "authToken",
      response.data.token
    );
  }

  return response.data;
};

// Retrieve authenticated user
export const getUserProfile = async () => {
  const response = await API.get(
    "accounts/profile/"
  );

  return response.data;
};

// Logout user
export const logoutUser = async () => {
  try {
    await API.post("accounts/logout/");
  } finally {
    localStorage.removeItem("authToken");
  }
};
