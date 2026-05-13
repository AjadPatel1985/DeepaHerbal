import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

export const createCollege = async (collegeName: string) => {
  const response = await api.post(ENDPOINTS.lms.createCollege, {
    collegeName,
  });

  return response.data;
};

/** All colleges: `_id` + `collegeName` only, optional `search`, no pagination. */
export const getAllColleges = async (search = "") => {
  const response = await api.get(ENDPOINTS.lms.getAllColleges, {
    params: { search },
  });

  return response.data;
};

/** Paginated list for the admin College table (full documents + pagination). */
export const getCollegeList = async (page: number, limit: number, search: string) => {
  const response = await api.get(ENDPOINTS.lms.getCollegeList, {
    params: { page, limit, search },
  });

  return response.data;
};

export const deleteCollege = async (id: string) => {
  const response = await api.delete(ENDPOINTS.lms.deleteCollege, {
    data: { id },
  });

  return response.data;
};

export const updateCollege = async (id: string, collegeName: string, status: string) => {
  const response = await api.put(ENDPOINTS.lms.updateCollege, {
    id,
    collegeName,
    status,
  });

  return response.data;
};

