import { redirect } from "next/navigation";

export default function CompanyRoot({
  params,
}: {
  params: { companyId: string };
}) {
  redirect(`/app/${params.companyId}/dashboard`);
}

