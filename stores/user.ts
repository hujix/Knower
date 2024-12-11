import type { User } from "~/types/user.type";
import { defineStore } from "pinia";

export const useUserStore = defineStore(
  "user",
  () => {
    const user = ref<User | null>(null);

    function setUser(userData: Record<string, any>) {
      user.value = {
        uid: userData.id,
        email: userData.email,
        name: userData.user_metadata.display_name || "",
        avatar: userData.user_metadata.avatar || "",
      } as User;
    }

    async function fetchUser() {
      if (user.value) {
        return; // 如果已经有用户信息，直接返回
      }

      const supabase = useSupabaseClient();
      const { data, error } = await supabase.auth.getUser();

      if (error) {
        throw error;
      }

      if (data.user) {
        setUser(data.user);
      }
    }

    function clearUser() {
      user.value = null;
    }

    return {
      user,
      setUser,
      fetchUser,
      clearUser,
    };
  },
  {
    persist: true,
  }
);
