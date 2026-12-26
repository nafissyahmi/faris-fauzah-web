export type WallPhoto = {
  id: string;
  thumbUrl: string;
  displayUrl: string;
  width: number | null;
  height: number | null;
};

export type WallPost = {
  id: string;
  guestName: string;
  wish: string | null;
  tag: string;
  likeCount: number;
  liked: boolean;
  createdAt: string;
  photos: WallPhoto[];
};

export type WallStats = {
  photoCount: number;
  postCount: number;
  lastPostAt: string | null;
  recentThumbs: string[];
};

export type WallPage = {
  posts: WallPost[];
  nextCursor: string | null;
  stats: WallStats;
  configured: boolean;
  /** True when the server could not reach the database for this page. */
  failed?: boolean;
};

export type AdminPhoto = {
  id: string;
  postId: string;
  thumbUrl: string;
  guestName: string;
  wish: string | null;
  tag: string;
  createdAt: string;
  sizeBytes: number;
};
