import ChangePasswordPage from "@/logaxp/components/auth/ChangePasswordPage";

export default function SiteAdminChangePasswordRoute() {
  return (
    <ChangePasswordPage
      areaLabel="Site Admin"
      title="Change password"
      subtitle="Choose a unique password for your administrator account."
      backHref="/site-admin/security"
      cancelHref="/site-admin/security"
      successRedirectHref="/site-admin/security"
    />
  );
}