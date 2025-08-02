const BASE_URL = process.env.NEXT_PUBLIC_API_URL

export const loginUser = async ({ email, password }) => {
    console.log("Sending login request with:", email, password);

  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (!res.ok) {
    const errorData = await res.json()
    throw new Error(errorData.message || 'Login failed')
  }

  return await res.json()
}
