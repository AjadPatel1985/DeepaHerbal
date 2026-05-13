import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

export interface EmployeeNameOption {
  _id: string;
  name: string;
}

export const getAllEmployeesName = async (search = "") => {
  const response = await api.get(ENDPOINTS.lms.getAllEmployeesName, {
    params: { search },
  });
  return response.data;
};

export const getAllTeleCallerName = async (search = "") => {
  const response = await api.get(ENDPOINTS.lms.getAllTeleCallerName, {
    params: { search },
  });
  return response.data;
};

export interface RegisterEmployeePayload {
  name: string;
  email: string;
  password: string;
  mobileNo: string;
  parentName: string;
  parentMobileNumber: string;
  dob: string;
  gender: string;
  location: string;
  bloodGroup: string;
  role: string;
  batch: string;
  profileImage?: File | null;
}

export const registerEmployee = async (payload: RegisterEmployeePayload) => {
  const formData = new FormData();

  formData.append("name", payload.name);
  formData.append("email", payload.email);
  formData.append("password", payload.password);
  formData.append("mobileNo", payload.mobileNo);
  formData.append("parentName", payload.parentName);
  formData.append("parentMobileNumber", payload.parentMobileNumber);
  formData.append("dob", payload.dob);
  formData.append("gender", payload.gender);
  formData.append("location", payload.location);
  formData.append("bloodGroup", payload.bloodGroup);
  formData.append("role", payload.role);
  formData.append("batch", payload.batch);

  if (payload.profileImage) {
    formData.append("profileImage", payload.profileImage);
  }

  const response = await api.post(ENDPOINTS.lms.registerEmployee, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export interface UpdateEmployeePayload {
  id: string;
  name: string;
  email: string;
  password?: string;
  gender: string;
  mobileNo: string;
  parentName: string;
  parentMobileNumber: string;
  dob: string;
  location: string;
  bloodGroup: string;
  role: string;
  batch: string;
  profileImage?: File | null;
  /** When true, clears stored profile image (no new file uploaded). */
  removeProfileImage?: boolean;
}

export const updateEmployee = async (payload: UpdateEmployeePayload) => {
  const formData = new FormData();

  formData.append("id", payload.id);
  formData.append("name", payload.name);
  formData.append("email", payload.email);
  if (payload.password?.trim()) {
    formData.append("password", payload.password.trim());
  }
  formData.append("gender", payload.gender);
  formData.append("mobileNo", payload.mobileNo);
  formData.append("parentName", payload.parentName);
  formData.append("parentMobileNumber", payload.parentMobileNumber);
  formData.append("dob", payload.dob);
  formData.append("location", payload.location);
  formData.append("bloodGroup", payload.bloodGroup);
  formData.append("role", payload.role);
  formData.append("batch", payload.batch);

  if (payload.profileImage) {
    formData.append("profileImage", payload.profileImage);
  }
  if (payload.removeProfileImage) {
    formData.append("removeProfileImage", "true");
  }

  const response = await api.put(ENDPOINTS.lms.updateEmployee, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};
