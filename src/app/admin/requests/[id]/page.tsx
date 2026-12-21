import AdminRequestClient from "@/app/admin/requests/[id]/AdminRequestClient"

export const dynamicParams = false

export function generateStaticParams() {
  // Tidak ada daftar id yang diketahui statis. Hasilkan satu placeholder
  // agar static export dapat mem-prerender rute ini; client-side routing
  // melalui AdminRequestClient menangani id lainnya.
  return [{ id: "1" }]
}

export default function AdminRequestPage({
  params,
}: {
  params: { id: string }
}) {
  return <AdminRequestClient id={params.id} />
}
