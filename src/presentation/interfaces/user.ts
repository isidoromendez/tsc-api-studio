export interface User {
  name: string;
  email: string;
  password: string;
  description?: string;
}

/** What the API returns about a user: never the password hash. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  description?: string;
}
