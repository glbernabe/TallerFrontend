import AdminUsers from "@/components/admin/users/AdminUsers";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function AdminUsersPage() {
  return <AdminUsers />;
}