import { Button } from "tdesign-react";
import { useNavigate } from "react-router-dom";
import { t } from "../../i18n";

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="status-page" data-testid="page-404">
      <div className="status-page__code">404</div>
      <h1 className="status-page__title">{t("404.title")}</h1>
      <p className="status-page__hint">{t("404.hint")}</p>
      <div className="status-page__actions">
        <Button theme="primary" onClick={() => navigate("/dashboard", { replace: true })}>
          返回工作台首页
        </Button>
      </div>
    </div>
  );
}
