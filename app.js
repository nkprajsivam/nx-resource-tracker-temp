(function () {
  const STORAGE_KEY = "nx-resource-scheduler-state-v2";
  const AUTH_USERS_KEY = "nx-resource-scheduler-users-v1";
  const AUTH_SESSION_KEY = "nx-resource-scheduler-session-v1";
  const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
  const SESSION_TOUCH_THROTTLE_MS = 30 * 1000;
  const SOURCE_DATE = "2026-06-25";
  const DEFAULT_DATE = SOURCE_DATE;
  const DEFAULT_DEPARTMENTS = ["ICT", "Security Systems", "Pre-Sales", "PMO"];
  const GATE_PASS_ENTITIES = ["Entity A", "Entity B", "Entity C", "Entity D"];
  const GATE_PASS_STATUSES = ["Approved", "Submitted", "Pending", "Renewed"];
  const GATE_PASS_RENEWAL_WINDOW_DAYS = 30;
  const HOME_CHAT_STOP_WORDS = new Set(["where", "what", "who", "is", "are", "the", "today", "tomorrow", "yesterday", "resource", "engineer", "technician", "please", "show", "find", "details", "about"]);
  const MODULES = [
    { id: "home", label: "Home", subtitle: "Welcome page for daily resource control and key module shortcuts" },
    { id: "executive", label: "Dashboard", subtitle: "Dashboard view of utilization, capacity, projects, vehicles, requests, and risk" },
    { id: "overview", label: "Today Board", subtitle: "One-click view of where every resource is today" },
    { id: "projectPlanner", label: "Project Planner", subtitle: "Drag resources into projects, export PDF, and email the schedule" },
    { id: "projectSetup", label: "Project Setup", subtitle: "Create and maintain project master data" },
    { id: "resources", label: "Resources", subtitle: "Resource master for engineers, technicians, and managers" },
    { id: "resourceRequests", label: "Resource Requests", subtitle: "Project managers request engineers and technicians for upcoming work" },
    { id: "profiles", label: "Profiles", subtitle: "Login profiles, role permissions, and password changes" },
    { id: "attendance", label: "Attendance", subtitle: "Present, absent, annual leave, and sick leave from daily allocation" },
    { id: "gatePass", label: "Entry Permit", subtitle: "Entity entry permit status, expiry tracking, and renewal reminders" },
    { id: "reports", label: "Reports", subtitle: "Daily, monthly, and custom-date planner and attendance exports" },
    { id: "engineer", label: "Engineer View", subtitle: "Engineer schedule and daily updates" },
    { id: "history", label: "History", subtitle: "Audit trail and implementation readiness" },
    { id: "settings", label: "Settings", subtitle: "Website actions and exports" }
  ];
  const EXTRA_PERMISSIONS = [
    { id: "schedule", label: "Schedule a Resource" },
    { id: "export", label: "Export / Email Planner" },
    { id: "manage", label: "Create / Edit / Delete Data" },
    { id: "admin", label: "Administrator Settings" }
  ];
  const REPORT_FIELDS = [
    { id: "date", label: "Date", default: true },
    { id: "project", label: "Project", default: true },
    { id: "resource", label: "Resource", default: true },
    { id: "department", label: "Department", default: true },
    { id: "role", label: "Role", default: true },
    { id: "shift", label: "Shift", default: true },
    { id: "time", label: "Site Time", default: true },
    { id: "vehicle", label: "Vehicle", default: true },
    { id: "location", label: "Site Location", default: true },
    { id: "activity", label: "Activity", default: true },
    { id: "tools", label: "Required Tools", default: true },
    { id: "projectContact", label: "Project Contact", default: true },
    { id: "clientContact", label: "Client Contact", default: true }
  ];
  const ATTENDANCE_REPORT_FIELDS = [
    { id: "date", label: "Date", default: true },
    { id: "resource", label: "Resource", default: true },
    { id: "department", label: "Department", default: true },
    { id: "role", label: "Role", default: true },
    { id: "attendanceCode", label: "Attendance Code", default: true },
    { id: "attendanceStatus", label: "Attendance Status", default: true },
    { id: "project", label: "Project / Site", default: true },
    { id: "shift", label: "Shift", default: true },
    { id: "time", label: "Site Time", default: true },
    { id: "vehicle", label: "Vehicle", default: true },
    { id: "activity", label: "Activity / Remarks", default: true }
  ];
  const ATTENDANCE_TOTAL_COLUMNS = [
    { code: "P", label: "P", title: "Present" },
    { code: "H", label: "H", title: "Holiday / Weekend" },
    { code: "AB", label: "AB", title: "Absent" },
    { code: "AL", label: "AL", title: "Annual Leave" },
    { code: "SL", label: "SL", title: "Sick Leave" },
    { code: "AV", label: "AV", title: "Available" }
  ];
  const demoUsers = [
    { id: "user-manager", name: "NX Administrator", email: "manager@nx.local", password: "manager123", role: "administrator", permissions: defaultPermissions("administrator") },
    { id: "user-coordinator", name: "Project Coordinator", email: "coordinator@nx.local", password: "coordinator123", role: "project_coordinator", permissions: defaultPermissions("project_coordinator") },
    { id: "user-project-manager", name: "Project Manager", email: "pm@nx.local", password: "pm12345", role: "project_manager", permissions: defaultPermissions("project_manager") },
    { id: "user-engineer", name: "NX Engineer", email: "engineer@nx.local", password: "engineer123", role: "engineer", permissions: defaultPermissions("engineer") }
  ];

  const seedState = {
    departments: DEFAULT_DEPARTMENTS.slice(),
    projects: [
      { id: "project-alpha", name: "Project Alpha", department: "Security Systems", location: "Main Campus", target: "Site handling / other tasks", status: "Active", capacity: 14 },
      { id: "project-beta", name: "Project Beta", department: "Security Systems", location: "Remote Site", target: "Cable pulling supervision, cable termination and coordination. Camera and ACS control installation and testing.", status: "Active", capacity: 8 },
      { id: "project-gamma", name: "Project Gamma", department: "ICT", location: "Head Office", target: "Fire alarm control panel integration with control center.", status: "Active", capacity: 2 },
      { id: "project-delta", name: "Project Delta", department: "ICT", location: "Operations Site", target: "Monitoring system installation with vendor coordination.", status: "Active", capacity: 2 },
      { id: "project-epsilon", name: "Project Epsilon", department: "Security Systems", location: "Warehouse Site", target: "CCTV camera and ACS control cable pulling supervision.", status: "Active", capacity: 3 },
      { id: "project-zeta", name: "Project Zeta", department: "Security Systems", location: "Industrial Zone", target: "Fleet management tracker device installation and configuration.", status: "Active", capacity: 2 },
      { id: "project-eta", name: "Project Eta", department: "Security Systems", location: "Training Facility", target: "CCTV camera and ACS control troubleshooting and configuration.", status: "Active", capacity: 3 }
    ],
    members: [
      { id: "resource-01", name: "Resource 01", role: "Application Engineer", department: "ICT", team: "A", vehicle: "Vehicle A-101", note: "D", email: "resource01@nx.local" },
      { id: "resource-02", name: "Resource 02", role: "Application Engineer", department: "ICT", team: "A", vehicle: "Vehicle A-102", note: "AL", email: "resource02@nx.local" },
      { id: "resource-03", name: "Resource 03", role: "Engineer", department: "ICT", team: "A", vehicle: "", note: "D", email: "resource03@nx.local" },
      { id: "resource-04", name: "Resource 04", role: "Engineer / Team Lead", department: "Security Systems", team: "B / HQ", vehicle: "", note: "", email: "resource04@nx.local" },
      { id: "resource-05", name: "Resource 05", role: "Engineer", department: "ICT", team: "B / HQ", vehicle: "Vehicle B-101", note: "", email: "resource05@nx.local" },
      { id: "resource-06", name: "Resource 06", role: "Technician", department: "Security Systems", team: "B / HQ", vehicle: "", note: "", email: "resource06@nx.local" },
      { id: "resource-07", name: "Resource 07", role: "Senior Tech/Team Lead", department: "Security Systems", team: "B / HQ", vehicle: "Vehicle B-201", note: "AL", email: "resource07@nx.local" },
      { id: "resource-08", name: "Resource 08", role: "Technician", department: "Security Systems", team: "B / HQ", vehicle: "Vehicle B-201", note: "D", email: "resource08@nx.local" },
      { id: "resource-09", name: "Resource 09", role: "Technician", department: "Security Systems", team: "B / HQ", vehicle: "Vehicle B-201", note: "", email: "resource09@nx.local" },
      { id: "resource-10", name: "Resource 10", role: "Technician", department: "Security Systems", team: "B / HQ", vehicle: "Vehicle B-201", note: "", email: "resource10@nx.local" },
      { id: "resource-11", name: "Resource 11", role: "Technician", department: "Security Systems", team: "B / HQ", vehicle: "Vehicle B-201", note: "", email: "resource11@nx.local" },
      { id: "resource-12", name: "Resource 12", role: "Technician", department: "Security Systems", team: "B / HQ", vehicle: "Vehicle B-201", note: "", email: "resource12@nx.local" },
      { id: "resource-13", name: "Resource 13", role: "Technician", department: "Security Systems", team: "B / HQ", vehicle: "Vehicle B-201", note: "", email: "resource13@nx.local" },
      { id: "resource-14", name: "Resource 14", role: "Engineer", department: "ICT", team: "B / HQ", vehicle: "Vehicle B-201", note: "", email: "resource14@nx.local" },
      { id: "resource-15", name: "Resource 15", role: "DC Consultant", department: "ICT", team: "B / HQ", vehicle: "Personal Vehicle", note: "", email: "resource15@nx.local" },
      { id: "resource-16", name: "Resource 16", role: "Draftsman", department: "Pre-Sales", team: "B / HQ", vehicle: "Personal Vehicle", note: "", email: "resource16@nx.local" },
      { id: "resource-17", name: "Resource 17", role: "Senior Tech/Team Lead", department: "Security Systems", team: "C / P-781", vehicle: "Vehicle C-301", note: "D", email: "resource17@nx.local" },
      { id: "resource-18", name: "Resource 18", role: "Technician", department: "Security Systems", team: "C / P-781", vehicle: "Vehicle C-301", note: "", email: "resource18@nx.local" },
      { id: "resource-19", name: "Resource 19", role: "Technician", department: "Security Systems", team: "C / P-781", vehicle: "Vehicle C-301", note: "", email: "resource19@nx.local" },
      { id: "resource-20", name: "Resource 20", role: "Technician", department: "Security Systems", team: "C / P-781", vehicle: "Vehicle C-301", note: "", email: "resource20@nx.local" },
      { id: "resource-21", name: "Resource 21", role: "Technician", department: "Security Systems", team: "C / P-781", vehicle: "Vehicle C-301", note: "", email: "resource21@nx.local" },
      { id: "resource-22", name: "Resource 22", role: "Engineer", department: "ICT", team: "C / P-781", vehicle: "", note: "D", email: "resource22@nx.local" },
      { id: "resource-23", name: "Resource 23", role: "Draftsman", department: "Pre-Sales", team: "C / P-781", vehicle: "Vehicle C-302", note: "", email: "resource23@nx.local" },
      { id: "resource-24", name: "Resource 24", role: "Senior Tech/Team Lead", department: "Security Systems", team: "D", vehicle: "Vehicle D-401", note: "D", email: "resource24@nx.local" },
      { id: "resource-25", name: "Resource 25", role: "Senior Tech/Team Lead", department: "Security Systems", team: "D", vehicle: "Vehicle D-401", note: "", email: "resource25@nx.local" },
      { id: "resource-26", name: "Resource 26", role: "Senior Tech/Team Lead", department: "Security Systems", team: "E", vehicle: "", note: "D", email: "resource26@nx.local" },
      { id: "resource-27", name: "Resource 27", role: "Technician", department: "Security Systems", team: "E", vehicle: "Vehicle E-501", note: "", email: "resource27@nx.local" },
      { id: "resource-28", name: "Resource 28", role: "Technician", department: "Security Systems", team: "E", vehicle: "Vehicle E-501", note: "AL", email: "resource28@nx.local" }
    ],
    assignments: buildSeedAssignments(),
    requests: [],
    resourceRequests: [],
    gatePasses: buildSeedGatePasses(),
    audit: [
      { id: "audit-seed", at: "2026-06-25T08:00:00.000Z", actor: "System", action: "Imported anonymized sample schedule data." }
    ],
    published: {}
  };

  const state = loadState();
  let authUsers = loadAuthUsers();
  let activeUser = loadSessionUser();
  const ui = {
    activeDate: DEFAULT_DATE,
    currentRole: "manager",
    activeView: "home",
    selectedMemberId: "",
    engineerMemberId: "resource-01",
    reportAction: "pdf",
    pendingEmailDraft: null,
    pendingProfileInvite: null,
    dashboardDetailAction: null,
    captchaAnswer: ""
  };
  const filters = {
    department: "all",
    status: "all",
    project: "all",
    query: ""
  };
  let plannerPointerDrag = null;
  let inactivityTimer = null;
  let lastSessionTouchAt = 0;

  const els = {
    body: document.body,
    authScreen: document.getElementById("authScreen"),
    welcomeBgVideo: document.querySelector(".welcome-bg-video"),
    appShell: document.getElementById("appShell"),
    signinForm: document.getElementById("signinForm"),
    signupForm: document.getElementById("signupForm"),
    forgotForm: document.getElementById("forgotForm"),
    signinEmail: document.getElementById("signinEmail"),
    signinPassword: document.getElementById("signinPassword"),
    signupName: document.getElementById("signupName"),
    signupEmail: document.getElementById("signupEmail"),
    signupPassword: document.getElementById("signupPassword"),
    signupRole: document.getElementById("signupRole"),
    forgotEmail: document.getElementById("forgotEmail"),
    showSigninBtn: document.getElementById("showSigninBtn"),
    showSignupBtn: document.getElementById("showSignupBtn"),
    forgotPasswordBtn: document.getElementById("forgotPasswordBtn"),
    backToSigninBtn: document.getElementById("backToSigninBtn"),
    signedInUser: document.getElementById("signedInUser"),
    signOutBtn: document.getElementById("signOutBtn"),
    moduleTitle: document.getElementById("moduleTitle"),
    moduleSubtitle: document.getElementById("moduleSubtitle"),
    dateInput: document.getElementById("dateInput"),
    dateCaption: document.getElementById("dateCaption"),
    prevDateBtn: document.getElementById("prevDateBtn"),
    nextDateBtn: document.getElementById("nextDateBtn"),
    todayBtn: document.getElementById("todayBtn"),
    homeChatForm: document.getElementById("homeChatForm"),
    homeChatInput: document.getElementById("homeChatInput"),
    homeChatLog: document.getElementById("homeChatLog"),
    memberSearch: document.getElementById("memberSearch"),
    memberSuggestions: document.getElementById("memberSuggestions"),
    locateBtn: document.getElementById("locateBtn"),
    departmentFilters: document.getElementById("departmentFilters"),
    statusFilter: document.getElementById("statusFilter"),
    projectFilter: document.getElementById("projectFilter"),
    assignedMetric: document.getElementById("assignedMetric"),
    assignedHint: document.getElementById("assignedHint"),
    dailyMetrics: document.getElementById("dailyMetrics"),
    availableMetric: document.getElementById("availableMetric"),
    leaveMetric: document.getElementById("leaveMetric"),
    annualLeaveMetric: document.getElementById("annualLeaveMetric"),
    projectMetric: document.getElementById("projectMetric"),
    vehicleHint: document.getElementById("vehicleHint"),
    multiMetric: document.getElementById("multiMetric"),
    resultCount: document.getElementById("resultCount"),
    boardCount: document.getElementById("boardCount"),
    rosterBody: document.getElementById("rosterBody"),
    selectedTitle: document.getElementById("selectedTitle"),
    selectedStatus: document.getElementById("selectedStatus"),
    selectedDetails: document.getElementById("selectedDetails"),
    projectBoard: document.getElementById("projectBoard"),
    projectPlannerSummary: document.getElementById("projectPlannerSummary"),
    exportPdfBtn: document.getElementById("exportPdfBtn"),
    emailPlannerBtn: document.getElementById("emailPlannerBtn"),
    assignmentForm: document.getElementById("assignmentForm"),
    formMember: document.getElementById("formMember"),
    formStatus: document.getElementById("formStatus"),
    formProject: document.getElementById("formProject"),
    formShift: document.getElementById("formShift"),
    formWorkType: document.getElementById("formWorkType"),
    formNotes: document.getElementById("formNotes"),
    projectForm: document.getElementById("projectForm"),
    editProjectSelect: document.getElementById("editProjectSelect"),
    projectFormMode: document.getElementById("projectFormMode"),
    newProjectName: document.getElementById("newProjectName"),
    newProjectDepartment: document.getElementById("newProjectDepartment"),
    newProjectLocation: document.getElementById("newProjectLocation"),
    newProjectTarget: document.getElementById("newProjectTarget"),
    projectSubmitBtn: document.getElementById("projectSubmitBtn"),
    clearProjectFormBtn: document.getElementById("clearProjectFormBtn"),
    deleteProjectBtn: document.getElementById("deleteProjectBtn"),
    moveResourceForm: document.getElementById("moveResourceForm"),
    moveMemberSelect: document.getElementById("moveMemberSelect"),
    moveFromProject: document.getElementById("moveFromProject"),
    moveToProject: document.getElementById("moveToProject"),
    moveNotes: document.getElementById("moveNotes"),
    engineerSelect: document.getElementById("engineerSelect"),
    engineerSchedule: document.getElementById("engineerSchedule"),
    requestForm: document.getElementById("requestForm"),
    requestType: document.getElementById("requestType"),
    requestMessage: document.getElementById("requestMessage"),
    resourceRequestForm: document.getElementById("resourceRequestForm"),
    requestActivity: document.getElementById("requestActivity"),
    requestDate: document.getElementById("requestDate"),
    requestToDate: document.getElementById("requestToDate"),
    requestTime: document.getElementById("requestTime"),
    requestShiftType: document.getElementById("requestShiftType"),
    requestLocation: document.getElementById("requestLocation"),
    requestProjectName: document.getElementById("requestProjectName"),
    requestNewProjectFields: document.getElementById("requestNewProjectFields"),
    requestNewProjectName: document.getElementById("requestNewProjectName"),
    requestNewProjectDepartment: document.getElementById("requestNewProjectDepartment"),
    requestNewProjectLocation: document.getElementById("requestNewProjectLocation"),
    requestNewProjectScope: document.getElementById("requestNewProjectScope"),
    requestNewProjectHint: document.getElementById("requestNewProjectHint"),
    requestTechnicianCount: document.getElementById("requestTechnicianCount"),
    requestEngineerCount: document.getElementById("requestEngineerCount"),
    requestClientName: document.getElementById("requestClientName"),
    requestScopeDocument: document.getElementById("requestScopeDocument"),
    resourceRequestCount: document.getElementById("resourceRequestCount"),
    resourceRequestList: document.getElementById("resourceRequestList"),
    auditLog: document.getElementById("auditLog"),
    auditCount: document.getElementById("auditCount"),
    syncStatus: document.getElementById("syncStatus"),
    openScheduleBtn: document.getElementById("openScheduleBtn"),
    publishBtn: document.getElementById("publishBtn"),
    execUtilization: document.getElementById("execUtilization"),
    executiveDashboard: document.getElementById("executiveDashboard"),
    execProjectCount: document.getElementById("execProjectCount"),
    executiveProjectTable: document.getElementById("executiveProjectTable"),
    resourceCount: document.getElementById("resourceCount"),
    openResourceDialogBtn: document.getElementById("openResourceDialogBtn"),
    resourceDialog: document.getElementById("resourceDialog"),
    resourceDialogTitle: document.getElementById("resourceDialogTitle"),
    closeResourceDialogBtn: document.getElementById("closeResourceDialogBtn"),
    resourceForm: document.getElementById("resourceForm"),
    editResourceSelect: document.getElementById("editResourceSelect"),
    resourceFormMode: document.getElementById("resourceFormMode"),
    resourceFullName: document.getElementById("resourceFullName"),
    resourceStaffId: document.getElementById("resourceStaffId"),
    resourcePhone: document.getElementById("resourcePhone"),
    resourceEmail: document.getElementById("resourceEmail"),
    resourceDepartment: document.getElementById("resourceDepartment"),
    resourceDesignation: document.getElementById("resourceDesignation"),
    resourceSubmitBtn: document.getElementById("resourceSubmitBtn"),
    clearResourceFormBtn: document.getElementById("clearResourceFormBtn"),
    deleteResourceBtn: document.getElementById("deleteResourceBtn"),
    resourceDirectory: document.getElementById("resourceDirectory"),
    profileCount: document.getElementById("profileCount"),
    profileForm: document.getElementById("profileForm"),
    editProfileSelect: document.getElementById("editProfileSelect"),
    profileName: document.getElementById("profileName"),
    profileEmail: document.getElementById("profileEmail"),
    profilePassword: document.getElementById("profilePassword"),
    profileRole: document.getElementById("profileRole"),
    profileLinkedMember: document.getElementById("profileLinkedMember"),
    profilePermissions: document.getElementById("profilePermissions"),
    profileSubmitBtn: document.getElementById("profileSubmitBtn"),
    clearProfileFormBtn: document.getElementById("clearProfileFormBtn"),
    deleteProfileBtn: document.getElementById("deleteProfileBtn"),
    generateTempPasswordBtn: document.getElementById("generateTempPasswordBtn"),
    profileDirectory: document.getElementById("profileDirectory"),
    attendanceCount: document.getElementById("attendanceCount"),
    attendanceSummary: document.getElementById("attendanceSummary"),
    attendanceBody: document.getElementById("attendanceBody"),
    attendanceExportBtn: document.getElementById("attendanceExportBtn"),
    gatePassCount: document.getElementById("gatePassCount"),
    gatePassSummary: document.getElementById("gatePassSummary"),
    gatePassDirectory: document.getElementById("gatePassDirectory"),
    gatePassFilterEntity: document.getElementById("gatePassFilterEntity"),
    gatePassFilterStatus: document.getElementById("gatePassFilterStatus"),
    gatePassFilterExpiry: document.getElementById("gatePassFilterExpiry"),
    gatePassSearch: document.getElementById("gatePassSearch"),
    openGatePassDialogBtn: document.getElementById("openGatePassDialogBtn"),
    prepareGatePassEmailsBtn: document.getElementById("prepareGatePassEmailsBtn"),
    gatePassExportFormat: document.getElementById("gatePassExportFormat"),
    exportGatePassBtn: document.getElementById("exportGatePassBtn"),
    gatePassDialog: document.getElementById("gatePassDialog"),
    gatePassForm: document.getElementById("gatePassForm"),
    gatePassDialogTitle: document.getElementById("gatePassDialogTitle"),
    editGatePassSelect: document.getElementById("editGatePassSelect"),
    gatePassFormMode: document.getElementById("gatePassFormMode"),
    gatePassResource: document.getElementById("gatePassResource"),
    gatePassEntity: document.getElementById("gatePassEntity"),
    gatePassFullName: document.getElementById("gatePassFullName"),
    gatePassNumber: document.getElementById("gatePassNumber"),
    gatePassAppliedDate: document.getElementById("gatePassAppliedDate"),
    gatePassIssueDate: document.getElementById("gatePassIssueDate"),
    gatePassStatus: document.getElementById("gatePassStatus"),
    gatePassExpiryDate: document.getElementById("gatePassExpiryDate"),
    gatePassCoordinatorEmail: document.getElementById("gatePassCoordinatorEmail"),
    gatePassNotes: document.getElementById("gatePassNotes"),
    closeGatePassDialogBtn: document.getElementById("closeGatePassDialogBtn"),
    clearGatePassFormBtn: document.getElementById("clearGatePassFormBtn"),
    deleteGatePassBtn: document.getElementById("deleteGatePassBtn"),
    gatePassSubmitBtn: document.getElementById("gatePassSubmitBtn"),
    reportBuilderForm: document.getElementById("reportBuilderForm"),
    reportModule: document.getElementById("reportModule"),
    reportPeriod: document.getElementById("reportPeriod"),
    reportDate: document.getElementById("reportDate"),
    reportMonth: document.getElementById("reportMonth"),
    reportFromDate: document.getElementById("reportFromDate"),
    reportToDate: document.getElementById("reportToDate"),
    reportEmployee: document.getElementById("reportEmployee"),
    reportFormat: document.getElementById("reportFormat"),
    reportBuilderFields: document.getElementById("reportBuilderFields"),
    reportBuilderExportBtn: document.getElementById("reportBuilderExportBtn"),
    passwordForm: document.getElementById("passwordForm"),
    currentPassword: document.getElementById("currentPassword"),
    newPassword: document.getElementById("newPassword"),
    captchaAnswer: document.getElementById("captchaAnswer"),
    captchaQuestion: document.getElementById("captchaQuestion"),
    refreshCaptchaBtn: document.getElementById("refreshCaptchaBtn"),
    scheduleDialog: document.getElementById("scheduleDialog"),
    scheduleResourceForm: document.getElementById("scheduleResourceForm"),
    closeScheduleBtn: document.getElementById("closeScheduleBtn"),
    cancelScheduleBtn: document.getElementById("cancelScheduleBtn"),
    scheduleFromDate: document.getElementById("scheduleFromDate"),
    scheduleToDate: document.getElementById("scheduleToDate"),
    scheduleTechnician: document.getElementById("scheduleTechnician"),
    scheduleEngineer: document.getElementById("scheduleEngineer"),
    scheduleManager: document.getElementById("scheduleManager"),
    scheduleShift: document.getElementById("scheduleShift"),
    scheduleSiteFrom: document.getElementById("scheduleSiteFrom"),
    scheduleSiteTo: document.getElementById("scheduleSiteTo"),
    scheduleVehicleNumber: document.getElementById("scheduleVehicleNumber"),
    scheduleSiteLocation: document.getElementById("scheduleSiteLocation"),
    scheduleProjectContact: document.getElementById("scheduleProjectContact"),
    scheduleClientContact: document.getElementById("scheduleClientContact"),
    scheduleProject1: document.getElementById("scheduleProject1"),
    scheduleProject2: document.getElementById("scheduleProject2"),
    scheduleProject3: document.getElementById("scheduleProject3"),
    scheduleActivity1: document.getElementById("scheduleActivity1"),
    scheduleActivity2: document.getElementById("scheduleActivity2"),
    scheduleActivity3: document.getElementById("scheduleActivity3"),
    scheduleTools1: document.getElementById("scheduleTools1"),
    scheduleTools2: document.getElementById("scheduleTools2"),
    scheduleTools3: document.getElementById("scheduleTools3"),
    dashboardDetailDialog: document.getElementById("dashboardDetailDialog"),
    dashboardDetailTitle: document.getElementById("dashboardDetailTitle"),
    dashboardDetailBody: document.getElementById("dashboardDetailBody"),
    closeDashboardDetailBtn: document.getElementById("closeDashboardDetailBtn"),
    dashboardDetailCancelBtn: document.getElementById("dashboardDetailCancelBtn"),
    dashboardDetailActionBtn: document.getElementById("dashboardDetailActionBtn"),
    reportDialog: document.getElementById("reportDialog"),
    reportFieldForm: document.getElementById("reportFieldForm"),
    reportDialogTitle: document.getElementById("reportDialogTitle"),
    reportDialogHint: document.getElementById("reportDialogHint"),
    reportFieldList: document.getElementById("reportFieldList"),
    closeReportDialogBtn: document.getElementById("closeReportDialogBtn"),
    cancelReportDialogBtn: document.getElementById("cancelReportDialogBtn"),
    reportActionBtn: document.getElementById("reportActionBtn"),
    emailSendDialog: document.getElementById("emailSendDialog"),
    emailSendForm: document.getElementById("emailSendForm"),
    closeEmailSendBtn: document.getElementById("closeEmailSendBtn"),
    cancelEmailSendBtn: document.getElementById("cancelEmailSendBtn"),
    downloadEmailDraftBtn: document.getElementById("downloadEmailDraftBtn"),
    emailTo: document.getElementById("emailTo"),
    emailCc: document.getElementById("emailCc"),
    emailSubject: document.getElementById("emailSubject"),
    emailBody: document.getElementById("emailBody"),
    emailAttachmentName: document.getElementById("emailAttachmentName"),
    emailAttachmentMeta: document.getElementById("emailAttachmentMeta"),
    profileInviteDialog: document.getElementById("profileInviteDialog"),
    profileInviteForm: document.getElementById("profileInviteForm"),
    closeProfileInviteBtn: document.getElementById("closeProfileInviteBtn"),
    cancelProfileInviteBtn: document.getElementById("cancelProfileInviteBtn"),
    downloadProfileInviteBtn: document.getElementById("downloadProfileInviteBtn"),
    profileInviteTo: document.getElementById("profileInviteTo"),
    profileInviteSubject: document.getElementById("profileInviteSubject"),
    profileInviteBody: document.getElementById("profileInviteBody"),
    profileInvitePassword: document.getElementById("profileInvitePassword"),
    profileInviteMeta: document.getElementById("profileInviteMeta"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    copySourceBtn: document.getElementById("copySourceBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    exportJsonBtn: document.getElementById("exportJsonBtn"),
    importJsonInput: document.getElementById("importJsonInput"),
    resetBtn: document.getElementById("resetBtn"),
    toast: document.getElementById("toast")
  };

  init();

  function init() {
    els.dateInput.value = ui.activeDate;
    renderStaticControls();
    clearProjectForm();
    clearResourceForm();
    clearProfileForm();
    clearGatePassForm();
    renderReportFieldList();
    renderReportBuilderFields();
    syncReportPeriodControls();
    generateCaptcha();
    bindEvents();
    initHeroMotion();
    initAuth();
    render();
  }

  function initHeroMotion() {
    if (!els.welcomeBgVideo || !window.matchMedia) return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncVideoMotion = () => {
      if (motionQuery.matches) {
        els.welcomeBgVideo.pause();
        els.welcomeBgVideo.setAttribute("aria-hidden", "true");
      } else {
        els.welcomeBgVideo.play?.().catch(() => {});
      }
    };
    syncVideoMotion();
    motionQuery.addEventListener?.("change", syncVideoMotion);
  }

  function loadAuthUsers() {
    const saved = localStorage.getItem(AUTH_USERS_KEY);
    if (!saved) {
      const initialUsers = cleanAuthUsers(structuredClone(demoUsers).map(normalizeAuthUser));
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(initialUsers));
      return initialUsers;
    }
    try {
      const parsed = cleanAuthUsers(JSON.parse(saved).map(normalizeAuthUser));
      const merged = parsed.slice();
      demoUsers.forEach((demoUser) => {
        const existing = merged.find((user) => user.email.toLowerCase() === demoUser.email.toLowerCase());
        if (existing) {
          const demo = normalizeAuthUser(demoUser);
          existing.name = demo.email.toLowerCase() === "manager@nx.local" ? demo.name : existing.name || demo.name;
          existing.password = existing.password || demo.password;
          existing.role = demo.role;
          existing.permissions = defaultPermissions(demo.role);
        } else {
          merged.push(normalizeAuthUser(demoUser));
        }
      });
      const cleaned = cleanAuthUsers(merged);
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(cleaned));
      return cleaned;
    } catch (error) {
      const fallbackUsers = cleanAuthUsers(structuredClone(demoUsers).map(normalizeAuthUser));
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(fallbackUsers));
      return fallbackUsers;
    }
  }

  function normalizeAuthUser(user) {
    const role = normalizeRole(user.role);
    return {
      ...user,
      role,
      permissions: normalizePermissions(user.permissions, role),
      linkedMemberId: user.linkedMemberId || "",
      mustChangePassword: Boolean(user.mustChangePassword),
      temporaryPasswordIssuedAt: user.temporaryPasswordIssuedAt || "",
      temporaryPasswordExpiresAt: user.temporaryPasswordExpiresAt || ""
    };
  }

  function cleanAuthUsers(users) {
    const unique = [];
    const seenEmails = new Set();
    users.forEach((user) => {
      const normalized = normalizeAuthUser(user);
      const email = normalized.email.toLowerCase();
      const name = normalized.name.trim().toLowerCase();
      if (name.includes("nagaraj paramasivam") && normalized.role === "administrator") return;
      if (email === "admin@nx.local") return;
      if (seenEmails.has(email)) return;
      seenEmails.add(email);
      unique.push(normalized);
    });

    const nxAdmins = unique.filter((user) => user.name.trim().toLowerCase() === "nx administrator" && user.role === "administrator");
    if (nxAdmins.length <= 1) return unique;
    const keepAdmin = nxAdmins.find((user) => user.email.toLowerCase() === "manager@nx.local") || nxAdmins[0];
    return unique.filter((user) => user === keepAdmin || user.name.trim().toLowerCase() !== "nx administrator" || user.role !== "administrator");
  }

  function defaultPermissions(role) {
    const normalizedRole = normalizeRole(role);
    if (normalizedRole === "administrator") {
      return MODULES.map((module) => module.id).concat(EXTRA_PERMISSIONS.map((permission) => permission.id));
    }
    if (normalizedRole === "project_coordinator") {
      return ["home", "overview", "projectPlanner", "projectSetup", "resources", "resourceRequests", "profiles", "attendance", "gatePass", "reports", "engineer", "history", "settings", "schedule", "export", "manage"];
    }
    if (normalizedRole === "project_manager") {
      return ["home", "overview", "projectPlanner", "resourceRequests", "profiles", "attendance", "gatePass", "reports", "export"];
    }
    if (normalizedRole === "site_engineer" || normalizedRole === "project_engineer") {
      return ["home", "overview", "projectPlanner", "resourceRequests", "profiles", "attendance", "engineer", "history", "settings"];
    }
    if (normalizedRole === "technician") {
      return ["home", "overview", "projectPlanner", "profiles", "attendance", "engineer", "history", "settings"];
    }
    return ["home", "overview", "projectPlanner", "resourceRequests", "profiles", "attendance", "engineer", "history", "settings"];
  }

  function normalizeRole(role) {
    if (role === "admin") return "administrator";
    if (role === "manager" || role === "project-manager") return "project_manager";
    if (role === "coordinator") return "project_coordinator";
    if (role === "pm") return "project_manager";
    if (["administrator", "project_coordinator", "project_manager", "site_engineer", "project_engineer", "engineer", "technician"].includes(role)) return role;
    return "engineer";
  }

  function normalizePermissions(permissions, role) {
    if (!Array.isArray(permissions) || !permissions.length || role === "administrator") return defaultPermissions(role);
    const mapped = permissions.map((permission) => permission === "projects" ? "projectPlanner" : permission);
    const defaults = defaultPermissions(role);
    return Array.from(new Set(defaults.concat(mapped))).filter((permission) => (
      MODULES.some((module) => module.id === permission) || EXTRA_PERMISSIONS.some((item) => item.id === permission)
    ));
  }

  function defaultViewForRole(role) {
    const normalizedRole = normalizeRole(role);
    if (normalizedRole === "administrator") return "home";
    if (normalizedRole === "project_coordinator") return "home";
    if (normalizedRole === "project_manager") return "home";
    if (normalizedRole === "technician") return "home";
    return "home";
  }

  function saveAuthUsers() {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(authUsers));
  }

  function readSessionRecord() {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      return { email: raw, lastActivityAt: Date.now() };
    }
    return { email: raw, lastActivityAt: Date.now() };
  }

  function isSessionExpired(session) {
    const lastActivityAt = Number(session?.lastActivityAt || 0);
    return !lastActivityAt || Date.now() - lastActivityAt > SESSION_TIMEOUT_MS;
  }

  function loadSessionUser() {
    const session = readSessionRecord();
    if (!session?.email) return null;
    if (isSessionExpired(session)) {
      localStorage.removeItem(AUTH_SESSION_KEY);
      return null;
    }
    return authUsers?.find((user) => user.email.toLowerCase() === session.email.toLowerCase()) || null;
  }

  function saveSession(user) {
    activeUser = user;
    writeSessionTouch(true);
  }

  function clearSession() {
    activeUser = null;
    localStorage.removeItem(AUTH_SESSION_KEY);
    window.clearTimeout(inactivityTimer);
  }

  function writeSessionTouch(force = false) {
    if (!activeUser) return;
    const now = Date.now();
    if (!force && now - lastSessionTouchAt < SESSION_TOUCH_THROTTLE_MS) {
      scheduleInactivityTimer();
      return;
    }
    lastSessionTouchAt = now;
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({
      email: activeUser.email,
      lastActivityAt: now
    }));
    scheduleInactivityTimer();
  }

  function scheduleInactivityTimer() {
    window.clearTimeout(inactivityTimer);
    if (!activeUser) return;
    const session = readSessionRecord();
    const lastActivityAt = Number(session?.lastActivityAt || Date.now());
    const remaining = Math.max(0, SESSION_TIMEOUT_MS - (Date.now() - lastActivityAt));
    inactivityTimer = window.setTimeout(signOutForInactivity, remaining);
  }

  function handleUserActivity() {
    if (!activeUser || els.appShell.classList.contains("is-hidden")) return;
    writeSessionTouch(false);
  }

  function signOutForInactivity() {
    if (!activeUser) return;
    clearSession();
    showAuthScreen();
    showToast("Signed out automatically after 30 minutes of inactivity.");
  }

  function initAuth() {
    activeUser = loadSessionUser();
    if (activeUser) {
      enterAppForUser(activeUser);
    } else {
      showAuthScreen();
    }
  }

  function enterAppForUser(user) {
    ui.currentRole = normalizeRole(user.role);
    ui.activeView = user.mustChangePassword ? "profiles" : defaultViewForRole(ui.currentRole);
    els.authScreen.classList.add("is-hidden");
    els.appShell.classList.remove("is-hidden");
    writeSessionTouch(true);
    render();
  }

  function showAuthScreen() {
    els.authScreen.classList.remove("is-hidden");
    els.appShell.classList.add("is-hidden");
    setAuthView("hero");
    applySigninInviteHash();
  }

  function setAuthView(view) {
    els.authScreen.dataset.authView = view;
    [els.signinForm, els.signupForm, els.forgotForm].forEach((form) => form.classList.remove("active"));
    els.showSigninBtn.classList.toggle("active", view === "signin");
    els.showSignupBtn.classList.toggle("active", view === "signup");
    if (view === "signup") {
      els.signupForm.classList.add("active");
    } else if (view === "forgot") {
      els.forgotForm.classList.add("active");
    } else if (view === "signin") {
      els.signinForm.classList.add("active");
    }
  }

  function buildSeedAssignments() {
    const base = [
      ["resource-01", "project-gamma"],
      ["resource-03", "project-zeta"],
      ["resource-04", "project-alpha"],
      ["resource-04", "project-epsilon"],
      ["resource-05", "project-alpha"],
      ["resource-06", "project-alpha"],
      ["resource-08", "project-delta"],
      ["resource-09", "project-alpha"],
      ["resource-10", "project-alpha"],
      ["resource-11", "project-alpha"],
      ["resource-12", "project-alpha"],
      ["resource-13", "project-alpha"],
      ["resource-14", "project-alpha"],
      ["resource-15", "project-alpha"],
      ["resource-16", "project-alpha"],
      ["resource-17", "project-beta"],
      ["resource-18", "project-beta"],
      ["resource-19", "project-beta"],
      ["resource-20", "project-beta"],
      ["resource-21", "project-beta"],
      ["resource-22", "project-beta"],
      ["resource-23", "project-beta"],
      ["resource-24", "project-eta"],
      ["resource-25", "project-eta"],
      ["resource-26", "project-alpha"],
      ["resource-27", "project-alpha"]
    ].map(([memberId, projectId]) => ({
      id: cryptoRandomId(),
      date: SOURCE_DATE,
      memberId,
      projectId,
      status: "Assigned",
      shift: "Day",
      workType: "Site work",
      notes: "",
      updatedBy: "System",
      updatedAt: "2026-06-25T08:00:00.000Z"
    }));

    return base.concat([
      leaveAssignment("resource-02", "AL from sample schedule"),
      leaveAssignment("resource-07", "AL from sample schedule"),
      leaveAssignment("resource-28", "AL from sample schedule")
    ]);
  }

  function buildSeedGatePasses() {
    return [
      seedGatePass("resource-01", "Entity A", "ENT-A-2026-0102", "2026-02-20", "2026-03-02", "Approved", "2026-09-02", "entitya.coordinator@nx.local", "Six-month entry permit issued."),
      seedGatePass("resource-07", "Entity B", "ENT-B-2026-0441", "2026-01-08", "2026-01-20", "Approved", "2026-07-20", "entityb.coordinator@nx.local", "Renewal should start one month before expiry."),
      seedGatePass("resource-08", "Entity C", "ENT-C-APP-1187", "2026-06-10", "", "Submitted", "", "entityc.coordinator@nx.local", "Application submitted and waiting for review."),
      seedGatePass("resource-17", "Entity D", "ENT-D-2026-0098", "2026-04-20", "2026-05-01", "Renewed", "2026-08-01", "entityd.coordinator@nx.local", "Three-month renewed pass."),
      seedGatePass("resource-02", "Entity A", "ENT-A-APP-1175", "2026-06-20", "", "Pending", "", "entitya.coordinator@nx.local", "Awaiting entity feedback."),
      seedGatePass("resource-27", "Entity B", "ENT-B-2026-0522", "2026-04-02", "2026-04-15", "Approved", "2026-07-15", "entityb.coordinator@nx.local", "One-month renewal reminder sample.")
    ];
  }

  function seedGatePass(memberId, entity, gatePassNumber, appliedDate, issueDate, status, expiryDate, coordinatorEmail, notes) {
    const seedNames = {
      "resource-01": "Resource 01",
      "resource-07": "Resource 07",
      "resource-08": "Resource 08",
      "resource-17": "Resource 17",
      "resource-02": "Resource 02",
      "resource-27": "Resource 27"
    };
    const memberName = seedNames[memberId] || "";
    return {
      id: cryptoRandomId(),
      memberId,
      fullName: memberName,
      entity,
      gatePassNumber,
      appliedDate,
      issueDate,
      status,
      expiryDate,
      coordinatorEmail,
      notes
    };
  }

  function leaveAssignment(memberId, notes) {
    return {
      id: cryptoRandomId(),
      date: SOURCE_DATE,
      memberId,
      projectId: "",
      status: "Leave",
      shift: "Day",
      workType: "Leave",
      notes,
      updatedBy: "System",
      updatedAt: "2026-06-25T08:00:00.000Z"
    };
  }

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return normalizeState(structuredClone(seedState));
    try {
      const parsed = JSON.parse(saved);
      if (!parsed.members || !parsed.projects || !parsed.assignments) return normalizeState(structuredClone(seedState));
      parsed.requests = parsed.requests || [];
      parsed.resourceRequests = parsed.resourceRequests || [];
      parsed.gatePasses = Array.isArray(parsed.gatePasses) ? parsed.gatePasses : buildSeedGatePasses();
      parsed.audit = parsed.audit || [];
      parsed.published = parsed.published || {};
      return normalizeState(parsed);
    } catch (error) {
      return normalizeState(structuredClone(seedState));
    }
  }

  function normalizeState(source) {
    source.departments = mergeDefaultDepartments(source.departments);
    source.resourceRequests = source.resourceRequests || [];
    source.gatePasses = (Array.isArray(source.gatePasses) ? source.gatePasses : buildSeedGatePasses()).map(normalizeGatePassRecord);
    source.members = (source.members || []).map((member, index) => ({
      ...member,
      staffId: member.staffId || "NX-" + String(index + 1).padStart(3, "0"),
      phone: member.phone || "",
      designation: member.designation || member.role || "Resource",
      email: member.email || slugify(member.name || "resource") + "@nx.local"
    }));
    if (!source.members.some((member) => member.id === "manager-operations")) {
      source.members.push({
        id: "manager-operations",
        name: "Operations Manager",
        role: "Manager",
        designation: "Manager",
        department: "Security Systems",
        team: "Management",
        vehicle: "",
        note: "",
        staffId: "NX-MGR-001",
        phone: "",
        email: "operations.manager@nx.local"
      });
    }
    if (!source.members.some((member) => member.id === "manager-ict")) {
      source.members.push({
        id: "manager-ict",
        name: "ICT Manager",
        role: "Manager",
        designation: "Manager",
        department: "ICT",
        team: "Management",
        vehicle: "",
        note: "",
        staffId: "NX-MGR-002",
        phone: "",
        email: "ict.manager@nx.local"
      });
    }
    return source;
  }

  function normalizeGatePassRecord(record) {
    return {
      id: record.id || cryptoRandomId(),
      memberId: record.memberId || "",
      fullName: record.fullName || "",
      entity: GATE_PASS_ENTITIES.includes(record.entity) ? record.entity : GATE_PASS_ENTITIES[0],
      gatePassNumber: record.gatePassNumber || "",
      appliedDate: record.appliedDate || "",
      issueDate: record.issueDate || "",
      status: GATE_PASS_STATUSES.includes(record.status) ? record.status : "Pending",
      expiryDate: record.expiryDate || record.expiredDate || "",
      coordinatorEmail: record.coordinatorEmail || "",
      notes: record.notes || ""
    };
  }

  function mergeDefaultDepartments(departments) {
    return Array.from(new Set((Array.isArray(departments) ? departments : []).concat(DEFAULT_DEPARTMENTS)));
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function renderStaticControls() {
    renderDepartments();
    els.projectFilter.innerHTML = option("all", "All projects") + state.projects.map((project) => option(project.id, project.name)).join("");
    els.memberSuggestions.innerHTML = sortedMembers().map((member) => `<option value="${escapeHtml(member.name)}">${escapeHtml([member.staffId, member.role, member.department].filter(Boolean).join(" | "))}</option>`).join("");
    if (els.requestProjectName) {
      const selectedRequestProject = els.requestProjectName.value || "";
      els.requestProjectName.innerHTML = option("", "Select project") + state.projects.map((project) => option(project.id, project.name)).join("") + option("__new__", "Project not in list - add new project");
      els.requestProjectName.value = Array.from(els.requestProjectName.options).some((item) => item.value === selectedRequestProject) ? selectedRequestProject : "";
      els.requestNewProjectDepartment.innerHTML = state.departments.map((department) => option(department, department)).join("");
      syncResourceRequestProjectFields();
    }
    els.formProject.innerHTML = state.projects.map((project) => option(project.id, project.name)).join("");
    els.formMember.innerHTML = sortedMembers().map((member) => option(member.id, member.name)).join("");
    els.editProjectSelect.innerHTML = option("", "New project") + state.projects.map((project) => option(project.id, project.name)).join("");
    els.moveMemberSelect.innerHTML = sortedMembers().map((member) => option(member.id, member.name)).join("");
    els.engineerSelect.innerHTML = sortedMembers().map((member) => option(member.id, member.name)).join("");
    els.newProjectDepartment.innerHTML = state.departments.map((department) => option(department, department)).join("");
    els.resourceDepartment.innerHTML = state.departments.map((department) => option(department, department)).join("");
    els.editResourceSelect.innerHTML = option("", "New resource") + sortedMembers().map((member) => option(member.id, member.name + " - " + (member.staffId || ""))).join("");
    els.scheduleTechnician.innerHTML = sortedMembers().filter(isTechnician).map((member) => option(member.id, member.name)).join("");
    els.scheduleEngineer.innerHTML = option("", "No engineer") + sortedMembers().filter(isEngineer).map((member) => option(member.id, member.name)).join("");
    els.scheduleManager.innerHTML = reportingManagers().map((member) => option(member.id, member.name)).join("");
    els.scheduleProjectContact.innerHTML = option("", "No project contact") + sortedMembers().filter(isEngineer).map((member) => option(member.id, member.name)).join("");
    els.profileLinkedMember.innerHTML = option("", "No linked resource") + sortedMembers().map((member) => option(member.id, member.name + " - " + (member.staffId || ""))).join("");
    els.editProfileSelect.innerHTML = option("", "New profile") + authUsers.map((user) => option(user.id, user.name + " - " + roleLabel(user.role))).join("");
    renderPermissionCheckboxes(defaultPermissions(els.profileRole.value || "engineer"));
    if (els.reportEmployee) {
      const selectedReportEmployee = els.reportEmployee.value || "all";
      els.reportEmployee.innerHTML = option("all", "All employees") + sortedMembers().map((member) => option(member.id, member.name + " - " + member.department)).join("");
      els.reportEmployee.value = Array.from(els.reportEmployee.options).some((item) => item.value === selectedReportEmployee) ? selectedReportEmployee : "all";
    }
    if (els.reportDate && !els.reportDate.value) els.reportDate.value = ui.activeDate;
    if (els.reportMonth && !els.reportMonth.value) els.reportMonth.value = monthValueForDate(ui.activeDate);
    if (els.reportFromDate && !els.reportFromDate.value) els.reportFromDate.value = ui.activeDate;
    if (els.reportToDate && !els.reportToDate.value) els.reportToDate.value = ui.activeDate;
    syncReportPeriodControls();
    renderReportBuilderFields();
    renderGatePassStaticControls();
    const projectOptions = option("", "No project") + state.projects.map((project) => option(project.id, project.name)).join("");
    els.scheduleProject1.innerHTML = projectOptions;
    els.scheduleProject2.innerHTML = projectOptions;
    els.scheduleProject3.innerHTML = projectOptions;
    els.engineerSelect.value = ui.engineerMemberId;
    renderMoveControls();
  }

  function renderGatePassStaticControls() {
    if (!els.gatePassResource) return;
    const selectedGatePass = els.editGatePassSelect.value || "";
    const selectedResource = els.gatePassResource.value || "";
    const selectedEntity = els.gatePassEntity.value || GATE_PASS_ENTITIES[0];
    const selectedStatus = els.gatePassStatus.value || "Pending";
    const selectedFilterEntity = els.gatePassFilterEntity.value || "all";
    const selectedFilterStatus = els.gatePassFilterStatus.value || "all";

    els.gatePassResource.innerHTML = option("", "Select resource") + sortedMembers().map((member) => option(member.id, member.name + " - " + (member.staffId || member.department || ""))).join("");
    els.editGatePassSelect.innerHTML = option("", "New entry permit") + gatePassRows()
      .map((row) => option(row.record.id, row.record.fullName + " - " + row.record.entity + " - " + (row.record.gatePassNumber || row.record.status)))
      .join("");
    els.gatePassEntity.innerHTML = GATE_PASS_ENTITIES.map((entity) => option(entity, entity)).join("");
    els.gatePassStatus.innerHTML = GATE_PASS_STATUSES.map((status) => option(status, status)).join("");
    els.gatePassFilterEntity.innerHTML = option("all", "All entities") + GATE_PASS_ENTITIES.map((entity) => option(entity, entity)).join("");
    els.gatePassFilterStatus.innerHTML = option("all", "All status") + GATE_PASS_STATUSES.map((status) => option(status, status)).join("");

    els.editGatePassSelect.value = Array.from(els.editGatePassSelect.options).some((item) => item.value === selectedGatePass) ? selectedGatePass : "";
    els.gatePassResource.value = Array.from(els.gatePassResource.options).some((item) => item.value === selectedResource) ? selectedResource : "";
    els.gatePassEntity.value = GATE_PASS_ENTITIES.includes(selectedEntity) ? selectedEntity : GATE_PASS_ENTITIES[0];
    els.gatePassStatus.value = GATE_PASS_STATUSES.includes(selectedStatus) ? selectedStatus : "Pending";
    els.gatePassFilterEntity.value = Array.from(els.gatePassFilterEntity.options).some((item) => item.value === selectedFilterEntity) ? selectedFilterEntity : "all";
    els.gatePassFilterStatus.value = Array.from(els.gatePassFilterStatus.options).some((item) => item.value === selectedFilterStatus) ? selectedFilterStatus : "all";
  }

  function renderDepartments() {
    els.departmentFilters.innerHTML = "";
    ["all"].concat(state.departments).forEach((department) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      button.dataset.department = department;
      button.textContent = department === "all" ? "All" : department;
      els.departmentFilters.appendChild(button);
    });
  }

  function bindEvents() {
    els.showSigninBtn.addEventListener("click", () => setAuthView("signin"));
    els.showSignupBtn.addEventListener("click", () => setAuthView("signup"));
    els.forgotPasswordBtn.addEventListener("click", () => setAuthView("forgot"));
    els.backToSigninBtn.addEventListener("click", () => setAuthView("signin"));
    els.signinForm.addEventListener("submit", signIn);
    els.signupForm.addEventListener("submit", signUp);
    els.forgotForm.addEventListener("submit", forgotPassword);
    els.signOutBtn.addEventListener("click", () => signOut());
    bindSessionActivityEvents();
    document.querySelectorAll("[data-role-mode]").forEach((button) => {
      button.addEventListener("click", () => setRole(button.dataset.roleMode));
    });
    document.querySelectorAll("[data-view]").forEach((button) => {
      button.addEventListener("click", () => setView(button.dataset.view));
    });
    document.querySelectorAll("[data-settings-profile-action]").forEach((button) => {
      button.addEventListener("click", () => handleSettingsProfileAction(button.dataset.settingsProfileAction));
    });
    els.dateInput.addEventListener("change", () => {
      ui.activeDate = els.dateInput.value || DEFAULT_DATE;
      render();
    });
    els.prevDateBtn.addEventListener("click", () => moveDate(-1));
    els.nextDateBtn.addEventListener("click", () => moveDate(1));
    els.todayBtn.addEventListener("click", () => {
      ui.activeDate = DEFAULT_DATE;
      els.dateInput.value = ui.activeDate;
      render();
    });
    els.homeChatForm.addEventListener("submit", handleHomeChatSubmit);
    els.memberSearch.addEventListener("input", () => {
      filters.query = els.memberSearch.value.trim().toLowerCase();
      render();
    });
    els.locateBtn.addEventListener("click", locateMember);
    els.departmentFilters.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-department]");
      if (!button) return;
      filters.department = button.dataset.department;
      render();
    });
    els.statusFilter.addEventListener("change", () => {
      filters.status = els.statusFilter.value;
      render();
    });
    els.projectFilter.addEventListener("change", () => {
      filters.project = els.projectFilter.value;
      render();
    });
    els.rosterBody.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-member]");
      if (!button) return;
      selectMember(button.dataset.member);
    });
    els.projectBoard.addEventListener("click", (event) => {
      if (ui.ignoreNextPlannerClick) {
        ui.ignoreNextPlannerClick = false;
        event.preventDefault();
        return;
      }
      const editButton = event.target.closest("button[data-edit-project]");
      if (editButton) {
        setView("projectSetup");
        fillProjectForm(editButton.dataset.editProject);
        document.querySelector(".project-setup-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const deleteButton = event.target.closest("button[data-delete-project]");
      if (deleteButton) {
        deleteProject(deleteButton.dataset.deleteProject);
        return;
      }
      const removeButton = event.target.closest("button[data-remove-member]");
      if (removeButton) {
        removePlannerProjectAssignment(removeButton.dataset.removeMember, removeButton.dataset.removeProject);
        return;
      }
      const card = event.target.closest("[data-member]");
      if (!card) return;
      selectMember(card.dataset.member);
      setView("overview");
    });
    els.executiveDashboard.addEventListener("click", handleDashboardDetailClick);
    els.executiveProjectTable.addEventListener("click", handleDashboardDetailClick);
    els.projectPlannerSummary.addEventListener("click", handleDashboardDetailClick);
    els.projectBoard.addEventListener("dragstart", handlePlannerDragStart);
    els.projectBoard.addEventListener("dragend", clearPlannerDragState);
    els.projectBoard.addEventListener("dragover", handlePlannerDragOver);
    els.projectBoard.addEventListener("dragleave", handlePlannerDragLeave);
    els.projectBoard.addEventListener("drop", handlePlannerDrop);
    els.projectBoard.addEventListener("mousedown", handlePlannerPointerDown);
    els.projectBoard.addEventListener("pointerdown", handlePlannerPointerDown);
    document.addEventListener("mousemove", handlePlannerPointerMove);
    document.addEventListener("mouseup", handlePlannerPointerUp);
    document.addEventListener("pointermove", handlePlannerPointerMove);
    document.addEventListener("pointerup", handlePlannerPointerUp);
    els.assignmentForm.addEventListener("submit", saveAssignmentFromForm);
    els.formStatus.addEventListener("change", updateProjectRequirement);
    els.formMember.addEventListener("change", () => {
      const row = createMemberView(findMember(els.formMember.value), ui.activeDate);
      fillAssignmentForm(row);
    });
    els.projectForm.addEventListener("submit", addProject);
    els.editProjectSelect.addEventListener("change", () => fillProjectForm(els.editProjectSelect.value));
    els.clearProjectFormBtn.addEventListener("click", clearProjectForm);
    els.deleteProjectBtn.addEventListener("click", deleteSelectedProject);
    els.moveResourceForm.addEventListener("submit", moveResource);
    els.moveMemberSelect.addEventListener("change", renderMoveControls);
    els.moveFromProject.addEventListener("change", renderMoveToProjects);
    els.openScheduleBtn.addEventListener("click", openScheduleDialog);
    els.closeScheduleBtn.addEventListener("click", closeScheduleDialog);
    els.cancelScheduleBtn.addEventListener("click", closeScheduleDialog);
    els.scheduleResourceForm.addEventListener("submit", saveScheduleBatch);
    els.openResourceDialogBtn.addEventListener("click", () => openResourceDialog());
    els.closeResourceDialogBtn.addEventListener("click", closeResourceDialog);
    els.resourceForm.addEventListener("submit", saveResource);
    els.editResourceSelect.addEventListener("change", () => fillResourceForm(els.editResourceSelect.value));
    els.clearResourceFormBtn.addEventListener("click", clearResourceForm);
    els.deleteResourceBtn.addEventListener("click", deleteSelectedResource);
    els.resourceDirectory.addEventListener("click", (event) => {
      const row = event.target.closest("button[data-resource]");
      if (!row) return;
      fillResourceForm(row.dataset.resource);
      openResourceDialog(row.dataset.resource);
    });
    els.profileForm.addEventListener("submit", saveProfile);
    els.editProfileSelect.addEventListener("change", () => fillProfileForm(els.editProfileSelect.value));
    els.profileRole.addEventListener("change", () => renderPermissionCheckboxes(defaultPermissions(els.profileRole.value)));
    els.clearProfileFormBtn.addEventListener("click", clearProfileForm);
    els.deleteProfileBtn.addEventListener("click", deleteSelectedProfile);
    els.generateTempPasswordBtn.addEventListener("click", () => {
      els.profilePassword.value = generateTemporaryPassword();
      showToast("Temporary password generated. It will expire in 3 days after saving.");
    });
    els.profileDirectory.addEventListener("click", (event) => {
      const row = event.target.closest("button[data-profile]");
      if (!row) return;
      fillProfileForm(row.dataset.profile);
    });
    els.engineerSelect.addEventListener("change", () => {
      ui.engineerMemberId = els.engineerSelect.value;
      renderEngineerView();
    });
    els.requestForm.addEventListener("submit", submitEngineerRequest);
    els.resourceRequestForm.addEventListener("submit", submitResourceRequest);
    els.requestProjectName.addEventListener("change", syncResourceRequestProjectFields);
    els.publishBtn.addEventListener("click", publishSchedule);
    els.attendanceExportBtn.addEventListener("click", openAttendanceReportBuilder);
    els.openGatePassDialogBtn.addEventListener("click", () => openGatePassDialog());
    els.prepareGatePassEmailsBtn.addEventListener("click", downloadGatePassRenewalEmailDraft);
    els.exportGatePassBtn.addEventListener("click", exportGatePassList);
    els.closeGatePassDialogBtn.addEventListener("click", closeGatePassDialog);
    els.clearGatePassFormBtn.addEventListener("click", clearGatePassForm);
    els.deleteGatePassBtn.addEventListener("click", deleteSelectedGatePass);
    els.gatePassForm.addEventListener("submit", saveGatePass);
    els.editGatePassSelect.addEventListener("change", () => fillGatePassForm(els.editGatePassSelect.value));
    els.gatePassResource.addEventListener("change", syncGatePassResourceName);
    [els.gatePassFilterEntity, els.gatePassFilterStatus, els.gatePassFilterExpiry].forEach((control) => {
      control.addEventListener("change", renderGatePasses);
    });
    els.gatePassSearch.addEventListener("input", renderGatePasses);
    els.gatePassDirectory.addEventListener("click", handleGatePassDirectoryClick);
    els.exportPdfBtn.addEventListener("click", () => openReportDialog("pdf"));
    els.emailPlannerBtn.addEventListener("click", () => openReportDialog("email"));
    els.reportBuilderForm.addEventListener("submit", handleReportBuilderSubmit);
    els.reportModule.addEventListener("change", renderReportBuilderFields);
    els.reportPeriod.addEventListener("change", syncReportPeriodControls);
    els.reportFieldForm.addEventListener("submit", handleReportSubmit);
    els.closeReportDialogBtn.addEventListener("click", closeReportDialog);
    els.cancelReportDialogBtn.addEventListener("click", closeReportDialog);
    els.emailSendForm.addEventListener("submit", sendPlannerEmailFromPage);
    els.closeEmailSendBtn.addEventListener("click", closeEmailSendDialog);
    els.cancelEmailSendBtn.addEventListener("click", closeEmailSendDialog);
    els.downloadEmailDraftBtn.addEventListener("click", downloadPendingEmailDraft);
    els.profileInviteForm.addEventListener("submit", sendProfileInviteFromPage);
    els.closeProfileInviteBtn.addEventListener("click", closeProfileInviteDialog);
    els.cancelProfileInviteBtn.addEventListener("click", closeProfileInviteDialog);
    els.downloadProfileInviteBtn.addEventListener("click", downloadProfileInviteDraft);
    els.closeDashboardDetailBtn.addEventListener("click", closeDashboardDetailDialog);
    els.dashboardDetailCancelBtn.addEventListener("click", closeDashboardDetailDialog);
    els.dashboardDetailActionBtn.addEventListener("click", runDashboardDetailAction);
    els.dashboardDetailBody.addEventListener("click", handleDashboardDetailClick);
    els.clearFiltersBtn.addEventListener("click", clearFilters);
    els.copySourceBtn.addEventListener("click", copySourceSchedule);
    els.exportCsvBtn.addEventListener("click", exportCsv);
    els.exportJsonBtn.addEventListener("click", exportJson);
    els.importJsonInput.addEventListener("change", importJson);
    els.resetBtn.addEventListener("click", resetDemoData);
    els.passwordForm.addEventListener("submit", changePassword);
    els.refreshCaptchaBtn.addEventListener("click", generateCaptcha);
  }

  function bindSessionActivityEvents() {
    ["click", "keydown", "input", "change", "scroll", "touchstart", "mousemove"].forEach((eventName) => {
      window.addEventListener(eventName, handleUserActivity, { passive: true, capture: true });
    });
  }

  function signIn(event) {
    event.preventDefault();
    const email = els.signinEmail.value.trim().toLowerCase();
    const password = els.signinPassword.value;
    const user = authUsers.find((item) => item.email.toLowerCase() === email && item.password === password);
    if (!user) {
      showToast("Invalid email ID or password.");
      return;
    }
    if (isTemporaryPasswordExpired(user)) {
      showToast("Temporary password expired. Ask Administrator to generate a new one.");
      return;
    }
    saveSession(user);
    els.signinPassword.value = "";
    enterAppForUser(user);
    showToast(user.mustChangePassword ? "Temporary password accepted. Change password before using modules." : "Signed in as " + user.name + ".");
  }

  function signUp(event) {
    event.preventDefault();
    const name = els.signupName.value.trim();
    const email = els.signupEmail.value.trim().toLowerCase();
    const password = els.signupPassword.value;
    const role = els.signupRole.value;
    if (authUsers.some((user) => user.email.toLowerCase() === email)) {
      showToast("This email ID is already registered.");
      return;
    }
    const user = {
      id: "user-" + slugify(email),
      name,
      email,
      password,
      role,
      permissions: defaultPermissions(role),
      linkedMemberId: ""
    };
    authUsers.push(user);
    saveAuthUsers();
    saveSession(user);
    els.signupForm.reset();
    enterAppForUser(user);
    showToast("Account created.");
  }

  function forgotPassword(event) {
    event.preventDefault();
    const email = els.forgotEmail.value.trim().toLowerCase();
    const user = authUsers.find((item) => item.email.toLowerCase() === email);
    if (!user) {
      showToast("No account found for this email ID.");
      return;
    }
    showToast("Prototype reset instruction prepared for " + user.email + ".");
    setAuthView("signin");
  }

  function signOut(message = "Signed out.") {
    clearSession();
    showAuthScreen();
    showToast(typeof message === "string" ? message : "Signed out.");
  }

  function render() {
    ensureAccessibleView();
    const rows = state.members.map((member) => createMemberView(member, ui.activeDate));
    const filteredRows = rows.filter(matchesFilters);

    els.body.dataset.role = ui.currentRole;
    els.body.dataset.accountRole = activeUser?.role || "guest";
    els.body.dataset.canManagerActions = canUsePermission("manage") ? "true" : "false";
    els.body.dataset.canAdminActions = canUsePermission("admin") ? "true" : "false";
    els.signedInUser.textContent = activeUser ? activeUser.name + " | " + roleLabel(activeUser.role) : "Not signed in";
    els.dateInput.value = ui.activeDate;
    els.dateCaption.textContent = formatDate(ui.activeDate);
    updateModuleChrome();
    els.statusFilter.value = filters.status;
    els.projectFilter.value = filters.project;
    els.openScheduleBtn.hidden = !canUsePermission("schedule");
    els.publishBtn.hidden = !canUsePermission("schedule");
    els.exportPdfBtn.hidden = !canUsePermission("export");
    els.emailPlannerBtn.hidden = !canUsePermission("export");
    els.attendanceExportBtn.hidden = !canUsePermission("export");
    els.reportBuilderExportBtn.hidden = !canUsePermission("export");
    els.openGatePassDialogBtn.hidden = !canUsePermission("manage");
    els.prepareGatePassEmailsBtn.hidden = !canUsePermission("export");
    els.exportGatePassBtn.hidden = !canUsePermission("export");
    syncRoleButtons();
    syncViewButtons();
    syncDepartmentButtons();
    renderMetrics(rows);
    renderExecutiveDashboard(filteredRows);
    renderRoster(filteredRows);
    renderAttendance(rows);
    renderGatePasses();
    renderProjectBoard(rows);
    renderResourceDirectory();
    renderProfileDirectory();
    renderResourceRequests();
    renderSelected();
    renderEngineerView();
    renderMoveControls();
    renderAuditLog();
    updateProjectRequirement();
    updatePublishStatus();
    saveState();
  }

  function setRole(role) {
    ui.currentRole = normalizeRole(activeUser?.role || role);
    if (!canAccessView(ui.activeView)) setView(defaultViewForRole(ui.currentRole));
    render();
  }

  function setView(view) {
    if (!canAccessView(view)) {
      showToast("This profile does not have permission for that module.");
      return;
    }
    ui.activeView = view;
    document.querySelectorAll(".view").forEach((section) => {
      const active = section.id === view + "View";
      section.classList.toggle("active", active);
      section.hidden = !active;
    });
    syncViewButtons();
    updateModuleChrome();
  }

  function handleSettingsProfileAction(action) {
    if (action === "mfa") {
      showToast("MFA is listed as a production security control. Connect Microsoft 365 or OTP service to activate it.");
      return;
    }
    if (!canAccessView("profiles")) {
      showToast("This profile does not have permission to open profile settings.");
      return;
    }
    setView("profiles");
    window.setTimeout(() => {
      const target = action === "password" ? els.passwordForm : els.profileForm;
      target?.closest(".panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (action === "create") clearProfileForm();
    }, 80);
  }

  function updateModuleChrome() {
    const moduleMeta = MODULES.find((module) => module.id === ui.activeView) || MODULES[0];
    els.moduleTitle.textContent = moduleMeta.label;
    els.moduleSubtitle.textContent = moduleMeta.subtitle;
    els.dailyMetrics.hidden = ui.activeView !== "overview";
    syncPlanningFilters();
  }

  function syncPlanningFilters() {
    const showFilters = ["executive", "overview", "projectPlanner"].includes(ui.activeView);
    document.querySelectorAll(".planning-filter").forEach((section) => {
      section.hidden = !showFilters;
      section.classList.toggle("is-hidden", !showFilters);
    });
  }

  function syncRoleButtons() {
    document.querySelectorAll("[data-role-mode]").forEach((button) => {
      button.classList.toggle("active", button.dataset.roleMode === (canUsePermission("manage") ? "manager" : "engineer"));
      button.disabled = true;
    });
  }

  function syncViewButtons() {
    document.querySelectorAll("[data-view]").forEach((button) => {
      button.hidden = !canAccessView(button.dataset.view);
      button.classList.toggle("active", button.dataset.view === ui.activeView);
      button.setAttribute("aria-current", button.dataset.view === ui.activeView ? "page" : "false");
    });
    document.querySelectorAll(".view").forEach((section) => {
      const active = section.id === ui.activeView + "View";
      section.classList.toggle("active", active);
      section.hidden = !active;
    });
  }

  function ensureAccessibleView() {
    if (canAccessView(ui.activeView)) return;
    const fallback = MODULES.find((module) => canAccessView(module.id));
    ui.activeView = fallback?.id || "overview";
  }

  function canAccessView(view) {
    if (!activeUser) return true;
    if (activeUser.mustChangePassword) return view === "profiles";
    return userPermissions(activeUser).includes(view);
  }

  function canUsePermission(permission) {
    if (!activeUser) return true;
    if (activeUser.mustChangePassword) return false;
    return userPermissions(activeUser).includes(permission);
  }

  function userPermissions(user) {
    return Array.isArray(user?.permissions) && user.permissions.length ? user.permissions : defaultPermissions(user?.role);
  }

  function syncDepartmentButtons() {
    els.departmentFilters.querySelectorAll("button").forEach((button) => {
      button.classList.toggle("active", button.dataset.department === filters.department);
    });
  }

  function moveDate(offsetDays) {
    const date = new Date(ui.activeDate + "T00:00:00");
    date.setDate(date.getDate() + offsetDays);
    ui.activeDate = toIsoDate(date);
    render();
  }

  function nextDateValue(dateValue) {
    const date = new Date(dateValue + "T00:00:00");
    date.setDate(date.getDate() + 1);
    return toIsoDate(date);
  }

  function createMemberView(member, date) {
    if (!member) return null;
    const assignments = state.assignments.filter((assignment) => assignment.memberId === member.id && assignment.date === date);
    const assigned = assignments.filter((assignment) => assignment.status === "Assigned" && assignment.projectId);
    const leave = assignments.find((assignment) => assignment.status === "Leave");
    const status = leave ? "Leave" : assigned.length ? "Assigned" : "Available";
    const projects = assigned.map((assignment) => findProject(assignment.projectId)).filter(Boolean);
    const notes = assignments.map((assignment) => assignment.notes).filter(Boolean);
    const primaryAssignment = assigned[0] || assignments[0] || {};
    const shift = primaryAssignment.shift || "Day";
    const workType = primaryAssignment.workType || (status === "Leave" ? "Leave" : "Site work");
    return {
      date,
      member,
      assignments,
      assigned,
      projects,
      status,
      notes,
      shift,
      workType,
      siteFrom: primaryAssignment.siteFrom || "",
      siteTo: primaryAssignment.siteTo || "",
      siteLocation: primaryAssignment.siteLocation || "",
      vehicleNumber: primaryAssignment.vehicleNumber || "",
      projectContactName: primaryAssignment.projectContactName || "",
      clientContact: primaryAssignment.clientContact || "",
      tools: assigned.map((assignment) => assignment.tools).filter(Boolean)
    };
  }

  function matchesFilters(row) {
    if (!row) return false;
    const { member, status, projects } = row;
    const projectMatch = filters.project === "all" || projects.some((project) => project.id === filters.project);
    const departmentMatch = filters.department === "all" || member.department === filters.department;
    const attendance = attendanceCode(row);
    const statusMatch = filters.status === "all"
      || status === filters.status
      || (filters.status === "Annual Leave" && attendance.code === "AL")
      || (filters.status === "Sick Leave" && attendance.code === "SL")
      || (filters.status === "Absent" && attendance.code === "AB");
    const haystack = [
      member.name,
      member.role,
      member.department,
      member.team,
      member.vehicle,
      row.vehicleNumber,
      row.siteLocation,
      projects.map((project) => project.name).join(" ")
    ].join(" ").toLowerCase();
    const queryMatch = !filters.query || haystack.includes(filters.query);
    return projectMatch && departmentMatch && statusMatch && queryMatch;
  }

  function dashboardVehicleNumber(row) {
    const vehicle = (row.vehicleNumber || row.member.vehicle || "").trim();
    if (!vehicle || vehicle.toLowerCase() === "own") return "";
    return vehicle;
  }

  function vehicleSummaryRows(rows) {
    const groups = new Map();
    rows.forEach((row) => {
      const vehicle = dashboardVehicleNumber(row);
      if (!vehicle) return;
      if (!groups.has(vehicle)) {
        groups.set(vehicle, {
          vehicle,
          rows: [],
          projects: new Set(),
          sites: new Set(),
          departments: new Set()
        });
      }
      const group = groups.get(vehicle);
      group.rows.push(row);
      group.departments.add(row.member.department);
      row.projects.forEach((project) => {
        group.projects.add(project.name);
        group.sites.add(row.siteLocation || project.location || project.name);
      });
    });
    return Array.from(groups.values()).sort((a, b) => b.rows.length - a.rows.length || a.vehicle.localeCompare(b.vehicle));
  }

  function renderMetrics(rows) {
    const assigned = rows.filter((row) => row.status === "Assigned");
    const leave = rows.filter((row) => row.status === "Leave");
    const annualLeave = rows.filter((row) => attendanceCode(row).code === "AL");
    const available = rows.filter((row) => row.status === "Available");
    const activeProjectIds = new Set(assigned.flatMap((row) => row.projects.map((project) => project.id)));
    const vehicles = new Set(assigned.map(dashboardVehicleNumber).filter(Boolean));
    const multiProject = rows.filter((row) => row.projects.length > 1);
    const utilization = rows.length ? Math.round((assigned.length / rows.length) * 100) : 0;

    els.assignedMetric.textContent = assigned.length;
    els.assignedHint.textContent = utilization + "% utilization";
    els.availableMetric.textContent = available.length;
    els.leaveMetric.textContent = leave.length;
    if (els.annualLeaveMetric) els.annualLeaveMetric.textContent = annualLeave.length;
    els.projectMetric.textContent = activeProjectIds.size;
    els.vehicleHint.textContent = vehicles.size + " vehicles used";
    els.multiMetric.textContent = multiProject.length;
  }

  function renderExecutiveDashboard(rows) {
    const assigned = rows.filter((row) => row.status === "Assigned");
    const available = rows.filter((row) => row.status === "Available");
    const leave = rows.filter((row) => row.status === "Leave");
    const multiProject = rows.filter((row) => row.projects.length > 1);
    const managers = state.members.filter(isManager);
    const engineers = state.members.filter(isEngineer);
    const technicians = state.members.filter(isTechnician);
    const activeProjectIds = new Set(assigned.flatMap((row) => row.projects.map((project) => project.id)));
    const utilization = rows.length ? Math.round((assigned.length / rows.length) * 100) : 0;
    const dashboardProjects = filters.project === "all" ? state.projects : state.projects.filter((project) => project.id === filters.project);
    const capacityUsed = dashboardProjects.reduce((total, project) => total + projectLoad(project.id, rows), 0);
    const totalCapacity = dashboardProjects.reduce((total, project) => total + (project.capacity || 0), 0);
    const capacityPercent = totalCapacity ? Math.round((capacityUsed / totalCapacity) * 100) : 0;
    const departmentCounts = state.departments.map((department) => ({
      label: department,
      count: rows.filter((row) => row.member.department === department).length
    }));
    const projectLoads = dashboardProjects.map((project) => {
      const load = projectLoad(project.id, rows);
      const capacity = project.capacity || 0;
      const percent = capacity ? Math.round((load / capacity) * 100) : load ? 100 : 0;
      const risk = capacity && load > capacity ? "Over Capacity" : load === 0 ? "No Coverage" : "Covered";
      const riskClass = risk === "Over Capacity" ? "critical" : risk === "No Coverage" ? "watch" : "stable";
      return { project, load, capacity, percent, risk, riskClass };
    });
    const activeProjects = projectLoads.filter((item) => item.load > 0);
    const uncoveredProjects = projectLoads.filter((item) => item.load === 0);
    const overCapacity = projectLoads.filter((item) => item.riskClass === "critical");
    const vehicleGroups = vehicleSummaryRows(assigned);
    const vehicles = new Set(vehicleGroups.map((item) => item.vehicle));
    const requestBacklog = (state.resourceRequests || []).filter((request) => !/closed|scheduled|completed/i.test(request.status || "")).length;
    const gatePassDue = gatePassRows().filter(({ health }) => health.tone === "due" || health.tone === "expired").length;
    const openRequests = (state.resourceRequests || []).filter((request) => !/closed|scheduled|completed/i.test(request.status || ""));
    const requestedHeadcount = openRequests.reduce((total, request) => total + Number(request.technicians || 0) + Number(request.engineers || 0), 0);
    const publishedAt = state.published[ui.activeDate];
    const coveragePercent = dashboardProjects.length ? Math.round((activeProjects.length / dashboardProjects.length) * 100) : 0;
    const avgTeamSize = activeProjects.length ? (assigned.length / activeProjects.length).toFixed(1) : "0";
    const fieldSites = new Set(assigned.flatMap((row) => row.projects.map((project) => project.location || project.name)).filter(Boolean));
    const projectContacts = new Set(assigned.map((row) => row.projectContactName).filter(Boolean));
    const tomorrowDate = nextDateValue(ui.activeDate);
    const tomorrowAssigned = state.members
      .map((member) => createMemberView(member, tomorrowDate))
      .filter((row) => row.status === "Assigned").length;
    const activeDate = new Date(ui.activeDate + "T00:00:00");
    const yearLabel = String(activeDate.getFullYear());
    const monthLabel = activeDate.toLocaleDateString(undefined, { month: "long" });
    const allocatedHours = Math.round(assigned.reduce((total, row) => total + allocatedHoursForRow(row), 0));
    const averageHours = assigned.length ? (allocatedHours / assigned.length).toFixed(2) : "0.00";
    const utilizationCategories = utilizationCategoryData(projectLoads);
    const focusedResource = resourceFocusForDashboard(rows);
    const shiftCounts = ["Day", "Night", "Standby", "Remote"].map((shift) => ({
      label: shift,
      count: assigned.filter((row) => row.shift === shift).length
    }));
    const topRisks = projectLoads
      .slice()
      .sort((a, b) => {
        const riskWeight = { critical: 3, watch: 2, stable: 1 };
        return (riskWeight[b.riskClass] - riskWeight[a.riskClass]) || (b.percent - a.percent) || (b.load - a.load);
      })
      .slice(0, 4);

    els.execUtilization.textContent = utilization + "%";
    els.executiveDashboard.innerHTML = `
      <section class="neo-dashboard-shell">
        <div class="neo-dashboard-top">
          <div>
            <span>${escapeHtml(monthLabel + " " + yearLabel)}</span>
            <strong>Resource Allocation Overview</strong>
            <small>Total allocated hours: ${escapeHtml(compactNumber(allocatedHours))}</small>
          </div>
          <div class="neo-dashboard-actions">
            <button type="button" data-dashboard-detail="schedule" data-detail-key="${publishedAt ? "ready" : "draft"}">${publishedAt ? "Ready" : "Draft"}</button>
            <button type="button" data-dashboard-detail="requests" data-detail-key="all">Requests ${escapeHtml(requestBacklog)}</button>
            <button type="button" data-dashboard-detail="gatePass" data-detail-key="due">Entry Permit Due ${escapeHtml(gatePassDue)}</button>
          </div>
        </div>

        ${focusedResource ? resourceFocusPanel(focusedResource) : ""}

        <div class="neo-ring-row">
          ${neoRing("Utilization", utilization, "kpi", "totalResources", "pink")}
          ${neoRing("Capacity", capacityPercent, "kpi", "activeProjects", "purple")}
          ${neoRing("Coverage", coveragePercent, "kpi", "projectCoverage", "blue")}
          ${neoRing("Vehicles", vehicles.size, "kpi", "vehicles", "cyan", true)}
        </div>

        <div class="neo-dashboard-grid">
          <section class="neo-card neo-card-main">
            <div class="neo-card-head">
              <h4>Daily Resource Deployment</h4>
              <span>${escapeHtml(assigned.length)} assigned</span>
            </div>
            ${neoAreaChart(projectLoads)}
          </section>

          <section class="neo-card">
            <div class="neo-card-head">
              <h4>Department Allocation</h4>
              <span>${escapeHtml(rows.length)} resources</span>
            </div>
            ${neoClusterBars(departmentCounts.map((item) => ({ label: item.label, value: item.count, detailType: "department", detailKey: item.label })))}
          </section>

          <section class="neo-card">
            <div class="neo-card-head">
              <h4>Utilization Peaks</h4>
              <span>${escapeHtml(dashboardProjects.length)} projects</span>
            </div>
            ${neoPyramidChart(utilizationCategories)}
          </section>

          <section class="neo-card neo-card-gradient">
            <div class="neo-card-head">
              <h4>Allocation Status</h4>
              <span>${escapeHtml(formatDate(ui.activeDate))}</span>
            </div>
            <div class="neo-status-mosaic">
              ${neoMosaicTile("Assigned", assigned.length, "status", "Assigned")}
              ${neoMosaicTile("Available", available.length, "status", "Available")}
              ${neoMosaicTile("Leave", leave.length, "status", "Leave")}
            </div>
          </section>

          <section class="neo-card neo-card-wide">
            <div class="neo-card-head">
              <h4>Project Allocation Trend</h4>
              <span>${escapeHtml(avgTeamSize)} avg team</span>
            </div>
            ${projectAllocationBars(projectLoads)}
          </section>

          <section class="neo-card">
            <div class="neo-card-head">
              <h4>Operational Sliders</h4>
              <span>Live mix</span>
            </div>
            ${neoProgressList([
              { label: "Assigned", value: assigned.length, total: rows.length, detailType: "status", detailKey: "Assigned" },
              { label: "Available", value: available.length, total: rows.length, detailType: "status", detailKey: "Available" },
              { label: "Open Demand", value: requestedHeadcount, total: Math.max(requestedHeadcount, rows.length), detailType: "requests", detailKey: "all" }
            ])}
          </section>

          <section class="neo-card neo-card-metric">
            <strong>${escapeHtml(compactNumber(allocatedHours))}</strong>
            <span>Allocated Hours</span>
            <small>${escapeHtml(averageHours)} avg per resource</small>
            <button type="button" data-dashboard-detail="kpi" data-detail-key="activeProjects">Open hours detail</button>
          </section>

          <section class="neo-card">
            <div class="neo-card-head">
              <h4>Role Split</h4>
              <span>${escapeHtml(rows.length)} people</span>
            </div>
            <div class="neo-role-strip">
              ${neoRoleBadge("Engineers", engineers.length, "purple")}
              ${neoRoleBadge("Technicians", technicians.length, "blue")}
              ${neoRoleBadge("Managers", managers.length, "pink")}
            </div>
          </section>

          <section class="neo-card neo-card-vehicles">
            <div class="neo-card-head">
              <h4>Vehicle Matrix</h4>
              <span>${escapeHtml(vehicleGroups.length)} vehicles</span>
            </div>
            ${vehicleDashboardPreview(vehicleGroups)}
          </section>

          <section class="neo-card neo-card-risk">
            <div class="neo-card-head">
              <h4>Risk & Capacity</h4>
              <span>${escapeHtml(overCapacity.length ? "Alert" : uncoveredProjects.length ? "Watch" : "Stable")}</span>
            </div>
            <div class="neo-risk-list">
              ${topRisks.map((item) => riskItem(item)).join("")}
            </div>
          </section>
        </div>
      </section>
    `;

    els.execProjectCount.textContent = dashboardProjects.length + (dashboardProjects.length === 1 ? " project" : " projects");
    els.executiveProjectTable.innerHTML = `
      <div class="exec-table-row exec-table-head">
        <span>Project</span><span>Department</span><span>Assigned</span><span>Capacity</span><span>Risk</span><span>Primary Activity</span>
      </div>
      ${projectLoads.map((item) => {
        return `
          <div class="exec-table-row" data-risk="${escapeHtml(item.riskClass)}" data-dashboard-detail="project" data-detail-key="${escapeHtml(item.project.id)}">
            <span>${escapeHtml(item.project.name)}</span>
            <span>${escapeHtml(item.project.department)}</span>
            <span>${item.load}</span>
            <span>${item.capacity || "-"}</span>
            <span>${escapeHtml(item.risk)}</span>
            <span>${escapeHtml(item.project.target)}</span>
          </div>
        `;
      }).join("")}
      <div class="department-strip">
        ${departmentCounts.map((item) => `<button type="button" data-dashboard-detail="department" data-detail-key="${escapeHtml(item.label)}">${escapeHtml(item.label)}: <strong>${item.count}</strong></button>`).join("")}
      </div>
    `;
  }

  function executiveMetric(label, value, hint, detailType, detailKey) {
    return `
      <button class="exec-card" type="button" data-dashboard-detail="${escapeHtml(detailType)}" data-detail-key="${escapeHtml(detailKey)}">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
        <small>${escapeHtml(hint)}</small>
      </button>
    `;
  }

  function resourceFocusForDashboard(rows) {
    if (!filters.query) return null;
    const query = filters.query.toLowerCase();
    return rows.find((row) => row.member.name.toLowerCase() === query) ||
      (rows.length === 1 ? rows[0] : rows.find((row) => row.member.name.toLowerCase().includes(query)));
  }

  function resourceFocusPanel(row) {
    const utilization = row.status === "Assigned" ? 100 : 0;
    const projectNames = row.projects.map((project) => project.name).join(", ") || "Available";
    const timeText = [row.siteFrom, row.siteTo].filter(Boolean).join(" - ");
    const shiftText = [row.shift, timeText].filter(Boolean).join(" | ");
    return `
      <button class="resource-focus-panel" type="button" data-dashboard-detail="status" data-detail-key="${escapeHtml(row.status)}">
        <span>Resource Focus</span>
        <strong>${escapeHtml(row.member.name)}</strong>
        <small>${escapeHtml(row.member.role)} | ${escapeHtml(row.member.department)}</small>
        <em>${escapeHtml(row.status)} | ${escapeHtml(utilization + "% utilization")} | ${escapeHtml(projectNames)} | ${escapeHtml(shiftText || "-")} | ${escapeHtml(row.vehicleNumber || row.member.vehicle || "No vehicle")}</em>
      </button>
    `;
  }

  function neoRing(label, value, detailType, detailKey, tone, isCount = false) {
    const numeric = Number(value) || 0;
    const percent = isCount ? Math.min(100, numeric * 12) : Math.max(0, Math.min(100, numeric));
    const displayValue = isCount ? numeric : numeric + "%";
    return `
      <button class="neo-ring-card" type="button" data-tone="${escapeHtml(tone)}" data-dashboard-detail="${escapeHtml(detailType)}" data-detail-key="${escapeHtml(detailKey)}" style="--ring:${percent}%">
        <span class="neo-ring"></span>
        <strong>${escapeHtml(displayValue)}</strong>
        <small>${escapeHtml(label)}</small>
      </button>
    `;
  }

  function neoAreaChart(projectLoads) {
    const sample = projectLoads.length ? projectLoads.slice(0, 9) : [{ load: 0, percent: 0, project: { name: "No Project" } }];
    const loadPoints = svgChartPoints(sample.map((item) => item.load), 300, 142, 18);
    const percentPoints = svgChartPoints(sample.map((item) => Math.min(item.percent, 130)), 300, 142, 18);
    const loadArea = "M " + loadPoints + " L 282 132 L 18 132 Z";
    const percentArea = "M " + percentPoints + " L 282 132 L 18 132 Z";
    return `
      <svg class="neo-area-chart" viewBox="0 0 300 150" role="img" aria-label="Daily resource deployment chart">
        <path class="neo-grid" d="M18 32 H282 M18 62 H282 M18 92 H282 M18 122 H282" />
        <path class="neo-area-pink" d="${escapeHtml(percentArea)}" />
        <path class="neo-area-purple" d="${escapeHtml(loadArea)}" />
        <polyline class="neo-line-pink" points="${escapeHtml(percentPoints)}" />
        <polyline class="neo-line-purple" points="${escapeHtml(loadPoints)}" />
        ${sample.map((item, index) => {
          const [x, y] = loadPoints.split(" ")[index].split(",");
          return `<circle cx="${escapeHtml(x)}" cy="${escapeHtml(y)}" r="3"><title>${escapeHtml(item.project.name + ": " + item.load)}</title></circle>`;
        }).join("")}
      </svg>
    `;
  }

  function svgChartPoints(values, width, height, padding) {
    const max = Math.max(...values, 1);
    const usableWidth = width - padding * 2;
    const usableHeight = height - padding * 2;
    return values.map((value, index) => {
      const x = values.length === 1 ? width / 2 : padding + index * (usableWidth / (values.length - 1));
      const y = height - padding - (value / max) * usableHeight;
      return x.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
  }

  function neoClusterBars(items) {
    const max = Math.max(...items.map((item) => item.value), 1);
    return `
      <div class="neo-cluster-bars">
        ${items.map((item, index) => `
          <button type="button" data-dashboard-detail="${escapeHtml(item.detailType)}" data-detail-key="${escapeHtml(item.detailKey)}" style="--bar:${Math.max(8, Math.round((item.value / max) * 100))}%;--tone:${escapeHtml(["#ff5f8f", "#6c3df4", "#6eb9ff", "#9a6be8"][index % 4])}">
            <i aria-hidden="true"></i>
            <span>${escapeHtml(item.label)}</span>
            <strong>${escapeHtml(item.value)}</strong>
          </button>
        `).join("")}
      </div>
    `;
  }

  function neoPyramidChart(items) {
    return `
      <div class="neo-pyramid-row">
        ${items.map((item, index) => `
          <button type="button" data-dashboard-detail="kpi" data-detail-key="projectCoverage" style="--tone:${escapeHtml(["#6c3df4", "#4997f4", "#ff5f8f", "#9a6be8"][index % 4])}">
            <i aria-hidden="true"></i>
            <strong>${escapeHtml(item.progress + "%")}</strong>
            <span>${escapeHtml(item.label)}</span>
          </button>
        `).join("")}
      </div>
    `;
  }

  function neoMosaicTile(label, value, detailType, detailKey) {
    return `
      <button type="button" data-dashboard-detail="${escapeHtml(detailType)}" data-detail-key="${escapeHtml(detailKey)}">
        <strong>${escapeHtml(value)}</strong>
        <span>${escapeHtml(label)}</span>
      </button>
    `;
  }

  function neoProgressList(items) {
    return `
      <div class="neo-progress-list">
        ${items.map((item, index) => {
          const percent = item.total ? Math.round((item.value / item.total) * 100) : 0;
          return `
            <button type="button" data-dashboard-detail="${escapeHtml(item.detailType)}" data-detail-key="${escapeHtml(item.detailKey)}" style="--bar:${Math.max(4, Math.min(100, percent))}%;--tone:${escapeHtml(["#ff5f8f", "#6c3df4", "#6eb9ff"][index % 3])}">
              <span>${escapeHtml(item.label)}</span>
              <i aria-hidden="true"></i>
              <strong>${escapeHtml(percent + "%")}</strong>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function neoRoleBadge(label, value, tone) {
    return `
      <button type="button" class="neo-role-badge" data-tone="${escapeHtml(tone)}" data-dashboard-detail="kpi" data-detail-key="roles">
        <strong>${escapeHtml(value)}</strong>
        <span>${escapeHtml(label)}</span>
      </button>
    `;
  }

  function dashboardFilterTile(label, value) {
    return `
      <button class="bi-filter-tile" type="button">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
        <small aria-hidden="true">v</small>
      </button>
    `;
  }

  function biKpiCard(label, value, detailKey) {
    return `
      <button class="bi-kpi-card" type="button" data-dashboard-detail="kpi" data-detail-key="${escapeHtml(detailKey)}">
        <i aria-hidden="true"></i>
        <strong>${escapeHtml(value)}</strong>
        <span>${escapeHtml(label)}</span>
      </button>
    `;
  }

  function biStatusTile(label, value, detailType, detailKey) {
    return `
      <button class="bi-status-tile" type="button" data-dashboard-detail="${escapeHtml(detailType)}" data-detail-key="${escapeHtml(detailKey)}">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
      </button>
    `;
  }

  function utilizationCategoryData(projectLoads) {
    const categories = [
      { label: "High", color: "#2f7d00", test: (item) => item.percent >= 90 },
      { label: "Moderate", color: "#64b500", test: (item) => item.percent >= 50 && item.percent < 90 },
      { label: "Low", color: "#9adf68", test: (item) => item.percent > 0 && item.percent < 50 },
      { label: "Very Low", color: "#d4f0b5", test: (item) => item.percent === 0 }
    ];
    return categories.map((category) => {
      const matches = projectLoads.filter(category.test);
      const hours = matches.reduce((total, item) => total + item.load * 8, 0);
      const progress = matches.length ? Math.round(matches.reduce((total, item) => total + item.percent, 0) / matches.length) : 0;
      return {
        ...category,
        count: matches.length,
        hours,
        progress
      };
    });
  }

  function greenConicGradient(items) {
    const total = items.reduce((sum, item) => sum + item.count, 0);
    if (!total) return "conic-gradient(#e6f5d6 0 100%)";
    let cursor = 0;
    const stops = items.map((item) => {
      const start = cursor;
      cursor += (item.count / total) * 100;
      return item.color + " " + start.toFixed(2) + "% " + cursor.toFixed(2) + "%";
    });
    return "conic-gradient(" + stops.join(", ") + ")";
  }

  function departmentTreeMap(departmentCounts, rows) {
    const departmentHours = departmentCounts.map((department, index) => {
      const departmentRows = rows.filter((row) => row.member.department === department.label && row.status === "Assigned");
      const hours = departmentRows.reduce((total, row) => total + allocatedHoursForRow(row), 0);
      return {
        ...department,
        hours,
        average: departmentRows.length ? hours / departmentRows.length : 0,
        color: ["#2f7d00", "#53b000", "#7fd53b", "#b4e67a", "#d9f2b8"][index % 5]
      };
    });
    const maxHours = Math.max(...departmentHours.map((item) => item.hours), 1);
    return `
      <div class="bi-treemap">
        ${departmentHours.map((item) => `
          <button type="button" data-dashboard-detail="department" data-detail-key="${escapeHtml(item.label)}" style="--share:${Math.max(22, Math.round((item.hours / maxHours) * 100))}%;--tree-color:${escapeHtml(item.color)}">
            <span>${escapeHtml(item.label)}</span>
            <strong>${escapeHtml(item.average ? item.average.toFixed(2) : "0.00")}</strong>
            <small>${escapeHtml(compactNumber(Math.round(item.hours)) + " hrs")}</small>
          </button>
        `).join("")}
      </div>
    `;
  }

  function utilizationProgressBars(items) {
    return `
      <div class="bi-horizontal-bars">
        ${items.map((item) => `
          <button type="button" data-dashboard-detail="kpi" data-detail-key="projectCoverage" style="--bar:${escapeHtml(item.progress)}%">
            <span>${escapeHtml(item.label)}</span>
            <i aria-hidden="true"></i>
            <strong>${escapeHtml(item.progress + "%")}</strong>
          </button>
        `).join("")}
      </div>
    `;
  }

  function allocatedHoursBars(items) {
    const maxHours = Math.max(...items.map((item) => item.hours), 1);
    return `
      <div class="bi-vertical-bars">
        ${items.map((item) => `
          <button type="button" data-dashboard-detail="kpi" data-detail-key="projectCoverage" style="--bar:${Math.max(4, Math.round((item.hours / maxHours) * 100))}%">
            <strong>${escapeHtml(compactNumber(item.hours))}</strong>
            <i aria-hidden="true"></i>
            <span>${escapeHtml(item.label)}</span>
          </button>
        `).join("")}
      </div>
    `;
  }

  function projectAllocationBars(projectLoads) {
    const maxLoad = Math.max(...projectLoads.map((item) => item.load), 1);
    return `
      <div class="bi-project-bars">
        ${projectLoads.slice().sort((a, b) => b.load - a.load).slice(0, 7).map((item) => `
          <button type="button" data-dashboard-detail="project" data-detail-key="${escapeHtml(item.project.id)}" style="--bar:${Math.round((item.load / maxLoad) * 100)}%">
            <span>${escapeHtml(item.project.name)}</span>
            <i aria-hidden="true"></i>
            <strong>${escapeHtml(item.load + "/" + (item.capacity || "-"))}</strong>
          </button>
        `).join("")}
      </div>
    `;
  }

  function allocatedHoursForRow(row) {
    if (row.status !== "Assigned") return 0;
    const from = parseTimeToMinutes(row.siteFrom);
    const to = parseTimeToMinutes(row.siteTo);
    if (from !== null && to !== null) {
      const diff = to >= from ? to - from : (24 * 60 - from) + to;
      return Math.max(1, diff / 60);
    }
    return row.shift === "Night" ? 10 : 8;
  }

  function parseTimeToMinutes(value) {
    const match = String(value || "").match(/^(\d{1,2}):(\d{2})/);
    if (!match) return null;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
    return hours * 60 + minutes;
  }

  function compactNumber(value) {
    const number = Number(value || 0);
    if (Math.abs(number) >= 1000000) return (number / 1000000).toFixed(2).replace(/\.00$/, "") + "M";
    if (Math.abs(number) >= 1000) return (number / 1000).toFixed(2).replace(/\.00$/, "") + "K";
    return String(Math.round(number));
  }

  function dashboardInsight(label, value, hint, detailType, detailKey) {
    return `
      <button class="ops-insight-card" type="button" data-dashboard-detail="${escapeHtml(detailType)}" data-detail-key="${escapeHtml(detailKey)}">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
        <small>${escapeHtml(hint)}</small>
      </button>
    `;
  }

  function opsMiniMetric(label, value, hint, detailKey) {
    const detailType = detailKey === "requests" ? "requests" : "kpi";
    return `
      <button class="ops-mini-metric" type="button" data-dashboard-detail="${escapeHtml(detailType)}" data-detail-key="${escapeHtml(detailKey)}">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
        <small>${escapeHtml(hint)}</small>
      </button>
    `;
  }

  function opsFlowMetric(label, value, hint) {
    return `
      <article class="ops-flow-step">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
        <small>${escapeHtml(hint)}</small>
      </article>
    `;
  }

  function vehicleDashboardPreview(vehicleGroups) {
    if (!vehicleGroups.length) return '<p class="ops-empty-note">No company vehicle assigned under the current filters.</p>';
    return `
      <div class="ops-vehicle-grid">
        ${vehicleGroups.slice(0, 5).map((item) => `
          <button class="ops-vehicle-card" type="button" data-dashboard-detail="vehicle" data-detail-key="${escapeHtml(item.vehicle)}">
            <span>${escapeHtml(item.vehicle)}</span>
            <strong>${escapeHtml(item.rows.length + " people")}</strong>
            <small>${escapeHtml(item.sites.size + " sites | " + item.projects.size + " projects")}</small>
          </button>
        `).join("")}
      </div>
      ${vehicleGroups.length > 5 ? `<button class="ops-vehicle-more" type="button" data-dashboard-detail="kpi" data-detail-key="vehicles">View ${vehicleGroups.length - 5} more vehicles</button>` : ""}
    `;
  }

  function statusBar(label, count, total, tone) {
    const percent = total ? Math.round((count / total) * 100) : 0;
    const key = label === "Multi Project" ? "Multi Project" : label;
    return `
      <button class="ops-bar" type="button" data-tone="${escapeHtml(tone)}" data-dashboard-detail="status" data-detail-key="${escapeHtml(key)}" style="--value:${percent}%">
        <div>
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(count)}</strong>
        </div>
        <i aria-hidden="true"></i>
      </button>
    `;
  }

  function donutChart(items, total, centerLabel) {
    const gradient = conicGradient(items);
    return `
      <button class="ops-donut" type="button" data-dashboard-detail="kpi" data-detail-key="totalResources" style="--chart:${escapeHtml(gradient)}">
        <span>${escapeHtml(total)}</span>
        <small>${escapeHtml(centerLabel)}</small>
      </button>
    `;
  }

  function conicGradient(items) {
    const colors = ["#19d3ff", "#a78bfa", "#49e38a", "#ff9f5a", "#f472b6", "#fde047"];
    const total = items.reduce((sum, item) => sum + item.count, 0);
    if (!total) return "conic-gradient(#26324f 0 100%)";
    let cursor = 0;
    const stops = items.map((item, index) => {
      const start = cursor;
      cursor += (item.count / total) * 100;
      return colors[index % colors.length] + " " + start.toFixed(2) + "% " + cursor.toFixed(2) + "%";
    });
    return "conic-gradient(" + stops.join(", ") + ")";
  }

  function legendItem(label, count, index) {
    return `
      <button type="button" data-dashboard-detail="department" data-detail-key="${escapeHtml(label)}" style="--legend-color:${escapeHtml(["#19d3ff", "#a78bfa", "#49e38a", "#ff9f5a", "#f472b6"][index % 5])}">
        ${escapeHtml(label)} <strong>${escapeHtml(count)}</strong>
      </button>
    `;
  }

  function projectMapNodes(projectLoads) {
    const coordinates = [
      [17, 68],
      [27, 47],
      [50, 73],
      [56, 43],
      [77, 65],
      [42, 26],
      [81, 31]
    ];
    const visibleProjects = projectLoads
      .filter((item) => item.load > 0)
      .sort((a, b) => b.load - a.load)
      .slice(0, coordinates.length);
    if (!visibleProjects.length) {
      return '<div class="ops-map-empty">No active assignments for the selected date</div>';
    }
    return visibleProjects.map((item, index) => {
      const [x, y] = coordinates[index];
      return `
        <button class="ops-map-node" type="button" data-dashboard-detail="project" data-detail-key="${escapeHtml(item.project.id)}" data-risk="${escapeHtml(item.riskClass)}" style="--x:${x}%;--y:${y}%">
          <span>${escapeHtml(item.project.name)}</span>
          <strong>${escapeHtml(item.load)}</strong>
        </button>
      `;
    }).join("");
  }

  function capacityLineChart(projectLoads) {
    const sample = projectLoads.length ? projectLoads.slice(0, 7) : [{ percent: 0, project: { name: "No Project" } }];
    const points = sample.map((item, index) => {
      const x = sample.length === 1 ? 8 : 8 + (index * (84 / (sample.length - 1)));
      const y = 72 - Math.min(item.percent, 120) * 0.45;
      return x.toFixed(1) + "," + Math.max(14, y).toFixed(1);
    }).join(" ");
    return `
      <svg class="ops-line-chart" viewBox="0 0 100 80" role="img" aria-label="Project capacity line chart">
        <path d="M8 68 H94 M8 44 H94 M8 20 H94" />
        <polyline points="${escapeHtml(points)}" />
        ${sample.map((item, index) => {
          const [x, y] = points.split(" ")[index].split(",");
          return `<circle cx="${escapeHtml(x)}" cy="${escapeHtml(y)}" r="2.8"><title>${escapeHtml(item.project.name + " " + item.percent + "%")}</title></circle>`;
        }).join("")}
      </svg>
    `;
  }

  function riskItem(item) {
    return `
      <button class="risk-item" type="button" data-dashboard-detail="project" data-detail-key="${escapeHtml(item.project.id)}" data-risk="${escapeHtml(item.riskClass)}">
        <span>${escapeHtml(item.project.name)}</span>
        <strong>${escapeHtml(item.load + "/" + (item.capacity || "-"))}</strong>
        <small>${escapeHtml(item.risk)}</small>
      </button>
    `;
  }

  function shiftPill(item, total, index) {
    const percent = total ? Math.round((item.count / total) * 100) : 0;
    const tones = ["cyan", "violet", "green", "amber"];
    return `
      <button class="shift-pill" type="button" data-dashboard-detail="shift" data-detail-key="${escapeHtml(item.label)}" data-tone="${escapeHtml(tones[index % tones.length])}" style="--value:${percent}%">
        <span>${escapeHtml(item.label)}</span>
        <strong>${escapeHtml(item.count)}</strong>
        <small>${percent}%</small>
      </button>
    `;
  }

  function handleDashboardDetailClick(event) {
    const target = event.target.closest("[data-dashboard-detail]");
    if (!target) return;
    event.preventDefault();
    openDashboardDetail(target.dataset.dashboardDetail, target.dataset.detailKey);
  }

  function openDashboardDetail(type, key) {
    const rows = state.members.map((member) => createMemberView(member, ui.activeDate)).filter(matchesFilters);
    const detail = dashboardDetailContent(type, key, rows);
    els.dashboardDetailTitle.textContent = detail.title;
    els.dashboardDetailBody.innerHTML = detail.body;
    ui.dashboardDetailAction = detail.action || null;
    els.dashboardDetailActionBtn.hidden = !detail.action;
    if (detail.action) els.dashboardDetailActionBtn.textContent = detail.action.label;
    if (typeof els.dashboardDetailDialog.showModal === "function") {
      els.dashboardDetailDialog.showModal();
    } else {
      els.dashboardDetailDialog.setAttribute("open", "open");
    }
  }

  function closeDashboardDetailDialog() {
    if (typeof els.dashboardDetailDialog.close === "function") {
      els.dashboardDetailDialog.close();
    } else {
      els.dashboardDetailDialog.removeAttribute("open");
    }
  }

  function runDashboardDetailAction() {
    const action = ui.dashboardDetailAction;
    if (!action) return;
    if (action.department !== undefined) filters.department = action.department;
    if (action.status !== undefined) filters.status = action.status;
    if (action.project !== undefined) filters.project = action.project;
    if (action.query !== undefined) {
      filters.query = action.query;
      els.memberSearch.value = action.query;
    }
    closeDashboardDetailDialog();
    if (action.view) setView(action.view);
    render();
  }

  function dashboardDetailContent(type, key, rows) {
    if (type === "project") return projectDashboardDetail(key, rows);
    if (type === "vehicle") return vehicleDashboardDetail(key, rows);
    if (type === "status") return statusDashboardDetail(key, rows);
    if (type === "department") return departmentDashboardDetail(key, rows);
    if (type === "shift") return shiftDashboardDetail(key, rows);
    if (type === "requests") return requestDashboardDetail();
    if (type === "gatePass") return gatePassDashboardDetail();
    if (type === "schedule") return scheduleDashboardDetail(rows);
    return kpiDashboardDetail(key, rows);
  }

  function projectDashboardDetail(projectId, rows) {
    const project = findProject(projectId);
    if (!project) return emptyDashboardDetail("Project Details", "Project not found.");
    const projectRows = rows.filter((row) => row.projects.some((item) => item.id === projectId));
    const capacity = project.capacity || 0;
    const risk = capacity && projectRows.length > capacity ? "Over Capacity" : projectRows.length ? "Covered" : "No Coverage";
    return {
      title: project.name + " Details",
      body: detailSummary([
        ["Assigned", projectRows.length],
        ["Capacity", capacity || "-"],
        ["Risk", risk],
        ["Location", project.location || "-"]
      ]) + `
        <div class="detail-section">
          <h4>Project Scope</h4>
          <p>${escapeHtml(project.target || "-")}</p>
        </div>
        ${detailResourceList(projectRows, "Assigned Resources")}
      `,
      action: { label: "Open Project Planner", view: "projectPlanner", project: projectId, status: "all" }
    };
  }

  function statusDashboardDetail(status, rows) {
    const detailRows = status === "Multi Project" ? rows.filter((row) => row.projects.length > 1) : rows.filter((row) => row.status === status);
    return {
      title: status + " Resources",
      body: detailSummary([
        ["Resources", detailRows.length],
        ["Date", formatDate(ui.activeDate)],
        ["Project Filter", filters.project === "all" ? "All Projects" : findProject(filters.project)?.name || "-"],
        ["Department Filter", filters.department === "all" ? "All Departments" : filters.department]
      ]) + detailResourceList(detailRows, status + " Detail"),
      action: { label: "Open Today Board", view: "overview", status: status === "Multi Project" ? "all" : status }
    };
  }

  function departmentDashboardDetail(department, rows) {
    const detailRows = rows.filter((row) => row.member.department === department);
    const assigned = detailRows.filter((row) => row.status === "Assigned").length;
    return {
      title: department + " Department",
      body: detailSummary([
        ["Total", detailRows.length],
        ["Assigned", assigned],
        ["Available", detailRows.filter((row) => row.status === "Available").length],
        ["On Leave", detailRows.filter((row) => row.status === "Leave").length]
      ]) + detailResourceList(detailRows, "Department Resources"),
      action: { label: "Open Today Board", view: "overview", department }
    };
  }

  function shiftDashboardDetail(shift, rows) {
    const detailRows = rows.filter((row) => row.status === "Assigned" && row.shift === shift);
    return {
      title: shift + " Shift",
      body: detailSummary([
        ["Assigned", detailRows.length],
        ["Date", formatDate(ui.activeDate)],
        ["Vehicles", new Set(detailRows.map((row) => row.vehicleNumber || row.member.vehicle).filter(Boolean)).size],
        ["Projects", new Set(detailRows.flatMap((row) => row.projects.map((project) => project.id))).size]
      ]) + detailResourceList(detailRows, shift + " Shift Resources"),
      action: { label: "Open Project Planner", view: "projectPlanner", status: "Assigned" }
    };
  }

  function vehicleDashboardDetail(vehicleNumber, rows) {
    const assigned = rows.filter((row) => row.status === "Assigned");
    const vehicleRows = assigned.filter((row) => dashboardVehicleNumber(row) === vehicleNumber);
    if (!vehicleRows.length) return emptyDashboardDetail("Vehicle Details", "No assignment found for this vehicle under the current filters.");
    const sites = new Set(vehicleRows.flatMap((row) => row.projects.map((project) => row.siteLocation || project.location || project.name)).filter(Boolean));
    const projects = new Set(vehicleRows.flatMap((row) => row.projects.map((project) => project.name)).filter(Boolean));
    const shifts = new Set(vehicleRows.map((row) => row.shift).filter(Boolean));
    return {
      title: vehicleNumber + " Travel Summary",
      body: detailSummary([
        ["Travelers", vehicleRows.length],
        ["Sites", sites.size],
        ["Projects", projects.size],
        ["Shift", Array.from(shifts).join(", ") || "-"]
      ]) + `
        <div class="detail-section">
          <h4>Sites Covered</h4>
          <div class="vehicle-site-strip">
            ${Array.from(sites).map((site) => `<span>${escapeHtml(site)}</span>`).join("")}
          </div>
        </div>
        ${detailResourceList(vehicleRows, "People Traveling In " + vehicleNumber)}
      `,
      action: { label: "Open Today Board", view: "overview", status: "Assigned", query: vehicleNumber.toLowerCase() }
    };
  }

  function requestDashboardDetail() {
    const rows = visibleResourceRequests();
    return {
      title: "Coordinator Queue",
      body: detailSummary([
        ["Open Requests", rows.length],
        ["Date", formatDate(ui.activeDate)],
        ["Requester View", canUsePermission("schedule") || canUsePermission("admin") ? "All Requests" : "My Requests"],
        ["Status", rows.length ? "Action Required" : "Clear"]
      ]) + detailRequestList(rows),
      action: { label: "Open Resource Requests", view: "resourceRequests" }
    };
  }

  function gatePassDashboardDetail() {
    const rows = gatePassRows();
    const dueRows = rows.filter(({ health }) => health.tone === "due" || health.tone === "expired");
    const summary = gatePassSummary(rows);
    return {
      title: "Entry Permit Renewal Status",
      body: detailSummary([
        ["Total Entry Permits", summary.total],
        ["Renewal Due", summary.due],
        ["Expired", summary.expired],
        ["In Review", summary.inReview]
      ]) + detailGatePassList(dueRows.length ? dueRows : rows.slice(0, 12), dueRows.length ? "Renewal Action List" : "Entry Permit Preview"),
      action: { label: "Open Entry Permit", view: "gatePass" }
    };
  }

  function scheduleDashboardDetail(rows) {
    const publishedAt = state.published[ui.activeDate];
    const assigned = rows.filter((row) => row.status === "Assigned");
    return {
      title: "Schedule Status",
      body: detailSummary([
        ["Status", publishedAt ? "Ready" : "Draft"],
        ["Assigned", assigned.length],
        ["Date", formatDate(ui.activeDate)],
        ["Published", publishedAt ? formatDateTime(publishedAt) : "-"]
      ]) + detailResourceList(assigned, "Published Assignment Preview"),
      action: { label: "Open Project Planner", view: "projectPlanner", status: "Assigned" }
    };
  }

  function kpiDashboardDetail(key, rows) {
    const assigned = rows.filter((row) => row.status === "Assigned");
    if (key === "activeProjects") {
      const projects = state.projects
        .map((project) => ({ project, load: projectLoad(project.id, rows) }))
        .filter((item) => item.load > 0);
      return {
        title: "Active Projects",
        body: detailSummary([["Active Projects", projects.length], ["Assignments", assigned.length], ["Date", formatDate(ui.activeDate)], ["Filter", filters.project === "all" ? "All" : "Selected Project"]]) + detailProjectList(projects),
        action: { label: "Open Project Planner", view: "projectPlanner", status: "Assigned" }
      };
    }
    if (key === "projectCoverage") {
      const projectLoads = state.projects.map((project) => ({ project, load: projectLoad(project.id, rows) }));
      const covered = projectLoads.filter((item) => item.load > 0);
      const uncovered = projectLoads.filter((item) => item.load === 0);
      return {
        title: "Project Coverage",
        body: detailSummary([["Covered", covered.length], ["No Coverage", uncovered.length], ["Coverage", projectLoads.length ? Math.round((covered.length / projectLoads.length) * 100) + "%" : "0%"], ["Date", formatDate(ui.activeDate)]]) + detailProjectList(projectLoads),
        action: { label: "Open Project Planner", view: "projectPlanner", status: "all" }
      };
    }
    if (key === "tomorrowPlan") {
      const tomorrowDate = nextDateValue(ui.activeDate);
      const tomorrowRows = state.members.map((member) => createMemberView(member, tomorrowDate)).filter((row) => row.status === "Assigned");
      return {
        title: "Tomorrow Pre-Plan",
        body: detailSummary([["Assigned", tomorrowRows.length], ["Date", formatDate(tomorrowDate)], ["Vehicles", new Set(tomorrowRows.map(dashboardVehicleNumber).filter(Boolean)).size], ["Projects", new Set(tomorrowRows.flatMap((row) => row.projects.map((project) => project.id))).size]]) + detailResourceList(tomorrowRows, "Tomorrow Assignments"),
        action: { label: "Open Project Planner", view: "projectPlanner", status: "Assigned" }
      };
    }
    if (key === "vehicles") {
      const vehicleGroups = vehicleSummaryRows(assigned);
      const vehicleRows = vehicleGroups.flatMap((item) => item.rows);
      return {
        title: "Vehicle Summary",
        body: detailSummary([["Vehicles", vehicleGroups.length], ["Assigned Travelers", vehicleRows.length], ["Sites", new Set(vehicleGroups.flatMap((item) => Array.from(item.sites))).size], ["Date", formatDate(ui.activeDate)]]) + detailVehicleSummary(vehicleGroups),
        action: { label: "Open Today Board", view: "overview", status: "Assigned" }
      };
    }
    if (key === "roles") {
      return {
        title: "Engineer / Technician Mix",
        body: detailSummary([["Engineers", rows.filter((row) => isEngineer(row.member)).length], ["Technicians", rows.filter((row) => isTechnician(row.member)).length], ["Managers", rows.filter((row) => isManager(row.member)).length], ["Total", rows.length]]) + detailResourceList(rows, "Resource Mix"),
        action: { label: "Open Resources", view: "resources" }
      };
    }
    if (key === "uncoveredProjects") {
      const projects = state.projects
        .map((project) => ({ project, load: projectLoad(project.id, rows) }))
        .filter((item) => item.load === 0);
      return {
        title: "Projects With No Coverage",
        body: detailSummary([["No Coverage", projects.length], ["Date", formatDate(ui.activeDate)], ["Filtered Resources", rows.length], ["Action", "Review Plan"]]) + detailProjectList(projects),
        action: { label: "Open Project Planner", view: "projectPlanner", status: "all" }
      };
    }
    return {
      title: "Total Resources",
      body: detailSummary([["Resources", rows.length], ["Assigned", rows.filter((row) => row.status === "Assigned").length], ["Available", rows.filter((row) => row.status === "Available").length], ["On Leave", rows.filter((row) => row.status === "Leave").length]]) + detailResourceList(rows, "Resource Detail"),
      action: { label: "Open Today Board", view: "overview", status: "all" }
    };
  }

  function emptyDashboardDetail(title, message) {
    return {
      title,
      body: '<p class="muted-text">' + escapeHtml(message) + '</p>',
      action: null
    };
  }

  function detailSummary(items) {
    return `
      <div class="detail-summary-grid">
        ${items.map(([label, value]) => `
          <article>
            <span>${escapeHtml(label)}</span>
            <strong>${escapeHtml(value)}</strong>
          </article>
        `).join("")}
      </div>
    `;
  }

  function detailResourceList(rows, title) {
    const visibleRows = rows.slice(0, 18);
    return `
      <div class="detail-section">
        <h4>${escapeHtml(title)}</h4>
        <div class="detail-table">
          <div class="detail-table-row detail-table-head">
            <span>Name</span><span>Role</span><span>Status</span><span>Project</span><span>Shift / Time</span><span>Vehicle</span>
          </div>
          ${visibleRows.length ? visibleRows.map((row) => `
            <div class="detail-table-row">
              <span>${escapeHtml(row.member.name)}</span>
              <span>${escapeHtml(row.member.role)}</span>
              <span>${escapeHtml(row.status)}</span>
              <span>${escapeHtml(row.projects.map((project) => project.name).join(", ") || "-")}</span>
              <span>${escapeHtml([row.shift, [row.siteFrom, row.siteTo].filter(Boolean).join(" - ")].filter(Boolean).join(" | ") || "-")}</span>
              <span>${escapeHtml(row.vehicleNumber || row.member.vehicle || "-")}</span>
            </div>
          `).join("") : '<p class="muted-text">No matching resources for the current filters.</p>'}
        </div>
        ${rows.length > visibleRows.length ? `<p class="muted-text">Showing ${visibleRows.length} of ${rows.length} matching rows.</p>` : ""}
      </div>
    `;
  }

  function detailGatePassList(rows, title) {
    return `
      <div class="detail-section">
        <h4>${escapeHtml(title)}</h4>
        <div class="detail-table">
          <div class="detail-table-row detail-table-head">
            <span>Resource</span><span>Entity</span><span>Entry Permit</span><span>Status</span><span>Expiry</span><span>Renewal</span>
          </div>
          ${rows.length ? rows.map(({ record, health }) => `
            <div class="detail-table-row">
              <span>${escapeHtml(record.fullName || "-")}</span>
              <span>${escapeHtml(record.entity)}</span>
              <span>${escapeHtml(record.gatePassNumber || "-")}</span>
              <span>${escapeHtml(record.status)}</span>
              <span>${escapeHtml(formatShortDate(record.expiryDate))}</span>
              <span>${escapeHtml(health.label)}</span>
            </div>
          `).join("") : '<p class="muted-text">No entry permit records available.</p>'}
        </div>
      </div>
    `;
  }

  function detailVehicleSummary(vehicleGroups) {
    return `
      <div class="detail-section">
        <h4>Vehicle Summary</h4>
        <div class="vehicle-summary-grid">
          ${vehicleGroups.length ? vehicleGroups.map((item) => `
            <button class="vehicle-summary-card" type="button" data-dashboard-detail="vehicle" data-detail-key="${escapeHtml(item.vehicle)}">
              <span>${escapeHtml(item.vehicle)}</span>
              <strong>${escapeHtml(item.rows.length + " travelers")}</strong>
              <small>${escapeHtml(item.projects.size + " projects | " + item.sites.size + " sites")}</small>
              <em>${escapeHtml(Array.from(item.projects).slice(0, 3).join(", ") || "-")}</em>
            </button>
          `).join("") : '<p class="muted-text">No company vehicles found under the current filters.</p>'}
        </div>
      </div>
    `;
  }

  function detailProjectList(projects) {
    return `
      <div class="detail-section">
        <h4>Project Detail</h4>
        <div class="detail-table project-detail-table">
          <div class="detail-table-row detail-table-head">
            <span>Project</span><span>Department</span><span>Load</span><span>Capacity</span><span>Location</span><span>Scope</span>
          </div>
          ${projects.length ? projects.map(({ project, load }) => `
            <div class="detail-table-row">
              <span>${escapeHtml(project.name)}</span>
              <span>${escapeHtml(project.department)}</span>
              <span>${escapeHtml(load)}</span>
              <span>${escapeHtml(project.capacity || "-")}</span>
              <span>${escapeHtml(project.location || "-")}</span>
              <span>${escapeHtml(project.target || "-")}</span>
            </div>
          `).join("") : '<p class="muted-text">No matching projects for the current filters.</p>'}
        </div>
      </div>
    `;
  }

  function detailRequestList(rows) {
    return `
      <div class="detail-section">
        <h4>Resource Requests</h4>
        <div class="detail-table request-detail-table">
          <div class="detail-table-row detail-table-head">
            <span>Date / Time</span><span>Project</span><span>Activity</span><span>Resources</span><span>Client</span><span>Status</span>
          </div>
          ${rows.length ? rows.slice(0, 12).map((request) => `
            <div class="detail-table-row">
              <span>${escapeHtml(request.date + " " + request.time)}</span>
              <span>${escapeHtml(request.projectName)}</span>
              <span>${escapeHtml(request.activity)}</span>
              <span>${escapeHtml(request.technicians + " tech, " + request.engineers + " eng")}</span>
              <span>${escapeHtml(request.clientName)}</span>
              <span>${escapeHtml(request.status)}</span>
            </div>
          `).join("") : '<p class="muted-text">No open resource requests.</p>'}
        </div>
      </div>
    `;
  }

  function projectLoad(projectId, rows) {
    return rows.filter((row) => row.projects.some((project) => project.id === projectId)).length;
  }

  function rowWorkFocus(row, emptyText) {
    if (row.notes.length) return row.notes.join(" | ");
    if (row.projects.length) return row.projects.map((project) => project.target).join(" | ");
    return emptyText;
  }

  function attendanceCode(row) {
    if (row.status === "Assigned") return { code: "P", label: "Present", tone: "present" };
    if (row.status === "Leave") {
      const text = [
        row.workType,
        row.notes.join(" "),
        row.assignments.map((assignment) => [assignment.workType, assignment.notes].filter(Boolean).join(" ")).join(" ")
      ].join(" ").toLowerCase();
      if (/\bsl\b|sick/.test(text)) return { code: "SL", label: "Sick Leave", tone: "sick" };
      if (/\bal\b|annual/.test(text)) return { code: "AL", label: "Annual Leave", tone: "annual" };
      return { code: "AB", label: "Absent", tone: "absent" };
    }
    return { code: "-", label: "Available", tone: "available" };
  }

  function attendanceSheetDates() {
    return datesForReportMonth(monthValueForDate(ui.activeDate));
  }

  function isWeekendDate(value) {
    const date = new Date(value + "T00:00:00");
    const day = date.getDay();
    return day === 0 || day === 6;
  }

  function attendanceMatrixStatus(row) {
    const attendance = attendanceCode(row);
    if (attendance.code !== "-") return attendance;
    if (isWeekendDate(row.date)) return { code: "H", label: "Holiday / Weekend", tone: "holiday" };
    return { code: "AV", label: "Available", tone: "available" };
  }

  function attendanceDayRemarks(row, status) {
    if (row.projects.length) {
      return row.projects.map((project) => {
        const site = row.siteLocation || project.location || "";
        return [project.name, site].filter(Boolean).join(" - ");
      }).join("; ");
    }
    if (status.code === "H") return "Weekend";
    if (status.code === "AV") return "";
    return rowWorkFocus(row, status.label);
  }

  function attendanceMonthRemarks(days) {
    const remarks = days
      .filter((day) => day.remarks && day.code !== "H" && day.code !== "AV")
      .map((day) => dayMonthNumeric(day.date) + " " + day.remarks);
    const uniqueRemarks = Array.from(new Set(remarks));
    if (!uniqueRemarks.length) return "-";
    return uniqueRemarks.slice(0, 4).join(" | ") + (uniqueRemarks.length > 4 ? " | +" + (uniqueRemarks.length - 4) + " more" : "");
  }

  function memberStaffCode(member, index) {
    return member.staffId || ("NX" + String(index + 1).padStart(3, "0"));
  }

  function attendanceMatrixRows(dates, employeeId = "all", allowedMemberIds = null) {
    return sortedMembers()
      .filter((member) => employeeId === "all" || member.id === employeeId)
      .filter((member) => !allowedMemberIds || allowedMemberIds.has(member.id))
      .map((member, index) => {
        const days = dates.map((date) => {
          const row = createMemberView(member, date);
          const status = attendanceMatrixStatus(row);
          return {
            date,
            code: status.code,
            label: status.label,
            tone: status.tone,
            remarks: attendanceDayRemarks(row, status)
          };
        });
        const totals = ATTENDANCE_TOTAL_COLUMNS.reduce((summary, item) => {
          summary[item.code] = 0;
          return summary;
        }, {});
        days.forEach((day) => {
          if (totals[day.code] !== undefined) totals[day.code] += 1;
        });
        return {
          index,
          member,
          staffCode: memberStaffCode(member, index),
          days,
          totals,
          total: days.length,
          remarks: attendanceMonthRemarks(days)
        };
      });
  }

  function attendancePeriodTitle(dates) {
    if (!dates.length) return "Selected Period";
    const first = new Date(dates[0] + "T00:00:00");
    const last = new Date(dates[dates.length - 1] + "T00:00:00");
    if (first.getFullYear() === last.getFullYear() && first.getMonth() === last.getMonth()) {
      return first.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    }
    return formatShortDate(dates[0]) + " to " + formatShortDate(dates[dates.length - 1]);
  }

  function weekdayShort(value) {
    return new Date(value + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" });
  }

  function dayMonthNumeric(value) {
    const date = new Date(value + "T00:00:00");
    return date.getDate() + "/" + (date.getMonth() + 1);
  }

  function attendanceToneClass(code) {
    if (code === "P") return "present";
    if (code === "H") return "holiday";
    if (code === "AB") return "absent";
    if (code === "AL") return "annual";
    if (code === "SL") return "sick";
    return "available";
  }

  function attendanceMatrixHeadHtml(dates) {
    const totalCols = 3 + dates.length + 1 + ATTENDANCE_TOTAL_COLUMNS.length + 1;
    return `
      <tr>
        <th class="attendance-sheet-title" colspan="${totalCols}">Employee Attendance - ${escapeHtml(attendancePeriodTitle(dates))}</th>
      </tr>
      <tr>
        <th rowspan="2" class="attendance-fixed-col">Sl.No</th>
        <th rowspan="2" class="attendance-fixed-col">Emp ID</th>
        <th rowspan="2" class="attendance-detail-col">Emp Detail</th>
        ${dates.map((date) => `<th class="attendance-day-col">${escapeHtml(weekdayShort(date))}</th>`).join("")}
        <th rowspan="2" class="attendance-remarks-col">Remarks</th>
        <th colspan="${ATTENDANCE_TOTAL_COLUMNS.length + 1}" class="attendance-calculation-head">Calculation</th>
      </tr>
      <tr>
        ${dates.map((date) => `<th class="attendance-date-col">${escapeHtml(dayMonthNumeric(date))}</th>`).join("")}
        ${ATTENDANCE_TOTAL_COLUMNS.map((item) => `<th class="attendance-total-head" title="${escapeHtml(item.title)}">${escapeHtml(item.label)}</th>`).join("")}
        <th class="attendance-total-head">Total</th>
      </tr>
    `;
  }

  function attendanceMatrixBodyHtml(matrixRows, dates) {
    if (!matrixRows.length) {
      const totalCols = 3 + dates.length + 1 + ATTENDANCE_TOTAL_COLUMNS.length + 1;
      return `<tr><td colspan="${totalCols}" class="muted-text">No attendance rows match the current filters.</td></tr>`;
    }
    return matrixRows.map((row, rowIndex) => `
      <tr>
        <td class="attendance-center">${rowIndex + 1}</td>
        <td class="attendance-center">${escapeHtml(row.staffCode)}</td>
        <td class="attendance-employee-cell">
          <strong>${escapeHtml(row.member.name)}</strong>
          <span>${escapeHtml([row.member.designation || row.member.role, row.member.department].filter(Boolean).join(" | "))}</span>
        </td>
        ${row.days.map((day) => `
          <td class="attendance-sheet-code attendance-code-${escapeHtml(attendanceToneClass(day.code))}" title="${escapeHtml(day.label + (day.remarks ? " | " + day.remarks : ""))}">
            ${escapeHtml(day.code)}
          </td>
        `).join("")}
        <td class="attendance-remarks-cell">${escapeHtml(row.remarks)}</td>
        ${ATTENDANCE_TOTAL_COLUMNS.map((item) => `<td class="attendance-total-cell">${escapeHtml(String(row.totals[item.code] || 0))}</td>`).join("")}
        <td class="attendance-total-cell strong">${escapeHtml(String(row.total))}</td>
      </tr>
    `).join("");
  }

  function renderAttendance(rows) {
    if (!els.attendanceBody) return;
    const visibleRows = rows.filter(matchesFilters);
    const counts = visibleRows.reduce((summary, row) => {
      const code = attendanceCode(row).code;
      summary[code] = (summary[code] || 0) + 1;
      return summary;
    }, {});
    els.attendanceCount.textContent = visibleRows.length + (visibleRows.length === 1 ? " resource" : " resources");
    els.attendanceSummary.innerHTML = [
      attendanceSummaryCard("Present", "P", counts.P || 0),
      attendanceSummaryCard("Absent", "AB", counts.AB || 0),
      attendanceSummaryCard("Annual Leave", "AL", counts.AL || 0),
      attendanceSummaryCard("Sick Leave", "SL", counts.SL || 0),
      attendanceSummaryCard("Available", "-", counts["-"] || 0)
    ].join("");

    if (!visibleRows.length) {
      els.attendanceBody.innerHTML = '<tr><td colspan="7" class="muted-text">No attendance rows match the current filters.</td></tr>';
      return;
    }

    els.attendanceBody.innerHTML = visibleRows.map((row) => {
      const attendance = attendanceCode(row);
      const projectSite = row.projects.length
        ? row.projects.map((project) => project.name + " / " + (row.siteLocation || project.location || "-")).join(", ")
        : row.status === "Leave" ? attendance.label : "Available for assignment";
      return `
        <tr>
          <td><span class="attendance-code ${escapeHtml(attendance.tone)}">${escapeHtml(attendance.code)}</span></td>
          <td class="name-cell">${escapeHtml(row.member.name)}<br><span class="muted-text">${escapeHtml(row.member.role)}</span></td>
          <td>${escapeHtml(row.member.department)}</td>
          <td>${escapeHtml(projectSite)}</td>
          <td>${escapeHtml(row.shift || "-")}</td>
          <td>${escapeHtml(row.vehicleNumber || row.member.vehicle || "-")}</td>
          <td>${escapeHtml(rowWorkFocus(row, attendance.label))}</td>
        </tr>
      `;
    }).join("");
  }

  function handleHomeChatSubmit(event) {
    event.preventDefault();
    const question = els.homeChatInput.value.trim();
    if (!question) return;
    appendHomeChatMessage("user", `<p>${escapeHtml(question)}</p>`);
    appendHomeChatMessage("bot", buildHomeChatAnswer(question));
    els.homeChatInput.value = "";
    els.homeChatLog.scrollTop = els.homeChatLog.scrollHeight;
  }

  function appendHomeChatMessage(type, html) {
    const message = document.createElement("div");
    message.className = "chat-message " + type;
    message.innerHTML = `<strong>${type === "user" ? "You" : "Resource Assistant"}</strong>${html}`;
    els.homeChatLog.appendChild(message);
  }

  function buildHomeChatAnswer(question) {
    const match = findResourceForQuestion(question);
    if (!match.member) {
      const suggestions = sortedMembers().slice(0, 5).map((member) => member.name).join(", ");
      return `
        <p>I could not find that resource in the People Directory.</p>
        <p class="chat-muted">Try a full or partial name, staff ID, or email. Example resources: ${escapeHtml(suggestions)}.</p>
      `;
    }
    const row = createMemberView(match.member, ui.activeDate);
    const attendance = attendanceCode(row);
    const projectNames = row.projects.map((project) => project.name).join(", ") || (row.status === "Leave" ? attendance.label : "No active project");
    const siteText = row.projects.length
      ? row.projects.map((project) => [project.name, row.siteLocation || project.location || "-"].join(" / ")).join("; ")
      : row.status === "Leave" ? attendance.label : "Available for assignment";
    const siteTime = [row.siteFrom, row.siteTo].filter(Boolean).join(" - ") || "-";
    const managerName = row.assignments.find((assignment) => assignment.reportingManagerName)?.reportingManagerName || "-";
    const activity = rowWorkFocus(row, attendance.label);
    return `
      <p><strong>${escapeHtml(match.member.name)}</strong> is <strong>${escapeHtml(row.status)}</strong> on ${escapeHtml(formatDate(ui.activeDate))}.</p>
      <dl class="chat-detail-grid">
        <div><dt>Project / Site</dt><dd>${escapeHtml(siteText)}</dd></div>
        <div><dt>Department</dt><dd>${escapeHtml(match.member.department || "-")}</dd></div>
        <div><dt>Designation</dt><dd>${escapeHtml(match.member.designation || match.member.role || "-")}</dd></div>
        <div><dt>Shift</dt><dd>${escapeHtml(row.shift || "-")}</dd></div>
        <div><dt>Site Time</dt><dd>${escapeHtml(siteTime)}</dd></div>
        <div><dt>Vehicle</dt><dd>${escapeHtml(row.vehicleNumber || match.member.vehicle || "-")}</dd></div>
        <div><dt>Reporting Manager</dt><dd>${escapeHtml(managerName)}</dd></div>
        <div><dt>Project Contact</dt><dd>${escapeHtml(row.projectContactName || "-")}</dd></div>
        <div><dt>Client Contact</dt><dd>${escapeHtml(row.clientContact || "-")}</dd></div>
        <div><dt>Activity</dt><dd>${escapeHtml(activity || projectNames)}</dd></div>
      </dl>
    `;
  }

  function findResourceForQuestion(question) {
    const normalizedQuestion = normalizeSearchText(question);
    const terms = normalizedQuestion.split(" ").filter((term) => term.length > 1 && !HOME_CHAT_STOP_WORDS.has(term));
    let best = { member: null, score: 0 };
    sortedMembers().forEach((member) => {
      const searchable = normalizeSearchText([
        member.name,
        member.staffId,
        member.email,
        member.role,
        member.designation
      ].filter(Boolean).join(" "));
      let score = 0;
      terms.forEach((term) => {
        if (searchable === term) score += 10;
        else if (searchable.includes(term)) score += term.length >= 4 ? 6 : 3;
      });
      const nameTokens = normalizeSearchText(member.name).split(" ");
      if (nameTokens.some((token) => terms.includes(token))) score += 8;
      if (score > best.score) best = { member, score };
    });
    return best.score ? best : { member: null, score: 0 };
  }

  function renderGatePasses() {
    if (!els.gatePassDirectory) return;
    const rows = visibleGatePassRows();
    const allRows = gatePassRows();
    const summary = gatePassSummary(allRows);
    els.gatePassCount.textContent = rows.length + (rows.length === 1 ? " entry permit" : " entry permits");
    els.gatePassSummary.innerHTML = [
      gatePassSummaryCard("Total", summary.total, "All entity records"),
      gatePassSummaryCard("Valid", summary.valid, "Approved or renewed"),
      gatePassSummaryCard("Renewal Due", summary.due, "Within 30 days"),
      gatePassSummaryCard("Expired", summary.expired, "Needs immediate action"),
      gatePassSummaryCard("In Review", summary.inReview, "Submitted or pending")
    ].join("");

    if (!rows.length) {
      els.gatePassDirectory.innerHTML = '<p class="muted-text">No entry permit records match the selected filters.</p>';
      return;
    }

    els.gatePassDirectory.innerHTML = `
      <div class="gate-pass-table-head">
        <span>Resource</span><span>Entity</span><span>Entry Permit No.</span><span>Applied</span><span>Issued</span><span>Expires</span><span>Status</span><span>Renewal</span><span>Action</span>
      </div>
      ${rows.map(({ record, member, health }) => `
        <div class="gate-pass-row" data-expiry="${escapeHtml(health.tone)}">
          <span>
            <strong>${escapeHtml(record.fullName || member?.name || "-")}</strong>
            <small>${escapeHtml([member?.staffId, member?.department, member?.designation || member?.role].filter(Boolean).join(" | ") || "Unlinked resource")}</small>
          </span>
          <span>${escapeHtml(record.entity)}</span>
          <span>${escapeHtml(record.gatePassNumber || "-")}</span>
          <span>${escapeHtml(formatShortDate(record.appliedDate))}</span>
          <span>${escapeHtml(formatShortDate(record.issueDate))}</span>
          <span>${escapeHtml(formatShortDate(record.expiryDate))}</span>
          <span>${gatePassBadge(record.status)}</span>
          <span>${gatePassBadge(health.label, health.tone)}</span>
          <span class="gate-pass-actions">
            ${canUsePermission("manage") ? `<button class="row-action" type="button" data-gate-pass-edit="${escapeHtml(record.id)}">Edit</button>` : ""}
            <button class="row-action" type="button" data-gate-pass-email="${escapeHtml(record.id)}">Email</button>
          </span>
        </div>
      `).join("")}
    `;
  }

  function gatePassSummary(rows) {
    return rows.reduce((summary, row) => {
      const health = row.health;
      summary.total += 1;
      if (health.tone === "valid") summary.valid += 1;
      if (health.tone === "due") summary.due += 1;
      if (health.tone === "expired") summary.expired += 1;
      if (health.tone === "in-review") summary.inReview += 1;
      return summary;
    }, { total: 0, valid: 0, due: 0, expired: 0, inReview: 0 });
  }

  function gatePassSummaryCard(label, value, hint) {
    return `
      <article class="gate-pass-summary-card">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
        <small>${escapeHtml(hint)}</small>
      </article>
    `;
  }

  function visibleGatePassRows() {
    const entity = els.gatePassFilterEntity.value || "all";
    const status = els.gatePassFilterStatus.value || "all";
    const expiry = els.gatePassFilterExpiry.value || "all";
    const query = (els.gatePassSearch.value || "").trim().toLowerCase();
    return gatePassRows().filter(({ record, member, health }) => {
      if (entity !== "all" && record.entity !== entity) return false;
      if (status !== "all" && record.status !== status) return false;
      if (expiry !== "all") {
        if (expiry === "due" && health.tone !== "due") return false;
        if (expiry === "expired" && health.tone !== "expired") return false;
        if (expiry === "valid" && health.tone !== "valid") return false;
        if (expiry === "inReview" && health.tone !== "in-review") return false;
      }
      if (!query) return true;
      const haystack = [
        record.fullName,
        record.entity,
        record.gatePassNumber,
        record.status,
        record.coordinatorEmail,
        member?.name,
        member?.staffId,
        member?.department,
        member?.role
      ].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(query);
    });
  }

  function gatePassRows() {
    return (state.gatePasses || [])
      .map((record) => ({
        record,
        member: findMember(record.memberId),
        health: gatePassHealth(record)
      }))
      .sort((a, b) => {
        const aDays = a.health.daysRemaining ?? 9999;
        const bDays = b.health.daysRemaining ?? 9999;
        return aDays - bDays || a.record.entity.localeCompare(b.record.entity) || (a.record.fullName || "").localeCompare(b.record.fullName || "");
      });
  }

  function gatePassHealth(record) {
    if (record.status === "Pending" || record.status === "Submitted") {
      return { label: "In Review", tone: "in-review", daysRemaining: null };
    }
    if (!record.expiryDate) {
      return { label: "No Expiry Date", tone: "in-review", daysRemaining: null };
    }
    const daysRemaining = daysBetweenDateValues(todayIsoDate(), record.expiryDate);
    if (daysRemaining < 0) return { label: "Expired", tone: "expired", daysRemaining };
    if (daysRemaining <= GATE_PASS_RENEWAL_WINDOW_DAYS) return { label: daysRemaining + " days left", tone: "due", daysRemaining };
    return { label: "Valid", tone: "valid", daysRemaining };
  }

  function gatePassBadge(label, tone) {
    const className = tone || slugify(label);
    return `<span class="status-badge ${escapeHtml(className)}">${escapeHtml(label || "-")}</span>`;
  }

  function openGatePassDialog(gatePassId) {
    if (!canUsePermission("manage")) {
      showToast("This profile cannot change entry permit records.");
      return;
    }
    if (gatePassId) {
      fillGatePassForm(gatePassId);
    } else {
      clearGatePassForm();
    }
    if (typeof els.gatePassDialog.showModal === "function") {
      els.gatePassDialog.showModal();
    } else {
      els.gatePassDialog.setAttribute("open", "open");
    }
  }

  function closeGatePassDialog() {
    if (typeof els.gatePassDialog.close === "function") {
      els.gatePassDialog.close();
    } else {
      els.gatePassDialog.removeAttribute("open");
    }
  }

  function clearGatePassForm() {
    els.gatePassForm.reset();
    els.editGatePassSelect.value = "";
    els.gatePassFormMode.value = "add";
    els.gatePassDialogTitle.textContent = "Add Entry Permit";
    els.gatePassSubmitBtn.textContent = "Add entry permit";
    els.deleteGatePassBtn.disabled = true;
    els.gatePassEntity.value = GATE_PASS_ENTITIES[0];
    els.gatePassStatus.value = "Pending";
    els.gatePassAppliedDate.value = todayIsoDate();
    syncGatePassResourceName();
  }

  function fillGatePassForm(gatePassId) {
    if (!gatePassId) {
      clearGatePassForm();
      return;
    }
    const record = findGatePass(gatePassId);
    if (!record) return;
    els.editGatePassSelect.value = record.id;
    els.gatePassFormMode.value = "edit";
    els.gatePassDialogTitle.textContent = "Edit Entry Permit";
    els.gatePassSubmitBtn.textContent = "Save entry permit";
    els.deleteGatePassBtn.disabled = false;
    els.gatePassResource.value = record.memberId || "";
    els.gatePassEntity.value = record.entity;
    els.gatePassFullName.value = record.fullName || findMember(record.memberId)?.name || "";
    els.gatePassNumber.value = record.gatePassNumber || "";
    els.gatePassAppliedDate.value = record.appliedDate || "";
    els.gatePassIssueDate.value = record.issueDate || "";
    els.gatePassStatus.value = record.status || "Pending";
    els.gatePassExpiryDate.value = record.expiryDate || "";
    els.gatePassCoordinatorEmail.value = record.coordinatorEmail || "";
    els.gatePassNotes.value = record.notes || "";
  }

  function syncGatePassResourceName() {
    const member = findMember(els.gatePassResource.value);
    if (member && !els.gatePassFullName.value.trim()) {
      els.gatePassFullName.value = member.name;
    }
  }

  function saveGatePass(event) {
    event.preventDefault();
    if (!canUsePermission("manage")) {
      showToast("This profile cannot change entry permit records.");
      return;
    }
    const selectedId = els.editGatePassSelect.value;
    const data = normalizeGatePassRecord({
      id: selectedId || cryptoRandomId(),
      memberId: els.gatePassResource.value,
      fullName: els.gatePassFullName.value.trim(),
      entity: els.gatePassEntity.value,
      gatePassNumber: els.gatePassNumber.value.trim(),
      appliedDate: els.gatePassAppliedDate.value,
      issueDate: els.gatePassIssueDate.value,
      status: els.gatePassStatus.value,
      expiryDate: els.gatePassExpiryDate.value,
      coordinatorEmail: els.gatePassCoordinatorEmail.value.trim(),
      notes: els.gatePassNotes.value.trim()
    });
    if (!data.fullName || !data.gatePassNumber || !data.appliedDate) {
      showToast("Complete full name, entry permit number, and applied date.");
      return;
    }
    if (selectedId) {
      const index = state.gatePasses.findIndex((record) => record.id === selectedId);
      if (index === -1) return;
      state.gatePasses[index] = data;
      addAudit(activeUser?.name || "Manager", "Updated " + data.entity + " entry permit for " + data.fullName + ".");
      showToast("Entry permit updated.");
    } else {
      state.gatePasses.push(data);
      addAudit(activeUser?.name || "Manager", "Added " + data.entity + " entry permit for " + data.fullName + ".");
      showToast("Entry permit added.");
    }
    closeGatePassDialog();
    renderStaticControls();
    render();
  }

  function deleteSelectedGatePass() {
    if (!canUsePermission("manage")) {
      showToast("This profile cannot delete entry permit records.");
      return;
    }
    const selectedId = els.editGatePassSelect.value;
    if (!selectedId) {
      showToast("Choose an entry permit to delete.");
      return;
    }
    const record = findGatePass(selectedId);
    state.gatePasses = state.gatePasses.filter((item) => item.id !== selectedId);
    addAudit(activeUser?.name || "Manager", "Deleted " + (record?.entity || "") + " entry permit for " + (record?.fullName || "resource") + ".");
    closeGatePassDialog();
    renderStaticControls();
    render();
    showToast("Entry permit deleted.");
  }

  function handleGatePassDirectoryClick(event) {
    const editButton = event.target.closest("button[data-gate-pass-edit]");
    if (editButton) {
      openGatePassDialog(editButton.dataset.gatePassEdit);
      return;
    }
    const emailButton = event.target.closest("button[data-gate-pass-email]");
    if (emailButton) {
      downloadSingleGatePassEmailDraft(emailButton.dataset.gatePassEmail);
    }
  }

  function downloadSingleGatePassEmailDraft(gatePassId) {
    const record = findGatePass(gatePassId);
    if (!record) return;
    downloadGatePassEmailDraft([record], "entry-permit-renewal-" + slugify(record.entity + "-" + record.fullName) + ".eml");
  }

  function downloadGatePassRenewalEmailDraft() {
    const dueRecords = gatePassRows()
      .filter(({ health }) => health.tone === "due" || health.tone === "expired")
      .map(({ record }) => record);
    if (!dueRecords.length) {
      showToast("No entry permits are expiring within 30 days.");
      return;
    }
    downloadGatePassEmailDraft(dueRecords, "entry-permit-renewal-reminders.eml");
  }

  function exportGatePassList() {
    if (!canUsePermission("export")) {
      showToast("This profile cannot export entry permit records.");
      return;
    }
    const rows = visibleGatePassRows();
    const fields = entryPermitExportFields();
    const filename = "nx-entry-permit-list-" + todayIsoDate();
    if (els.gatePassExportFormat.value === "csv") {
      downloadFile(filename + ".csv", entryPermitRowsToCsv(rows, fields), "text/csv;charset=utf-8");
      showToast("Entry permit CSV created.");
      return;
    }
    const html = buildEntryPermitExportHtml(rows, fields);
    if (els.gatePassExportFormat.value === "excel") {
      downloadFile(filename + ".xls", html, "application/vnd.ms-excel;charset=utf-8");
      showToast("Entry permit Excel created.");
      return;
    }
    printReportHtml(html);
  }

  function entryPermitExportFields() {
    return [
      { id: "resource", label: "Resource" },
      { id: "staffId", label: "Staff ID" },
      { id: "department", label: "Department" },
      { id: "entity", label: "Entity" },
      { id: "permitNumber", label: "Entry Permit Number" },
      { id: "appliedDate", label: "Applied Date" },
      { id: "issueDate", label: "Issue Date" },
      { id: "expiryDate", label: "Expired Date" },
      { id: "status", label: "Status" },
      { id: "renewal", label: "Renewal Status" },
      { id: "coordinatorEmail", label: "Coordinator Email" },
      { id: "notes", label: "Notes" }
    ];
  }

  function entryPermitExportRow({ record, member, health }) {
    return {
      resource: record.fullName || member?.name || "-",
      staffId: member?.staffId || "-",
      department: member?.department || "-",
      entity: record.entity,
      permitNumber: record.gatePassNumber || "-",
      appliedDate: formatShortDate(record.appliedDate),
      issueDate: formatShortDate(record.issueDate),
      expiryDate: formatShortDate(record.expiryDate),
      status: record.status,
      renewal: health.label,
      coordinatorEmail: record.coordinatorEmail || "-",
      notes: record.notes || "-"
    };
  }

  function entryPermitRowsToCsv(rows, fields) {
    const header = fields.map((field) => field.label);
    const body = rows.map((row) => {
      const values = entryPermitExportRow(row);
      return fields.map((field) => values[field.id] || "-");
    });
    return toCsv([header].concat(body));
  }

  function buildEntryPermitExportHtml(rows, fields) {
    const baseHref = window.location.href.split("#")[0].replace(/[^/]*$/, "");
    return `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8">
        <base href="${escapeHtml(baseHref)}">
        <title>NX Entry Permit List</title>
        <style>
          @page { size: A4 landscape; margin: 14mm; }
          body { font-family: Arial, sans-serif; color: #17211f; margin: 24px; }
          .report-header { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; margin-bottom: 18px; border-bottom: 2px solid #d8c7f6; padding-bottom: 14px; }
          .report-logo { width: 150px; height: auto; object-fit: contain; }
          h1 { margin: 0 0 6px; color: #4c1d95; font-size: 24px; }
          p { margin: 2px 0; color: #6b6475; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
          th, td { border: 1px solid #d8c7f6; padding: 7px; vertical-align: top; text-align: left; }
          th { background: #f1eafe; color: #4c1d95; text-transform: uppercase; }
          tr:nth-child(even) td { background: #fcfaff; }
        </style>
      </head>
      <body>
        <div class="report-header">
          <div>
            <h1>NX Entry Permit List</h1>
            <p>Generated: ${escapeHtml(formatShortDate(todayIsoDate()))}</p>
            <p>Records: ${escapeHtml(rows.length)}</p>
          </div>
          <img class="report-logo" src="assets/nx-logo.jpg" alt="NX Digital Technology logo">
        </div>
        <table>
          <thead><tr>${fields.map((field) => `<th>${escapeHtml(field.label)}</th>`).join("")}</tr></thead>
          <tbody>
            ${rows.length ? rows.map((row) => {
              const values = entryPermitExportRow(row);
              return `<tr>${fields.map((field) => `<td>${escapeHtml(values[field.id] || "-")}</td>`).join("")}</tr>`;
            }).join("") : `<tr><td colspan="${fields.length}">No entry permit rows match the current filters.</td></tr>`}
          </tbody>
        </table>
      </body>
      </html>
    `;
  }

  function downloadGatePassEmailDraft(records, filename) {
    if (!canUsePermission("export")) {
      showToast("This profile cannot prepare entry permit emails.");
      return;
    }
    const recipients = Array.from(new Set(records.map((record) => record.coordinatorEmail).filter(Boolean)));
    const subject = records.length === 1
      ? "Entry Permit Renewal Required - " + records[0].entity + " - " + records[0].fullName
      : "Entry Permit Renewal Reminder - " + records.length + " Resource(s)";
    const body = gatePassEmailBody(records);
    const eml = buildPlainEmailDraft(subject, body, { to: recipients.join(", ") || "coordinator@nx.local" });
    downloadFile(filename, eml, "message/rfc822");
    addAudit(activeUser?.name || "Manager", "Prepared entry permit renewal email for " + records.length + " record(s).");
    showToast("Entry permit renewal email draft downloaded.");
  }

  function gatePassEmailBody(records) {
    return [
      "Dear Coordinator,",
      "",
      "Please review and initiate renewal for the below entry permit record(s).",
      "",
      records.map((record) => {
        const health = gatePassHealth(record);
        const member = findMember(record.memberId);
        return [
          "Resource: " + (record.fullName || member?.name || "-"),
          "Entity: " + record.entity,
          "Entry Permit Number: " + (record.gatePassNumber || "-"),
          "Current Status: " + record.status,
          "Applied Date: " + formatShortDate(record.appliedDate),
          "Issue Date: " + formatShortDate(record.issueDate),
          "Expiry Date: " + formatShortDate(record.expiryDate),
          "Renewal Status: " + health.label,
          record.notes ? "Notes: " + record.notes : ""
        ].filter(Boolean).join("\n");
      }).join("\n\n"),
      "",
      "Regards,",
      "NX Resource Management"
    ].join("\n");
  }

  function attendanceSummaryCard(label, code, value) {
    return `
      <article class="attendance-summary-card">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(String(value))}</strong>
        <small>${escapeHtml(code)}</small>
      </article>
    `;
  }

  function renderRoster(rows) {
    els.resultCount.textContent = rows.length + (rows.length === 1 ? " person" : " people");
    if (!rows.length) {
      els.rosterBody.innerHTML = '<tr><td colspan="9" class="muted-text">No resources match the current filters.</td></tr>';
      return;
    }

    els.rosterBody.innerHTML = rows.map((row) => {
      const { member, projects, status, notes, shift, workType } = row;
      const projectNames = projects.length ? projects.map((project) => project.name).join(", ") : status === "Leave" ? "Leave" : "Not assigned";
      const targetWorks = rowWorkFocus(row, "Ready for allocation");
      const vehicle = row.vehicleNumber || member.vehicle || "-";
      const timeText = [row.siteFrom, row.siteTo].filter(Boolean).join(" - ");
      const scheduleMeta = [shift, timeText || workType, row.siteLocation].filter(Boolean).join(" / ");
      const selectedClass = ui.selectedMemberId === member.id ? " highlight" : "";
      return `
        <tr class="${selectedClass}">
          <td>${statusBadge(status)}</td>
          <td class="name-cell">${escapeHtml(member.name)}${member.note ? `<br><span class="muted-text">${escapeHtml(member.note)}</span>` : ""}</td>
          <td>${escapeHtml(member.department)}</td>
          <td>${escapeHtml(member.role)}</td>
          <td>${escapeHtml(member.team || "-")}</td>
          <td>${escapeHtml(vehicle)}</td>
          <td>${escapeHtml(projectNames)} <br><span class="muted-text">${escapeHtml(scheduleMeta)}</span></td>
          <td>${escapeHtml(targetWorks)}</td>
          <td><button class="row-action" type="button" data-member="${member.id}">View</button></td>
        </tr>
      `;
    }).join("");
  }

  function renderProjectBoard(rows) {
    const visibleRows = rows.filter(matchesFilters);
    const assignedRows = visibleRows.filter((row) => row.status === "Assigned");
    const availableRows = visibleRows.filter((row) => row.status === "Available");
    const leaveRows = visibleRows.filter((row) => row.status === "Leave");
    const activeAssignments = [];
    renderProjectPlannerSummary(visibleRows);

    const projectColumns = state.projects.map((project) => {
      const projectRows = assignedRows.filter((row) => row.projects.some((item) => item.id === project.id));
      activeAssignments.push(...projectRows.map((row) => row.member.id + ":" + project.id));
      if (!projectRows.length && filters.project !== project.id && filters.project !== "all") return "";
      return projectColumn(project, projectRows);
    }).join("");

    const supportColumns = [
      supportColumn("Available", "Resources not yet assigned", availableRows),
      supportColumn("Leave", "Not available for scheduling", leaveRows)
    ].join("");

    els.boardCount.textContent = activeAssignments.length + (activeAssignments.length === 1 ? " assignment" : " assignments");
    els.projectBoard.innerHTML = projectColumns + supportColumns;
  }

  function renderProjectPlannerSummary(rows) {
    if (!els.projectPlannerSummary) return;
    const assignedRows = rows.filter((row) => row.status === "Assigned");
    const cards = state.projects.map((project) => {
      const projectRows = assignedRows.filter((row) => row.projects.some((item) => item.id === project.id));
      const capacity = project.capacity || Math.max(projectRows.length, 1);
      const percent = Math.min(100, Math.round((projectRows.length / capacity) * 100));
      const engineers = projectRows.filter((row) => isEngineer(row.member)).length;
      const technicians = projectRows.length - engineers;
      return `
        <button class="planner-summary-card" type="button" data-dashboard-detail="project" data-detail-key="${escapeHtml(project.id)}">
          <span class="planner-summary-donut" style="--value:${percent}%">
            <strong>${escapeHtml(String(projectRows.length))}</strong>
            <small>${escapeHtml(capacity ? "of " + capacity : "assigned")}</small>
          </span>
          <span class="planner-summary-copy">
            <strong>${escapeHtml(project.name)}</strong>
            <small>${escapeHtml(project.location || project.department || "-")}</small>
            <em>${escapeHtml(engineers + " engineers | " + technicians + " technicians")}</em>
          </span>
        </button>
      `;
    }).join("");
    els.projectPlannerSummary.innerHTML = cards || '<p class="muted-text">No projects configured.</p>';
  }

  function projectColumn(project, rows) {
    const capacity = project.capacity || 0;
    const loadText = capacity ? rows.length + " / " + capacity : rows.length + " assigned";
    const capacityClass = capacity && rows.length > capacity ? " over-capacity" : "";
    return `
      <article class="project-column${capacityClass}" data-drop-project="${escapeHtml(project.id)}">
        <div class="project-column-header">
          <div>
            <h4>${escapeHtml(project.name)}</h4>
            <span>${escapeHtml(project.location || project.department)}</span>
          </div>
          <div class="project-column-tools">
            <strong>${escapeHtml(loadText)}</strong>
            <button class="mini-btn manager-only" type="button" data-edit-project="${escapeHtml(project.id)}">Edit</button>
            <button class="mini-btn danger-mini manager-only" type="button" data-delete-project="${escapeHtml(project.id)}">Delete</button>
          </div>
        </div>
        <p>${escapeHtml(project.target)}</p>
        <div class="resource-card-list">
          ${rows.length ? rows.map((row) => resourceCard(row, project.id)).join("") : '<span class="empty-state">No one assigned</span>'}
        </div>
      </article>
    `;
  }

  function supportColumn(title, subtitle, rows) {
    const status = title === "Leave" ? "Leave" : "Available";
    return `
      <article class="project-column support-column" data-support-column="${escapeHtml(title.toLowerCase())}" data-drop-status="${escapeHtml(status)}">
        <div class="project-column-header">
          <div>
            <h4>${escapeHtml(title)}</h4>
            <span>${escapeHtml(subtitle)}</span>
          </div>
          <strong>${rows.length}</strong>
        </div>
        <div class="resource-card-list">
          ${rows.length ? rows.map(resourceCard).join("") : '<span class="empty-state">None</span>'}
        </div>
      </article>
    `;
  }

  function resourceCard(row, sourceProjectId = "") {
    const { member, projects, status, shift } = row;
    const removeAction = sourceProjectId && status === "Assigned" ? `<button class="mini-btn danger-mini planner-remove-btn manager-only" type="button" data-remove-member="${escapeHtml(member.id)}" data-remove-project="${escapeHtml(sourceProjectId)}">Remove</button>` : "";
    return `
      <article class="resource-card" role="button" tabindex="0" draggable="true" data-member="${escapeHtml(member.id)}" data-source-project="${escapeHtml(sourceProjectId)}">
        <div class="resource-card-main">
          <span>${escapeHtml(member.name)}</span>
          <small>${escapeHtml(member.role)} | ${escapeHtml(member.team || "-")}</small>
          <em>${escapeHtml(status)}${projects.length > 1 ? " | Split" : ""} | ${escapeHtml(shift)}${row.siteFrom ? " | " + escapeHtml(row.siteFrom + " - " + (row.siteTo || "")) : ""}</em>
        </div>
        ${removeAction}
      </article>
    `;
  }

  function renderResourceDirectory() {
    els.resourceCount.textContent = state.members.length + (state.members.length === 1 ? " resource" : " resources");
    els.resourceDirectory.innerHTML = `
      <div class="resource-table-head">
        <span>Name</span><span>Staff ID</span><span>Phone</span><span>Email</span><span>Department</span><span>Designation</span>
      </div>
      ${sortedMembers().map((member) => `
        <button class="resource-row" type="button" data-resource="${escapeHtml(member.id)}">
          <span>${escapeHtml(member.name)}</span>
          <span>${escapeHtml(member.staffId || "-")}</span>
          <span>${escapeHtml(member.phone || "-")}</span>
          <span>${escapeHtml(member.email || "-")}</span>
          <span>${escapeHtml(member.department || "-")}</span>
          <span>${escapeHtml(member.designation || member.role || "-")}</span>
        </button>
      `).join("")}
    `;
  }

  function openResourceDialog(memberId) {
    if (!canUsePermission("manage")) {
      showToast("This profile cannot change resources.");
      return;
    }
    if (memberId) {
      fillResourceForm(memberId);
    } else {
      clearResourceForm();
    }
    if (typeof els.resourceDialog.showModal === "function") {
      els.resourceDialog.showModal();
    } else {
      els.resourceDialog.setAttribute("open", "open");
    }
  }

  function closeResourceDialog() {
    if (typeof els.resourceDialog.close === "function") {
      els.resourceDialog.close();
    } else {
      els.resourceDialog.removeAttribute("open");
    }
  }

  function saveResource(event) {
    event.preventDefault();
    if (!canUsePermission("manage")) {
      showToast("This profile cannot change resources.");
      return;
    }
    const selectedId = els.editResourceSelect.value;
    const name = els.resourceFullName.value.trim();
    const staffId = els.resourceStaffId.value.trim();
    const designation = els.resourceDesignation.value.trim();
    if (!name || !staffId || !designation) return;

    if (selectedId) {
      const member = findMember(selectedId);
      if (!member) return;
      const oldName = member.name;
      member.name = name;
      member.staffId = staffId;
      member.phone = els.resourcePhone.value.trim();
      member.email = els.resourceEmail.value.trim();
      member.department = els.resourceDepartment.value;
      member.designation = designation;
      member.role = designation;
      addAudit("Manager", "Updated resource " + oldName + ".");
      showToast("Resource updated.");
    } else {
      const member = {
        id: uniqueMemberId(name),
        name,
        staffId,
        phone: els.resourcePhone.value.trim(),
        email: els.resourceEmail.value.trim() || slugify(name) + "@nx.local",
        department: els.resourceDepartment.value,
        designation,
        role: designation,
        team: "Unassigned",
        vehicle: "",
        note: ""
      };
      state.members.push(member);
      addAudit("Manager", "Added resource " + member.name + ".");
      showToast("Resource added.");
    }

    clearResourceForm();
    closeResourceDialog();
    renderStaticControls();
    render();
  }

  function fillResourceForm(memberId) {
    const member = findMember(memberId);
    if (!member) {
      clearResourceForm();
      return;
    }
    els.editResourceSelect.value = member.id;
    els.resourceFormMode.value = "edit";
    els.resourceFullName.value = member.name;
    els.resourceStaffId.value = member.staffId || "";
    els.resourcePhone.value = member.phone || "";
    els.resourceEmail.value = member.email || "";
    els.resourceDepartment.value = member.department;
    els.resourceDesignation.value = member.designation || member.role || "";
    els.resourceSubmitBtn.textContent = "Update resource";
    els.resourceDialogTitle.textContent = "Edit Resource";
    els.deleteResourceBtn.disabled = false;
  }

  function clearResourceForm() {
    els.resourceForm.reset();
    els.editResourceSelect.value = "";
    els.resourceFormMode.value = "add";
    els.resourceSubmitBtn.textContent = "Add resource";
    els.resourceDialogTitle.textContent = "Add Resource";
    els.deleteResourceBtn.disabled = true;
    if (state.departments.length) {
      els.resourceDepartment.value = state.departments[0];
    }
  }

  function deleteSelectedResource() {
    if (!canUsePermission("manage")) {
      showToast("This profile cannot delete resources.");
      return;
    }
    const memberId = els.editResourceSelect.value;
    if (!memberId) {
      showToast("Select a resource to delete.");
      return;
    }
    const member = findMember(memberId);
    if (!member) return;
    state.members = state.members.filter((item) => item.id !== memberId);
    state.assignments = state.assignments.filter((assignment) => assignment.memberId !== memberId);
    state.requests = state.requests.filter((request) => request.memberId !== memberId);
    if (ui.selectedMemberId === memberId) ui.selectedMemberId = "";
    if (ui.engineerMemberId === memberId) ui.engineerMemberId = state.members[0]?.id || "";
    addAudit("Manager", "Deleted resource " + member.name + ".");
    clearResourceForm();
    closeResourceDialog();
    renderStaticControls();
    render();
    showToast("Resource deleted.");
  }

  function renderPermissionCheckboxes(selectedPermissions) {
    const selected = new Set(selectedPermissions || []);
    const permissionItems = MODULES.map((module) => ({ id: module.id, label: module.label })).concat(EXTRA_PERMISSIONS);
    els.profilePermissions.innerHTML = permissionItems.map((item) => `
      <label class="permission-option">
        <input type="checkbox" name="profilePermission" value="${escapeHtml(item.id)}" ${selected.has(item.id) ? "checked" : ""}>
        <span>${escapeHtml(item.label)}</span>
      </label>
    `).join("");
  }

  function selectedProfilePermissions() {
    return Array.from(els.profilePermissions.querySelectorAll("input[name='profilePermission']:checked")).map((input) => input.value);
  }

  function renderProfileDirectory() {
    els.profileCount.textContent = authUsers.length + (authUsers.length === 1 ? " profile" : " profiles");
    els.profileDirectory.innerHTML = `
      <div class="profile-table-head">
        <span>Name</span><span>Email ID</span><span>Role</span><span>Access</span><span>Modules</span>
      </div>
      ${authUsers.map((user) => `
        <button class="profile-row" type="button" data-profile="${escapeHtml(user.id)}">
          <span>${escapeHtml(user.name)}</span>
          <span>${escapeHtml(user.email)}</span>
          <span>${escapeHtml(roleLabel(user.role))}</span>
          <span>${escapeHtml(profileAccessLabel(user))}</span>
          <span>${escapeHtml(permissionLabels(user).join(", "))}</span>
        </button>
      `).join("")}
    `;
  }

  function permissionLabels(user) {
    const ids = new Set(userPermissions(user));
    return MODULES.filter((module) => ids.has(module.id)).map((module) => module.label);
  }

  function profileAccessLabel(user) {
    if (user.mustChangePassword && isTemporaryPasswordExpired(user)) return "Temporary expired";
    if (user.mustChangePassword && user.temporaryPasswordExpiresAt) return "Temporary until " + formatDateTime(user.temporaryPasswordExpiresAt);
    if (user.mustChangePassword) return "Must change password";
    return "Active";
  }

  function saveProfile(event) {
    event.preventDefault();
    if (!canUsePermission("admin")) {
      showToast("Only Administrators can manage profiles.");
      return;
    }
    const selectedId = els.editProfileSelect.value;
    const name = els.profileName.value.trim();
    const email = els.profileEmail.value.trim().toLowerCase();
    let password = els.profilePassword.value.trim();
    const role = els.profileRole.value;
    const permissions = selectedProfilePermissions();
    if (!name || !email) {
      showToast("Enter profile name and email ID.");
      return;
    }
    if (!permissions.length) {
      showToast("Choose at least one module permission.");
      return;
    }
    const duplicate = authUsers.find((user) => user.email.toLowerCase() === email && user.id !== selectedId);
    if (duplicate) {
      showToast("This email ID is already used by another profile.");
      return;
    }

    const shouldIssueTemporaryPassword = !selectedId || Boolean(password);
    if (shouldIssueTemporaryPassword && !password) {
      password = generateTemporaryPassword();
    }
    const temporaryPasswordExpiresAt = shouldIssueTemporaryPassword ? temporaryPasswordExpiry() : "";
    let inviteDraft = null;

    if (selectedId) {
      const user = authUsers.find((item) => item.id === selectedId);
      if (!user) return;
      user.name = name;
      user.email = email;
      user.role = role;
      user.permissions = permissions;
      user.linkedMemberId = els.profileLinkedMember.value;
      if (shouldIssueTemporaryPassword) {
        user.password = password;
        user.mustChangePassword = true;
        user.temporaryPasswordIssuedAt = new Date().toISOString();
        user.temporaryPasswordExpiresAt = temporaryPasswordExpiresAt;
        inviteDraft = profileInviteDraft(user, password);
      }
      if (activeUser?.id === user.id) {
        activeUser = user;
        writeSessionTouch(true);
      }
      addAudit(activeUser?.name || "Manager", "Updated login profile " + name + ".");
      showToast(shouldIssueTemporaryPassword ? "Profile updated with temporary password." : "Profile updated.");
    } else {
      const user = {
        id: uniqueUserId(email),
        name,
        email,
        password,
        role,
        permissions,
        linkedMemberId: els.profileLinkedMember.value,
        mustChangePassword: true,
        temporaryPasswordIssuedAt: new Date().toISOString(),
        temporaryPasswordExpiresAt
      };
      authUsers.push(user);
      inviteDraft = profileInviteDraft(user, password);
      addAudit(activeUser?.name || "Manager", "Created login profile " + name + ".");
      showToast("Profile created with 3-day temporary password.");
    }

    saveAuthUsers();
    clearProfileForm();
    renderStaticControls();
    render();
    if (inviteDraft) openProfileInviteDialog(inviteDraft);
  }

  function fillProfileForm(profileId) {
    const user = authUsers.find((item) => item.id === profileId);
    if (!user) {
      clearProfileForm();
      return;
    }
    els.editProfileSelect.value = user.id;
    els.profileName.value = user.name;
    els.profileEmail.value = user.email;
    els.profilePassword.value = "";
    els.profilePassword.placeholder = "Blank keeps current password. Enter value to reset.";
    els.profileRole.value = user.role;
    els.profileLinkedMember.value = user.linkedMemberId || "";
    renderPermissionCheckboxes(userPermissions(user));
    els.profileSubmitBtn.textContent = "Update profile";
    els.deleteProfileBtn.disabled = user.id === activeUser?.id;
  }

  function clearProfileForm() {
    els.profileForm.reset();
    els.editProfileSelect.value = "";
    els.profileRole.value = "engineer";
    els.profileLinkedMember.value = "";
    els.profilePassword.placeholder = "Auto generated for new profile";
    renderPermissionCheckboxes(defaultPermissions("engineer"));
    els.profileSubmitBtn.textContent = "Create profile";
    els.deleteProfileBtn.disabled = true;
  }

  function deleteSelectedProfile() {
    if (!canUsePermission("admin")) {
      showToast("Only Administrators can delete profiles.");
      return;
    }
    const profileId = els.editProfileSelect.value;
    if (!profileId) {
      showToast("Select a profile to delete.");
      return;
    }
    if (profileId === activeUser?.id) {
      showToast("You cannot delete the profile currently signed in.");
      return;
    }
    const user = authUsers.find((item) => item.id === profileId);
    authUsers = authUsers.filter((item) => item.id !== profileId);
    if (user) addAudit(activeUser?.name || "Manager", "Deleted login profile " + user.name + ".");
    saveAuthUsers();
    clearProfileForm();
    renderStaticControls();
    render();
    showToast("Profile deleted.");
  }

  function generateCaptcha() {
    const left = Math.floor(Math.random() * 8) + 2;
    const right = Math.floor(Math.random() * 8) + 2;
    ui.captchaAnswer = String(left + right);
    if (els.captchaQuestion) els.captchaQuestion.textContent = left + " + " + right + " = ?";
    if (els.captchaAnswer) els.captchaAnswer.value = "";
  }

  function changePassword(event) {
    event.preventDefault();
    if (!activeUser) return;
    if (els.currentPassword.value !== activeUser.password) {
      showToast("Current password is incorrect.");
      generateCaptcha();
      return;
    }
    if (els.captchaAnswer.value.trim() !== ui.captchaAnswer) {
      showToast("Captcha answer is incorrect.");
      generateCaptcha();
      return;
    }
    if (els.newPassword.value.length < 6) {
      showToast("New password must be at least 6 characters.");
      return;
    }
    const user = authUsers.find((item) => item.id === activeUser.id);
    if (!user) return;
    user.password = els.newPassword.value;
    user.mustChangePassword = false;
    user.temporaryPasswordIssuedAt = "";
    user.temporaryPasswordExpiresAt = "";
    activeUser = user;
    saveAuthUsers();
    addAudit(activeUser.name, "Changed own password.");
    els.passwordForm.reset();
    generateCaptcha();
    ui.activeView = defaultViewForRole(activeUser.role);
    render();
    showToast("Password changed. Full access unlocked.");
  }

  function renderSelected() {
    if (!ui.selectedMemberId) return;
    const row = createMemberView(findMember(ui.selectedMemberId), ui.activeDate);
    if (!row) return;
    const { member, projects, status, notes, shift, workType } = row;
    els.selectedTitle.textContent = member.name;
    els.selectedStatus.className = "status-badge " + status.toLowerCase();
    els.selectedStatus.textContent = status;
    const location = row.siteLocation || (projects.length ? projects.map((project) => project.name + " (" + project.location + ")").join(", ") : status === "Leave" ? "Leave" : "Available");
    const work = rowWorkFocus(row, "No current task.");
    const siteTime = [row.siteFrom, row.siteTo].filter(Boolean).join(" - ") || "-";
    els.selectedDetails.innerHTML = [
      detail("Department", member.department),
      detail("Role", member.role),
      detail("Team / Vehicle", [member.team, row.vehicleNumber || member.vehicle].filter(Boolean).join(" / ") || "-"),
      detail("Location", location),
      detail("Shift / Work", shift + " / " + workType),
      detail("Site Time", siteTime),
      detail("Tools", row.tools.join(" | ")),
      detail("Project Contact", row.projectContactName),
      detail("Client Site Contact", row.clientContact),
      detail("Work focus", work),
      detail("Contact", member.email)
    ].join("");
  }

  function engineerDashboardCards(member, today, week) {
    const assignedDays = week.filter((row) => row.status === "Assigned").length;
    const utilization = Math.round((assignedDays / Math.max(week.length, 1)) * 100);
    const todaySites = today.projects.map((project) => today.siteLocation || project.location || project.name).filter(Boolean);
    const weekSites = new Set(week.flatMap((row) => row.projects.map((project) => row.siteLocation || project.location || project.name)).filter(Boolean));
    const weekProjects = new Set(week.flatMap((row) => row.projects.map((project) => project.name)).filter(Boolean));
    const vehicle = today.vehicleNumber || member.vehicle || "-";
    return `
      <div class="engineer-dashboard-grid">
        <article class="engineer-dashboard-card">
          <span>Site</span>
          <strong>${escapeHtml(todaySites.join(", ") || today.status)}</strong>
          <small>${escapeHtml(today.projects.map((project) => project.name).join(", ") || "No active site")}</small>
        </article>
        <article class="engineer-dashboard-card">
          <span>Resource Utilization</span>
          <strong>${escapeHtml(utilization + "%")}</strong>
          <small>${escapeHtml(assignedDays + " assigned day(s) this week")}</small>
        </article>
        <article class="engineer-dashboard-card">
          <span>Vehicle Dashboard</span>
          <strong>${escapeHtml(vehicle)}</strong>
          <small>${escapeHtml(today.siteFrom || today.siteTo ? [today.siteFrom, today.siteTo].filter(Boolean).join(" - ") : "No site time")}</small>
        </article>
        <article class="engineer-dashboard-card">
          <span>Weekly Sites</span>
          <strong>${escapeHtml(String(weekSites.size))}</strong>
          <small>${escapeHtml(weekProjects.size + " project(s)")}</small>
        </article>
      </div>
    `;
  }

  function renderEngineerView() {
    const member = findMember(ui.engineerMemberId) || state.members[0];
    if (!member) return;
    ui.engineerMemberId = member.id;
    els.engineerSelect.value = member.id;
    const today = createMemberView(member, ui.activeDate);
    const week = buildWeek(ui.activeDate).map((date) => createMemberView(member, date));
    const requests = state.requests.filter((request) => request.memberId === member.id).slice(-4).reverse();

    els.engineerSchedule.innerHTML = `
      <div class="engineer-profile">
        <div>
          <span class="status-badge ${today.status.toLowerCase()}">${escapeHtml(today.status)}</span>
          <h4>${escapeHtml(member.name)}</h4>
          <p>${escapeHtml(member.role)} | ${escapeHtml(member.department)} | ${escapeHtml(member.team || "-")}</p>
        </div>
        <strong>${escapeHtml(today.projects.map((project) => project.name).join(", ") || today.status)}</strong>
      </div>
      ${engineerDashboardCards(member, today, week)}
      <div class="today-detail">
        ${detail("Today", rowWorkFocus(today, "No assignment yet"))}
        ${detail("Vehicle", today.vehicleNumber || member.vehicle || "-")}
        ${detail("Shift", today.shift)}
        ${detail("Site Time", [today.siteFrom, today.siteTo].filter(Boolean).join(" - ") || "-")}
        ${detail("Site Location", today.siteLocation || "-")}
        ${detail("Required Tools", today.tools.join(" | ") || "-")}
        ${detail("Project Contact", today.projectContactName || "-")}
        ${detail("Client Site Contact", today.clientContact || "-")}
      </div>
      <div class="week-strip">
        ${week.map((row) => `
          <div class="week-day">
            <strong>${escapeHtml(shortDate(row.date))}</strong>
            <span>${escapeHtml(row.status)}</span>
            <small>${escapeHtml(row.projects.map((project) => project.name).join(", ") || "-")}</small>
          </div>
        `).join("")}
      </div>
      <div class="request-list">
        <h4>Recent updates</h4>
        ${requests.length ? requests.map((request) => `
          <div class="request-item">
            <strong>${escapeHtml(request.type)}</strong>
            <span>${escapeHtml(request.message)}</span>
            <small>${escapeHtml(formatDateTime(request.submittedAt))} | ${escapeHtml(request.status)}</small>
          </div>
        `).join("") : '<p class="muted-text">No engineer updates submitted yet.</p>'}
      </div>
    `;
  }

  function renderAuditLog() {
    els.auditCount.textContent = state.audit.length + (state.audit.length === 1 ? " update" : " updates");
    const rows = state.audit.slice().reverse().slice(0, 20);
    els.auditLog.innerHTML = rows.length ? rows.map((entry) => `
      <div class="audit-item">
        <strong>${escapeHtml(entry.action)}</strong>
        <span>${escapeHtml(entry.actor)} | ${escapeHtml(formatDateTime(entry.at))}</span>
      </div>
    `).join("") : '<p class="muted-text">No schedule changes yet.</p>';
  }

  function renderResourceRequests() {
    const rows = visibleResourceRequests();
    els.resourceRequestCount.textContent = rows.length + (rows.length === 1 ? " request" : " requests");
    els.requestDate.value = els.requestDate.value || ui.activeDate;
    els.requestToDate.value = els.requestToDate.value || els.requestDate.value || ui.activeDate;
    els.resourceRequestList.innerHTML = rows.length ? `
      <div class="request-table-head">
        <span>Date / Time</span><span>Project</span><span>Activity</span><span>Resources</span><span>Client</span><span>Location</span><span>Document</span><span>Status</span>
      </div>
      ${rows.map((request) => `
        <div class="request-row">
          <span>${escapeHtml(resourceRequestDateRange(request))} ${escapeHtml(request.time)}<br>${escapeHtml(request.shiftType)}</span>
          <span>${escapeHtml(request.projectName)}</span>
          <span>${escapeHtml(request.activity)}</span>
          <span>${escapeHtml(request.technicians + " technician(s), " + request.engineers + " engineer(s)")}</span>
          <span>${escapeHtml(request.clientName)}</span>
          <span>${escapeHtml(request.location)}</span>
          <span>${escapeHtml(request.scopeDocument || "-")}</span>
          <span>${escapeHtml(request.status)}</span>
        </div>
      `).join("")}
    ` : '<p class="muted-text">No resource requests submitted yet.</p>';
  }

  function visibleResourceRequests() {
    const rows = state.resourceRequests || [];
    if (canUsePermission("schedule") || canUsePermission("admin")) return rows.slice().reverse();
    return rows.filter((request) => request.requesterEmail === activeUser?.email).slice().reverse();
  }

  function resourceRequestDateRange(request) {
    const fromDate = request.fromDate || request.date || "";
    const toDate = request.toDate || request.date || fromDate;
    return fromDate && toDate && fromDate !== toDate ? fromDate + " to " + toDate : fromDate || "-";
  }

  function saveAssignmentFromForm(event) {
    event.preventDefault();
    if (!canUsePermission("manage")) {
      showToast("This profile can view schedules only.");
      return;
    }
    const memberId = els.formMember.value;
    const member = findMember(memberId);
    const status = els.formStatus.value;
    const projectIds = status === "Assigned" ? getSelectedProjects() : [];
    const shift = els.formShift.value;
    const workType = els.formWorkType.value;
    const notes = els.formNotes.value.trim();

    if (status === "Assigned" && !projectIds.length) {
      showToast("Choose at least one project for assigned resources.");
      return;
    }

    removeMemberAssignments(memberId, ui.activeDate);
    if (status === "Assigned") {
      projectIds.forEach((projectId) => {
        state.assignments.push(createAssignment(memberId, projectId, status, shift, workType, notes, "Manager"));
      });
    } else if (status === "Leave") {
      state.assignments.push(createAssignment(memberId, "", status, shift, workType, notes || workType || "Leave", "Manager"));
    }

    ui.selectedMemberId = memberId;
    addAudit("Manager", "Updated " + member.name + " for " + formatDate(ui.activeDate) + " as " + status + ".");
    render();
    showToast("Daily schedule saved.");
  }

  function createAssignment(memberId, projectId, status, shift, workType, notes, actor, extra) {
    return {
      id: cryptoRandomId(),
      date: ui.activeDate,
      memberId,
      projectId,
      status,
      shift,
      workType,
      notes,
      updatedBy: actor,
      updatedAt: new Date().toISOString(),
      ...(extra || {})
    };
  }

  function removeMemberAssignments(memberId, date) {
    state.assignments = state.assignments.filter((assignment) => !(assignment.memberId === memberId && assignment.date === date));
  }

  function fillAssignmentForm(row) {
    if (!row) return;
    els.formMember.value = row.member.id;
    els.formStatus.value = row.status;
    els.formShift.value = row.shift || "Day";
    els.formWorkType.value = row.workType || "Site work";
    els.formNotes.value = row.notes.join(" | ");
    setSelectedProjects(row.projects.map((project) => project.id));
    updateProjectRequirement();
  }

  function updateProjectRequirement() {
    const status = els.formStatus.value;
    const assigned = status === "Assigned";
    const leaveTypes = new Set(["Absent", "Annual Leave", "Sick Leave"]);
    if (status === "Leave" && !leaveTypes.has(els.formWorkType.value)) {
      els.formWorkType.value = "Absent";
    } else if (assigned && leaveTypes.has(els.formWorkType.value)) {
      els.formWorkType.value = "Site work";
    }
    els.formProject.disabled = !assigned;
  }

  function getSelectedProjects() {
    return Array.from(els.formProject.selectedOptions).map((option) => option.value).filter(Boolean);
  }

  function setSelectedProjects(projectIds) {
    const selected = new Set(projectIds);
    Array.from(els.formProject.options).forEach((option) => {
      option.selected = selected.has(option.value);
    });
  }

  function locateMember() {
    const query = els.memberSearch.value.trim().toLowerCase();
    if (!query) {
      showToast("Type a name to locate.");
      return;
    }
    const member = state.members.find((item) => item.name.toLowerCase() === query) ||
      state.members.find((item) => item.name.toLowerCase().includes(query) || String(item.staffId || "").toLowerCase().includes(query));
    if (member) {
      filters.department = "all";
      filters.status = "all";
      filters.project = "all";
      filters.query = member.name.toLowerCase();
      els.memberSearch.value = member.name;
    }
    const rows = state.members.map((item) => createMemberView(item, ui.activeDate)).filter(matchesFilters);
    const row = member ? rows.find((item) => item.member.id === member.id) : rows.find((item) => item.member.name.toLowerCase().includes(query));
    if (!row) {
      showToast("No matching resource found.");
      return;
    }
    selectMember(row.member.id);
    if (canAccessView("executive")) {
      setView("executive");
      showToast("Dashboard filtered for " + row.member.name + ".");
      return;
    }
    setView("overview");
    document.querySelector("tr.highlight")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function selectMember(memberId) {
    const row = createMemberView(findMember(memberId), ui.activeDate);
    if (!row) return;
    ui.selectedMemberId = memberId;
    ui.engineerMemberId = memberId;
    fillAssignmentForm(row);
    render();
  }

  function addProject(event) {
    event.preventDefault();
    if (!canUsePermission("manage")) {
      showToast("This profile cannot change projects.");
      return;
    }
    const name = els.newProjectName.value.trim();
    const target = els.newProjectTarget.value.trim();
    if (!name || !target) return;
    const selectedId = els.editProjectSelect.value;

    if (selectedId) {
      const project = findProject(selectedId);
      if (!project) return;
      const oldName = project.name;
      project.name = name;
      project.department = els.newProjectDepartment.value;
      project.location = els.newProjectLocation.value.trim();
      project.target = target;
      addAudit("Manager", "Edited project " + oldName + " to " + project.name + ".");
      showToast("Project updated.");
    } else {
      const project = {
        id: uniqueProjectId(name),
        name,
        department: els.newProjectDepartment.value,
        location: els.newProjectLocation.value.trim(),
        target,
        status: "Active",
        capacity: 4
      };
      state.projects.push(project);
      addAudit("Manager", "Added project " + project.name + ".");
      showToast("Project added to scheduler.");
    }

    clearProjectForm();
    renderStaticControls();
    render();
  }

  function fillProjectForm(projectId) {
    const project = findProject(projectId);
    if (!project) {
      clearProjectForm();
      return;
    }
    els.editProjectSelect.value = project.id;
    els.projectFormMode.value = "edit";
    els.newProjectName.value = project.name;
    els.newProjectDepartment.value = project.department;
    els.newProjectLocation.value = project.location || "";
    els.newProjectTarget.value = project.target || "";
    els.projectSubmitBtn.textContent = "Update project";
    els.deleteProjectBtn.disabled = false;
  }

  function clearProjectForm() {
    els.projectForm.reset();
    els.editProjectSelect.value = "";
    els.projectFormMode.value = "add";
    els.projectSubmitBtn.textContent = "Add project";
    els.deleteProjectBtn.disabled = true;
    if (state.departments.length) {
      els.newProjectDepartment.value = state.departments[0];
    }
  }

  function deleteSelectedProject() {
    const projectId = els.editProjectSelect.value;
    if (!projectId) {
      showToast("Select a project to delete.");
      return;
    }
    deleteProject(projectId);
  }

  function deleteProject(projectId) {
    if (!canUsePermission("manage")) {
      showToast("This profile cannot delete projects.");
      return;
    }
    const project = findProject(projectId);
    if (!project) return;
    state.projects = state.projects.filter((item) => item.id !== projectId);
    const removedAssignments = state.assignments.filter((assignment) => assignment.projectId === projectId).length;
    state.assignments = state.assignments.filter((assignment) => assignment.projectId !== projectId);
    if (filters.project === projectId) filters.project = "all";
    addAudit("Manager", "Deleted project " + project.name + " and removed " + removedAssignments + " assignment link(s).");
    clearProjectForm();
    renderStaticControls();
    render();
    showToast("Project deleted.");
  }

  function renderMoveControls() {
    const memberId = els.moveMemberSelect.value || sortedMembers()[0]?.id || "";
    if (memberId && els.moveMemberSelect.value !== memberId) {
      els.moveMemberSelect.value = memberId;
    }
    const row = createMemberView(findMember(memberId), ui.activeDate);
    const assignedProjects = row?.projects || [];
    els.moveFromProject.innerHTML = assignedProjects.length
      ? assignedProjects.map((project) => option(project.id, project.name)).join("")
      : option("", "No assigned project");
    renderMoveToProjects();
  }

  function renderMoveToProjects() {
    const fromProjectId = els.moveFromProject.value;
    const options = state.projects
      .filter((project) => project.id !== fromProjectId)
      .map((project) => option(project.id, project.name))
      .join("");
    els.moveToProject.innerHTML = options || option("", "No project available");
  }

  function moveResource(event) {
    event.preventDefault();
    if (!canUsePermission("manage")) {
      showToast("This profile cannot move resources.");
      return;
    }
    const memberId = els.moveMemberSelect.value;
    const fromProjectId = els.moveFromProject.value;
    const toProjectId = els.moveToProject.value;
    const member = findMember(memberId);
    const fromProject = findProject(fromProjectId);
    const toProject = findProject(toProjectId);
    if (!member || !fromProject || !toProject) {
      showToast("Choose a valid resource and project move.");
      return;
    }
    const assignment = state.assignments.find((item) => (
      item.date === ui.activeDate &&
      item.memberId === memberId &&
      item.projectId === fromProjectId &&
      item.status === "Assigned"
    ));
    if (!assignment) {
      showToast("This resource is not assigned to the selected source project.");
      return;
    }
    const existingTarget = state.assignments.find((item) => (
      item.date === ui.activeDate &&
      item.memberId === memberId &&
      item.projectId === toProjectId &&
      item.status === "Assigned"
    ));
    if (existingTarget) {
      existingTarget.notes = els.moveNotes.value.trim() || existingTarget.notes;
      existingTarget.updatedBy = "Manager";
      existingTarget.updatedAt = new Date().toISOString();
      state.assignments = state.assignments.filter((item) => item.id !== assignment.id);
    } else {
      assignment.projectId = toProjectId;
      assignment.notes = els.moveNotes.value.trim() || assignment.notes;
      assignment.updatedBy = "Manager";
      assignment.updatedAt = new Date().toISOString();
    }
    ui.selectedMemberId = memberId;
    addAudit("Manager", "Moved " + member.name + " from " + fromProject.name + " to " + toProject.name + ".");
    els.moveNotes.value = "";
    render();
    showToast("Resource moved to " + toProject.name + ".");
  }

  function handlePlannerDragStart(event) {
    if (event.target.closest("[data-remove-member]")) return;
    const card = event.target.closest("[data-member]");
    if (!card) return;
    event.dataTransfer.setData("text/plain", card.dataset.member);
    event.dataTransfer.setData("application/x-source-project", card.dataset.sourceProject || "");
    event.dataTransfer.effectAllowed = "move";
    card.classList.add("dragging");
  }

  function handlePlannerDragOver(event) {
    const column = plannerDropTarget(event.target);
    if (!column) return;
    event.preventDefault();
    column.classList.add("drop-target");
  }

  function handlePlannerDragLeave(event) {
    const column = plannerDropTarget(event.target);
    if (!column || column.contains(event.relatedTarget)) return;
    column.classList.remove("drop-target");
  }

  function clearPlannerDragState() {
    document.querySelectorAll(".drop-target, .dragging").forEach((element) => element.classList.remove("drop-target", "dragging"));
  }

  function handlePlannerDrop(event) {
    const column = plannerDropTarget(event.target);
    if (!column) return;
    event.preventDefault();
    clearPlannerDragState();
    const memberId = event.dataTransfer.getData("text/plain");
    applyPlannerDrop(memberId, column);
  }

  function handlePlannerPointerDown(event) {
    if (event.button !== 0) return;
    if (event.target.closest("[data-remove-member]")) return;
    const card = event.target.closest("[data-member]");
    if (!card || !els.projectBoard.contains(card)) return;
    plannerPointerDrag = {
      memberId: card.dataset.member,
      sourceProjectId: card.dataset.sourceProject || "",
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      card
    };
  }

  function handlePlannerPointerMove(event) {
    if (!plannerPointerDrag) return;
    const distance = Math.abs(event.clientX - plannerPointerDrag.startX) + Math.abs(event.clientY - plannerPointerDrag.startY);
    if (!plannerPointerDrag.active && distance < 10) return;
    plannerPointerDrag.active = true;
    plannerPointerDrag.card.classList.add("dragging");
    document.querySelectorAll(".drop-target").forEach((column) => column.classList.remove("drop-target"));
    const column = plannerDropTarget(document.elementFromPoint(event.clientX, event.clientY));
    if (column) column.classList.add("drop-target");
    event.preventDefault();
  }

  function handlePlannerPointerUp(event) {
    if (!plannerPointerDrag) return;
    const drag = plannerPointerDrag;
    plannerPointerDrag = null;
    const column = plannerDropTarget(document.elementFromPoint(event.clientX, event.clientY));
    clearPlannerDragState();
    if (!drag.active || !column) return;
    ui.ignoreNextPlannerClick = true;
    applyPlannerDrop(drag.memberId, column);
  }

  function plannerDropTarget(target) {
    return target?.closest?.("[data-drop-project], [data-drop-status]") || null;
  }

  function applyPlannerDrop(memberId, column) {
    if (column.dataset.dropProject) {
      assignDraggedResource(memberId, column.dataset.dropProject);
      return;
    }
    moveDraggedResourceToStatus(memberId, column.dataset.dropStatus);
  }

  function assignDraggedResource(memberId, projectId) {
    if (!canUsePermission("manage")) {
      showToast("This profile can view the Project Planner only.");
      return;
    }
    const member = findMember(memberId);
    const project = findProject(projectId);
    if (!member || !project) {
      showToast("Drop the resource on a valid project.");
      return;
    }
    const currentAssignments = state.assignments.filter((assignment) => assignment.memberId === memberId && assignment.date === ui.activeDate);
    const current = currentAssignments.find((assignment) => assignment.status === "Assigned") || {};
    state.assignments = state.assignments.filter((assignment) => !(assignment.memberId === memberId && assignment.date === ui.activeDate));
    state.assignments.push(createAssignment(memberId, projectId, "Assigned", current.shift || "Day", current.workType || project.target || "Site work", current.notes || "Moved by drag and drop in Project Planner.", activeUser?.name || "Planner", {
      date: ui.activeDate,
      siteFrom: current.siteFrom || "",
      siteTo: current.siteTo || "",
      vehicleNumber: current.vehicleNumber || member.vehicle || "",
      siteLocation: current.siteLocation || project.location || "",
      reportingManagerId: current.reportingManagerId || "",
      reportingManagerName: current.reportingManagerName || "",
      projectContactId: current.projectContactId || "",
      projectContactName: current.projectContactName || "",
      clientContact: current.clientContact || "",
      tools: current.tools || ""
    }));
    ui.selectedMemberId = memberId;
    addAudit(activeUser?.name || "Planner", "Dragged " + member.name + " to " + project.name + " on " + formatDate(ui.activeDate) + ".");
    render();
    showToast(member.name + " assigned to " + project.name + ".");
  }

  function moveDraggedResourceToStatus(memberId, status) {
    if (!canUsePermission("manage")) {
      showToast("This profile can view the Project Planner only.");
      return;
    }
    const member = findMember(memberId);
    if (!member) {
      showToast("Drop a valid resource.");
      return;
    }
    if (status === "Leave") {
      removeMemberAssignments(memberId, ui.activeDate);
      state.assignments.push(createAssignment(memberId, "", "Leave", "Day", "Leave", "Moved to leave from Project Planner.", activeUser?.name || "Planner"));
      addAudit(activeUser?.name || "Planner", "Moved " + member.name + " to Leave on " + formatDate(ui.activeDate) + ".");
      ui.selectedMemberId = memberId;
      render();
      showToast(member.name + " moved to Leave.");
      return;
    }
    removeMemberAssignments(memberId, ui.activeDate);
    addAudit(activeUser?.name || "Planner", "Removed " + member.name + " from projects and moved to Available on " + formatDate(ui.activeDate) + ".");
    ui.selectedMemberId = memberId;
    render();
    showToast(member.name + " moved back to Available.");
  }

  function removePlannerProjectAssignment(memberId, projectId) {
    if (!canUsePermission("manage")) {
      showToast("This profile can view the Project Planner only.");
      return;
    }
    const member = findMember(memberId);
    const project = findProject(projectId);
    if (!member || !project) {
      showToast("Choose a valid resource and project.");
      return;
    }
    const before = state.assignments.length;
    state.assignments = state.assignments.filter((assignment) => !(
      assignment.memberId === memberId &&
      assignment.projectId === projectId &&
      assignment.date === ui.activeDate &&
      assignment.status === "Assigned"
    ));
    if (state.assignments.length === before) {
      showToast("No assignment found to remove.");
      return;
    }
    ui.selectedMemberId = memberId;
    addAudit(activeUser?.name || "Planner", "Removed " + member.name + " from " + project.name + " on " + formatDate(ui.activeDate) + ".");
    render();
    showToast(member.name + " removed from " + project.name + ".");
  }

  function openScheduleDialog() {
    if (!canUsePermission("schedule")) {
      showToast("This profile does not have permission to schedule resources.");
      return;
    }
    els.scheduleFromDate.value = ui.activeDate;
    els.scheduleToDate.value = ui.activeDate;
    els.scheduleShift.value = "Day";
    els.scheduleSiteFrom.value = "";
    els.scheduleSiteTo.value = "";
    els.scheduleVehicleNumber.value = "";
    els.scheduleSiteLocation.value = "";
    els.scheduleClientContact.value = "";
    els.scheduleActivity1.value = "";
    els.scheduleActivity2.value = "";
    els.scheduleActivity3.value = "";
    els.scheduleTools1.value = "";
    els.scheduleTools2.value = "";
    els.scheduleTools3.value = "";
    Array.from(els.scheduleTechnician.options).forEach((option) => {
      option.selected = false;
    });
    els.scheduleEngineer.value = "";
    els.scheduleProjectContact.value = "";
    if (els.scheduleProject1.options.length > 1) els.scheduleProject1.selectedIndex = 1;
    els.scheduleProject2.selectedIndex = 0;
    els.scheduleProject3.selectedIndex = 0;
    if (typeof els.scheduleDialog.showModal === "function") {
      els.scheduleDialog.showModal();
    } else {
      els.scheduleDialog.setAttribute("open", "open");
    }
  }

  function closeScheduleDialog() {
    if (typeof els.scheduleDialog.close === "function") {
      els.scheduleDialog.close();
    } else {
      els.scheduleDialog.removeAttribute("open");
    }
  }

  function saveScheduleBatch(event) {
    event.preventDefault();
    const technicianIds = Array.from(els.scheduleTechnician.selectedOptions).map((option) => option.value).filter(Boolean);
    const engineerId = els.scheduleEngineer.value;
    const resourceIds = Array.from(new Set(technicianIds.concat(engineerId).filter(Boolean)));
    const manager = findMember(els.scheduleManager.value);
    const projectContact = findMember(els.scheduleProjectContact.value);
    const fromDate = els.scheduleFromDate.value || ui.activeDate;
    const toDate = els.scheduleToDate.value || fromDate;
    const scheduleDates = datesBetween(fromDate, toDate);
    const projectActivities = [
      { line: 1, projectId: els.scheduleProject1.value, activity: els.scheduleActivity1.value.trim(), tools: els.scheduleTools1.value.trim() },
      { line: 2, projectId: els.scheduleProject2.value, activity: els.scheduleActivity2.value.trim(), tools: els.scheduleTools2.value.trim() },
      { line: 3, projectId: els.scheduleProject3.value, activity: els.scheduleActivity3.value.trim(), tools: els.scheduleTools3.value.trim() }
    ].filter((item) => item.projectId && item.activity);

    if (!technicianIds.length) {
      showToast("Choose at least one technician.");
      return;
    }
    if (!engineerId) {
      showToast("Choose an engineer name.");
      return;
    }
    if (!manager) {
      showToast("Choose a reporting manager.");
      return;
    }
    if (!scheduleDates.length) {
      showToast("Choose a valid from date and to date.");
      return;
    }
    if (!els.scheduleShift.value || !els.scheduleSiteFrom.value || !els.scheduleSiteTo.value) {
      showToast("Choose shift and shift time from/to.");
      return;
    }
    if (!projectContact) {
      showToast("Choose a project contact person.");
      return;
    }
    if (!els.scheduleProject1.value || !els.scheduleActivity1.value.trim()) {
      showToast("Project 1 and its activity details are mandatory.");
      return;
    }
    if (!projectActivities.length) {
      showToast("Add at least one project activity.");
      return;
    }

    const previousDate = ui.activeDate;
    scheduleDates.forEach((scheduleDate) => {
      resourceIds.forEach((memberId) => {
        removeMemberAssignments(memberId, scheduleDate);
        projectActivities.forEach((item) => {
          const project = findProject(item.projectId);
          const note = [
            "Project " + item.line + " Activity: " + item.activity,
            item.tools ? "Required Tools: " + item.tools : "",
            manager ? "Reporting Manager: " + manager.name : "",
            projectContact ? "Project Contact: " + projectContact.name : "",
            els.scheduleClientContact.value.trim() ? "Client Site Contact: " + els.scheduleClientContact.value.trim() : ""
          ].filter(Boolean).join(" | ");
          state.assignments.push(createAssignment(memberId, item.projectId, "Assigned", els.scheduleShift.value, item.activity, note, activeUser?.name || "Scheduler", {
            date: scheduleDate,
            projectLine: item.line,
            tools: item.tools,
            siteFrom: els.scheduleSiteFrom.value,
            siteTo: els.scheduleSiteTo.value,
            vehicleNumber: els.scheduleVehicleNumber.value.trim(),
            siteLocation: els.scheduleSiteLocation.value.trim() || project?.location || "",
            reportingManagerId: manager?.id || "",
            reportingManagerName: manager?.name || "",
            projectContactId: projectContact?.id || "",
            projectContactName: projectContact?.name || "",
            clientContact: els.scheduleClientContact.value.trim()
          }));
          if (project) {
            project.target = project.target || item.activity;
          }
        });
      });
    });
    ui.activeDate = previousDate;
    if (fromDate !== previousDate) {
      ui.activeDate = fromDate;
    }
    addAudit(activeUser?.name || "Scheduler", "Scheduled " + resourceIds.length + " resource(s) across " + projectActivities.length + " project activity line(s) from " + formatDate(fromDate) + " to " + formatDate(toDate) + ".");
    closeScheduleDialog();
    render();
    showToast("Resource schedule saved.");
  }

  function submitEngineerRequest(event) {
    event.preventDefault();
    const member = findMember(ui.engineerMemberId);
    const message = els.requestMessage.value.trim();
    if (!member || !message) return;
    state.requests.push({
      id: cryptoRandomId(),
      date: ui.activeDate,
      memberId: member.id,
      type: els.requestType.value,
      message,
      status: "Submitted",
      submittedAt: new Date().toISOString()
    });
    addAudit(member.name, "Submitted engineer update: " + els.requestType.value + ".");
    els.requestMessage.value = "";
    render();
    showToast("Update submitted to manager view.");
  }

  function submitResourceRequest(event) {
    event.preventDefault();
    if (!els.resourceRequestForm.checkValidity()) {
      els.resourceRequestForm.reportValidity();
      showToast("Complete all mandatory request fields before submitting.");
      return;
    }
    const textFields = [els.requestActivity, els.requestLocation, els.requestClientName];
    if (textFields.some((field) => !field.value.trim())) {
      showToast("Complete all mandatory request fields before submitting.");
      return;
    }
    if (!els.requestScopeDocument.files.length) {
      els.requestScopeDocument.reportValidity();
      showToast("Attach the scope of work document before submitting.");
      return;
    }
    const technicians = Number(els.requestTechnicianCount.value || 0);
    const engineers = Number(els.requestEngineerCount.value || 0);
    if (technicians + engineers <= 0) {
      showToast("Request at least one technician or engineer.");
      return;
    }
    const fromDate = els.requestDate.value;
    const toDate = els.requestToDate.value || fromDate;
    if (new Date(toDate + "T00:00:00") < new Date(fromDate + "T00:00:00")) {
      showToast("To Date cannot be before From Date.");
      return;
    }
    const projectInfo = resolveRequestedProject(technicians + engineers);
    if (!projectInfo) return;
    const request = {
      id: cryptoRandomId(),
      requesterName: activeUser?.name || "Requester",
      requesterEmail: activeUser?.email || "",
      activity: els.requestActivity.value.trim(),
      date: fromDate,
      fromDate,
      toDate,
      time: els.requestTime.value,
      shiftType: els.requestShiftType.value,
      location: els.requestLocation.value.trim(),
      projectId: projectInfo.projectId,
      projectName: projectInfo.projectName,
      newProjectDetails: projectInfo.newProjectDetails,
      technicians,
      engineers,
      clientName: els.requestClientName.value.trim(),
      scopeDocument: els.requestScopeDocument.files[0]?.name || "",
      status: "Submitted to Project Coordinator",
      submittedAt: new Date().toISOString()
    };
    state.resourceRequests.push(request);
    addAudit(request.requesterName, "Submitted resource request for " + request.projectName + ".");
    els.resourceRequestForm.reset();
    els.requestDate.value = ui.activeDate;
    els.requestToDate.value = ui.activeDate;
    syncResourceRequestProjectFields();
    renderStaticControls();
    render();
    showToast("Resource request submitted to Project Coordinator.");
  }

  function resolveRequestedProject(defaultCapacity) {
    const selectedProject = els.requestProjectName.value;
    if (!selectedProject) {
      showToast("Choose a project name.");
      return null;
    }
    if (selectedProject !== "__new__") {
      const project = findProject(selectedProject);
      return {
        projectId: selectedProject,
        projectName: project?.name || selectedProject,
        newProjectDetails: null
      };
    }
    if (!canCreateProjectFromRequest()) {
      showToast("Only Project Manager, Project Engineer, Engineer, Coordinator, or Administrator can add a new project from a resource request.");
      return null;
    }
    const projectName = els.requestNewProjectName.value.trim();
    const department = els.requestNewProjectDepartment.value;
    const location = els.requestNewProjectLocation.value.trim();
    const scope = els.requestNewProjectScope.value.trim();
    if (!projectName || !department || !location || !scope) {
      showToast("Complete all new project details before submitting.");
      return null;
    }
    let project = state.projects.find((item) => item.name.toLowerCase() === projectName.toLowerCase());
    if (!project) {
      project = {
        id: uniqueProjectId(projectName),
        name: projectName,
        department,
        location,
        target: scope,
        status: "Active",
        capacity: Math.max(1, defaultCapacity || 1)
      };
      state.projects.push(project);
      addAudit(activeUser?.name || "Requester", "Added new project from resource request: " + projectName + ".");
    }
    return {
      projectId: project.id,
      projectName: project.name,
      newProjectDetails: {
        department,
        location,
        scope
      }
    };
  }

  function canCreateProjectFromRequest() {
    if (!activeUser) return true;
    if (canUsePermission("manage")) return true;
    return ["project_manager", "project_engineer", "engineer"].includes(normalizeRole(activeUser.role));
  }

  function syncResourceRequestProjectFields() {
    if (!els.requestNewProjectFields) return;
    const addingNewProject = els.requestProjectName.value === "__new__";
    els.requestNewProjectFields.hidden = !addingNewProject;
    [els.requestNewProjectName, els.requestNewProjectLocation, els.requestNewProjectScope].forEach((field) => {
      field.required = addingNewProject;
      field.disabled = !addingNewProject;
    });
    els.requestNewProjectDepartment.required = addingNewProject;
    els.requestNewProjectDepartment.disabled = !addingNewProject;
    if (els.requestNewProjectHint) {
      els.requestNewProjectHint.textContent = canCreateProjectFromRequest()
        ? "Complete the project details. The project will be added to the project list with this request."
        : "Only Project Manager, Project Engineer, Engineer, Coordinator, or Administrator can add new project details.";
    }
  }

  function publishSchedule() {
    if (!canUsePermission("schedule")) {
      showToast("This profile cannot publish schedules.");
      return;
    }
    state.published[ui.activeDate] = new Date().toISOString();
    addAudit("Manager", "Marked schedule ready for " + formatDate(ui.activeDate) + ".");
    render();
    showToast("Schedule marked ready.");
  }

  function updatePublishStatus() {
    const publishedAt = state.published[ui.activeDate];
    els.syncStatus.textContent = publishedAt ? "Ready since " + formatTime(publishedAt) : "Draft schedule";
  }

  function copySourceSchedule() {
    if (!canAccessView("settings")) {
      showToast("This profile does not have permission to use Settings actions.");
      return;
    }
    if (ui.activeDate === SOURCE_DATE) {
      showToast("This is already the sample day.");
      return;
    }
    const source = state.assignments.filter((assignment) => assignment.date === SOURCE_DATE);
    state.assignments = state.assignments.filter((assignment) => assignment.date !== ui.activeDate);
    source.forEach((assignment) => {
      state.assignments.push({
        ...assignment,
        id: cryptoRandomId(),
        date: ui.activeDate,
        updatedBy: "Manager",
        updatedAt: new Date().toISOString()
      });
    });
    addAudit("Manager", "Copied sample day schedule to " + formatDate(ui.activeDate) + ".");
    render();
    showToast("Sample schedule copied to selected date.");
  }

  function clearFilters() {
    filters.department = "all";
    filters.status = "all";
    filters.project = "all";
    filters.query = "";
    els.memberSearch.value = "";
    render();
  }

  function exportCsv() {
    const rows = state.members.map((member) => createMemberView(member, ui.activeDate)).filter(matchesFilters);
    const header = ["Date", "Name", "Department", "Role", "Team", "Vehicle", "Status", "Shift", "Site Time", "Site Location", "Project / Location", "Work Focus", "Required Tools", "Project Contact", "Client Site Contact", "Notes"];
    const body = rows.map((row) => [
      ui.activeDate,
      row.member.name,
      row.member.department,
      row.member.role,
      row.member.team,
      row.vehicleNumber || row.member.vehicle,
      row.status,
      row.shift,
      [row.siteFrom, row.siteTo].filter(Boolean).join(" - "),
      row.siteLocation,
      row.projects.map((project) => project.name).join("; ") || row.status,
      rowWorkFocus(row, ""),
      row.tools.join("; "),
      row.projectContactName,
      row.clientContact,
      row.notes.join("; ")
    ]);
    downloadFile("nx-resource-schedule-" + ui.activeDate + ".csv", toCsv([header].concat(body)), "text/csv");
  }

  function renderReportFieldList() {
    els.reportFieldList.innerHTML = REPORT_FIELDS.map((field) => `
      <label class="report-field-option">
        <input type="checkbox" name="reportField" value="${escapeHtml(field.id)}" ${field.default ? "checked" : ""}>
        <span>${escapeHtml(field.label)}</span>
      </label>
    `).join("");
  }

  function selectedReportFields() {
    return Array.from(els.reportFieldList.querySelectorAll("input[name='reportField']:checked"))
      .map((input) => input.value)
      .filter((fieldId) => REPORT_FIELDS.some((field) => field.id === fieldId));
  }

  function openAttendanceReportBuilder() {
    if (!canUsePermission("export")) {
      showToast("This profile does not have permission to export attendance.");
      return;
    }
    if (!canAccessView("reports")) {
      showToast("This profile does not have permission for the Reports module.");
      return;
    }
    els.reportModule.value = "attendance";
    els.reportPeriod.value = "daily";
    els.reportDate.value = ui.activeDate;
    els.reportMonth.value = monthValueForDate(ui.activeDate);
    syncReportPeriodControls();
    renderReportBuilderFields();
    setView("reports");
  }

  function reportFieldsForModule(module) {
    return module === "attendance" ? ATTENDANCE_REPORT_FIELDS : REPORT_FIELDS;
  }

  function renderReportBuilderFields() {
    if (!els.reportBuilderFields) return;
    const module = els.reportModule?.value || "projectPlanner";
    els.reportBuilderFields.innerHTML = reportFieldsForModule(module).map((field) => `
      <label class="report-field-option">
        <input type="checkbox" name="reportBuilderField" value="${escapeHtml(field.id)}" ${field.default ? "checked" : ""}>
        <span>${escapeHtml(field.label)}</span>
      </label>
    `).join("");
  }

  function selectedReportBuilderFields() {
    const module = els.reportModule?.value || "projectPlanner";
    return Array.from(els.reportBuilderFields.querySelectorAll("input[name='reportBuilderField']:checked"))
      .map((input) => input.value)
      .filter((fieldId) => reportFieldsForModule(module).some((field) => field.id === fieldId));
  }

  function syncReportPeriodControls() {
    if (!els.reportPeriod || !els.reportDate || !els.reportMonth) return;
    const isMonthly = els.reportPeriod.value === "monthly";
    const isCustom = els.reportPeriod.value === "custom";
    if (!els.reportDate.value) els.reportDate.value = ui.activeDate;
    if (!els.reportMonth.value) els.reportMonth.value = monthValueForDate(ui.activeDate);
    if (els.reportFromDate && !els.reportFromDate.value) els.reportFromDate.value = ui.activeDate;
    if (els.reportToDate && !els.reportToDate.value) els.reportToDate.value = ui.activeDate;
    els.reportDate.disabled = isMonthly || isCustom;
    els.reportDate.required = !isMonthly && !isCustom;
    els.reportMonth.disabled = !isMonthly;
    els.reportMonth.required = isMonthly;
    if (els.reportFromDate && els.reportToDate) {
      els.reportFromDate.disabled = !isCustom;
      els.reportToDate.disabled = !isCustom;
      els.reportFromDate.required = isCustom;
      els.reportToDate.required = isCustom;
    }
  }

  function handleReportBuilderSubmit(event) {
    event.preventDefault();
    if (!canUsePermission("export")) {
      showToast("This profile does not have permission to export reports.");
      return;
    }
    const module = els.reportModule.value;
    const format = els.reportFormat.value;
    const fields = selectedReportBuilderFields();
    if (module !== "attendance" && !fields.length) {
      showToast("Choose at least one report field.");
      return;
    }
    const dates = selectedReportDates();
    if (!dates.length) {
      showToast("Choose a valid report date or month.");
      return;
    }
    const employeeId = els.reportEmployee.value || "all";
    const title = module === "attendance" ? "NX Attendance Report" : "NX Project Planner Report";
    const periodLabel = reportPeriodLabel(dates);
    const employeeLabel = employeeId === "all" ? "All employees" : findMember(employeeId)?.name || "Selected employee";
    const filename = "nx-" + (module === "attendance" ? "attendance" : "project-planner") + "-" + slugify(periodLabel + "-" + employeeLabel);

    if (module === "attendance") {
      exportAttendanceMatrixReport({
        format,
        dates,
        rows: attendanceMatrixRows(dates, employeeId),
        periodLabel,
        employeeLabel,
        filename
      });
      return;
    }

    const rows = reportRowsForModule(module, dates, employeeId);
    const html = buildReportBuilderHtml({ title, module, fields, rows, periodLabel, employeeLabel });

    if (format === "csv") {
      downloadFile(filename + ".csv", reportRowsToCsv(module, fields, rows), "text/csv;charset=utf-8");
      showToast("CSV report created.");
      return;
    }
    if (format === "excel") {
      downloadFile(filename + ".xls", html, "application/vnd.ms-excel;charset=utf-8");
      showToast("Excel report created.");
      return;
    }
    printReportHtml(html);
  }

  function exportAttendanceMatrixReport({ format, dates, rows, periodLabel, employeeLabel, filename }) {
    const html = buildAttendanceMatrixReportHtml({ dates, rows, periodLabel, employeeLabel });
    if (format === "csv") {
      downloadFile(filename + ".csv", attendanceMatrixToCsv(dates, rows, periodLabel, employeeLabel), "text/csv;charset=utf-8");
      showToast("Attendance CSV created.");
      return;
    }
    if (format === "excel") {
      downloadFile(filename + ".xls", html, "application/vnd.ms-excel;charset=utf-8");
      showToast("Attendance Excel report created.");
      return;
    }
    printReportHtml(html);
  }

  function attendanceMatrixToCsv(dates, rows, periodLabel, employeeLabel) {
    const header = [
      "Sl.No",
      "Emp ID",
      "Emp Detail",
      ...dates.map(weekdayShort),
      "Remarks",
      ...ATTENDANCE_TOTAL_COLUMNS.map((item) => item.label),
      "Total"
    ];
    const dateHeader = [
      "",
      "",
      "Employee: " + employeeLabel,
      ...dates.map(dayMonthNumeric),
      "",
      ...ATTENDANCE_TOTAL_COLUMNS.map((item) => item.title),
      ""
    ];
    const body = rows.map((row, index) => [
      index + 1,
      row.staffCode,
      [row.member.name, row.member.designation || row.member.role, row.member.department].filter(Boolean).join(" | "),
      ...row.days.map((day) => day.code),
      row.remarks,
      ...ATTENDANCE_TOTAL_COLUMNS.map((item) => row.totals[item.code] || 0),
      row.total
    ]);
    return toCsv([["Employee Attendance - " + periodLabel], header, dateHeader].concat(body));
  }

  function buildAttendanceMatrixReportHtml({ dates, rows, periodLabel, employeeLabel }) {
    const baseHref = window.location.href.split("#")[0].replace(/[^/]*$/, "");
    return `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8">
        <base href="${escapeHtml(baseHref)}">
        <title>NX Attendance Report</title>
        <style>
          @page { size: A3 landscape; margin: 10mm; }
          body { font-family: Arial, sans-serif; color: #17211f; margin: 18px; }
          .report-header { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; margin-bottom: 12px; border-bottom: 2px solid #d8c7f6; padding-bottom: 12px; }
          .report-logo { width: 150px; height: auto; object-fit: contain; }
          h1 { margin: 0 0 6px; color: #4c1d95; font-size: 22px; }
          p { margin: 2px 0; color: #6b6475; font-size: 11px; }
          table { width: max-content; min-width: 100%; border-collapse: collapse; table-layout: auto; font-size: 8.5px; }
          th, td { border: 1px solid #333; padding: 4px 3px; text-align: center; vertical-align: middle; }
          .attendance-sheet-title { background: #d9d9d9; color: #111827; font-weight: 800; font-size: 13px; }
          .attendance-fixed-col { width: 44px; background: #f4b183; color: #111827; }
          .attendance-detail-col { width: 150px; background: #f4b183; color: #111827; }
          .attendance-day-col, .attendance-date-col { width: 31px; background: #2f5597; color: #fff; }
          .attendance-remarks-col { width: 110px; background: #bdd7ee; color: #111827; }
          .attendance-calculation-head { background: #f8f4ff; color: #111827; }
          .attendance-total-head { width: 34px; background: #f8f4ff; color: #111827; }
          .attendance-employee-cell { text-align: left; white-space: normal; }
          .attendance-employee-cell strong { display: block; }
          .attendance-employee-cell span { display: block; color: #555; font-size: 7.5px; }
          .attendance-remarks-cell { text-align: left; font-size: 7.5px; }
          .attendance-sheet-code { font-weight: 800; }
          .attendance-code-present { background: #e7f7ec; color: #166534; }
          .attendance-code-holiday { background: #f3f4f6; color: #374151; }
          .attendance-code-absent { background: #fee2e2; color: #991b1b; }
          .attendance-code-annual { background: #f3e8ff; color: #6d28d9; }
          .attendance-code-sick { background: #fef3c7; color: #92400e; }
          .attendance-code-available { background: #eef2ff; color: #3730a3; }
          .attendance-total-cell { background: #fff; font-weight: 700; }
          .attendance-total-cell.strong { background: #fde68a; }
          .signatures { display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; margin-top: 34px; font-size: 11px; }
          .signature-line { border-top: 1px solid #333; padding-top: 7px; }
        </style>
      </head>
      <body>
        <div class="report-header">
          <div>
            <h1>NX Attendance Report</h1>
            <p>Period: ${escapeHtml(periodLabel)}</p>
            <p>Employee: ${escapeHtml(employeeLabel)}</p>
            <p>Generated by: ${escapeHtml(activeUser?.name || "NX Scheduler")}</p>
          </div>
          <img class="report-logo" src="assets/nx-logo.jpg" alt="NX Digital Technology logo">
        </div>
        <table>
          <thead>${attendanceMatrixHeadHtml(dates)}</thead>
          <tbody>${attendanceMatrixBodyHtml(rows, dates)}</tbody>
        </table>
        <div class="signatures">
          <div class="signature-line">Prepared By</div>
          <div class="signature-line">Line Manager</div>
          <div class="signature-line">HR Manager</div>
        </div>
      </body>
      </html>
    `;
  }

  function selectedReportDates() {
    if (els.reportPeriod.value === "monthly") {
      return datesForReportMonth(els.reportMonth.value || monthValueForDate(ui.activeDate));
    }
    if (els.reportPeriod.value === "custom") {
      return datesBetween(els.reportFromDate.value || ui.activeDate, els.reportToDate.value || els.reportFromDate.value || ui.activeDate);
    }
    const date = els.reportDate.value || ui.activeDate;
    return date ? [date] : [];
  }

  function datesForReportMonth(monthValue) {
    if (!/^\d{4}-\d{2}$/.test(monthValue || "")) return [];
    const [year, month] = monthValue.split("-").map(Number);
    const end = new Date(year, month, 0);
    return datesBetween(monthValue + "-01", toIsoDate(end));
  }

  function reportPeriodLabel(dates) {
    if (els.reportPeriod.value === "monthly") {
      const monthValue = els.reportMonth.value || monthValueForDate(dates[0] || ui.activeDate);
      const date = new Date(monthValue + "-01T00:00:00");
      return date.toLocaleDateString(undefined, { year: "numeric", month: "long" });
    }
    if (els.reportPeriod.value === "custom") {
      return formatShortDate(dates[0] || ui.activeDate) + " to " + formatShortDate(dates[dates.length - 1] || dates[0] || ui.activeDate);
    }
    return formatDate(dates[0] || ui.activeDate);
  }

  function reportRowsForModule(module, dates, employeeId) {
    const rows = dates.flatMap((date) => state.members
      .map((member) => createMemberView(member, date))
      .filter(Boolean)
      .filter((row) => employeeId === "all" || row.member.id === employeeId));
    if (module === "attendance") {
      return rows.map(attendanceReportRow);
    }
    return rows
      .filter((row) => row.status === "Assigned")
      .flatMap((row) => row.projects.map((project) => projectPlannerReportRow(row, project, row.date)));
  }

  function projectPlannerReportRow(row, project, date) {
    return {
      date: formatDate(date),
      project: project.name,
      resource: row.member.name,
      department: row.member.department,
      role: row.member.role,
      shift: row.shift,
      time: [row.siteFrom, row.siteTo].filter(Boolean).join(" - "),
      vehicle: row.vehicleNumber || row.member.vehicle || "-",
      location: row.siteLocation || project.location || "-",
      activity: rowWorkFocus(row, project.target || "-"),
      tools: row.tools.join(" | "),
      projectContact: row.projectContactName || "-",
      clientContact: row.clientContact || "-"
    };
  }

  function attendanceReportRow(row) {
    const attendance = attendanceCode(row);
    const projectSite = row.projects.length
      ? row.projects.map((project) => project.name + " / " + (row.siteLocation || project.location || "-")).join("; ")
      : row.status === "Leave" ? attendance.label : "Available for assignment";
    return {
      date: formatDate(row.date),
      resource: row.member.name,
      department: row.member.department,
      role: row.member.role,
      attendanceCode: attendance.code,
      attendanceStatus: attendance.label,
      project: projectSite,
      shift: row.shift || "-",
      time: [row.siteFrom, row.siteTo].filter(Boolean).join(" - "),
      vehicle: row.vehicleNumber || row.member.vehicle || "-",
      activity: rowWorkFocus(row, attendance.label)
    };
  }

  function reportRowsToCsv(module, fields, rows) {
    const header = fields.map((fieldId) => reportFieldLabel(fieldId, module));
    const body = rows.map((row) => fields.map((fieldId) => normalizeReportValue(row[fieldId])));
    return toCsv([header].concat(body));
  }

  function buildReportBuilderHtml({ title, module, fields, rows, periodLabel, employeeLabel }) {
    const baseHref = window.location.href.split("#")[0].replace(/[^/]*$/, "");
    return `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8">
        <base href="${escapeHtml(baseHref)}">
        <title>${escapeHtml(title)}</title>
        <style>
          @page { size: A4 landscape; margin: 14mm; }
          body { font-family: Arial, sans-serif; color: #17211f; margin: 24px; }
          .report-header { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; margin-bottom: 18px; border-bottom: 2px solid #d8c7f6; padding-bottom: 14px; }
          .report-logo { width: 150px; height: auto; object-fit: contain; }
          h1 { margin: 0 0 6px; color: #4c1d95; font-size: 24px; }
          p { margin: 2px 0; color: #6b6475; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
          th, td { border: 1px solid #d8c7f6; padding: 7px; vertical-align: top; text-align: left; }
          th { background: #f1eafe; color: #4c1d95; text-transform: uppercase; }
          tr:nth-child(even) td { background: #fcfaff; }
        </style>
      </head>
      <body>
        <div class="report-header">
          <div>
            <h1>${escapeHtml(title)}</h1>
            <p>Period: ${escapeHtml(periodLabel)}</p>
            <p>Employee: ${escapeHtml(employeeLabel)}</p>
            <p>Generated by: ${escapeHtml(activeUser?.name || "NX Scheduler")}</p>
          </div>
          <img class="report-logo" src="assets/nx-logo.jpg" alt="NX Digital Technology logo">
        </div>
        <table>
          <thead>
            <tr>${fields.map((fieldId) => `<th>${escapeHtml(reportFieldLabel(fieldId, module))}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map((row) => `
              <tr>${fields.map((fieldId) => `<td>${escapeHtml(normalizeReportValue(row[fieldId]))}</td>`).join("")}</tr>
            `).join("") : `<tr><td colspan="${fields.length}">No rows matched this report selection.</td></tr>`}
          </tbody>
        </table>
      </body>
      </html>
    `;
  }

  function printReportHtml(html) {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showToast("Allow pop-ups to export the PDF.");
      return;
    }
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    window.setTimeout(() => printWindow.print(), 350);
    showToast("PDF report opened. Choose Save as PDF in the print window.");
  }

  function normalizeReportValue(value) {
    return value === undefined || value === null || value === "" ? "-" : value;
  }

  function openReportDialog(action) {
    if (!canUsePermission("export")) {
      showToast("This profile does not have permission to export schedules.");
      return;
    }
    ui.reportAction = action;
    els.reportDialogTitle.textContent = action === "email" ? "Email Project Planner Fields" : "Export Project Planner Fields";
    els.reportDialogHint.textContent = action === "email"
      ? "Choose the fields to include in the attached My Demo Project Planner PDF. Next you can review the recipients, email body, and attachment on this page."
      : "Choose the fields to include in the Project Planner PDF report.";
    els.reportActionBtn.textContent = action === "email" ? "Prepare Email" : "Export PDF";
    if (typeof els.reportDialog.showModal === "function") {
      els.reportDialog.showModal();
    } else {
      els.reportDialog.setAttribute("open", "open");
    }
  }

  function closeReportDialog() {
    if (typeof els.reportDialog.close === "function") {
      els.reportDialog.close();
    } else {
      els.reportDialog.removeAttribute("open");
    }
  }

  async function handleReportSubmit(event) {
    event.preventDefault();
    const fields = selectedReportFields();
    if (!fields.length) {
      showToast("Choose at least one report field.");
      return;
    }
    closeReportDialog();
    if (ui.reportAction === "email") {
      await emailProjectPlanner(fields);
    } else {
      exportProjectPlannerPdf(fields);
    }
  }

  function exportProjectPlannerPdf(fields) {
    if (!canUsePermission("export")) {
      showToast("This profile does not have permission to export schedules.");
      return;
    }
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showToast("Allow pop-ups to export the PDF.");
      return;
    }
    printWindow.document.write(buildPlannerReportHtml(fields));
    printWindow.document.close();
    printWindow.focus();
    window.setTimeout(() => printWindow.print(), 350);
    showToast("PDF report opened. Choose Save as PDF in the print window.");
  }

  async function emailProjectPlanner(fields) {
    if (!canUsePermission("export")) {
      showToast("This profile does not have permission to email schedules.");
      return;
    }
    const selectedFields = fields?.length ? fields : REPORT_FIELDS.filter((field) => field.default).map((field) => field.id);
    const subject = "My Demo Project Planner - " + formatDate(ui.activeDate);
    const body = "Dear Team,\n\nPlease find the attached Schedule for Tomorrow.\n";
    try {
      const pdfBlob = await buildPlannerPdfBlob(selectedFields);
      const filename = "my-demo-project-planner-" + ui.activeDate + ".pdf";
      openEmailSendDialog({
        subject,
        body,
        filename,
        pdfBlob,
        fields: selectedFields
      });
      showToast("Email prepared with PDF attachment.");
    } catch (error) {
      showToast("PDF email could not be prepared. Try exporting PDF instead.");
    }
  }

  function openEmailSendDialog(draft) {
    ui.pendingEmailDraft = draft;
    els.emailSendForm.reset();
    els.emailSubject.value = draft.subject;
    els.emailBody.value = draft.body;
    els.emailAttachmentName.textContent = draft.filename;
    els.emailAttachmentMeta.textContent = formatFileSize(draft.pdfBlob.size) + " PDF | " + draft.fields.length + " selected fields";
    if (typeof els.emailSendDialog.showModal === "function") {
      els.emailSendDialog.showModal();
    } else {
      els.emailSendDialog.setAttribute("open", "open");
    }
  }

  function closeEmailSendDialog() {
    ui.pendingEmailDraft = null;
    if (typeof els.emailSendDialog.close === "function") {
      els.emailSendDialog.close();
    } else {
      els.emailSendDialog.removeAttribute("open");
    }
  }

  function sendPlannerEmailFromPage(event) {
    event.preventDefault();
    if (!ui.pendingEmailDraft) {
      showToast("Prepare the planner email first.");
      return;
    }
    const to = els.emailTo.value.trim();
    if (!to) {
      showToast("Enter at least one recipient.");
      return;
    }
    addAudit(activeUser?.name || "Scheduler", "Prepared same-page planner email for " + to + " with " + ui.pendingEmailDraft.filename + ".");
    closeEmailSendDialog();
    saveState();
    render();
    showToast("Email send recorded in this prototype. Connect an email API to send live mail from the page.");
  }

  async function downloadPendingEmailDraft() {
    if (!ui.pendingEmailDraft) {
      showToast("Prepare the planner email first.");
      return;
    }
    try {
      const eml = await buildPlannerEmailDraft(
        els.emailSubject.value.trim() || ui.pendingEmailDraft.subject,
        els.emailBody.value.trim() || ui.pendingEmailDraft.body,
        ui.pendingEmailDraft.filename,
        ui.pendingEmailDraft.pdfBlob,
        {
          to: els.emailTo.value.trim(),
          cc: els.emailCc.value.trim()
        }
      );
      downloadFile("my-demo-project-planner-" + ui.activeDate + ".eml", eml, "message/rfc822");
      showToast("Outlook draft downloaded with PDF attachment.");
    } catch (error) {
      showToast("Email draft could not be downloaded.");
    }
  }

  function openProfileInviteDialog(draft) {
    ui.pendingProfileInvite = draft;
    els.profileInviteForm.reset();
    els.profileInviteTo.value = draft.to;
    els.profileInviteSubject.value = draft.subject;
    els.profileInviteBody.value = draft.body;
    els.profileInvitePassword.textContent = "Temporary password: " + draft.temporaryPassword;
    els.profileInviteMeta.textContent = "Valid until " + formatDateTime(draft.expiresAt) + ". Password change required on next sign-on.";
    if (typeof els.profileInviteDialog.showModal === "function") {
      els.profileInviteDialog.showModal();
    } else {
      els.profileInviteDialog.setAttribute("open", "open");
    }
  }

  function closeProfileInviteDialog() {
    ui.pendingProfileInvite = null;
    if (typeof els.profileInviteDialog.close === "function") {
      els.profileInviteDialog.close();
    } else {
      els.profileInviteDialog.removeAttribute("open");
    }
  }

  function sendProfileInviteFromPage(event) {
    event.preventDefault();
    if (!ui.pendingProfileInvite) {
      showToast("Create or reset a profile first.");
      return;
    }
    if (!els.profileInviteTo.value.trim()) {
      showToast("Enter the profile owner email ID.");
      return;
    }
    addAudit(activeUser?.name || "Administrator", "Prepared login invite email for " + els.profileInviteTo.value.trim() + ".");
    closeProfileInviteDialog();
    saveState();
    render();
    showToast("Invite email recorded in this prototype. Connect an email API to send live mail from the page.");
  }

  function downloadProfileInviteDraft() {
    if (!ui.pendingProfileInvite) {
      showToast("Create or reset a profile first.");
      return;
    }
    const eml = buildPlainEmailDraft(
      els.profileInviteSubject.value.trim() || ui.pendingProfileInvite.subject,
      els.profileInviteBody.value.trim() || ui.pendingProfileInvite.body,
      {
        to: els.profileInviteTo.value.trim() || ui.pendingProfileInvite.to
      }
    );
    downloadFile("nx-login-invite-" + slugify(ui.pendingProfileInvite.name) + ".eml", eml, "message/rfc822");
    showToast("Outlook invite draft downloaded.");
  }

  function plannerReportRows() {
    return state.members
      .map((member) => createMemberView(member, ui.activeDate))
      .filter((row) => row.status === "Assigned")
      .flatMap((row) => row.projects.map((project) => projectPlannerReportRow(row, project, ui.activeDate)));
  }

  function reportFieldLabel(fieldId, module = "projectPlanner") {
    return reportFieldsForModule(module).find((field) => field.id === fieldId)?.label || titleCase(fieldId);
  }

  function buildPlannerReportHtml(fields) {
    const rows = plannerReportRows();
    const selectedFields = fields?.length ? fields : REPORT_FIELDS.filter((field) => field.default).map((field) => field.id);
    return `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>NX Project Planner ${escapeHtml(ui.activeDate)}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #17211f; margin: 28px; }
          .report-header { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; margin-bottom: 18px; }
          .report-logo { width: 150px; height: auto; object-fit: contain; }
          h1 { margin: 0 0 4px; color: #4c1d95; }
          p { margin: 0; color: #6b6475; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #d8c7f6; padding: 7px; vertical-align: top; text-align: left; }
          th { background: #f1eafe; color: #4c1d95; text-transform: uppercase; }
        </style>
      </head>
      <body>
        <div class="report-header">
          <div>
            <h1>NX Project Planner</h1>
            <p>${escapeHtml(formatDate(ui.activeDate))}</p>
          </div>
          <img class="report-logo" src="assets/nx-logo.jpg" alt="NX Digital Technology logo">
        </div>
        <table>
          <thead>
            <tr>
              ${selectedFields.map((fieldId) => `<th>${escapeHtml(reportFieldLabel(fieldId))}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map((row) => `
              <tr>
                ${selectedFields.map((fieldId) => `<td>${escapeHtml(row[fieldId] || "-")}</td>`).join("")}
              </tr>
            `).join("") : `<tr><td colspan="${selectedFields.length}">No assignments for this date.</td></tr>`}
          </tbody>
        </table>
      </body>
      </html>
    `;
  }

  async function buildPlannerPdfBlob(fields) {
    const rows = plannerReportRows();
    const logo = await loadLogoForPdf();
    return createPlannerPdfBlob(fields, rows, logo);
  }

  async function loadLogoForPdf() {
    try {
      const response = await fetch("assets/nx-logo.jpg");
      if (!response.ok) return null;
      const bytes = new Uint8Array(await response.arrayBuffer());
      const size = jpegSize(bytes);
      return size ? { bytes, width: size.width, height: size.height } : null;
    } catch (error) {
      return null;
    }
  }

  function jpegSize(bytes) {
    let offset = 2;
    while (offset < bytes.length) {
      if (bytes[offset] !== 0xff) return null;
      const marker = bytes[offset + 1];
      const length = (bytes[offset + 2] << 8) + bytes[offset + 3];
      if (marker >= 0xc0 && marker <= 0xc3) {
        return {
          height: (bytes[offset + 5] << 8) + bytes[offset + 6],
          width: (bytes[offset + 7] << 8) + bytes[offset + 8]
        };
      }
      offset += 2 + length;
    }
    return null;
  }

  function createPlannerPdfBlob(fields, rows, logo) {
    const encoder = new TextEncoder();
    const pageWidth = 842;
    const pageHeight = 595;
    const margin = 34;
    const tableWidth = pageWidth - margin * 2;
    const selectedFields = fields?.length ? fields : REPORT_FIELDS.filter((field) => field.default).map((field) => field.id);
    const rowsPerPage = 21;
    const pages = chunkRows(rows.length ? rows : [], rowsPerPage);
    if (!pages.length) pages.push([]);

    const objects = [];
    const addObject = (chunks) => {
      objects.push(Array.isArray(chunks) ? chunks : [String(chunks)]);
      return objects.length;
    };

    const catalogId = addObject("");
    const pagesId = addObject("");
    const fontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
    const logoId = logo ? addObject([
      `<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.bytes.length} >>\nstream\n`,
      logo.bytes,
      "\nendstream"
    ]) : null;
    const pageIds = [];
    const contentIds = [];

    pages.forEach((pageRows, pageIndex) => {
      const content = plannerPdfPageContent(selectedFields, pageRows, pageIndex, pages.length, logo, pageWidth, pageHeight, margin, tableWidth);
      const contentBytes = encoder.encode(content);
      const contentId = addObject([`<< /Length ${contentBytes.length} >>\nstream\n`, contentBytes, "\nendstream"]);
      const resources = logoId
        ? `<< /Font << /F1 ${fontId} 0 R >> /XObject << /Logo ${logoId} 0 R >> >>`
        : `<< /Font << /F1 ${fontId} 0 R >> >>`;
      const pageId = addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources ${resources} /Contents ${contentId} 0 R >>`);
      pageIds.push(pageId);
      contentIds.push(contentId);
    });

    objects[catalogId - 1] = [`<< /Type /Catalog /Pages ${pagesId} 0 R >>`];
    objects[pagesId - 1] = [`<< /Type /Pages /Kids [${pageIds.map((id) => id + " 0 R").join(" ")}] /Count ${pageIds.length} >>`];

    const chunks = [encoder.encode("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")];
    const offsets = [0];
    let length = chunks[0].length;

    objects.forEach((objectChunks, index) => {
      offsets.push(length);
      const prefix = encoder.encode((index + 1) + " 0 obj\n");
      chunks.push(prefix);
      length += prefix.length;
      objectChunks.forEach((chunk) => {
        const bytes = chunk instanceof Uint8Array ? chunk : encoder.encode(String(chunk));
        chunks.push(bytes);
        length += bytes.length;
      });
      const suffix = encoder.encode("\nendobj\n");
      chunks.push(suffix);
      length += suffix.length;
    });

    const xrefOffset = length;
    let xref = "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
    for (let index = 1; index <= objects.length; index += 1) {
      xref += String(offsets[index]).padStart(10, "0") + " 00000 n \n";
    }
    xref += "trailer\n<< /Size " + (objects.length + 1) + " /Root " + catalogId + " 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF";
    chunks.push(encoder.encode(xref));
    return new Blob(chunks, { type: "application/pdf" });
  }

  function plannerPdfPageContent(fields, rows, pageIndex, pageCount, logo, pageWidth, pageHeight, margin, tableWidth) {
    const fieldWidth = tableWidth / fields.length;
    const fontSize = fields.length > 10 ? 6.5 : fields.length > 7 ? 7.2 : 8.5;
    const rowHeight = 19;
    const headerY = pageHeight - 48;
    let y = pageHeight - 108;
    const lines = [];
    lines.push("0.30 0.11 0.58 RG 1.2 w");
    lines.push(`${margin} ${pageHeight - 84} m ${pageWidth - margin} ${pageHeight - 84} l S`);
    if (logo) {
      const logoWidth = 142;
      const logoHeight = Math.max(34, logoWidth * (logo.height / logo.width));
      lines.push(`q ${logoWidth.toFixed(2)} 0 0 ${logoHeight.toFixed(2)} ${(pageWidth - margin - logoWidth).toFixed(2)} ${(pageHeight - 66).toFixed(2)} cm /Logo Do Q`);
    }
    pdfText(lines, margin, headerY, 18, "My Demo Project Planner");
    pdfText(lines, margin, headerY - 22, 10, "Date: " + formatDate(ui.activeDate));
    pdfText(lines, margin, headerY - 38, 9, "Generated by: " + (activeUser?.name || "NX Scheduler"));
    pdfText(lines, pageWidth - margin - 110, margin - 10, 8, "Page " + (pageIndex + 1) + " of " + pageCount);

    lines.push("0.94 0.91 0.99 rg");
    lines.push(`${margin} ${y - 5} ${tableWidth} ${rowHeight} re f`);
    lines.push("0.84 0.74 0.96 RG 0.6 w");
    lines.push(`${margin} ${y - 5} ${tableWidth} ${rowHeight} re S`);
    fields.forEach((fieldId, index) => {
      const x = margin + index * fieldWidth + 3;
      pdfText(lines, x, y + 1, fontSize, truncatePdfText(reportFieldLabel(fieldId).toUpperCase(), fieldWidth, fontSize));
    });
    y -= rowHeight;

    if (!rows.length) {
      pdfText(lines, margin + 4, y, 9, "No assignments for this date.");
      return lines.join("\n");
    }

    rows.forEach((row, rowIndex) => {
      if (rowIndex % 2 === 0) {
        lines.push("0.99 0.98 1 rg");
        lines.push(`${margin} ${y - 5} ${tableWidth} ${rowHeight} re f`);
      }
      lines.push("0.86 0.78 0.94 RG 0.4 w");
      lines.push(`${margin} ${y - 5} ${tableWidth} ${rowHeight} re S`);
      fields.forEach((fieldId, index) => {
        const x = margin + index * fieldWidth + 3;
        pdfText(lines, x, y + 1, fontSize, truncatePdfText(row[fieldId] || "-", fieldWidth, fontSize));
      });
      y -= rowHeight;
    });
    return lines.join("\n");
  }

  function pdfText(lines, x, y, size, text) {
    lines.push(`BT /F1 ${size} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${escapePdfText(text)}) Tj ET`);
  }

  function escapePdfText(value) {
    return String(value ?? "").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/[\r\n]+/g, " ");
  }

  function truncatePdfText(value, width, fontSize) {
    const max = Math.max(5, Math.floor(width / (fontSize * 0.55)));
    const text = String(value ?? "");
    return text.length > max ? text.slice(0, Math.max(0, max - 3)) + "..." : text;
  }

  function chunkRows(rows, size) {
    const chunks = [];
    for (let index = 0; index < rows.length; index += size) {
      chunks.push(rows.slice(index, index + size));
    }
    return chunks;
  }

  async function buildPlannerEmailDraft(subject, body, filename, pdfBlob, recipients = {}) {
    const boundary = "nx-resource-boundary-" + Date.now();
    const pdfBase64 = await blobToBase64(pdfBlob);
    const headers = ["X-Unsent: 1"];
    if (recipients.to) headers.push("To: " + emailHeader(recipients.to));
    if (recipients.cc) headers.push("Cc: " + emailHeader(recipients.cc));
    headers.push(
      "Subject: " + emailHeader(subject),
      "MIME-Version: 1.0",
      'Content-Type: multipart/mixed; boundary="' + boundary + '"',
      ""
    );
    return headers.concat([
      "--" + boundary,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: 7bit",
      "",
      body,
      "",
      "--" + boundary,
      'Content-Type: application/pdf; name="' + filename + '"',
      "Content-Transfer-Encoding: base64",
      'Content-Disposition: attachment; filename="' + filename + '"',
      "",
      wrapBase64(pdfBase64),
      "--" + boundary + "--",
      ""
    ]).join("\r\n");
  }

  function buildPlainEmailDraft(subject, body, recipients = {}) {
    const headers = ["X-Unsent: 1"];
    if (recipients.to) headers.push("To: " + emailHeader(recipients.to));
    if (recipients.cc) headers.push("Cc: " + emailHeader(recipients.cc));
    headers.push(
      "Subject: " + emailHeader(subject),
      "MIME-Version: 1.0",
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: 7bit",
      ""
    );
    return headers.concat([body, ""]).join("\r\n");
  }

  function emailHeader(value) {
    return String(value || "").replace(/[\r\n]+/g, " ").trim();
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  function wrapBase64(value) {
    return String(value).replace(/.{1,76}/g, "$&\r\n").trim();
  }

  function exportJson() {
    if (!canUsePermission("admin")) {
      showToast("Only Administrators can back up JSON.");
      return;
    }
    downloadFile("nx-resource-scheduler-backup.json", JSON.stringify(state, null, 2), "application/json");
  }

  function importJson(event) {
    if (!canUsePermission("admin")) {
      showToast("Only Administrators can restore JSON.");
      els.importJsonInput.value = "";
      return;
    }
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!imported.members || !imported.projects || !imported.assignments) throw new Error("Invalid backup");
        Object.keys(state).forEach((key) => delete state[key]);
        Object.assign(state, normalizeState(imported));
        renderStaticControls();
        render();
        showToast("Backup restored.");
      } catch (error) {
        showToast("This JSON file is not a valid scheduler backup.");
      } finally {
        els.importJsonInput.value = "";
      }
    };
    reader.readAsText(file);
  }

  function resetDemoData() {
    if (!canUsePermission("admin")) {
      showToast("Only Administrators can reset demo data.");
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    const fresh = structuredClone(seedState);
    Object.keys(state).forEach((key) => delete state[key]);
    Object.assign(state, normalizeState(fresh));
    ui.activeDate = DEFAULT_DATE;
    ui.selectedMemberId = "";
    filters.department = "all";
    filters.status = "all";
    filters.project = "all";
    filters.query = "";
    els.memberSearch.value = "";
    renderStaticControls();
    render();
    showToast("Demo data restored from the PDF schedule.");
  }

  function addAudit(actor, action) {
    state.audit.push({
      id: cryptoRandomId(),
      at: new Date().toISOString(),
      actor,
      action
    });
  }

  function findProject(id) {
    return state.projects.find((project) => project.id === id);
  }

  function findMember(id) {
    return state.members.find((member) => member.id === id);
  }

  function findGatePass(id) {
    return (state.gatePasses || []).find((record) => record.id === id);
  }

  function sortedMembers() {
    return state.members.slice().sort((a, b) => a.name.localeCompare(b.name));
  }

  function isTechnician(member) {
    const designation = (member.designation || member.role || "").toLowerCase();
    return designation.includes("technician") || designation.includes("tech");
  }

  function isEngineer(member) {
    const designation = (member.designation || member.role || "").toLowerCase();
    return designation.includes("engineer") || designation.includes("consultant") || designation.includes("draftsman");
  }

  function isManager(member) {
    const designation = (member.designation || member.role || "").toLowerCase();
    return designation.includes("manager") || designation.includes("team lead");
  }

  function reportingManagers() {
    const managers = sortedMembers().filter(isManager);
    return managers.length ? managers : sortedMembers();
  }

  function buildWeek(dateValue) {
    const start = new Date(dateValue + "T00:00:00");
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return toIsoDate(date);
    });
  }

  function datesBetween(fromDate, toDate) {
    const start = new Date(fromDate + "T00:00:00");
    const end = new Date(toDate + "T00:00:00");
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return [];
    const dates = [];
    const cursor = new Date(start);
    while (cursor <= end) {
      dates.push(toIsoDate(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return dates;
  }

  function statusBadge(status) {
    return `<span class="status-badge ${status.toLowerCase()}">${escapeHtml(status)}</span>`;
  }

  function detail(label, value) {
    return `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value || "-")}</dd></div>`;
  }

  function option(value, label) {
    return `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`;
  }

  function formatDate(value) {
    const date = new Date(value + "T00:00:00");
    return date.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "short", day: "numeric" });
  }

  function formatShortDate(value) {
    if (!value) return "-";
    const date = new Date(value + "T00:00:00");
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }

  function todayIsoDate() {
    return toIsoDate(new Date());
  }

  function daysBetweenDateValues(fromDate, toDate) {
    const start = new Date(fromDate + "T00:00:00");
    const end = new Date(toDate + "T00:00:00");
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
    return Math.ceil((end - start) / 86400000);
  }

  function shortDate(value) {
    const date = new Date(value + "T00:00:00");
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  function formatDateTime(value) {
    const date = new Date(value);
    return date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function formatTime(value) {
    const date = new Date(value);
    return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function temporaryPasswordExpiry() {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 3);
    return expiresAt.toISOString();
  }

  function isTemporaryPasswordExpired(user) {
    return Boolean(user?.mustChangePassword && user.temporaryPasswordExpiresAt && new Date(user.temporaryPasswordExpiresAt).getTime() < Date.now());
  }

  function generateTemporaryPassword() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    const bytes = new Uint8Array(12);
    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      bytes.forEach((_, index) => {
        bytes[index] = Math.floor(Math.random() * 256);
      });
    }
    const token = Array.from(bytes, (byte) => chars[byte % chars.length]).join("");
    return "NX-" + token.slice(0, 4) + "-" + token.slice(4, 8) + "-" + token.slice(8, 12);
  }

  function profileInviteDraft(user, temporaryPassword) {
    const link = profileInviteLink(user);
    const expiresAt = user.temporaryPasswordExpiresAt || temporaryPasswordExpiry();
    const body = [
      "Dear " + user.name + ",",
      "",
      "Your NX Resource Scheduler login profile has been created by the Administrator.",
      "",
      "Activation link: " + link,
      "Email ID: " + user.email,
      "Role: " + roleLabel(user.role),
      "Temporary password: " + temporaryPassword,
      "Temporary password validity: " + formatDateTime(expiresAt),
      "",
      "Open the activation link, sign in with the temporary password, and change your password on first sign-on.",
      "",
      "Regards,",
      "NX Resource Management"
    ].join("\n");
    return {
      name: user.name,
      to: user.email,
      subject: "Activate Your NX Resource Scheduler Profile",
      body,
      temporaryPassword,
      expiresAt,
      link
    };
  }

  function profileInviteLink(user) {
    const base = window.location.href.split("#")[0];
    return base + "#signin?email=" + encodeURIComponent(user.email);
  }

  function applySigninInviteHash() {
    if (!window.location.hash.startsWith("#signin")) return;
    const query = window.location.hash.includes("?") ? window.location.hash.split("?")[1] : "";
    const params = new URLSearchParams(query);
    const email = params.get("email");
    if (email) {
      els.signinEmail.value = email;
      setAuthView("signin");
    }
  }

  function toIsoDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function monthValueForDate(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return DEFAULT_DATE.slice(0, 7);
    return value.slice(0, 7);
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => els.toast.classList.remove("show"), 2600);
  }

  function toCsv(rows) {
    return rows.map((row) => row.map((value) => {
      const text = value === undefined || value === null ? "" : String(value);
      return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    }).join(",")).join("\n");
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
      link.remove();
    }, 0);
  }

  function slugify(value) {
    return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "project";
  }

  function uniqueProjectId(name) {
    const base = slugify(name);
    let id = base;
    let suffix = 2;
    while (state.projects.some((project) => project.id === id)) {
      id = base + "-" + suffix;
      suffix += 1;
    }
    return id;
  }

  function uniqueMemberId(name) {
    const base = slugify(name);
    let id = base;
    let suffix = 2;
    while (state.members.some((member) => member.id === id)) {
      id = base + "-" + suffix;
      suffix += 1;
    }
    return id;
  }

  function uniqueUserId(email) {
    const base = "user-" + slugify(email);
    let id = base;
    let suffix = 2;
    while (authUsers.some((user) => user.id === id)) {
      id = base + "-" + suffix;
      suffix += 1;
    }
    return id;
  }

  function titleCase(value) {
    return String(value || "").replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
  }

  function normalizeSearchText(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function roleLabel(role) {
    const labels = {
      engineer: "Engineer",
      site_engineer: "Site Engineer",
      project_engineer: "Project Engineer",
      technician: "Technician",
      project_manager: "Project Manager",
      project_coordinator: "Project Coordinator",
      administrator: "Administrator"
    };
    return labels[normalizeRole(role)] || titleCase(role);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function cryptoRandomId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return "id-" + Math.random().toString(36).slice(2);
  }
})();
