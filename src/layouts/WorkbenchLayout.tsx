import { Layout, Menu, Tag, Button } from "tdesign-react";
import { useMemo } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { signOut, useSession } from "../auth/session";
import { t } from "../i18n";
import { dashboardRoute } from "../router/dashboard-route";
import { getRegisteredRoutes } from "../router/registry";
import { buildMenuItems } from "./menu";

const { Header, Aside, Content, Footer } = Layout;

export function WorkbenchLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const session = useSession();
  const menuItems = useMemo(
    () => buildMenuItems([dashboardRoute, ...getRegisteredRoutes()]),
    [],
  );
  const activeItem = menuItems
    .filter((item) => location.pathname === item.value || location.pathname.startsWith(item.value + "/"))
    .sort((a, b) => b.value.length - a.value.length)[0];

  return (
    <Layout className="workbench" data-testid="workbench-layout">
      <Header className="workbench__header">
        <div className="workbench__brand">
          <span className="workbench__logo">会</span>
          <div>
            <div className="workbench__brand-name">会员空间平台</div>
            <div className="workbench__brand-sub">产业资源连接 · 工作台</div>
          </div>
        </div>
        <div className="workbench__header-right">
          <Tag theme="success" variant="light">
            {session.user?.roles[0] ?? "guest"}
          </Tag>
          <span className="workbench__user" data-testid="current-user">
            {session.user?.name ?? "未登录"}
          </span>
          <Button
            size="small"
            variant="outline"
            onClick={() => {
              signOut();
              navigate("/login", { replace: true });
            }}
          >
            退出登录
          </Button>
        </div>
      </Header>
      <Layout className="workbench__body">
        <Aside className="workbench__aside" width="232px">
          <div className="workbench__aside-title">{t("menu.workbench")}</div>
          <Menu
            theme="light"
            value={activeItem?.value}
            onChange={(value) => navigate(String(value))}
            width="232px"
          >
            {menuItems.map((item) => (
              <Menu.MenuItem key={item.value} value={item.value}>
                <span data-testid={`menu-item-${item.value}`}>{t(item.titleKey)}</span>
              </Menu.MenuItem>
            ))}
          </Menu>
        </Aside>
        <Content className="workbench__content">
          <div className="workbench__page">
            <Outlet />
          </div>
          <Footer className="workbench__footer">
            私有化部署 · 会员空间平台工作台外壳（路由 / 懒加载 / 守卫示例）
          </Footer>
        </Content>
      </Layout>
    </Layout>
  );
}
