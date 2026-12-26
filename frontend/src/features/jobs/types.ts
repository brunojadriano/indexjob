export type Job = {
  id: number;
  external_id: string;
  title: string;
  description: string | null;
  url: string;
  saved: boolean;
};

export type PaginatedJobs = {
  page: number;
  limit: number;
  total: number;
  pages: number;
  items: Job[];
};
