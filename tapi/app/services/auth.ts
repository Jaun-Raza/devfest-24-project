import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const DEFAULT_ERROR_MESSAGE = 'Something went wrong, try again later.';

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data?.error || DEFAULT_ERROR_MESSAGE;
  }
  return DEFAULT_ERROR_MESSAGE;
}

export async function loginUser(data: { usernameOrEmail: string; password: string }) {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/login`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function registerUser(data: { username: string; email: string; password: string; city: string; agreeToTerms: boolean }) {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/register`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function forgotPassword(data: { email: string }) {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/challenge-forgot-password`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function verifyAccount(id: string) {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/verify/?code=${id}`, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function verifyResetOtp(data: { email: string; otp: string }) {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/verifyOTP`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function resetPassword(data: { email: string; otp: string; password: string }) {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/forgotPass`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}