import ChangePasswordPage from "@/logaxp/components/auth/ChangePasswordPage";

export default function PortalChangePasswordRoute() {
  return (
    <ChangePasswordPage
      areaLabel="Account security"
      cardClassName="portal-security"
      title="Change password"
      subtitle="Update your password to keep your account secure."
      backHref="/portal/settings"
      cancelHref="/portal/settings"
      successRedirectHref="/portal/settings"
    />
  );
}