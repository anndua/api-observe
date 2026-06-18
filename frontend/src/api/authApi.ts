import client from "./client";

export async function registerUser(
  email: string,
  password: string
) {
  const response = await client.post("/auth/register", {
    email,
    password,
  });

  return response.data;
}

export async function loginUser(
  email: string,
  password: string
) {
  const formData = new FormData();

  // FastAPI OAuth2 expects username field
  formData.append("username", email);
  formData.append("password", password);

  const response = await client.post(
    "/auth/login",
    formData
  );

  return response.data;
}
