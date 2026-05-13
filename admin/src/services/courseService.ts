import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

export interface AddCoursePayload {
  title: string;
  courseDescription: string;
  fees?: string;
  duration?: string;
  courseImage?: File | null;
  videoLink?: string;
}

export const addCourse = async (payload: AddCoursePayload) => {
  const formData = new FormData();

  formData.append("title", payload.title);
  formData.append("courseDescription", payload.courseDescription);

  if (payload.fees) {
    formData.append("fees", payload.fees);
  }

  if (payload.duration) {
    formData.append("duration", payload.duration);
  }

  if (payload.courseImage) {
    formData.append("courseImage", payload.courseImage);
  }

  if (payload.videoLink) {
    formData.append("videoLink", payload.videoLink);
  }

  const response = await api.post(ENDPOINTS.lms.addCourse, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const getCourseList = async (page: number, limit: number) => {
  const response = await api.get(ENDPOINTS.lms.getCourseList, {
    params: { page, limit },
  });

  return response.data;
};

export const getCourseFeedback = async (courseId: string) => {
  const response = await api.get(`${ENDPOINTS.lms.getCourseFeedback}/${courseId}`);
  return response.data;
};

export interface UpdateCoursePayload extends AddCoursePayload {
  courseId: string;
  status?: string;
}

export const updateCourse = async (payload: UpdateCoursePayload) => {
  const formData = new FormData();

  formData.append("courseId", payload.courseId);
  formData.append("title", payload.title);
  formData.append("courseDescription", payload.courseDescription);

  if (payload.fees) {
    formData.append("fees", payload.fees);
  }

  if (payload.duration) {
    formData.append("duration", payload.duration);
  }

  if (payload.courseImage) {
    formData.append("courseImage", payload.courseImage);
  }

  if (payload.videoLink) {
    formData.append("videoLink", payload.videoLink);
  }

  if (payload.status) {
    formData.append("status", payload.status);
  }

  const response = await api.post(ENDPOINTS.lms.updateCourse, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const deleteCourse = async (courseId: string) => {
  const response = await api.delete(ENDPOINTS.lms.deleteCourse, {
    data: { courseId },
  });

  return response.data;
};

export const getCourseModuleList = async (
  courseId: string,
  page: number,
  limit: number,
  search?: string,
  status?: string
) => {
  const response = await api.get(ENDPOINTS.lms.getCourseModuleList, {
    params: { courseId, page, limit, search: search ?? '', status: status ?? '' },
  });

  return response.data;
};

export interface AddCourseModulePayload {
  courseId: string;
  title: string;
  order: number;
  status: string;
}

export const addCourseModule = async (payload: AddCourseModulePayload) => {
  const response = await api.post(ENDPOINTS.lms.addCourseModule, {
    courseId: payload.courseId,
    title: payload.title,
    order: payload.order,
    status: payload.status,
  });

  return response.data;
};

export const deleteCourseModule = async (moduleId: string) => {
  const response = await api.delete(ENDPOINTS.lms.deleteCourseModule, {
    data: { moduleId },
  });

  return response.data;
};

export interface UpdateCourseModulePayload {
  moduleId: string;
  courseId: string;
  title: string;
  status: string;
}

export const updateCourseModule = async (payload: UpdateCourseModulePayload) => {
  const response = await api.put(ENDPOINTS.lms.updateCourseModule, {
    moduleId: payload.moduleId,
    courseId: payload.courseId,
    title: payload.title,
    status: payload.status,
  });

  return response.data;
};

export const getLessonsByModule = async (moduleId: string) => {
  const response = await api.get(`${ENDPOINTS.lms.getLessonsByModule}/${moduleId}`);
  return response.data;
};

export interface CreateLessonPayload {
  moduleId: string;
  title: string;
  content: string;
  videoUrl?: string;
  videoFile?: File | null;
  duration: number;
  isFreePreview: boolean;
}

export const createLesson = async (payload: CreateLessonPayload) => {
  // If a file is provided, send multipart/form-data for upload
  if (payload.videoFile) {
    const formData = new FormData();
    formData.append("moduleId", payload.moduleId);
    formData.append("title", payload.title);
    formData.append("content", payload.content);
    formData.append("duration", String(payload.duration));
    formData.append("isFreePreview", String(payload.isFreePreview));
    // Backend should accept the uploaded file in this field
    formData.append("videoUrl", payload.videoFile);

    const response = await api.post(ENDPOINTS.lms.createLesson, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  }

  const response = await api.post(ENDPOINTS.lms.createLesson, {
    moduleId: payload.moduleId,
    title: payload.title,
    content: payload.content,
    videoUrl: payload.videoUrl ?? "",
    duration: payload.duration,
    isFreePreview: payload.isFreePreview,
  });

  return response.data;
};

export const deleteLesson = async (lessonId: string) => {
  const response = await api.delete(`${ENDPOINTS.lms.deleteLesson}/${lessonId}`);
  return response.data;
};

export interface UpdateLessonPayload extends CreateLessonPayload {
  lessonId: string;
}

export const updateLesson = async (payload: UpdateLessonPayload) => {
  // If a file is provided, send multipart/form-data for upload
  if (payload.videoFile) {
    const formData = new FormData();
    formData.append("moduleId", payload.moduleId);
    formData.append("title", payload.title);
    formData.append("content", payload.content);
    formData.append("duration", String(payload.duration));
    formData.append("isFreePreview", String(payload.isFreePreview));
    formData.append("videoUrl", payload.videoFile);

    const response = await api.put(`${ENDPOINTS.lms.updateLesson}/${payload.lessonId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  }

  const response = await api.put(`${ENDPOINTS.lms.updateLesson}/${payload.lessonId}`, {
    moduleId: payload.moduleId,
    title: payload.title,
    content: payload.content,
    videoUrl: payload.videoUrl ?? "",
    duration: payload.duration,
    isFreePreview: payload.isFreePreview,
  });

  return response.data;
};

export const getResourcesByLesson = async (lessonId: string) => {
  const response = await api.get(`${ENDPOINTS.lms.getResourcesByLesson}/${lessonId}`);
  return response.data;
};

export interface CreateResourcePayload {
  lessonId: string;
  title: string;
  fileUrl?: string;
  file?: File | null;
}

export const createResource = async (payload: CreateResourcePayload) => {
  // Prefer uploading a file via multipart/form-data
  if (payload.file) {
    const formData = new FormData();
    formData.append("lessonId", payload.lessonId);
    formData.append("title", payload.title);
    // Backend should accept uploaded file in this field
    formData.append("fileUrl", payload.file);

    const response = await api.post(ENDPOINTS.lms.createResource, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  }

  const response = await api.post(ENDPOINTS.lms.createResource, {
    lessonId: payload.lessonId,
    title: payload.title,
    fileUrl: payload.fileUrl ?? "",
  });

  return response.data;
};

export const deleteResource = async (resourceId: string) => {
  const response = await api.delete(`${ENDPOINTS.lms.deleteResource}/${resourceId}`);
  return response.data;
};

export interface UpdateResourcePayload extends CreateResourcePayload {
  resourceId: string;
}

export const updateResource = async (payload: UpdateResourcePayload) => {
  if (payload.file) {
    const formData = new FormData();
    formData.append("lessonId", payload.lessonId);
    formData.append("title", payload.title);
    formData.append("fileUrl", payload.file);

    const response = await api.put(`${ENDPOINTS.lms.updateResource}/${payload.resourceId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  }

  const response = await api.put(`${ENDPOINTS.lms.updateResource}/${payload.resourceId}`, {
    lessonId: payload.lessonId,
    title: payload.title,
    fileUrl: payload.fileUrl ?? "",
  });

  return response.data;
};

export const getAdminDashboardStats = async () => {
  const response = await api.get(ENDPOINTS.lms.getAdminDashboardStats);
  return response.data;
};

export type RegistrationGraphFilter = "monthly" | "weekly" | "yearly";
export type AttendanceFilter = "today" | "weekly" | "monthly";

export const getUserRegistrationGraph = async (
  filter: RegistrationGraphFilter
) => {
  const response = await api.get(ENDPOINTS.lms.getUserRegistrationGraph, {
    params: { filter },
  });
  return response.data;
};

export const getPopularCourses = async (filter: RegistrationGraphFilter) => {
  const response = await api.get(ENDPOINTS.lms.getPopularCourses, {
    params: { filter },
  });
  return response.data;
};

export interface StudentAttendanceRecord {
  name?: string;
  email?: string;
  role?: string;
  batch?: string | null;
  courseName?: string | null;
  status?: string;
  loginTime?: string;
  logoutTime?: string;
  date?: string;
  markedBy?: string | null;
}

export const getStudentAttendance = async (
  filter: AttendanceFilter,
  role = "student",
  page = 1,
  limit = 20
) => {
  const response = await api.get(ENDPOINTS.lms.getStudentAttendance, {
    params: { filter, role, page, limit },
  });
  return response.data as {
    status?: boolean;
    message?: string;
    data?: {
      records?: StudentAttendanceRecord[];
      pagination?: {
        totalRecords?: number;
        currentPage?: number;
        totalPages?: number;
        pageSize?: number;
      };
    };
  };
};

export interface RegisterStudentPayload {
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
  /** Optional registration fee amount. */
  registrationFees?: string;
  profileImage?: File | null;
}

export interface UpdateStudentPayload {
  id: string;
  name: string;
  email: string;
  password?: string;
  mobileNo: string;
  parentName: string;
  parentMobileNumber: string;
  dob: string;
  gender: string;
  location: string;
  bloodGroup: string;
  /** Optional; send empty string to clear stored value. */
  registrationFees?: string;
  profileImage?: File | null;
  /** When true, clears stored profile image (no new file uploaded). */
  removeProfileImage?: boolean;
}

export interface StudentListBatch {
  _id: string;
  name: string;
  startTime: string;
  endTime: string;
  assignedTo?: unknown;
  status?: string;
}

export interface StudentListItem {
  _id: string;
  name?: string;
  email?: string;
  profileImage?: string;
  activeRoleName?: string;
  dob?: string;
  gender?: string;
  mobileNo?: string;
  parentName?: string;
  parentMobileNumber?: string;
  location?: string;
  bloodGroup?: string;
  registrationFees?: number | null;
  studentId?: string;
  isActive?: boolean;
  batch?: StudentListBatch | string | null;
}

export const getAllStudents = async () => {
  const response = await api.get(ENDPOINTS.lms.getAllStudents);
  return response.data as {
    status: boolean;
    message?: string;
    data?: {
      students?: StudentListItem[];
      pagination?: {
        totalRecords?: number;
        currentPage?: number;
        totalPages?: number;
        pageSize?: number;
      };
    };
    students?: StudentListItem[];
  };
};

export const registerStudent = async (payload: RegisterStudentPayload) => {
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
  if (payload.registrationFees !== undefined && String(payload.registrationFees).trim() !== "") {
    formData.append("registrationFees", String(payload.registrationFees).trim());
  }

  if (payload.profileImage) {
    formData.append("profileImage", payload.profileImage);
  }

  const response = await api.post(ENDPOINTS.lms.registerStudent, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};

export const updateStudent = async (payload: UpdateStudentPayload) => {
  const formData = new FormData();
  formData.append("id", payload.id);
  formData.append("name", payload.name);
  formData.append("email", payload.email);
  if (payload.password?.trim()) {
    formData.append("password", payload.password.trim());
  }
  formData.append("mobileNo", payload.mobileNo);
  formData.append("parentName", payload.parentName);
  formData.append("parentMobileNumber", payload.parentMobileNumber);
  formData.append("dob", payload.dob);
  formData.append("gender", payload.gender);
  formData.append("location", payload.location);
  formData.append("bloodGroup", payload.bloodGroup);
  if (payload.registrationFees !== undefined) {
    formData.append("registrationFees", payload.registrationFees.trim());
  }

  if (payload.profileImage) {
    formData.append("profileImage", payload.profileImage);
  }
  if (payload.removeProfileImage) {
    formData.append("removeProfileImage", "true");
  }

  const response = await api.put(ENDPOINTS.lms.updateStudent, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};

export const deleteStudent = async (studentId: string) => {
  const response = await api.delete(`${ENDPOINTS.lms.deleteStudent}/${studentId}`);
  return response.data;
};

export const deleteEmployee = async (employeeId: string) => {
  const response = await api.delete(`${ENDPOINTS.lms.deleteEmployee}/${employeeId}`);
  return response.data;
};

