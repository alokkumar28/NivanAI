import axios from "axios";

export const deductCredit = async (userId, agent) => {
  try {
    const { data } = await axios.post(
      `${process.env.AUTH_SERVICE}/deduct-credits`,
      { userId, agent },
    );
    return data;
  } catch (error) {
    console.error(
      "Deduct Credit Error:",
      error.response?.data || error.message,
    );
    throw error;
  }
};
