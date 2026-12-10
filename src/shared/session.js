export function can(role, action, context = {}) {
  if (role === "admin") {
    return [
      "view_dashboard",
      "view_all_bills",
      "create_bill",
      "bulk_assign_bills",
      "edit_bill",
      "delete_bill",
      "record_payment",
      "review_payment",
      "view_students",
      "create_student",
      "manage_settings",
      "edit_school_settings",
      "reset_demo"
    ].includes(action);
  }
  if (role === "student") {
    if (["view_dashboard", "view_own_bills", "manage_settings"].includes(action)) return true;
    if (action === "view_bill_detail" || action === "pay_own_bill") {
      return !context.bill || context.bill.studentId === context.studentId;
    }
    return false;
  }
  return false;
}
