/**
 * Single place to configure API hosts for the frontend.
 *
 * - Set `VITE_API_BASE_URL` in `.env` / `.env.local` (origin only, e.g. `http://localhost:7000`; paths include `/api/v1`).
 * - Optional: `VITE_IMAGE_BASE_URL` for static uploads; if omitted, defaults to `{BASE_URL}/uploads/`.
 *
 * Used by: `src/api/axios.ts` (baseURL), image URLs across pages, and `ENDPOINTS` path lists below.
 */
const DEFAULT_API_ORIGIN = "http://localhost:7000";

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || DEFAULT_API_ORIGIN;

const rawImageBase = import.meta.env.VITE_IMAGE_BASE_URL?.trim();
export const BASE_URL_IMAGE = rawImageBase
  ? `${rawImageBase.replace(/\/$/, "")}/`
  : `${BASE_URL}/uploads/`;


/**
 * API endpoint paths (baseURL is set on the Axios instance in src/api/axios.ts).
 */
export const ENDPOINTS = {
  auth: {
    login: "/api/v1/auth/login",
    forgotPassword: "/api/v1/auth/forgotPassword",
    resetPassword: "/api/v1/auth/resetPassword",
    updateProfile: "/api/v1/auth/updateProfile",
    refresh: "/api/v1/auth/refreshToken",
    logout: "/api/v1/auth/logout",
    /** Admin: paginated users (`?page=&limit=&search=&role=admin|customer`) */
    users: "/api/v1/auth/users",
    getAllRolesList: "/api/v1/auth/getAllRolesList",
    getProfileById: "/api/v1/auth/getProfileById",
  },
  /** Product categories — `GET /` public; `GET /manage` admin list; `POST /` create; `PATCH|DELETE /:id` */
  categories: {
    root: "/api/v1/categories",
    manage: "/api/v1/categories/manage",
  },
  /** Products — `GET /manage` admin list; `POST /` create; `PATCH|DELETE /:id` */
  products: {
    root: "/api/v1/products",
    manage: "/api/v1/products/manage",
  },
  /** Blogs — public read; admin manage/create/update/delete */
  blogs: {
    root: "/api/v1/blogs",
    manage: "/api/v1/blogs/manage",
  },
  /** Reviews — public list by product; logged-in author/admin can delete */
  reviews: {
    root: "/api/v1/reviews",
    byProduct: "/api/v1/reviews/product",
  },
  /** Support tickets — admin dashboard chat tickets */
  support: {
    tickets: "/api/v1/support/tickets",
    ticketById: "/api/v1/support/tickets",
    ticketReply: "/api/v1/support/tickets/reply",
    ticketStatus: "/api/v1/support/tickets",
  },
  /** Pharma storefront — admin dashboard & catalog */
  store: {
    ordersManage: "/api/v1/orders/manage",
    orderManageById: "/api/v1/orders/manage",
    productsManage: "/api/v1/products/manage",
    productsFeatured: "/api/v1/products/featured",
    contactsManage: "/api/v1/contacts/manage",
    subscriptionsManage: "/api/v1/subscriptions/manage",
    couponsManage: "/api/v1/coupons/manage",
    couponsRoot: "/api/v1/coupons",
    inventoryAdjustments: "/api/v1/inventory/adjustments",
    returnsManage: "/api/v1/returns/manage",
    returnsRoot: "/api/v1/returns",
    auditLogsManage: "/api/v1/audit-logs/manage",
    storeSettings: "/api/v1/store-settings",
    roles: "/api/v1/roles",
  },
  lms: {
    createCollege: "/api/v1/lms/createCollege",
    getAllColleges: "/api/v1/lms/getAllColleges",
    getCollegeList: "/api/v1/lms/getCollegeList",
    deleteCollege: "/api/v1/lms/deleteCollege",
    updateCollege: "/api/v1/lms/updateCollege",
    registerEmployee: "/api/v1/lms/registerEmployee",
    getUsersListExceptStudents: "/api/v1/lms/getUsersListExceptStudents",
    updateEmployee: "/api/v1/lms/updateEmployee",
    deleteEmployee: "/api/v1/lms/deleteEmployee",
    getShiftsTimesList: "/api/v1/lms/getShiftsTimesList",
    createBatch: "/api/v1/lms/createBatch",
    getAllBatches: "/api/v1/lms/getAllBatches",
    getAllBatchesName: "/api/v1/lms/getAllBatchesName",
    updateBatch: "/api/v1/lms/updateBatch",
    deleteBatch: "/api/v1/lms/deleteBatch",
    toggleBatchStatus: "/api/v1/lms/toggleBatchStatus",
    addCourse: "/api/v1/lms/addCourse",
    getCourseList: "/api/v1/lms/getCourseList",
    getCourseFeedback: "/api/v1/lms/getCourseFeedback",
    updateCourse: "/api/v1/lms/updateCourse",
    deleteCourse: "/api/v1/lms/deleteCourse",
    getCourseModuleList: "/api/v1/lms/getCourseModuleList",
    addCourseModule: "/api/v1/lms/addCourseModule",
    deleteCourseModule: "/api/v1/lms/deleteCourseModule",
    updateCourseModule: "/api/v1/lms/updateCourseModule",
    getLessonsByModule: "/api/v1/lms/getLessonsByModule",
    createLesson: "/api/v1/lms/createLesson",
    deleteLesson: "/api/v1/lms/deleteLesson",
    updateLesson: "/api/v1/lms/updateLesson",
    getResourcesByLesson: "/api/v1/lms/getResourcesByLesson",
    createResource: "/api/v1/lms/createResource",
    deleteResource: "/api/v1/lms/deleteResource",
    updateResource: "/api/v1/lms/updateResource",
    joinCourse: "/api/v1/lms/joinCourse",
    payInstallment: "/api/v1/lms/payInstallment",
    payOneTime: "/api/v1/lms/payOneTime",
    getAllEnrollments: "/api/v1/lms/getAllEnrollments",
    getEnrollmentById: "/api/v1/lms/getEnrollmentById",
    getEnrollmentDetailsById: "/api/v1/lms/getEnrollmentDetailsById",
    markLessonCompleted: "/api/v1/lms/markLessonCompleted",
    getEnrollmentProgress: "/api/v1/lms/getEnrollmentProgress",
    getFeeManagementDetails: "/api/v1/lms/getFeeManagementDetails",
    getMyCourses: "/api/v1/lms/getMyCourses",
    sendInstallmentReminder: "/api/v1/lms/sendInstallmentReminder",
    deleteEnrollment: "/api/v1/lms/deleteEnrollment",
    getAllTickets: "/api/v1/lms/getAllTickets",
    getTicketById: "/api/v1/lms/getTicketById",
    createTicket: "/api/v1/lms/createTicket",
    supportTicketReply: "/api/v1/lms/supportTicketReply",
    updateTicketStatus: "/api/v1/lms/updateTicketStatus",
    getAdminDashboardStats: "/api/v1/lms/getAdmindashboardStats",
    getUserRegistrationGraph: "/api/v1/lms/getUserRegistrationGraph",
    getStudentAttendance: "/api/v1/lms/getStudentAttendance",
    getPopularCourses: "/api/v1/lms/getPopularCourses",
    registerStudent: "/api/v1/lms/registerStudent",
    updateStudent: "/api/v1/lms/updateStudent",
    deleteStudent: "/api/v1/lms/deleteStudent",
    getAllStudents: "/api/v1/lms/getAllStudents",
    getAllStudentsName: "/api/v1/lms/getAllStudentsName",
    getAllEmployeesName: "/api/v1/lms/getAllEmployeesName",
    getAllTeleCallerName: "/api/v1/lms/getAllTeleCallerName",
    getCourseNameList: "/api/v1/lms/getCourseNameList",
    uploadCallingSheet: "/api/v1/lms/uploadCallingSheet",
    createSingleCallingLead: "/api/v1/lms/createSingleCallingLead",
    getCallingSources: "/api/v1/lms/getCallingSources",
    getCallingReport: "/api/v1/lms/getCallingReport",
    getCallingReportDetailById: "/api/v1/lms/getCallingReportDetailById",
    getCallingDataByCollege: "/api/v1/lms/getCallingDataByCollege",
    getCallingLeads: "/api/v1/lms/getCallingLeads",
    assignCallSourceToEmployee: "/api/v1/lms/assignCallSourceToEmployee",
    updateCallingLeadStatus: "/api/v1/lms/updateCallingLeadStatus",
    deleteCallingSource: "/api/v1/lms/deleteCallingSource",
    deleteCallingLead: "/api/v1/lms/deleteCallingLead",
  },
} as const;
