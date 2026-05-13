import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

export interface CallingSourceTitle {
  id: string;
  title: string;
  /** Display date for source row (e.g. 12 Dec 2025). */
  date?: string | null;
  status: string;
  priority: string;
  counts?: {
    totalVisit: number;
    totalEnrollment: number;
    upcomingVisit: number;
    leadFollowUp: number;
    callingData: number;
  };
  assignedTo: {
    _id: string;
    name: string;
    profileImage?: string | null;
    email?: string | null;
    mobileNo?: string | null;
    role?: string | null;
    shiftTime?: string | null;
  } | null;
}

export interface CallingSourceGroup {
  collegeName: string;
  state: string | null;
  city: string | null;
  titles: CallingSourceTitle[];
  totalLeads: number;
}

export const getCallingSources = async (params?: {
  state?: string;
  city?: string;
  type?: string;
}) => {
  const response = await api.get(ENDPOINTS.lms.getCallingSources, { params });
  return response.data;
};

export const getCallingReport = async (params?: {
  state?: string;
  city?: string;
  type?: string;
}) => {
  const response = await api.get(ENDPOINTS.lms.getCallingReport, { params });
  return response.data;
};

export interface CallingReportDetailSource {
  id: string;
  title?: string;
  type?: string;
  state?: string;
  city?: string;
  status?: string;
  priority?: string;
  collegeName?: string;
  assignedTo: CallingSourceTitle["assignedTo"];
  counts?: CallingSourceTitle["counts"];
}

export const getCallingReportDetailById = async (sourceId: string) => {
  const response = await api.get(`${ENDPOINTS.lms.getCallingReportDetailById}/${sourceId}`);
  return response.data;
};

export interface CallingLead {
  _id: string;
  sourceId: string;
  studentName: string;
  contactNo: string;
  course?: string;
  semester: number;
  lastSemesterUpdated?: string;
  response:
    | "Call Not Picked"
    | "Call Picked"
    | "Interested"
    | "Not Interested"
    | "Follow Up"
    | "Visit Scheduled"
    | "Enrollment";
  details: string;
  action: "follow_up" | "not_interested" | "completed";
  createdAt?: string;
  updatedAt?: string;
}

export interface CallingDataByCollegeEvent {
  sourceId: string;
  eventName: string;
  contacts: number;
  status?: string;
  priority?: string;
  assignedTo?: string | null;
}

export const getCallingDataByCollege = async (collegeId: string) => {
  const response = await api.get(ENDPOINTS.lms.getCallingDataByCollege, {
    params: { collegeId },
  });
  return response.data;
};

export const getCallingLeads = async (
  sourceId: string,
  params?: { page?: number; limit?: number; response?: string }
) => {
  const response = await api.get(`${ENDPOINTS.lms.getCallingLeads}/${sourceId}`, { params });
  return response.data;
};

export interface AssignCallSourcePayload {
  sourceId: string[];
  assignedTo: string;
  startDate: string;
  endDate: string;
  priority: "low" | "medium" | "high";
}

export const assignCallSourceToEmployee = async (payload: AssignCallSourcePayload) => {
  const response = await api.post(ENDPOINTS.lms.assignCallSourceToEmployee, payload);
  return response.data;
};

export interface UpdateCallingLeadStatusPayload {
  response:
    | "Call Not Picked"
    | "Call Picked"
    | "Interested"
    | "Not Interested"
    | "Follow Up"
    | "Visit Scheduled"
    | "Enrollment";
  action?: "follow_up" | "not_interested" | "completed";
  details?: string;
}

export const updateCallingLeadStatus = async (
  leadId: string,
  payload: UpdateCallingLeadStatusPayload
) => {
  const response = await api.put(`${ENDPOINTS.lms.updateCallingLeadStatus}/${leadId}`, payload);
  return response.data;
};

export const deleteCallingSource = async (sourceId: string) => {
  const response = await api.delete(`${ENDPOINTS.lms.deleteCallingSource}/${sourceId}`);
  return response.data;
};

export const deleteCallingLead = async (leadId: string) => {
  const response = await api.delete(`${ENDPOINTS.lms.deleteCallingLead}/${leadId}`);
  return response.data;
};

export interface UploadCallingSheetPayload {
  type: "College" | "Event" | "Social";
  state: string;
  city: string;
  /** College Mongo id when `type` is College */
  college?: string;
  title: string;
  file: File;
}

/**
 * POST multipart: `file` + body fields for `CallingSource` + Excel lead import.
 */
export const uploadCallingSheet = async (payload: UploadCallingSheetPayload) => {
  const fd = new FormData();
  fd.append("type", payload.type);
  fd.append("state", payload.state);
  fd.append("city", payload.city);
  if (payload.college?.trim()) {
    fd.append("college", payload.college.trim());
  }
  fd.append("title", payload.title);
  fd.append("file", payload.file);

  const response = await api.post(ENDPOINTS.lms.uploadCallingSheet, fd);
  return response.data;
};

export interface CreateSingleCallingLeadPayload {
  /** College / Event / Social — stored as `origin` with source `type: SingleLead`. */
  origin: "College" | "Event" | "Social";
  state: string;
  city: string;
  title: string;
  college?: string;
  studentName: string;
  contactNo: string;
  course?: string;
  semester: number;
  lastSemesterUpdated?: string;
  details?: string;
  response?: CallingLead["response"];
}

export const createSingleCallingLead = async (payload: CreateSingleCallingLeadPayload) => {
  const response = await api.post(ENDPOINTS.lms.createSingleCallingLead, payload);
  return response.data;
};
