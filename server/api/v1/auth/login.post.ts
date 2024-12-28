import type { H3Event } from "h3";
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event: H3Event) => {
  const { email, password } = await readBody(event);

  if (!email.trim() || !password.trim()) {
    return {
      code: "account_required",
      message: "Email and password are required",
    };
  }
  if (!/^[\w.%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email.trim())) {
    return {
      code: "invalid_email",
      message: "Invalid email",
    };
  }

  const supabase = await serverSupabaseClient(event);

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password: password.trim(),
  });

  if (error) {
    return {
      code: error.code,
      message: error.message,
    };
  }

  return {
    code: `user_${data.user.id}`,
    message: "Login successful",
  };
});
