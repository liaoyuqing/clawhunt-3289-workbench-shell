import { Alert, Button, Tag } from "tdesign-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { DEMO_ACCOUNTS, signIn, useSession, type DemoAccountKey } from "../../auth/session";
import { t } from "../../i18n";

function safeRedirect(raw: string): string {
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
  return raw;
}

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const session = useSession();
  const redirect = safeRedirect(searchParams.get("redirect") ?? "/dashboard");

  function enter(account: DemoAccountKey) {
    signIn(account);
    navigate(redirect, { replace: true });
  }

  return (
    <div className="login" data-testid="page-login">
      <section className="login__panel">
        <div className="login__brand">
          <span className="workbench__logo">会</span>
          <span>会员空间平台</span>
        </div>
        <h1 className="login__title">{t("login.title")}</h1>
        <p className="login__subtitle">{t("login.subtitle")}</p>
        <div className="login__redirect" data-testid="login-redirect">
          <span className="login__redirect-label">登录成功后返回</span>
          <Tag theme="primary" variant="light" data-testid="redirect-target">
            {redirect}
          </Tag>
        </div>
        {session.status === "authenticated" ? (
          <Alert
            theme="success"
            message="当前已登录，可直接进入工作台"
            className="login__alert"
          />
        ) : null}
        <div className="login__accounts">
          {(Object.keys(DEMO_ACCOUNTS) as DemoAccountKey[]).map((key) => (
            <div className="login__account" key={key}>
              <div className="login__account-name">{DEMO_ACCOUNTS[key].name}</div>
              <div className="login__account-perms">
                {DEMO_ACCOUNTS[key].permissions.join(" · ")}
              </div>
            </div>
          ))}
        </div>
        <div className="login__actions">
          <Button theme="primary" size="large" onClick={() => enter("admin")} data-testid="login-admin">
            以空间管理员登录
          </Button>
          <Button variant="outline" size="large" onClick={() => enter("viewer")} data-testid="login-viewer">
            以只读访客登录
          </Button>
        </div>
        <p className="login__footnote">
          演示环境：账号与权限码来自内存 mock，接入真实登录后替换
          src/auth/session.ts 的 signIn 即可。
        </p>
      </section>
    </div>
  );
}
