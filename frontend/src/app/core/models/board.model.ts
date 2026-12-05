export interface Board {
  id: string;
  title: string;
  description?: string;
  createdOn: string;
}

export interface CreateBoardRequest {
  title: string;
  description?: string;
}

export interface UpdateBoardRequest {
  title: string;
  description?: string;
}
