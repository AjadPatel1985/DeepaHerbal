import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

export interface JoinCourseInstallment {
  month: string;
  amount: number;
  dueDate: string;
}

export interface JoinCoursePayload {
  student: string;
  course: string;
  batch: string;
  totalAmount: number;
  type: "OneTime" | "Installment";
  discount?: number;
  registrationFees?: number;
  installments: JoinCourseInstallment[];
}

export const joinCourse = async (payload: JoinCoursePayload) => {
  const response = await api.post(ENDPOINTS.lms.joinCourse, payload);
  return response.data;
};

export type PayInstallmentMethod = "Cash" | "UPI" | "Card" | "Online";

export type PayInstallmentBody = {
  enrollmentId: string;
  installmentId: string;
  method: PayInstallmentMethod;
};

/** PATCH — mark an installment as paid (ids in JSON body, not URL) */
export const payInstallment = async (body: PayInstallmentBody) => {
  const response = await api.patch(ENDPOINTS.lms.payInstallment, body);
  return response.data;
};

/** PATCH — record full one-time payment (ids in JSON body, not URL) */
export const payOneTime = async (body: {
  enrollmentId: string;
  method: PayInstallmentMethod;
}) => {
  const response = await api.patch(ENDPOINTS.lms.payOneTime, body);
  return response.data;
};

export interface StudentNameItem {
  _id: string;
  name?: string;
  email?: string;
  mobileNo?: string;
  profileImage?: string | null;
  /** Optional amount already collected as registration fee (deducted from course payable on enroll). */
  registrationFees?: number | null;
}

export interface CourseNameItem {
  _id: string;
  title?: string;
  duration?: string;
  fees?: number | string;
}

export const getAllStudentsName = async () => {
  const response = await api.get(ENDPOINTS.lms.getAllStudentsName);
  return response.data as {
    status?: boolean;
    message?: string;
    data?: { students?: StudentNameItem[] };
    students?: StudentNameItem[];
  };
};

