import { PageEditor } from "@/components/admin/PageEditor";

export default function AdminNewPage() {
  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">New landing</h1>
      <PageEditor mode="create" />
    </div>
  );
}
