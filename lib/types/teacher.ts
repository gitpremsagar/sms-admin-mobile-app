export type Teacher = {
  id: string;
  userId: string;
  name: string;
  email: string;
  employeeId: string | null;
  phone: string | null;
  workStartTime: string;
  workEndTime: string;
  halfDayThresholdTime: string;
  monthlySalary: number;
  createdAt: string;
};

export type CreateTeacherInput = {
  name: string;
  email: string;
  password: string;
  employeeId?: string;
  phone?: string;
  workStartTime?: string;
  workEndTime?: string;
  halfDayThresholdTime?: string;
  monthlySalary?: number;
};

export type UpdateTeacherInput = {
  name?: string;
  email?: string;
  password?: string;
  employeeId?: string | null;
  phone?: string | null;
  workStartTime?: string;
  workEndTime?: string;
  halfDayThresholdTime?: string;
  monthlySalary?: number;
};
