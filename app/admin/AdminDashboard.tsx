"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  useGetAllUsersQuery,
  useGetUserWithProfileQuery,
  useApproveUserMutation,
  useDeapproveUserMutation,
  useDeleteUserMutation,
} from "../../redux/features/admin/AdminApi";
import toast from "react-hot-toast";
import { saveAs } from "file-saver";

// ---------- UI helpers ----------
function Badge({ children, variant = "default" }) {
  const styles = {
    default: "bg-gray-100 text-gray-800",
    success: "bg-emerald-100 text-emerald-800",
    warning: "bg-amber-100 text-amber-800",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
        styles[variant] || styles.default
      }`}
    >
      {children}
    </span>
  );
}

function Modal({ open, title, onClose, children }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose && onClose();
    }
    if (open) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "auto";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-4xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            aria-label="Close dialog"
            onClick={onClose}
            className="text-gray-600 hover:text-gray-900"
          >
            ✕
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="p-3">
        <div className="h-4 bg-slate-200 rounded w-40" />
      </td>
      <td className="p-3">
        <div className="h-4 bg-slate-200 rounded w-56" />
      </td>
      <td className="p-3">
        <div className="h-4 bg-slate-200 rounded w-32" />
      </td>
      <td className="p-3">
        <div className="h-4 bg-slate-200 rounded w-24" />
      </td>
      <td className="p-3">
        <div className="h-4 bg-slate-200 rounded w-20" />
      </td>
      <td className="p-3">
        <div className="h-4 bg-slate-200 rounded w-28" />
      </td>
      <td className="p-3">
        <div className="h-4 bg-slate-200 rounded w-36" />
      </td>
    </tr>
  );
}

function InfoRow({ label, value, copyable = false }) {
  if (value === undefined || value === null || value === "") return null;
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      toast.success(`${label} copied`);
    } catch {
      toast.error("Copy failed");
    }
  };
  return (
    <div className="flex items-start justify-between gap-4 py-1">
      <span className="text-slate-500 text-sm min-w-28">{label}</span>
      <span className="text-sm break-words flex-1">{String(value)}</span>
      {copyable && (
        <button onClick={onCopy} className="text-xs text-blue-600">
          Copy
        </button>
      )}
    </div>
  );
}

const fmt = (d) => (d ? new Date(d).toLocaleString() : undefined);

// ---------- Page ----------
export default function AdminUsersEnhanced() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [isVerifiedFilter, setIsVerifiedFilter] = useState("");
  const [debounced, setDebounced] = useState(search);

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(() => () => {});
  const [confirmLabel, setConfirmLabel] = useState("");

  // fetch users list
  const {
    data: listData,
    isLoading: listLoading,
    isFetching,
    refetch,
    error: listError,
  } = useGetAllUsersQuery({
    page,
    limit,
    search: debounced,
    role,
    isVerified:
      isVerifiedFilter === "" ? undefined : isVerifiedFilter === "true",
  });

  // fetch individual profile
  const {
    data: userProfile,
    isLoading: profileLoading,
    error: profileError,
  } = useGetUserWithProfileQuery(selectedUserId ?? "", {
    skip: !selectedUserId,
  });

  const [approveUser] = useApproveUserMutation();
  const [deapproveUser] = useDeapproveUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  const users = listData?.data ?? listData?.users ?? [];
  const total = listData?.total ?? listData?.meta?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (listError) {
      console.error("User list error:", listError);
      toast.error(listError?.data?.message || "Failed to load users");
    }
  }, [listError]);

  const handleOpenProfile = (id) => {
    setSelectedUserId(id);
    setProfileOpen(true);
  };

  const handleActionConfirm = (label, fn) => {
    setConfirmLabel(label);
    setConfirmAction(() => fn);
    setConfirmOpen(true);
  };

  const handleApprove = async (id) => {
    try {
      await approveUser(id).unwrap();
      toast.success("User approved");
      refetch();
    } catch (err) {
      console.error(err);
      toast.error("Failed to approve user");
    }
  };

  const handleDeapprove = async (id) => {
    try {
      await deapproveUser(id).unwrap();
      toast.success("User deapproved");
      refetch();
    } catch (err) {
      console.error(err);
      toast.error("Failed to deapprove user");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteUser(id).unwrap();
      toast.success("User deleted");
      refetch();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete user");
    }
  };

  // --------- MERGE user + profile data (works with both API shapes) ---------
  const listUser = useMemo(
    () => users.find((u) => (u._id || u.id) === selectedUserId),
    [users, selectedUserId]
  );

  const serverUser =
    userProfile?.user || (userProfile?.email ? userProfile : null);
  const serverProfile =
    userProfile?.profile || userProfile?.profileView || null;

  const mergedUser = useMemo(
    () => ({ ...(listUser || {}), ...(serverUser || {}) }),
    [listUser, serverUser]
  );
  const mergedProfile = useMemo(
    () => serverProfile || listUser?.profile || null,
    [serverProfile, listUser]
  );

  const avatarUrl = mergedUser?.avatar?.url || mergedProfile?.avatar?.url || "";

  // --------- Export helpers ---------
  const exportProfileCSV = () => {
    if (!mergedUser && !mergedProfile) {
      toast("Nothing to export");
      return;
    }

    const loc = mergedProfile?.location || {};
    const coords = Array.isArray(loc.coordinates) ? loc.coordinates : [];
    const lon = coords?.[0];
    const lat = coords?.[1];

    const payload = {
      Name: mergedUser?.name || mergedUser?.fullName || "",
      Email: mergedUser?.email || "",
      Phone: mergedUser?.phone || "",
      Role: mergedUser?.role || "",
      Verified: mergedUser?.isVerified ? "Yes" : "No",
      UserCreatedAt: fmt(mergedUser?.createdAt) || "",
      ProfileCreatedAt: fmt(mergedProfile?.createdAt) || "",
      RegistrationNumber: mergedProfile?.registrationNumber ?? "",
      Experience: mergedProfile?.experience ?? "",
      GSTNumber: mergedProfile?.gstNumber ?? "",
      Address: mergedProfile?.address ?? "",
      City: loc?.city ?? "",
      State: loc?.state ?? "",
      Pincode: loc?.pincode ?? "",
      FullAddress: loc?.address ?? "",
      Landmark: loc?.landmark ?? "",
      Coordinates:
        lat !== undefined && lon !== undefined ? `${lat},${lon}` : "",
      AccountHolder: mergedProfile?.accountDetails?.HolderName ?? "",
      IFSC: mergedProfile?.accountDetails?.Ifsc ?? "",
      AccountNumber: mergedProfile?.accountDetails?.accountNumber ?? "",
      BankName: mergedProfile?.accountDetails?.bankName ?? "",
    };

    const headers = Object.keys(payload);
    const values = headers.map(
      (k) => `"${String(payload[k] ?? "").replace(/"/g, '""')}"`
    );
    const csv = [headers.join(","), values.join(",")].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const filename = `user_profile_${
      mergedUser?._id || mergedUser?.id || "record"
    }.csv`;
    saveAs(blob, filename);
  };

  const exportProfileJSON = async () => {
    const data = {
      user: mergedUser,
      profile: mergedProfile,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const filename = `user_profile_${
      mergedUser?._id || mergedUser?.id || "record"
    }.json`;
    saveAs(blob, filename);
  };

  // ---------- Mobile card ----------
  const MobileCard = ({ u }) => (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4 mb-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">{u.name || "—"}</div>
          <div className="text-xs text-slate-500 break-words">{u.email}</div>
          <div className="text-xs mt-1">{u.phone || "—"}</div>
        </div>
        <div className="text-right flex flex-col items-end gap-2">
          <Badge variant={u.isVerified ? "success" : "default"}>
            {u.isVerified ? "Verified" : "Unverified"}
          </Badge>
          <div className="text-xs text-slate-500">
            {new Date(u.createdAt || Date.now()).toLocaleDateString()}
          </div>
        </div>
      </div>
      <div className="mt-3 flex gap-2 flex-wrap">
        <button
          onClick={() => handleOpenProfile(u._id || u.id)}
          className="px-3 py-1 rounded border text-xs"
        >
          View
        </button>
        {u.isVerified ? (
          <button
            onClick={() =>
              handleActionConfirm("Deapprove user", () =>
                handleDeapprove(u._id || u.id)
              )
            }
            className="px-3 py-1 rounded border text-xs"
          >
            Deapprove
          </button>
        ) : (
          <button
            onClick={() =>
              handleActionConfirm("Approve user", () =>
                handleApprove(u._id || u.id)
              )
            }
            className="px-3 py-1 rounded border text-xs"
          >
            Approve
          </button>
        )}
        <button
          onClick={() =>
            handleActionConfirm("Delete user", () =>
              handleDelete(u._id || u.id)
            )
          }
          className="px-3 py-1 rounded border text-xs text-red-600"
        >
          Delete
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
 
          <p className="text-sm text-slate-500">
            Manage and moderate platform users
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2 border rounded-lg px-3 py-1 min-w-[200px]">
            {/* search icon */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <path
                d="M21 21l-4.35-4.35"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="11"
                cy="11"
                r="5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="placeholder:text-sm outline-none w-full bg-transparent"
            />
          </div>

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
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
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
            Apply
          </button>

          <button
            onClick={() => {
              const items = users;
              if (!items || items.length === 0)
                return toast("No users to export");
              const rows = items.map((u) => ({
                name: u.name || "",
                email: u.email || "",
                phone: u.phone || "",
                role: u.role || "",
                verified: u.isVerified ? "Yes" : "No",
                createdAt: new Date(u.createdAt || Date.now()).toLocaleString(),
              }));
              const keys = Object.keys(rows[0]);
              const csv = [
                keys.join(","),
                ...rows.map((r) =>
                  keys
                    .map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`)
                    .join(",")
                ),
              ].join("\n");
              const blob = new Blob([csv], { type: "text/csv" });
              const filename = `users_export_${new Date()
                .toISOString()
                .slice(0, 10)}.csv`;
              saveAs(blob, filename);
            }}
            className="flex items-center gap-2 px-3 py-2 border rounded-lg"
            title="Export CSV"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <path
                d="M12 3v12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8 11l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M21 21H3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-sm">Export</span>
          </button>
        </div>
      </div>

      {/* Table (desktop) */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-x-auto">
        <table className="min-w-full table-auto text-left hidden md:table">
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
            {listLoading || isFetching ? (
              Array.from({ length: limit }).map((_, i) => (
                <SkeletonRow key={i} />
              ))
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-500">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user._id || user.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  <td className="p-3 text-xs sm:text-sm">{user.name || "—"}</td>
                  <td className="p-3 text-xs sm:text-sm break-all">
                    {user.email}
                  </td>
                  <td className="p-3 text-xs sm:text-sm break-all">
                    {user.phone || "—"}
                  </td>
                  <td className="p-3 text-xs sm:text-sm">
                    {user.role || "user"}
                  </td>
                  <td className="p-3 text-xs sm:text-sm">
                    {user.isVerified ? (
                      <Badge variant="success">Verified</Badge>
                    ) : (
                      <Badge>Unverified</Badge>
                    )}
                  </td>
                  <td className="p-3 text-xs sm:text-sm">
                    {new Date(
                      user.createdAt || Date.now()
                    ).toLocaleDateString()}
                  </td>
                  <td className="p-3 text-xs sm:text-sm flex flex-wrap gap-2">
                    <button
                      onClick={() => handleOpenProfile(user._id || user.id)}
                      className="px-2 py-1 text-xs rounded-md border hover:bg-slate-100"
                    >
                      View
                    </button>
                    {user.isVerified ? (
                      <button
                        onClick={() =>
                          handleActionConfirm("Deapprove user", () =>
                            handleDeapprove(user._id || user.id)
                          )
                        }
                        className="px-2 py-1 text-xs rounded-md border hover:bg-slate-100"
                      >
                        Deapprove
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          handleActionConfirm("Approve user", () =>
                            handleApprove(user._id || user.id)
                          )
                        }
                        className="px-2 py-1 text-xs rounded-md border hover:bg-slate-100"
                      >
                        Approve
                      </button>
                    )}
                    <button
                      onClick={() =>
                        handleActionConfirm("Delete user", () =>
                          handleDelete(user._id || user.id)
                        )
                      }
                      className="px-2 py-1 text-xs rounded-md border text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Mobile list */}
        <div className="md:hidden p-3">
          {listLoading || isFetching ? (
            Array.from({ length: Math.max(3, limit) }).map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-800 rounded-lg shadow p-4 mb-3 animate-pulse"
              >
                <div className="h-4 bg-slate-200 rounded w-32 mb-2" />
                <div className="h-3 bg-slate-200 rounded w-full" />
              </div>
            ))
          ) : users.length === 0 ? (
            <div className="text-center text-slate-500 p-4">
              No users found.
            </div>
          ) : (
            users.map((u) => <MobileCard key={u._id || u.id} u={u} />)
          )}
        </div>

        {/* Pagination */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 border-t text-sm">
          <div className="text-gray-600">Total: {total}</div>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-md border disabled:opacity-50"
            >
              Prev
            </button>
            <div className="px-3 py-1 border rounded-md">
              Page {page} / {totalPages}
            </div>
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

      {/* Profile Modal (MERGED USER + PROFILE) */}
      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title={`User profile`}
      >
        {profileLoading ? (
          <div>Loading profile...</div>
        ) : profileError ? (
          <div className="text-red-600 text-sm">Failed to load profile</div>
        ) : mergedUser ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: User basics */}
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-slate-200 overflow-hidden">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>
                <div>
                  <h4 className="font-medium text-lg">
                    {mergedUser.name || mergedUser.fullName || "—"}
                  </h4>
                  <div className="text-sm text-slate-500">
                    {mergedUser.email || ""}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <InfoRow label="Email" value={mergedUser.email} copyable />
                <InfoRow label="Phone" value={mergedUser.phone} copyable />
                <InfoRow label="Role" value={mergedUser.role} />
                <InfoRow
                  label="Verified"
                  value={mergedUser.isVerified ? "Yes" : "No"}
                />
                <InfoRow
                  label="User Created"
                  value={fmt(mergedUser.createdAt)}
                />
                <InfoRow
                  label="User Updated"
                  value={fmt(mergedUser.updatedAt)}
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={exportProfileCSV}
                  className="px-3 py-1 rounded-md border bg-green-500 text-white hover:bg-green-600"
                >
                  Export CSV
                </button>
              

                {mergedUser.isVerified ? (
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      handleActionConfirm("Deapprove user", () =>
                        handleDeapprove(mergedUser._id || mergedUser.id)
                      );
                    }}
                    className="px-3 py-1 rounded-md border"
                  >
                    Deapprove
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      handleActionConfirm("Approve user", () =>
                        handleApprove(mergedUser._id || mergedUser.id)
                      );
                    }}
                    className="px-3 py-1 rounded-md border"
                  >
                    Approve
                  </button>
                )}
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    handleActionConfirm("Delete user", () =>
                      handleDelete(mergedUser._id || mergedUser.id)
                    );
                  }}
                  className="px-3 py-1 rounded-md border text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Right: Profile details (conditional) */}
            <div className="bg-slate-50 dark:bg-slate-700/40 rounded-xl p-4">
              <h5 className="font-medium mb-2">Profile details</h5>
              {mergedProfile ? (
                <div className="space-y-1">
                  <InfoRow
                    label="Registration No."
                    value={mergedProfile.registrationNumber}
                  />
                  <InfoRow
                    label="Experience"
                    value={mergedProfile.experience}
                  />
                  <InfoRow label="GST Number" value={mergedProfile.gstNumber} />
                  <InfoRow label="Address" value={mergedProfile.address} />
                  <InfoRow
                    label="Profile Created"
                    value={fmt(mergedProfile.createdAt)}
                  />
                  <InfoRow
                    label="Profile Updated"
                    value={fmt(mergedProfile.updatedAt)}
                  />

                  {/* Location */}
                  {mergedProfile.location && (
                    <div className="mt-3 border-t pt-3">
                      <h6 className="font-semibold text-sm mb-1">Location</h6>
                      <InfoRow
                        label="City"
                        value={mergedProfile.location.city}
                      />
                      <InfoRow
                        label="State"
                        value={mergedProfile.location.state}
                      />
                      <InfoRow
                        label="Pincode"
                        value={mergedProfile.location.pincode}
                      />
                      <InfoRow
                        label="Full Address"
                        value={mergedProfile.location.address}
                      />
                      <InfoRow
                        label="Landmark"
                        value={mergedProfile.location.landmark}
                      />
                      {Array.isArray(mergedProfile.location.coordinates) && (
                        <div className="flex items-start justify-between gap-4 py-1">
                          <span className="text-slate-500 text-sm min-w-28">
                            Coordinates
                          </span>
                          <span className="text-sm break-words flex-1">
                            {/* GeoJSON is [lon, lat] */}
                            {`${mergedProfile.location.coordinates[1]}, ${mergedProfile.location.coordinates[0]}`}
                          </span>
                          <a
                            className="text-xs text-blue-600"
                            target="_blank"
                            rel="noreferrer"
                            href={`https://www.google.com/maps?q=${mergedProfile.location.coordinates[1]},${mergedProfile.location.coordinates[0]}`}
                          >
                            Map
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Account details */}
                  {mergedProfile.accountDetails && (
                    <div className="mt-3 border-t pt-3">
                      <h6 className="font-semibold text-sm mb-1">
                        Bank Account
                      </h6>
                      <InfoRow
                        label="Holder"
                        value={mergedProfile.accountDetails.HolderName}
                      />
                      <InfoRow
                        label="Bank"
                        value={mergedProfile.accountDetails.bankName}
                      />
                      <InfoRow
                        label="IFSC"
                        value={mergedProfile.accountDetails.Ifsc}
                        copyable
                      />
                      <InfoRow
                        label="Account #"
                        value={mergedProfile.accountDetails.accountNumber}
                        copyable
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-slate-500">
                  No profile record found.
                </div>
              )}

             
            </div>
          </div>
        ) : (
          <div>No profile data</div>
        )}
      </Modal>

      {/* Confirm modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={confirmLabel}
      >
        <div className="flex flex-col gap-4">
          <p>Are you sure you want to proceed?</p>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setConfirmOpen(false);
                confirmAction();
              }}
              className="px-4 py-2 bg-red-600 text-white rounded"
            >
              Yes, proceed
            </button>
            <button
              onClick={() => setConfirmOpen(false)}
              className="px-4 py-2 border rounded"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Accessible live region for notices */}
      <div aria-live="polite" className="sr-only" />
    </div>
  );
}
