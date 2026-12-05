import { Button, Tag } from "tdesign-react";
import { useLocation, useNavigate } from "react-router-dom";
import { signOut, useSession } from "../../auth/session";
import { t } from "../../i18n";

interface ForbiddenState {
  from?: string;
  missing?: string[];
  required?: string[];
}

export default function ForbiddenPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const session = useSession();
  const state = (location.state ?? {}) as ForbiddenState;
  const missing = state.missing ?? [];
  const required = state.required ?? [];

  return (
    <div className="status-page" data-testid="page-403">
      <div className="status-page__code">403</div>
      <h1 className="status-page__title">{t("403.title")}</h1>
      <p className="status-page__hint">{t("403.hint")}</p>
      <div className="status-page__detail">
        {state.from ? (
          <p>
            拦截路径：<code>{state.from}</code>
          </p>
        ) : null}
        {required.length > 0 ? (
          <p>
            页面要求：
            {required.map((code) => (
              <Tag key={code} theme="default" variant="light" className="status-page__tag">
                {code}
              </Tag>
            ))}
          </p>
        ) : null}
        {missing.length > 0 ? (
          <p>
            当前账号缺少：
            {missing.map((code) => (
              <Tag key={code} theme="danger" variant="light" className="status-page__tag">
                {code}
              </Tag>
            ))}
          </p>
        ) : null}
        <p>
          当前账号：{session.user?.name ?? "未登录"}（
          {session.user?.permissions.join(" · ") ?? "无权限码"}）
        </p>
      </div>
      <div className="status-page__actions">
        <Button theme="primary" onClick={() => navigate("/dashboard", { replace: true })}>
          返回工作台首页
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            signOut();
            navigate("/login?redirect=%2Fdashboard", { replace: true });
          }}
        >
          切换演示账号
        </Button>
      </div>
    </div>
  );
}
