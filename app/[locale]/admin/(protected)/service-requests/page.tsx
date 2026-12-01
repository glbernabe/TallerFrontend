"use client";

import AdminServiceRequests from "@/components/admin/service-requests/AdminServiceRequests";

import {
    useAdminSession,
} from "@/components/admin/dashboard/AdminSessionContext";

export default function AdminServiceRequestsPage() {
    const user = useAdminSession();

    return (
        <AdminServiceRequests user={user} />
    );
}