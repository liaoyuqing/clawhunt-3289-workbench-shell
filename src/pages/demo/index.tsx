import { Card, Tag } from "tdesign-react";
import { useSession } from "../../auth/session";

export default function DemoPage() {
  const session = useSession();
  return (
    <div className="page" data-testid="page-demo" data-chunk-marker="demo-page-marker">
      <header className="page__header">
        <div>
          <h1 className="page__title">模块接入示例</h1>
          <p className="page__subtitle">
            本页由 <code>src/modules/demo/routes.ts</code> 注册，不是外壳路由。
          </p>
        </div>
        <Tag theme="warning" variant="light">
          workbench:demo:read
        </Tag>
      </header>
      <Card className="panel" title="模块注册的最小写法" bordered>
        <pre className="code-block">{[
          "// src/modules/demo/routes.ts",
          "import { registerRoutes } from \"../../router/registry\";",
          "",
          "export function registerDemoModule() {",
          "  return registerRoutes({",
          "    module: \"demo\",",
          "    routes: [{",
          "      path: \"/demo\",",
          "      lazy: () => import(\"../../pages/demo\"),",
          "      meta: {",
          "        titleKey: \"route.demo\",",
          "        permissions: [\"workbench:demo:read\"],",
          "      },",
          "    }],",
          "  });",
          "}",
        ].join("\n")}</pre>
      </Card>
      <Card className="panel" title="当前生效的 meta" bordered>
        <dl className="meta-grid">
          <dt>path</dt>
          <dd>/demo</dd>
          <dt>titleKey</dt>
          <dd>route.demo → 模块接入示例 - 会员空间平台</dd>
          <dt>permissions</dt>
          <dd>workbench:demo:read（只读访客没有该码，会被送到 /403）</dd>
          <dt>lazy</dt>
          <dd>独立 chunk，不进入主包</dd>
          <dt>当前账号权限</dt>
          <dd>{session.user?.permissions.join(" · ") ?? "未登录"}</dd>
        </dl>
      </Card>
      <p className="page__hint">
        两个模块注册同一个 path 时，开发模式下 registerRoutes 会抛出 [route-conflict] 错误并拒绝启动。
      </p>
    </div>
  );
}
