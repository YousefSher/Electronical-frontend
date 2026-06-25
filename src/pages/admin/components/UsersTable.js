import { useState } from "react";
import "./table.css";
export default function UserTable({ users, onAssign, onRevoke, onViewProfile, currentUserRole }) {
    if (!users || users.length === 0) return <p>No users found</p>;
    const allKeys = Object.keys(users[0]);
    return (
        <>
            <table>
                <thead>
                    <tr>
                        <th>User ID</th>
                        <th>Username</th>
                        <th>Full Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Roles</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user, i) => {
                        const isAdmin = user.roles?.includes("Admin");
                        return (
                            <tr key={user.userId ?? i}>
                                <td>{user.userId ?? "—"}</td>
                                <td>{user.username ?? "—"}</td>
                                <td>{user.fullName ?? "—"}</td>
                                <td>{user.email ?? "—"}</td>
                                <td>{user.phoneNumber ?? "—"}</td>
                                <td>{user.roles?.join(", ") || "—"}</td>
                                <td>
                                    {user.accountCreationDate
                                        ? new Date(user.accountCreationDate).toLocaleDateString()
                                        : "—"}
                                </td>
                                <td>
                                    <div style={{ display: "flex", gap: "8px" }}>
                                        {currentUserRole === "SuperAdmin" && !user.roles?.includes("SuperAdmin") && (
                                            isAdmin ? (
                                                <button className="reject-btn" onClick={() => onRevoke(user.userId)}>
                                                    Revoke Admin
                                                </button>
                                            ) : (
                                                <button className="accept-btn" onClick={() => onAssign(user.userId)}>
                                                    Make Admin
                                                </button>
                                            )
                                        )}
                                        <button className="categories-btn" style={{ background: "#475569" }} onClick={() => onViewProfile(user.userId)}>Profile</button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </>
    );
}