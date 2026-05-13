import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

export interface AddBatchPayload {
  name: string;
  startTime: string;
  endTime: string;
  capacity: number;
  assignedTo: string | null;
  batchType: "Course" | "LoginShift";
}

export interface UpdateBatchPayload extends AddBatchPayload {
  id: string;
}

export const getAllBatches = async (
  page: number,
  limit: number,
  search: string,
  batchType?: "Course" | "LoginShift",
) => {
  const response = await api.get(ENDPOINTS.lms.getAllBatches, {
    params: { page, limit, search, batchType },
  });

  return response.data;
};

export const createBatch = async (payload: AddBatchPayload) => {
  const response = await api.post(ENDPOINTS.lms.createBatch, payload);
  return response.data;
};

export const updateBatch = async (payload: UpdateBatchPayload) => {
  const response = await api.put(ENDPOINTS.lms.updateBatch, {
    id: payload.id,
    name: payload.name,
    startTime: payload.startTime,
    endTime: payload.endTime,
    capacity: payload.capacity,
    assignedTo: payload.assignedTo,
    batchType: payload.batchType,
  });

  return response.data;
};

export interface ShiftTimeBatch {
  _id: string;
  name: string;
  startTime: string;
  endTime: string;
}

export interface BatchNameItem {
  _id: string;
  name: string;
  startTime?: string;
  endTime?: string;
  status?: string;
  batchType?: "Course" | "LoginShift" | string;
}

export const getAllBatchesName = async (search = "") => {
  const response = await api.get(ENDPOINTS.lms.getAllBatchesName, {
    params: { search },
  });

  return response.data as {
    status?: boolean;
    message?: string;
    data?: {
      batches?: BatchNameItem[];
      total?: number;
    };
    batches?: BatchNameItem[];
  };
};

export const getShiftsTimesList = async (page: number, limit: number, search: string) => {
  const response = await api.get(ENDPOINTS.lms.getShiftsTimesList, {
    params: { page, limit, search },
  });

  return response.data as {
    status: boolean;
    message?: string;
    data?: {
      batches?: ShiftTimeBatch[];
      total?: number;
    };
    batches?: ShiftTimeBatch[];
  };
};

export const deleteBatch = async (id: string) => {
  // Axios requires `data` for request body on DELETE.
  const response = await api.delete(ENDPOINTS.lms.deleteBatch, { data: { id } });
  return response.data;
};

export const toggleBatchStatus = async (id: string) => {
  const response = await api.put(ENDPOINTS.lms.toggleBatchStatus, { id });
  return response.data;
};

