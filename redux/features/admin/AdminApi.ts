// src/redux/features/admin/adminApi.ts
import { apiSlice } from "../api/apiSlice";

export const adminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ✅ GET all users with optional query params (pagination, filters)
    getAllUsers: builder.query({
      query: ({ page = 1, limit = 10, role, search, isVerified }: any) => {
        const params = new URLSearchParams();

        if (page) params.append("page", page);
        if (limit) params.append("limit", limit);
        if (role) params.append("role", role);
        if (search) params.append("search", search);
        if (isVerified !== undefined) params.append("isVerified", isVerified);

        return {
          url: `admin/users?${params.toString()}`,
          method: "GET",
          credentials: "include" as const,
        };
      },
    }),

    // ✅ GET single user + profile by userId
    getUserWithProfile: builder.query({
      query: (userId: string) => ({
        url: `admin/users/${userId}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),

    // ✅ Approve User (Mutation because it's a PUT request)
    approveUser: builder.mutation({
      query: (userId: string) => ({
        url: `admin/approve/${userId}`,
        method: "PUT",
        credentials: "include" as const,
      }),
    }),

    // ❌ Deapprove User
    deapproveUser: builder.mutation({
      query: (userId: string) => ({
        url: `admin/deapprove/${userId}`,
        method: "PUT",
        credentials: "include" as const,
      }),
    }),

    // 🗑️ Delete User
    deleteUser: builder.mutation({
      query: (userId: string) => ({
        url: `admin/delete/${userId}`,
        method: "DELETE",
        credentials: "include" as const,
      }),
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useGetUserWithProfileQuery,
  useApproveUserMutation,
  useDeapproveUserMutation,
  useDeleteUserMutation,
} = adminApi;
