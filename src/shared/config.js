export const CONFIG = {
  appName: "University of Hargaisa",
  shortName: "Student Billing",
  storagePrefix: "edubill:",
  schemaVersion: 3,
  currency: "USD",
  locale: typeof navigator !== "undefined" ? navigator.language || "en-US" : "en-US",
  pageSize: 8,
  categories: ["Tuition", "Lab Fee", "Library", "Housing", "Exam Fee", "Other"],
  paymentMethods: ["Card", "Bank Transfer", "Cash", "Student Portal"],
  statuses: ["pending", "partial", "paid", "overdue"],
  paymentStatuses: ["approved", "pending_verification", "rejected"],
  roles: [
    { id: "admin", label: "Bursar / Admin" },
    { id: "student", label: "Student Portal" }
  ],
  navItems: [
    { route: "#/dashboard", label: "Dashboard", roles: ["admin", "student"], icon: "home" },
    { route: "#/bills", label: "Bills & Payments", roles: ["admin", "student"], icon: "receipt" },
    { route: "#/students", label: "Students", roles: ["admin"], icon: "users" },
    { route: "#/settings", label: "Settings", roles: ["admin", "student"], icon: "settings" }
  ]
};
