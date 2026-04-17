// Demo credentials
export const DEMO_USERS = [
  { username: "admin", password: "Admin@123", role: "Admin",  name: "Col Rajesh Kumar" },
  { username: "ao",    password: "AO@1234",   role: "AO",     name: "Maj Suresh Nair" },
  { username: "co",    password: "CO@1234",   role: "CO",     name: "Lt Col Pradeep Singh" },
  { username: "supdt", password: "Supdt@123", role: "Supdt",  name: "Subedar Maj Rajan" },
  { username: "demo",  password: "Demo@123",  role: "Viewer", name: "Demo User" },
];

export const SESSION_COOKIE = "nccgq_session";

export function validateCredentials(username: string, password: string) {
  return DEMO_USERS.find(u => u.username === username && u.password === password) ?? null;
}
