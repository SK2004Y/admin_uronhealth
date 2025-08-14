"use client";

import React, { useEffect, useState } from "react";
import {
  useGetAllUsersQuery,
  useGetUserWithProfileQuery,
  useApproveUserMutation,
  useDeapproveUserMutation,
  useDeleteUserMutation,
} from "../../redux/features/admin/AdminApi";

// Badge Component
function Badge({ children, color = "bg-gray-200 text-gray-800" }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${color}`}
    >
      {children}
    </span>
  );
}

// Modal Component
function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl p-6 relative z-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

export default function AdminUsers() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [isVerifiedFilter, setIsVerifiedFilter] = useState("");

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notice, setNotice] = useState(null);

  const {
    data: listData,
    isLoading: listLoading,
    refetch,
  } = useGetAllUsersQuery({
    page,
    limit,
    search,
    role,
    isVerified:
      isVerifiedFilter === "" ? undefined : isVerifiedFilter === "true",
  });

  const { data: userProfile, isLoading: profileLoading } =
    useGetUserWithProfileQuery(selectedUserId ?? "", { skip: !selectedUserId });

  const [approveUser] = useApproveUserMutation();
  const [deapproveUser] = useDeapproveUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  const users = listData?.data ?? listData?.users ?? [];
  const total = listData?.total ?? listData?.meta?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(null), 3000);
      return () => clearTimeout(t);
    }
  }, [notice]);

  const handleOpenProfile = (id) => {
    setSelectedUserId(id);
    setProfileOpen(true);
  };

  const handleApprove = async (id) => {
    try {
      await approveUser(id).unwrap();
      setNotice("User approved");
      refetch();
    } catch {
      setNotice("Failed to approve user");
    }
  };

  const handleDeapprove = async (id) => {
    if (!confirm("Are you sure you want to deapprove this user?")) return;
    try {
      await deapproveUser(id).unwrap();
      setNotice("User deapproved");
      refetch();
    } catch {
      setNotice("Failed to deapprove user");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("This will permanently delete the user. Continue?")) return;
    try {
      await deleteUser(id).unwrap();
      setNotice("User deleted");
      refetch();
    } catch {
      setNotice("Failed to delete user");
    }
  };

  // Helper to conditionally render profile fields
  const renderProfileField = (label, value) => {
    if (!value) return null;
    return (
      <p>
        <span className="font-semibold">{label}:</span> {value}
      </p>
    );
  };

  const Row = ({ user }) => (
    <tr className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
      <td className="p-3 text-xs sm:text-sm">{user.name || "—"}</td>
      <td className="p-3 text-xs sm:text-sm break-all">{user.email}</td>
      <td className="p-3 text-xs sm:text-sm break-all">
        { user.phone||""}
      </td>
      <td className="p-3 text-xs sm:text-sm">{user.role || "user"}</td>
      <td className="p-3 text-xs sm:text-sm">
        {user.isVerified ? (
          <Badge color="bg-green-100 text-green-800">Verified</Badge>
        ) : (
          <Badge>Unverified</Badge>
        )}
      </td>
      <td className="p-3 text-xs sm:text-sm">
        {new Date(user.createdAt || Date.now()).toLocaleDateString()}
      </td>
      <td className="p-3 text-xs sm:text-sm flex flex-wrap gap-1">
        <button
          onClick={() => handleOpenProfile(user._id || user.id)}
          className="px-2 py-1 text-xs sm:text-sm rounded-md border hover:bg-slate-100"
        >
          View
        </button>
        {user.isVerified ? (
          <button
            onClick={() => handleDeapprove(user._id || user.id)}
            className="px-2 py-1 text-xs sm:text-sm rounded-md border hover:bg-slate-100"
          >
            Deapprove
          </button>
        ) : (
          <button
            onClick={() => handleApprove(user._id || user.id)}
            className="px-2 py-1 text-xs sm:text-sm rounded-md border hover:bg-slate-100"
          >
            Approve
          </button>
        )}
        <button
          onClick={() => handleDelete(user._id || user.id)}
          className="px-2 py-1 text-xs sm:text-sm rounded-md border text-red-600 hover:bg-red-50"
        >
          Delete
        </button>
      </td>
    </tr>
  );

  

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-xl sm:text-2xl font-semibold">Admin — Users</h1>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="border rounded-lg px-3 py-2 flex-1 min-w-[150px]"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border rounded-lg px-2 py-2"
          >
            <option value="">All roles</option>
            <option value="ambulance">Ambulance</option>
            <option value="resort">Resort</option>
            <option value="wellness">Wellness</option>
            <option value="patient">Patient</option>
            <option value="radiology">Radiology</option>
            <option value="pathology">Pathology</option>
            <option value="hospital">Hospital</option>
            <option value="clinic">Clinic</option>
            <option value="e_clinic">E_Clinic</option>
          </select>
          <select
            value={isVerifiedFilter}
            onChange={(e) => setIsVerifiedFilter(e.target.value)}
            className="border rounded-lg px-2 py-2"
          >
            <option value="">All</option>
            <option value="true">Verified</option>
            <option value="false">Unverified</option>
          </select>
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="border rounded-lg px-2 py-2"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <button
            onClick={() => {
              setPage(1);
              refetch();
            }}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-700"
          >
            Filter
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-x-auto">
        <table className="min-w-full table-auto text-left">
          <thead className="bg-slate-50 dark:bg-slate-700 text-xs sm:text-sm">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
               <th className="p-3">Number</th>
              <th className="p-3">Role</th>
              <th className="p-3">Verified</th>
              <th className="p-3">Joined</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {listLoading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-500">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-500">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u) => <Row key={u._id || u.id} user={u} />)
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t text-sm">
          <div className="text-gray-600">Total: {total}</div>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-md border disabled:opacity-50"
            >
              Prev
            </button>
            <span>{page}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 rounded-md border disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title={`User profile`}
      >
        {profileLoading ? (
          <div>Loading...</div>
        ) : userProfile ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-lg mb-1">
                {userProfile.name || userProfile.fullName}
              </h4>
              {renderProfileField("Email", userProfile.email)}
              {renderProfileField("Role", userProfile.role)}
              {renderProfileField(
                "Verified",
                userProfile.isVerified ? "Yes" : "No"
              )}
              {renderProfileField(
                "Joined",
                new Date(userProfile.createdAt || Date.now()).toLocaleString()
              )}

              {userProfile.profile && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {userProfile.profile.specialization &&
                    renderProfileField(
                      "Specialization",
                      userProfile.profile.specialization.join(", ")
                    )}
                  {renderProfileField(
                    "Registration Number",
                    userProfile.profile.registrationNumber
                  )}
                  {renderProfileField(
                    "Experience",
                    userProfile.profile.experience
                  )}
                  {renderProfileField(
                    "GST Number",
                    userProfile.profile.gstNumber
                  )}
                  {renderProfileField("Gender", userProfile.profile.gender)}
                  {renderProfileField("Address", userProfile.profile.address)}
                  {userProfile.profile.accountDetails && (
                    <>
                      {renderProfileField(
                        "Bank Holder",
                        userProfile.profile.accountDetails.HolderName
                      )}
                      {renderProfileField(
                        "Bank Name",
                        userProfile.profile.accountDetails.bankName
                      )}
                      {renderProfileField(
                        "IFSC",
                        userProfile.profile.accountDetails.Ifsc
                      )}
                      {renderProfileField(
                        "Account Number",
                        userProfile.profile.accountDetails.accountNumber
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-4 flex flex-wrap gap-2">
                {userProfile.isVerified ? (
                  <button
                    onClick={() => {
                      handleDeapprove(userProfile._id || userProfile.id);
                      setProfileOpen(false);
                    }}
                    className="px-3 py-1 rounded-md border hover:bg-slate-100"
                  >
                    Deapprove
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleApprove(userProfile._id || userProfile.id);
                      setProfileOpen(false);
                    }}
                    className="px-3 py-1 rounded-md border hover:bg-slate-100"
                  >
                    Approve
                  </button>
                )}
                <button
                  onClick={() => {
                    handleDelete(userProfile._id || userProfile.id);
                    setProfileOpen(false);
                  }}
                  className="px-3 py-1 rounded-md border text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Full JSON for advanced details */}
            <div>
              <h5 className="font-medium mb-2">Profile JSON</h5>
              <div className="text-xs sm:text-sm whitespace-pre-wrap break-words bg-slate-50 dark:bg-slate-700 p-3 rounded-md overflow-auto max-h-60">
                {JSON.stringify(userProfile.profile || {}, null, 2)}
              </div>
            </div>
          </div>
        ) : (
          <div>No profile data</div>
        )}
      </Modal>

      {/* Notification */}
      {notice && (
        <div className="fixed right-6 bottom-6 bg-white dark:bg-slate-800 px-4 py-2 rounded-lg shadow">
          {notice}
        </div>
      )}
    </div>
  );
}
