import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const DEFAULT_ERROR_MESSAGE = 'Something went wrong, try again later.';

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data?.error || DEFAULT_ERROR_MESSAGE;
  }
  return DEFAULT_ERROR_MESSAGE;
}

export async function uploadImage(data: { imageBase64: string }) {
  try {
    const res = await axios.post(`${API_BASE_URL}/images/uploadImage`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function applyCoupon(data: { code: string }) {

  try {
    const res = await axios.post(`${API_BASE_URL}/dicount/coupon`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function checkOut(data: { checkoutData: object }) {

  try {
    const res = await axios.post(`${API_BASE_URL}/checkout`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getUserData(token: string) {

  try {
    const res = await axios.get(`${API_BASE_URL}/user/getData`, {
      headers: {
        "Authorization": `Bearer ${token}`,
      }
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getOrderedCards(token: string, page: number, limit: number) {

  try {
    const res = await axios.get(`${API_BASE_URL}/cards/getOrdered`, {
      headers: {
        "Authorization": `Bearer ${token}`,
      },
      params: { page, limit }
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getProfiles(data: { token: string, page: number, limit: number }) {

  try {
    const { token, ...body } = data;
    const res = await axios.post(`${API_BASE_URL}/profiles/getAll`, body, {
      headers: { "Authorization": `Bearer ${token}` },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function deleteProfile(data: { token: string, profileId: string }) {

  try {
    const { token, ...body } = data;
    const res = await axios.post(`${API_BASE_URL}/profiles/delete`, body, {
      headers: { "Authorization": `Bearer ${token}` },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function createProfile(data: { token: string, template: number, profileDetails: Record<string, unknown> }) {

  try {
    const { token, ...body } = data;
    const res = await axios.post(`${API_BASE_URL}/profiles/create`, body, {
      headers: { "Authorization": `Bearer ${token}` },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getProfile(data: { token: string, profileId: string }) {

  try {
    const { token, ...body } = data;
    const res = await axios.post(`${API_BASE_URL}/profiles/get`, body, {
      headers: { "Authorization": `Bearer ${token}` },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateProfile(data: { token: string, profileId: string, template: number, profileDetails: Record<string, unknown> }) {

  try {
    const { token, ...body } = data;
    const res = await axios.post(`${API_BASE_URL}/profiles/update`, body, {
      headers: { "Authorization": `Bearer ${token}` },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getPublicProfile(link: string) {

  try {
    const res = await axios.get(`${API_BASE_URL}/profiles/public/${encodeURIComponent(link)}`);
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function assignCardToProfile(data: { token: string, profileId: string, cardId: string }) {

  try {
    const { token, ...body } = data;
    const res = await axios.post(`${API_BASE_URL}/profiles/assignCard`, body, {
      headers: { "Authorization": `Bearer ${token}` },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function unassignCardFromProfile(data: { token: string, profileId: string }) {

  try {
    const { token, ...body } = data;
    const res = await axios.post(`${API_BASE_URL}/profiles/unassignCard`, body, {
      headers: { "Authorization": `Bearer ${token}` },
    });
    return res.data;
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}