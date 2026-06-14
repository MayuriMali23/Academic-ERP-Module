import client from './client';

export const authApi = {
  login: (data) => client.post('/api/auth/login', data).then(r => r.data),
  register: (data) => client.post('/api/auth/register', data).then(r => r.data),
  refresh: (refreshToken) => client.post('/api/auth/refresh', { refresh_token: refreshToken }).then(r => r.data),
  changePassword: (data) => client.post('/api/auth/change-password', data).then(r => r.data),
};

export const usersApi = {
  getMe: () => client.get('/api/users/me').then(r => r.data),
  updateMe: (data) => client.put('/api/users/me', data).then(r => r.data),
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return client.post('/api/users/me/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  getAll: (params) => client.get('/api/users', { params }).then(r => r.data),
  deactivate: (id) => client.patch(`/api/users/${id}/deactivate`).then(r => r.data),
  getWorkload: () => client.get('/api/users/faculty/workload').then(r => r.data),
  getStudentReport: (userId) => client.get(`/api/users/student-report/${userId}`).then(r => r.data),
};

export const coursesApi = {
  getAll: () => client.get('/api/courses').then(r => r.data),
  getActive: () => client.get('/api/courses/active').then(r => r.data),
  getById: (id) => client.get(`/api/courses/${id}`).then(r => r.data),
  create: (data) => client.post('/api/courses', data).then(r => r.data),
  update: (id, data) => client.put(`/api/courses/${id}`, data).then(r => r.data),
  delete: (id) => client.delete(`/api/courses/${id}`).then(r => r.data),
};

export const subjectsApi = {
  getAll: () => client.get('/api/subjects').then(r => r.data),
  getByCourse: (courseId) => client.get(`/api/subjects/course/${courseId}`).then(r => r.data),
  getMy: () => client.get('/api/subjects/my').then(r => r.data),
  getById: (id) => client.get(`/api/subjects/${id}`).then(r => r.data),
  create: (data) => client.post('/api/subjects', data).then(r => r.data),
  update: (id, data) => client.put(`/api/subjects/${id}`, data).then(r => r.data),
  delete: (id) => client.delete(`/api/subjects/${id}`).then(r => r.data),
};

export const assignmentsApi = {
  getMy: () => client.get('/api/assignments/my').then(r => r.data),
  getForStudent: () => client.get('/api/assignments/student').then(r => r.data),
  getById: (id) => client.get(`/api/assignments/${id}`).then(r => r.data),
  create: (data, file) => {
    const fd = new FormData();
    fd.append('data', JSON.stringify(data));
    if (file) fd.append('file', file);
    return client.post('/api/assignments', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  update: (id, data, file) => {
    const fd = new FormData();
    fd.append('data', JSON.stringify(data));
    if (file) fd.append('file', file);
    return client.put(`/api/assignments/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  publish: (id) => client.post(`/api/assignments/${id}/publish`).then(r => r.data),
  close: (id) => client.post(`/api/assignments/${id}/close`).then(r => r.data),
  delete: (id) => client.delete(`/api/assignments/${id}`).then(r => r.data),
};

export const documentsApi = {
  create: (data) => client.post('/api/documents', data).then(r => r.data),
  getMy: () => client.get('/api/documents/my').then(r => r.data),
  getAll: (status) => client.get('/api/documents', { params: status ? { status } : {} }).then(r => r.data),
  receive: (id) => client.patch(`/api/documents/${id}/receive`).then(r => r.data),
  process: (id, data) => client.put(`/api/documents/${id}/process`, data).then(r => r.data),
  download: (id) => `/api/documents/${id}/download`, // relative path since baseURL is handled by axios/proxy
  getPendingCount: () => client.get('/api/documents/pending-count').then(r => r.data),
};

export const submissionsApi = {
  submit: (assignmentId, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return client.post(`/api/submissions/assignments/${assignmentId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  getByAssignment: async (assignmentId) => {
    const REQUEST_TIMEOUT = 30000;
    let lastError;

    // Try both compatible endpoints in sequence; return first successful response.
    const endpoints = [
      `/api/submissions/assignments/${assignmentId}`,
      `/api/assignments/${assignmentId}/submissions`,
    ];

    for (const url of endpoints) {
      try {
        const res = await client.get(url, {
          timeout: REQUEST_TIMEOUT,
          params: { _ts: Date.now() },
        });
        return res.data;
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError;
  },
  getMy: () => client.get('/api/submissions/my').then(r => r.data),
  getMyForAssignment: (assignmentId) => client.get(`/api/submissions/assignments/${assignmentId}/mine`).then(r => r.data),
  grade: (submissionId, data) => client.post(`/api/submissions/${submissionId}/grade`, data).then(r => r.data),
};

export const attendanceApi = {
  mark: (data) => client.post('/api/attendance', data).then(r => r.data),
  update: (id, data) => client.put(`/api/attendance/${id}`, data).then(r => r.data),
  getBySubject: (subjectId) => client.get(`/api/attendance/subject/${subjectId}`).then(r => r.data),
  getMy: () => client.get('/api/attendance/my').then(r => r.data),
  getMyForSubject: (subjectId) => client.get(`/api/attendance/my/${subjectId}`).then(r => r.data),
  getMySessions: async () => {
    let lastError;
    const endpoints = ['/api/attendance/my-sessions', '/api/attendance/my/sessions'];
    for (const url of endpoints) {
      try {
        const res = await client.get(url);
        return res.data;
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError;
  },
};

export const noticesApi = {
  getFeed: (page = 0, size = 20) => client.get('/api/notices', { params: { page, size } }).then(r => r.data),
  getMy: () => client.get('/api/notices/my').then(r => r.data),
  getById: (id) => client.get(`/api/notices/${id}`).then(r => r.data),
  create: (data, file) => {
    const fd = new FormData();
    fd.append('data', JSON.stringify(data));
    if (file) fd.append('file', file);
    return client.post('/api/notices', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  update: (id, data) => client.put(`/api/notices/${id}`, data).then(r => r.data),
  pin: (id) => client.post(`/api/notices/${id}/pin`).then(r => r.data),
  archive: (id) => client.post(`/api/notices/${id}/archive`).then(r => r.data),
  delete: (id) => client.delete(`/api/notices/${id}`).then(r => r.data),
};

// ── Phase 3 APIs ──────────────────────────────────────────────────────────────

export const marksApi = {
  enter: (data) => client.post('/api/marks', data).then(r => r.data),
  enterBulk: (data) => client.post('/api/marks/bulk', data).then(r => r.data),
  lockComponent: (subjectId, component) =>
    client.patch('/api/marks/lock', null, { params: { subjectId, component } }).then(r => r.data),
  getBySubject: (subjectId) => client.get(`/api/marks/subject/${subjectId}`).then(r => r.data),
  getMy: () => client.get('/api/marks/my').then(r => r.data),
};

export const materialsApi = {
  getAll: (subjectId) => client.get('/api/materials', { params: subjectId ? { subjectId } : {} }).then(r => r.data),
  getMy: () => client.get('/api/materials/my').then(r => r.data),
  upload: (data, file) => {
    const fd = new FormData();
    fd.append('data', JSON.stringify(data));
    fd.append('file', file);
    return client.post('/api/materials', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  download: (id) => client.post(`/api/materials/${id}/download`).then(r => r.data),
  delete: (id) => client.delete(`/api/materials/${id}`).then(r => r.data),
};

export const resultsApi = {
  enter: (data) => client.post('/api/results', data).then(r => r.data),
  enterBulk: (data) => client.post('/api/results/bulk', data).then(r => r.data),
  publish: (subjectId, examType, academicYear) =>
    client.patch('/api/results/publish', null, { params: { subjectId, examType, academicYear } }).then(r => r.data),
  getMy: () => client.get('/api/results/my').then(r => r.data),
  getGpa: () => client.get('/api/results/my/gpa').then(r => r.data),
  getBySubject: (subjectId) => client.get(`/api/results/subject/${subjectId}`).then(r => r.data),
};

export const analyticsApi = {
  studentDashboard: () => client.get('/api/analytics/student/dashboard').then(r => r.data),
  facultyDashboard: () => client.get('/api/analytics/faculty/dashboard').then(r => r.data),
  adminDashboard: () => client.get('/api/analytics/admin/dashboard').then(r => r.data),
  enrollmentData: () => client.get('/api/analytics/admin/enrollment').then(r => r.data),
};

export const notificationsApi = {
  getAll: (page = 0, size = 20) => client.get('/api/notifications', { params: { page, size } }).then(r => r.data),
  getUnreadCount: () => client.get('/api/notifications/unread-count').then(r => r.data),
  markRead: (id) => client.patch(`/api/notifications/${id}/read`).then(r => r.data),
  markAllRead: () => client.patch('/api/notifications/read-all').then(r => r.data),
};

export const grievancesApi = {
  file: (data) => client.post('/api/grievances', data).then(r => r.data),
  getMy: () => client.get('/api/grievances/my').then(r => r.data),
  getAll: (status, page = 0, size = 20) =>
    client.get('/api/grievances', { params: { status: status || undefined, page, size } }).then(r => r.data),
  getCounts: () => client.get('/api/grievances/counts').then(r => r.data),
  getById: (id) => client.get(`/api/grievances/${id}`).then(r => r.data),
  assign: (id, assigneeId) => client.patch(`/api/grievances/${id}/assign`, { assigneeId }).then(r => r.data),
  resolve: (id, resolutionNote) => client.patch(`/api/grievances/${id}/resolve`, { resolutionNote }).then(r => r.data),
  reject: (id, reason) => client.patch(`/api/grievances/${id}/reject`, { reason }).then(r => r.data),
};

export const hostelApi = {
  // Admin
  getHostels: () => client.get('/api/hostels/admin').then(r => r.data),
  createHostel: (data) => client.post('/api/hostels/admin', data).then(r => r.data),
  updateHostelName: (hostelId, name) => client.patch(`/api/hostels/admin/${hostelId}/name`, { name }).then(r => r.data),
  getRooms: (hostelId) => client.get(`/api/hostels/admin/${hostelId}/rooms`).then(r => r.data),
  addRoom: (hostelId, data) => client.post(`/api/hostels/admin/${hostelId}/rooms`, data).then(r => r.data),
  getApplications: (status) => client.get('/api/hostels/admin/applications', { params: status ? { status } : {} }).then(r => r.data),
  reviewApplication: (id, data) => client.patch(`/api/hostels/admin/applications/${id}`, data).then(r => r.data),
  allocateRoom: (data) => client.post('/api/hostels/admin/allocations', data).then(r => r.data),
  getActiveAllocations: () => client.get('/api/hostels/admin/allocations/active').then(r => r.data),
  checkoutAllocation: (id, endDate) => client.patch(`/api/hostels/admin/allocations/${id}/checkout`, null, { params: endDate ? { endDate } : {} }).then(r => r.data),
  getComplaints: (status) => client.get('/api/hostels/admin/complaints', { params: status ? { status } : {} }).then(r => r.data),
  updateComplaint: (id, data) => client.patch(`/api/hostels/admin/complaints/${id}`, data).then(r => r.data),
  // Student
  apply: (data) => client.post('/api/hostels/student/applications', data).then(r => r.data),
  getMyApplications: () => client.get('/api/hostels/student/applications').then(r => r.data),
  getStudentHostels: () => client.get('/api/hostels/student/hostels').then(r => r.data),
  getMyAllocation: () => client.get('/api/hostels/student/allocation').then(r => r.data),
  fileComplaint: (data) => client.post('/api/hostels/student/complaints', data).then(r => r.data),
  getMyComplaints: () => client.get('/api/hostels/student/complaints').then(r => r.data),
};

export const chatbotApi = {
  chat: (message) => client.post('/api/chatbot', { message }).then(r => r.data),
};
