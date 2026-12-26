export type Job = {
  id: number;
  external_id: string;
  title: string;
  company: string | null;
  location: string | null;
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

export type SearchIn = "title" | "description";

export type JobFilters = {
  saved: boolean;
  query: string;
  searchIn: SearchIn;
};
