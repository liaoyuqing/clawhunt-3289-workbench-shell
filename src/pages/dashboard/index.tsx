import { Card, Tag } from "tdesign-react";
import { useSession } from "../../auth/session";

const metrics = [
  { label: "会员企业", value: "100", unit: "家" },
  { label: "本月新增商机", value: "37", unit: "条" },
  { label: "待跟进对接", value: "12", unit: "项" },
  { label: "空间使用率", value: "86", unit: "%" },
];

export default function DashboardPage() {
  const session = useSession();
  return (
    <div className="page" data-testid="page-dashboard" data-chunk-marker="dashboard-page-marker">
      <header className="page__header">
        <div>
          <h1 className="page__title">工作台首页</h1>
          <p className="page__subtitle">
            当前账号 {session.user?.name}，本页由 <code>src/pages/dashboard/index.tsx</code> 懒加载渲染。
          </p>
        </div>
        <Tag theme="primary" variant="light">
          workbench:dashboard:read
        </Tag>
      </header>
      <div className="metrics">
        {metrics.map((item) => (
          <Card key={item.label} className="metric" bordered>
            <div className="metric__label">{item.label}</div>
            <div className="metric__value">
              {item.value}
              <span className="metric__unit">{item.unit}</span>
            </div>
          </Card>
        ))}
      </div>
      <Card className="panel" title="外壳做了什么" bordered>
        <ul className="panel__list">
          <li>路由集中在 RouteConfig，页面按 <code>lazy: () =&gt; import(...)</code> 切包，加载时显示骨架屏。</li>
          <li>未登录访问任意受保护页面会跳到登录页，并带上 encodeURIComponent 编码后的 redirect。</li>
          <li>缺少 meta.permissions 中任一权限码时进入 /403，页面组件不会被渲染，chunk 也不会被请求。</li>
          <li>业务模块在自己的目录调用 registerRoutes({"{ module, routes }"})，外壳路由文件不需要改动。</li>
        </ul>
      </Card>
    </div>
  );
}
