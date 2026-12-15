import Link from "next/link";
import { workspaceHref } from "@/lib/workspace-access";
import { AuthControl } from "./AuthControl";
import { HeaderNavigation } from "./HeaderNavigation";

export function SiteHeader() {
  const dashboardHref = workspaceHref('/dashboard');
  return <header className="header"><div className="container header-inner">
    <Link className="wordmark" href="/" aria-label="LabSync 홈">Lab<span className="brand-link" aria-hidden="true" />Sync</Link>
    <HeaderNavigation>
      <AuthControl serviceDashboard={dashboardHref === '/dashboard' ? undefined : dashboardHref} />
    </HeaderNavigation>
  </div></header>;
}
