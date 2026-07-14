export type Notification = {
  id: string;
  title: string;
  body: string;
  createdBy: string;
  authorName: string;
  createdAt: string;
};

export type CreateNotificationInput = {
  title: string;
  body: string;
};
