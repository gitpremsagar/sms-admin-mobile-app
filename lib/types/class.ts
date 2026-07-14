export type SchoolClass = {
  id: string;
  className: string;
  teacherId: string;
  teacherName: string;
  monthlyFee: number;
  createdAt: string;
};

export type CreateClassInput = {
  className: string;
  teacherId: string;
  monthlyFee?: number;
};

export type UpdateClassInput = {
  className?: string;
  teacherId?: string;
  monthlyFee?: number;
};
