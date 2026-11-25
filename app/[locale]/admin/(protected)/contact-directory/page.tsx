"use client";

import AdminContactDirectory from "@/components/admin/dashboard/AdminContactDirectory";
import { useAdminSession } from "@/components/admin/dashboard/AdminSessionContext";

export default function AdminContactDirectoryPage() {
    const user = useAdminSession();

    return (
        <AdminContactDirectory user={user} />
    );
}