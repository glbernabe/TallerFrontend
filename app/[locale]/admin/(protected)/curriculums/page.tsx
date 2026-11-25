"use client";

import AdminCurriculums from "@/components/admin/curriculums/AdminCurriculums";
import { useAdminSession } from "@/components/admin/dashboard/AdminSessionContext";

export default function AdminCurriculumsPage() {
    const user = useAdminSession();

    return (
        <AdminCurriculums user={user} />
    );
}