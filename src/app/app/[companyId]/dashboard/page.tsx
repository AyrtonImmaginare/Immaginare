import DashboardClient from "./ui";

export default function DashboardPage({
  params,
}: {
  params: { companyId: string };
}) {
  return <DashboardClient companyId={params.companyId} />;
}