/** Minimal student update for enrollment flows (multipart route). */
export const setStudentRegistrationFees = async (
  studentId: string,
  registrationFees: number,
) => {
  const formData = new FormData();
  formData.append("id", studentId);
  formData.append("registrationFees", String(registrationFees));
  const response = await api.put(ENDPOINTS.lms.updateStudent, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getCourseNameList = async () => {
  const response = await api.get(ENDPOINTS.lms.getCourseNameList);
  return response.data as {
    status?: boolean;
    message?: string;
    data?: { courses?: CourseNameItem[] };
    courses?: CourseNameItem[];
  };
};

export interface EnrollmentInstallmentRow {
  _id?: string;
  month?: string;
  amount?: number;
  dueDate?: string;
  depositDate?: string;
  status?: string;
  method?: string;
}

/** Populated student; `getMyCourses` may return only a Mongo id string on `student` */
export type EnrollmentStudentField =
  | string
  | {
      _id?: string;
      name?: string;
      email?: string;
      studentId?: string;
      mobileNo?: string;
      parentName?: string;
      location?: string;
      bloodGroup?: string;
      gender?: string;
    };

export interface EnrollmentRecord {
  _id: string;
  student?: EnrollmentStudentField;
  /** Set by `getMyCourses` aggregate when `course` document is projected out */
  courseTitle?: string;
  /** API uses `duration`; some responses may use `courseDuration` — read either in UI mapping */
  course?: {
    _id?: string;
    title?: string;
    duration?: string;
    courseDuration?: string;
    fees?: number;
  };
  batch?: {
    _id?: string;
    name?: string;
    startTime?: string;
    endTime?: string;
    status?: string;
  };
  fees?: {
    type?: "OneTime" | "Installment";
    totalAmount?: number;
    discount?: number;
    registrationFees?: number;
    paidAmount?: number;
    /** Balance due (synced on save: totalAmount − paidAmount) */
    pendingAmount?: number;
    status?: string;
    installments?: EnrollmentInstallmentRow[];
  };
  joinedAt?: string;
  status?: string;
  progress?: {
    userId?: string;
    courseId?: string;
    completedLessons?: string[];
    completedCount?: number;
    totalLessons?: number;
    completionPercent?: number;
    lastUpdatedAt?: string;
  };
  certificate?: { isIssued?: boolean; certificateId?: string; issuedAt?: string };
}

export interface GetAllEnrollmentsParams {
  page?: number;
  limit?: number;
  student?: string;
  course?: string;
  batch?: string;
  status?: string;
}

export const getAllEnrollments = async (params?: GetAllEnrollmentsParams) => {
  const response = await api.get(ENDPOINTS.lms.getAllEnrollments, {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 10,
      student: params?.student ?? "",
      course: params?.course ?? "",
      batch: params?.batch ?? "",
      status: params?.status ?? "",
    },
  });

  return response.data as {
    status?: boolean;
    message?: string;
    data?: {
      records?: EnrollmentRecord[];
      pagination?: {
        total?: number;
        currentPage?: number;
        totalPages?: number;
        pageSize?: number;
      };
    };
    records?: EnrollmentRecord[];
    pagination?: {
      total?: number;
      currentPage?: number;
      totalPages?: number;
      pageSize?: number;
    };
  };
};

export const deleteEnrollment = async (enrollmentId: string) => {
  const response = await api.delete(
    `${ENDPOINTS.lms.deleteEnrollment}/${enrollmentId}`,
  );
  return response.data;
};

export const getEnrollmentById = async (enrollmentId: string) => {
  const response = await api.get(
    `${ENDPOINTS.lms.getEnrollmentById}/${enrollmentId}`,
  );
  return response.data as {
    status?: boolean;
    message?: string;
    data?: { record?: EnrollmentRecord };
    record?: EnrollmentRecord;
  };
};

/** Same `record` shape as `getEnrollmentById` — alternate route name for integrations */
export const getEnrollmentDetailsById = async (enrollmentId: string) => {
  const response = await api.get(
    `${ENDPOINTS.lms.getEnrollmentDetailsById}/${enrollmentId}`,
  );
  return response.data as {
    status?: boolean;
    message?: string;
    data?: { record?: EnrollmentRecord };
    record?: EnrollmentRecord;
  };
};

/** Student’s enrollments — same `fees` / installments shape as `getEnrollmentById`, plus `courseTitle` */
export const getMyCourses = async (studentId: string) => {
  const response = await api.get(
    `${ENDPOINTS.lms.getMyCourses}/${studentId}`,
  );
  return response.data as {
    status?: boolean;
    message?: string;
    data?: EnrollmentRecord[];
  };
};

export const markLessonCompleted = async (body: {
  enrollmentId: string;
  lessonId: string;
}) => {
  const response = await api.patch(ENDPOINTS.lms.markLessonCompleted, body);
  return response.data as {
    status?: boolean;
    message?: string;
    data?: {
      enrollmentId?: string;
      progress?: {
        userId?: string;
        courseId?: string;
        completedLessons?: string[];
        completedCount?: number;
        totalLessons?: number;
        completionPercent?: number;
        lastUpdatedAt?: string;
      };
    };
  };
};

export const getEnrollmentProgress = async (enrollmentId: string) => {
  const response = await api.get(`${ENDPOINTS.lms.getEnrollmentProgress}/${enrollmentId}`);
  return response.data as {
    status?: boolean;
    message?: string;
    data?: {
      enrollmentId?: string;
      progress?: {
        userId?: string;
        courseId?: string;
        completedLessons?: string[];
        completedCount?: number;
        totalLessons?: number;
        completionPercent?: number;
        lastUpdatedAt?: string;
      };
    };
  };
};

export type SendInstallmentReminderBody = {
  enrollmentId: string;
  installmentId: string;
  /** Optional note included in the student reminder email */
  message?: string;
};

export const sendInstallmentReminder = async (
  body: SendInstallmentReminderBody,
) => {
  const response = await api.post(ENDPOINTS.lms.sendInstallmentReminder, body);
  return response.data;
};

export type FeeManagementStatusFilter = "all" | "paid" | "unpaid";

export interface FeeManagementDetailsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: FeeManagementStatusFilter;
}

export interface FeeManagementRecord {
  _id: string;
  studentName?: string;
  courseTitle?: string;
  feeType?: string;
  totalAmount?: number;
  paidAmount?: number;
  pendingAmount?: number;
  feeStatus?: string;
  dueDate?: string | null;
  depositDate?: string | null;
}

export const getFeeManagementDetails = async (params?: FeeManagementDetailsParams) => {
  const response = await api.get(ENDPOINTS.lms.getFeeManagementDetails, {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 10,
      search: params?.search ?? "",
      status: params?.status ?? "all",
    },
  });

  return response.data as {
    status?: boolean;
    message?: string;
    data?: {
      summary?: {
        totalFees?: number;
        totalPaid?: number;
        totalBalance?: number;
        paidStudents?: number;
        unpaidStudents?: number;
        totalStudents?: number;
      };
      records?: FeeManagementRecord[];
      pagination?: {
        total?: number;
        currentPage?: number;
        totalPages?: number;
        pageSize?: number;
      };
    };
  };
};

