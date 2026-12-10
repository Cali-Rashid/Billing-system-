import { CONFIG } from "./config.js";

export function createSeedData(now = new Date()) {
  const isoMonthOffset = (offsetMonths, day) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offsetMonths, day));
    return d.toISOString().slice(0, 10);
  };
  const isoTimestampOffset = (offsetDays) => {
    return new Date(now.getTime() + offsetDays * 86400000).toISOString();
  };

  const students = [
    { id: "stu-1", studentCode: "STU-2026-01", name: "Ali Rashid", email: "ali.rashid@hargaisa.edu", program: "B.Sc. Computer Science", createdAt: isoTimestampOffset(-120), updatedAt: isoTimestampOffset(-120) },
    { id: "stu-2", studentCode: "STU-2026-02", name: "Guuleed Maxamuud", email: "guuleed.maxamuud@hargaisa.edu", program: "B.A. Economics", createdAt: isoTimestampOffset(-115), updatedAt: isoTimestampOffset(-115) },
    { id: "stu-3", studentCode: "STU-2026-03", name: "Fahad Ali", email: "fahad.ali@hargaisa.edu", program: "B.Eng. Mechanical", createdAt: isoTimestampOffset(-110), updatedAt: isoTimestampOffset(-110) },
    { id: "stu-4", studentCode: "STU-2026-04", name: "Maxamed Mowleed", email: "maxamed.mowleed@hargaisa.edu", program: "B.Sc. Nursing", createdAt: isoTimestampOffset(-95), updatedAt: isoTimestampOffset(-95) },
    { id: "stu-5", studentCode: "STU-2026-05", name: "Khalid Sulub", email: "khalid.sulub@hargaisa.edu", program: "B.Sc. Architecture", createdAt: isoTimestampOffset(-90), updatedAt: isoTimestampOffset(-90) }
  ];

  const bills = [
    { id: "bill-1", billNumber: "BILL-1001", studentId: "stu-1", title: "Fall Semester Tuition", category: "Tuition", amountCents: 245000, paidCents: 245000, dueDate: isoMonthOffset(-3, 15), status: "paid", notes: "Paid in full before term start.", createdAt: isoTimestampOffset(-95), updatedAt: isoTimestampOffset(-90) },
    { id: "bill-2", billNumber: "BILL-1002", studentId: "stu-1", title: "Systems Lab Access Fee", category: "Lab Fee", amountCents: 18500, paidCents: 0, dueDate: isoMonthOffset(0, 28), status: "pending", notes: "Due end of current month.", createdAt: isoTimestampOffset(-8), updatedAt: isoTimestampOffset(-8) },
    { id: "bill-3", billNumber: "BILL-1003", studentId: "stu-1", title: "Library Research Pass", category: "Library", amountCents: 6500, paidCents: 6500, dueDate: isoMonthOffset(-1, 10), status: "paid", notes: "Cleared via portal.", createdAt: isoTimestampOffset(-35), updatedAt: isoTimestampOffset(-30) },
    { id: "bill-4", billNumber: "BILL-1004", studentId: "stu-2", title: "Fall Semester Tuition", category: "Tuition", amountCents: 230000, paidCents: 230000, dueDate: isoMonthOffset(-2, 12), status: "paid", notes: "", createdAt: isoTimestampOffset(-65), updatedAt: isoTimestampOffset(-60) },
    { id: "bill-5", billNumber: "BILL-1005", studentId: "stu-2", title: "Campus Dormitory Deposit", category: "Housing", amountCents: 62000, paidCents: 0, dueDate: isoMonthOffset(-1, 5), status: "overdue", notes: "Past due date; reminder sent.", createdAt: isoTimestampOffset(-45), updatedAt: isoTimestampOffset(-45) },
    { id: "bill-6", billNumber: "BILL-1006", studentId: "stu-3", title: "Robotics Workshop Materials", category: "Lab Fee", amountCents: 31000, paidCents: 31000, dueDate: isoMonthOffset(-2, 18), status: "paid", notes: "", createdAt: isoTimestampOffset(-62), updatedAt: isoTimestampOffset(-55) },
    { id: "bill-7", billNumber: "BILL-1007", studentId: "stu-3", title: "Winter Term Tuition", category: "Tuition", amountCents: 255000, paidCents: 125000, dueDate: isoMonthOffset(1, 15), status: "partial", notes: "First installment cleared; remaining balance due next month.", createdAt: isoTimestampOffset(-5), updatedAt: isoTimestampOffset(-2) },
    { id: "bill-8", billNumber: "BILL-1008", studentId: "stu-4", title: "Clinical Simulation Kit", category: "Lab Fee", amountCents: 42000, paidCents: 42000, dueDate: isoMonthOffset(-4, 20), status: "paid", notes: "", createdAt: isoTimestampOffset(-125), updatedAt: isoTimestampOffset(-120) },
    { id: "bill-9", billNumber: "BILL-1009", studentId: "stu-4", title: "Board Exam Registration", category: "Exam Fee", amountCents: 19500, paidCents: 0, dueDate: isoMonthOffset(0, 25), status: "pending", notes: "Student submitted transfer ref awaiting bursar approval.", createdAt: isoTimestampOffset(-4), updatedAt: isoTimestampOffset(-1) },
    { id: "bill-10", billNumber: "BILL-1010", studentId: "stu-5", title: "Studio Drafting Locker", category: "Other", amountCents: 9500, paidCents: 9500, dueDate: isoMonthOffset(-1, 18), status: "paid", notes: "", createdAt: isoTimestampOffset(-40), updatedAt: isoTimestampOffset(-36) },
    { id: "bill-11", billNumber: "BILL-1011", studentId: "stu-5", title: "Fall Semester Tuition", category: "Tuition", amountCents: 240000, paidCents: 240000, dueDate: isoMonthOffset(-3, 10), status: "paid", notes: "", createdAt: isoTimestampOffset(-98), updatedAt: isoTimestampOffset(-95) },
    { id: "bill-12", billNumber: "BILL-1012", studentId: "stu-1", title: "Winter Exam Registration", category: "Exam Fee", amountCents: 14000, paidCents: 0, dueDate: isoMonthOffset(1, 5), status: "pending", notes: "Payable before finals.", createdAt: isoTimestampOffset(-2), updatedAt: isoTimestampOffset(-2) }
  ];

  const payments = [
    { id: "pay-1", billId: "bill-1", studentId: "stu-1", amountCents: 245000, method: "Bank Transfer", reference: "TXN-88410", status: "approved", reviewNote: "", paidAt: isoMonthOffset(-3, 12) + "T14:20:00.000Z", createdAt: isoTimestampOffset(-90) },
    { id: "pay-2", billId: "bill-3", studentId: "stu-1", amountCents: 6500, method: "Student Portal", reference: "TXN-88902", status: "approved", reviewNote: "", paidAt: isoMonthOffset(-1, 8) + "T10:05:00.000Z", createdAt: isoTimestampOffset(-30) },
    { id: "pay-3", billId: "bill-4", studentId: "stu-2", amountCents: 230000, method: "Card", reference: "TXN-88540", status: "approved", reviewNote: "", paidAt: isoMonthOffset(-2, 10) + "T16:40:00.000Z", createdAt: isoTimestampOffset(-60) },
    { id: "pay-4", billId: "bill-6", studentId: "stu-3", amountCents: 31000, method: "Card", reference: "TXN-88612", status: "approved", reviewNote: "", paidAt: isoMonthOffset(-2, 16) + "T11:15:00.000Z", createdAt: isoTimestampOffset(-55) },
    { id: "pay-5", billId: "bill-7", studentId: "stu-3", amountCents: 125000, method: "Bank Transfer", reference: "TXN-89044", status: "approved", reviewNote: "Installment 1 of 2", paidAt: isoMonthOffset(0, 2) + "T10:20:00.000Z", createdAt: isoTimestampOffset(-2) },
    { id: "pay-6", billId: "bill-8", studentId: "stu-4", amountCents: 42000, method: "Cash", reference: "RCPT-4401", status: "approved", reviewNote: "", paidAt: isoMonthOffset(-4, 18) + "T09:30:00.000Z", createdAt: isoTimestampOffset(-120) },
    { id: "pay-7", billId: "bill-9", studentId: "stu-4", amountCents: 19500, method: "Student Portal", reference: "TXN-89105", status: "pending_verification", reviewNote: "", paidAt: isoTimestampOffset(-1), createdAt: isoTimestampOffset(-1) },
    { id: "pay-8", billId: "bill-10", studentId: "stu-5", amountCents: 9500, method: "Student Portal", reference: "TXN-89011", status: "approved", reviewNote: "", paidAt: isoMonthOffset(-1, 15) + "T13:50:00.000Z", createdAt: isoTimestampOffset(-36) },
    { id: "pay-9", billId: "bill-11", studentId: "stu-5", amountCents: 240000, method: "Bank Transfer", reference: "TXN-88390", status: "approved", reviewNote: "", paidAt: isoMonthOffset(-3, 9) + "T12:00:00.000Z", createdAt: isoTimestampOffset(-95) }
  ];

  return {
    schemaVersion: CONFIG.schemaVersion,
    students,
    bills,
    payments,
    settings: { theme: "light", schoolName: "University of Hargaisa" }
  };
}
